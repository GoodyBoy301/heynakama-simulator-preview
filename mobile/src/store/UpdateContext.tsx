import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export type OtaStatus =
  | 'idle'
  | 'closed'
  | 'checking'
  | 'available'
  | 'downloading'
  | 'ready'
  | 'applying'
  | 'up_to_date'
  | 'error';

interface UpdateContextValue {
  status: OtaStatus;
  progress: number;
  isSimulated: boolean;
  isOtaSupported: boolean;
  channel: string;
  runtimeVersion: string;
  appVersion: string;
  updateId: string | null;
  statusNote: string | null;
  errorMessage: string | null;
  lastCheckedAt: string | null;
  checkForUpdate: (opts?: { interactive?: boolean }) => Promise<void>;
  startDownload: () => Promise<void>;
  previewOtaUpdate: () => void;
  applyUpdate: () => Promise<void>;
  minimizeToast: () => void;
  restoreToast: () => void;
  dismissOverlay: () => void;
}

const UpdateContext = createContext<UpdateContextValue | null>(null);

function formatTimeNow(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Monotone organic download pacing curve matching the finalized 60fps prototype
function sampleDownloadProgress(u: number): number {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const pts: Array<[number, number]> = [
    [0.0, 0.0],
    [0.18, 0.22],
    [0.5, 0.62],
    [0.66, 0.69],
    [0.9, 0.96],
    [1.0, 1.0],
  ];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (u >= x0 && u <= x1) {
      const lu = (u - x0) / (x1 - x0);
      const shaped =
        i === 2
          ? lu * 0.55 + easeInOutQuad(lu) * 0.45
          : i === 0
            ? lu * 0.65 + easeOutCubic(lu) * 0.35
            : i === 4
              ? lu * 0.45 + easeOutCubic(lu) * 0.55
              : lu;
      return y0 + (y1 - y0) * shaped;
    }
  }
  return 1;
}

export function UpdateProvider({ children }: { children: React.ReactNode }) {
  const isOtaSupported = Boolean(Updates.isEnabled) && !__DEV__;
  const updatesHook = Updates.useUpdates();

  const appVersion = Constants.expoConfig?.version || '1.0.0';
  const runtimeVersion = Updates.runtimeVersion || appVersion;
  const channel = Updates.channel || (isOtaSupported ? 'production' : 'expo-go');
  const updateId = Updates.updateId ? Updates.updateId.slice(0, 8) : null;

  const [status, setStatus] = useState<OtaStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [isSimulated, setIsSimulated] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const lastOpenStateRef = useRef<'available' | 'ready'>('available');
  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (simIntervalRef.current) {
      clearInterval(simIntervalRef.current);
      simIntervalRef.current = null;
    }
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
    return t;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  useEffect(() => {
    if (!isOtaSupported || isSimulated) return;
    if (status === 'downloading' && typeof updatesHook.downloadProgress === 'number') {
      const next = Math.max(0.04, Math.min(1, updatesHook.downloadProgress));
      setProgress((prev) => (next > prev ? next : prev));
    }
  }, [isOtaSupported, isSimulated, status, updatesHook.downloadProgress]);

  const scheduleAutoDismiss = useCallback(() => {
    schedule(() => {
      setStatus((cur) => (cur === 'up_to_date' || cur === 'error' ? 'idle' : cur));
      setStatusNote(null);
      setIsSimulated(false);
    }, 2400);
  }, [schedule]);

  const checkForUpdate = useCallback(
    async ({ interactive = true }: { interactive?: boolean } = {}) => {
      // Strictly manual-only OTA: ignore any non-interactive check calls
      if (!interactive) return;
      if (status === 'checking' || status === 'downloading' || status === 'applying') return;

      clearTimers();
      setErrorMessage(null);
      setStatusNote(null);
      setIsSimulated(false);
      setStatus('checking');

      if (!isOtaSupported) {
        schedule(() => {
          setLastCheckedAt(formatTimeNow());
          setStatus('up_to_date');
          setStatusNote('Live Metro bundle active');
          scheduleAutoDismiss();
        }, 650);
        return;
      }

      try {
        const result = await Updates.checkForUpdateAsync();
        setLastCheckedAt(formatTimeNow());

        if (!result.isAvailable) {
          setStatus('up_to_date');
          setStatusNote('Up to date');
          scheduleAutoDismiss();
          return;
        }

        lastOpenStateRef.current = 'available';
        setProgress(0);
        setStatus('available');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Could not check updates.');
        setStatus('error');
        scheduleAutoDismiss();
      }
    },
    [clearTimers, isOtaSupported, schedule, scheduleAutoDismiss, status]
  );

  const startDownload = useCallback(async () => {
    if (status === 'downloading' || status === 'applying') return;

    clearTimers();
    setErrorMessage(null);
    setStatusNote(null);
    setProgress(0.02);
    setStatus('downloading');

    if (!isOtaSupported || isSimulated) {
      const started = Date.now();
      const totalMs = 2400;
      simIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - started;
        const u = Math.min(1, elapsed / totalMs);
        setProgress(sampleDownloadProgress(u));
        if (u >= 1) {
          if (simIntervalRef.current) {
            clearInterval(simIntervalRef.current);
            simIntervalRef.current = null;
          }
          setProgress(1);
          // Brief 300ms settle at 100% before morphing cleanly into Ready
          schedule(() => {
            lastOpenStateRef.current = 'ready';
            setStatus('ready');
          }, 300);
        }
      }, 33);
      return;
    }

    simIntervalRef.current = setInterval(() => {
      setProgress((prev) => (prev < 0.88 ? Math.min(0.88, prev + 0.03) : prev));
    }, 260);

    try {
      const fetchResult = await Updates.fetchUpdateAsync();
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
      if (fetchResult.isNew || fetchResult.isRollBackToEmbedded) {
        setProgress(1);
        schedule(() => {
          lastOpenStateRef.current = 'ready';
          setStatus('ready');
        }, 300);
      } else {
        setStatus('up_to_date');
        setStatusNote('Up to date');
        scheduleAutoDismiss();
      }
    } catch (err) {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
      setErrorMessage(err instanceof Error ? err.message : 'Download failed.');
      setStatus('error');
      scheduleAutoDismiss();
    }
  }, [clearTimers, isOtaSupported, isSimulated, schedule, scheduleAutoDismiss, status]);

  const previewOtaUpdate = useCallback(() => {
    clearTimers();
    setIsSimulated(true);
    setErrorMessage(null);
    setStatusNote(null);
    setProgress(0);
    lastOpenStateRef.current = 'available';
    setStatus('available');
  }, [clearTimers]);

  const applyUpdate = useCallback(async () => {
    if (status === 'applying') return;

    clearTimers();
    setStatus('applying');
    setProgress(1);

    // Run the spinner briefly, then reload directly into the app (no logo splash)
    schedule(() => {
      if (!isOtaSupported || isSimulated) {
        setLastCheckedAt(formatTimeNow());
        setIsSimulated(false);
        setStatus('idle');
        return;
      }

      Updates.reloadAsync().catch((err) => {
        setErrorMessage(err instanceof Error ? err.message : 'Failed to reload.');
        setStatus('error');
        scheduleAutoDismiss();
      });
    }, 850);
  }, [clearTimers, isOtaSupported, isSimulated, schedule, scheduleAutoDismiss, status]);

  const minimizeToast = useCallback(() => {
    setStatus((cur) => {
      if (cur !== 'available' && cur !== 'ready') return cur;
      lastOpenStateRef.current = cur;
      return 'closed';
    });
  }, []);

  const restoreToast = useCallback(() => {
    setStatus((cur) => {
      if (cur !== 'closed') return cur;
      return lastOpenStateRef.current;
    });
  }, []);

  const dismissOverlay = useCallback(() => {
    clearTimers();
    setStatus('idle');
    setStatusNote(null);
    setErrorMessage(null);
    setIsSimulated(false);
  }, [clearTimers]);

  const value = useMemo<UpdateContextValue>(
    () => ({
      status,
      progress,
      isSimulated,
      isOtaSupported,
      channel,
      runtimeVersion,
      appVersion,
      updateId,
      statusNote,
      errorMessage,
      lastCheckedAt,
      checkForUpdate,
      startDownload,
      previewOtaUpdate,
      applyUpdate,
      minimizeToast,
      restoreToast,
      dismissOverlay,
    }),
    [
      status,
      progress,
      isSimulated,
      isOtaSupported,
      channel,
      runtimeVersion,
      appVersion,
      updateId,
      statusNote,
      errorMessage,
      lastCheckedAt,
      checkForUpdate,
      startDownload,
      previewOtaUpdate,
      applyUpdate,
      minimizeToast,
      restoreToast,
      dismissOverlay,
    ]
  );

  return <UpdateContext.Provider value={value}>{children}</UpdateContext.Provider>;
}

export function useOtaUpdate(): UpdateContextValue {
  const ctx = useContext(UpdateContext);
  if (!ctx) throw new Error('useOtaUpdate must be used inside UpdateProvider');
  return ctx;
}
