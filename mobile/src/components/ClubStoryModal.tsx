import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { VideoView, useVideoPlayer } from 'expo-video';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BackHandler,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, {
  Easing as ReEasing,
  Extrapolation,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SpringPressable } from '@/components/SpringPressable';
import type { Club } from '@/data/seed';
import { getTitleLogoUrl } from '@/lib/titleLogos';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../assets/images/hero_anime.jpg');
const STREAM_VIDEOS = [
  require('../../assets/videos/rooftop-stream.mp4'),
  require('../../assets/videos/stream-2.mp4'),
];
const STORY_DURATION_MS = 12600;
const CHARACTER_AVATARS = [
  'https://s4.anilist.co/file/anilistcdn/character/medium/b127691-9zqh1xpIubn7.png', // Gojo
  'https://s4.anilist.co/file/anilistcdn/character/medium/b88572-IzTwXEHSobRs.jpg', // Emilia
  'https://s4.anilist.co/file/anilistcdn/character/medium/b27-Z5O02kQUydpT.jpg', // Killua
  'https://s4.anilist.co/file/anilistcdn/character/medium/b45627-CR68RyZmddGG.png', // Levi
  'https://s4.anilist.co/file/anilistcdn/character/medium/b40881-F3gr1PkreDvj.png', // Mikasa
  'https://s4.anilist.co/file/anilistcdn/character/medium/b417-gVLmIJu9phcK.png', // Lelouch
  'https://s4.anilist.co/file/anilistcdn/character/medium/b87275-mb13EWZBdbh3.png', // Kaneki
  'https://s4.anilist.co/file/anilistcdn/character/medium/b71-1W4panC53vfs.png', // L
  'https://s4.anilist.co/file/anilistcdn/character/medium/b62-S7oAeA9WInjV.png', // Zoro
];

export interface StoryClubItem {
  club: Club;
  coverUrl: string | null;
}

export interface StoryOriginRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface OpenStoryParams {
  items: StoryClubItem[];
  initialIndex: number;
  origin: StoryOriginRect | null;
  getOriginForSlug?: (
    slug: string,
    cb: (rect: StoryOriginRect | null) => void
  ) => void;
}

interface StoryOverlayContextValue {
  openStory: (params: OpenStoryParams) => void;
  closeStory: () => void;
}

const StoryOverlayContext = createContext<StoryOverlayContextValue | null>(
  null
);

export function useStoryOverlay(): StoryOverlayContextValue {
  const ctx = useContext(StoryOverlayContext);
  if (!ctx) {
    throw new Error(
      'useStoryOverlay must be used inside StoryOverlayProvider'
    );
  }
  return ctx;
}

const TILE_INSET = 3; // matches feed.tsx stickerWrap borderWidth (1) + padding (2)
const TILE_INNER_RADIUS = 17; // matches feed.tsx avatarCircle borderRadius

interface ClipTargetRect {
  valid: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
}

function computeInnerTileTarget(
  tile: StoryOriginRect | null,
  root: StoryOriginRect
): ClipTargetRect {
  if (
    !tile ||
    tile.width <= 8 ||
    tile.height <= 8 ||
    tile.x + tile.width <= root.x + 4 ||
    tile.x >= root.x + root.width - 4 ||
    tile.y + tile.height <= root.y + 4 ||
    tile.y >= root.y + root.height - 4
  ) {
    return {
      valid: false,
      left: 0,
      top: 0,
      width: 84,
      height: 48,
      radius: TILE_INNER_RADIUS,
    };
  }

  return {
    valid: true,
    left: tile.x - root.x + TILE_INSET,
    top: tile.y - root.y + TILE_INSET,
    width: Math.max(24, tile.width - TILE_INSET * 2),
    height: Math.max(24, tile.height - TILE_INSET * 2),
    radius: TILE_INNER_RADIUS,
  };
}

function SpeakingBars() {
  const b1 = useSharedValue(0.45);
  const b2 = useSharedValue(0.9);
  const b3 = useSharedValue(0.55);

  useEffect(() => {
    const startPulse = (
      sv: typeof b1,
      lo: number,
      hi: number,
      ms: number
    ) => {
      sv.value = withRepeat(
        withSequence(
          withTiming(hi, {
            duration: ms,
            easing: ReEasing.inOut(ReEasing.sin),
          }),
          withTiming(lo, {
            duration: ms,
            easing: ReEasing.inOut(ReEasing.sin),
          })
        ),
        -1,
        false
      );
    };
    startPulse(b1, 0.35, 1, 340);
    startPulse(b2, 0.4, 1, 260);
    startPulse(b3, 0.3, 0.92, 400);
    return () => {
      cancelAnimation(b1);
      cancelAnimation(b2);
      cancelAnimation(b3);
    };
  }, [b1, b2, b3]);

  const s1 = useAnimatedStyle(() => ({ transform: [{ scaleY: b1.value }] }));
  const s2 = useAnimatedStyle(() => ({ transform: [{ scaleY: b2.value }] }));
  const s3 = useAnimatedStyle(() => ({ transform: [{ scaleY: b3.value }] }));

  return (
    <View style={styles.waveRow}>
      <Reanimated.View style={[styles.waveBar, s1]} />
      <Reanimated.View style={[styles.waveBar, s2]} />
      <Reanimated.View style={[styles.waveBar, s3]} />
    </View>
  );
}

function ActiveStoryBar({
  durationMs,
  paused,
  onComplete,
}: {
  durationMs: number;
  paused: boolean;
  onComplete: () => void;
}) {
  const anim = useSharedValue(0);
  const elapsedRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const fireComplete = useCallback(() => {
    elapsedRef.current = durationMs;
    startedAtRef.current = null;
    onCompleteRef.current();
  }, [durationMs]);

  useEffect(() => {
    if (paused) {
      if (startedAtRef.current !== null) {
        elapsedRef.current += Date.now() - startedAtRef.current;
        startedAtRef.current = null;
      }
      cancelAnimation(anim);
      return;
    }
    const remaining = Math.max(0, durationMs - elapsedRef.current);
    if (remaining === 0) {
      onCompleteRef.current();
      return;
    }
    startedAtRef.current = Date.now();
    anim.value = withTiming(
      1,
      { duration: remaining, easing: ReEasing.linear },
      (finished) => {
        'worklet';
        if (finished) {
          runOnJS(fireComplete)();
        }
      }
    );
    return () => {
      cancelAnimation(anim);
    };
  }, [paused, durationMs, anim, fireComplete]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: anim.value }],
  }));

  return (
    <Reanimated.View
      style={[
        styles.progressFill,
        {
          width: '100%',
          transformOrigin: 'left center',
        },
        fillStyle,
      ]}
    />
  );
}

export function StoryOverlayProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width: winWidth, height: winHeight } = useWindowDimensions();
  const rootRef = useRef<React.ComponentRef<typeof View>>(null);

  const [rootSize, setRootSize] = useState({ w: winWidth, h: winHeight });
  const rootRectRef = useRef<StoryOriginRect>({
    x: 0,
    y: 0,
    width: winWidth,
    height: winHeight,
  });

  const [session, setSession] = useState<OpenStoryParams | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [videoMounted, setVideoMounted] = useState(false);
  const [isClosingUi, setIsClosingUi] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [openNonce, setOpenNonce] = useState(0);

  const sessionRef = useRef<OpenStoryParams | null>(null);
  const indexRef = useRef(0);
  const pausedRef = useRef(false);
  const videoMountedRef = useRef(false);
  const closingRef = useRef(false);
  const pendingAfterCloseRef = useRef<(() => void) | undefined>(undefined);
  const loadedSourceIdxRef = useRef(0);
  const opIdRef = useRef(0);
  const sessionIdRef = useRef(0);
  const tileRectsRef = useRef<Record<string, StoryOriginRect | null>>({});

  sessionRef.current = session;
  indexRef.current = index;
  pausedRef.current = paused;
  videoMountedRef.current = videoMounted;

  // Root dimensions
  const rootWShared = useSharedValue(winWidth);
  const rootHShared = useSharedValue(winHeight);

  // Single-driver pure-GPU morph (0 -> 1) between from* and to* rects (zero Yoga layout passes!)
  const phase = useSharedValue(0); // 0 = opening/open, 1 = closing
  const morphT = useSharedValue(0);
  const fromLeft = useSharedValue(0);
  const fromTop = useSharedValue(0);
  const fromW = useSharedValue(winWidth);
  const fromH = useSharedValue(winHeight);
  const fromRadius = useSharedValue(0);
  const toLeft = useSharedValue(0);
  const toTop = useSharedValue(0);
  const toW = useSharedValue(winWidth);
  const toH = useSharedValue(winHeight);
  const toRadius = useSharedValue(0);

  // Pure-GPU drag transform applied during Gesture.Pan
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);
  const dragScale = useSharedValue(1);
  const dragRadius = useSharedValue(0);
  const dragBackdrop = useSharedValue(1);
  const startBackdrop = useSharedValue(1);

  // Pre-cached target tile rect on UI thread so close starts on Frame 0 with zero bridge stall
  const targetLeft = useSharedValue(0);
  const targetTop = useSharedValue(0);
  const targetW = useSharedValue(84);
  const targetH = useSharedValue(48);
  const targetRadius = useSharedValue(TILE_INNER_RADIUS);
  const hasTarget = useSharedValue(false);

  // UI-thread lifecycle guards
  const isClosing = useSharedValue(false);
  const opIdShared = useSharedValue(0);

  const player = useVideoPlayer(STREAM_VIDEOS[0], (p) => {
    p.loop = true;
    p.muted = false;
  });

  useEffect(() => {
    void Image.prefetch(CHARACTER_AVATARS, 'memory-disk').catch(() => {});
  }, []);

  const applyTargetToShared = useCallback(
    (tile: StoryOriginRect | null, root: StoryOriginRect) => {
      const t = computeInnerTileTarget(tile, root);
      targetLeft.value = t.left;
      targetTop.value = t.top;
      targetW.value = t.width;
      targetH.value = t.height;
      targetRadius.value = t.radius;
      hasTarget.value = t.valid;
      return t;
    },
    [targetLeft, targetTop, targetW, targetH, targetRadius, hasTarget]
  );

  const measureRoot = useCallback(
    (cb: (rect: StoryOriginRect) => void) => {
      const node = rootRef.current;
      if (node && typeof node.measureInWindow === 'function') {
        node.measureInWindow((x, y, width, height) => {
          if (width > 0 && height > 0) {
            cb({ x, y, width, height });
          } else {
            cb({ x: 0, y: 0, width: winWidth, height: winHeight });
          }
        });
      } else {
        cb({ x: 0, y: 0, width: winWidth, height: winHeight });
      }
    },
    [winWidth, winHeight]
  );

  const finalizeClose = useCallback(
    (opId: number) => {
      if (opId !== opIdRef.current) return;
      const after = pendingAfterCloseRef.current;
      pendingAfterCloseRef.current = undefined;
      closingRef.current = false;
      isClosing.value = false;
      setIsClosingUi(false);
      setVideoMounted(false);
      setSession(null);
      setPaused(false);
      if (after) after();
    },
    [isClosing]
  );

  const syncCloseStartFromUI = useCallback(
    (uiOp: number) => {
      if (uiOp < opIdRef.current) return;
      opIdRef.current = uiOp;
      closingRef.current = true;
      // Pause playback in place — keep TextureView mounted until finalizeClose
      // so zero React re-render or native surface teardown stalls Frame 0
      try {
        player.pause();
      } catch {
        // Ignore player state errors during close
      }
    },
    [player]
  );

  const onOpenMorphDone = useCallback((opId: number) => {
    if (opId === opIdRef.current && !closingRef.current && sessionRef.current) {
      setVideoMounted(true);
    }
  }, []);

  const startCloseMorph = useCallback(
    (opId: number, velX = 0, velY = 0) => {
      'worklet';
      cancelAnimation(morphT);
      cancelAnimation(dragX);
      cancelAnimation(dragY);
      cancelAnimation(dragScale);
      cancelAnimation(dragRadius);
      cancelAnimation(dragBackdrop);

      // Snapshot exact visual rect at the moment closing starts (0.0px shift)
      const t0 = morphT.value;
      const bL = fromLeft.value + (toLeft.value - fromLeft.value) * t0;
      const bT = fromTop.value + (toTop.value - fromTop.value) * t0;
      const bW = fromW.value + (toW.value - fromW.value) * t0;
      const bH = fromH.value + (toH.value - fromH.value) * t0;
      const bR = fromRadius.value + (toRadius.value - fromRadius.value) * t0;

      const s = dragScale.value;
      const curW = bW * s;
      const curH = bH * s;
      const curL = bL + bW / 2 + dragX.value - curW / 2;
      const curT = bT + bH / 2 + dragY.value - curH / 2;
      const curBackdrop =
        phase.value === 1
          ? startBackdrop.value * (1 - t0)
          : dragBackdrop.value * t0;

      fromLeft.value = curL;
      fromTop.value = curT;
      fromW.value = curW;
      fromH.value = curH;
      fromRadius.value = Math.max(bR, dragRadius.value);
      startBackdrop.value = curBackdrop;

      // Follow drag position + stronger fling momentum while scaling to nothing and fading out
      const rw = Math.max(1, rootWShared.value);
      const rh = Math.max(1, rootHShared.value);
      const throwSec = 0.32;
      const curCx = curL + curW / 2;
      const curCy = curT + curH / 2;
      const shiftX = Math.max(-rw * 0.7, Math.min(rw * 0.7, velX * throwSec));
      const shiftY = Math.max(-rh * 0.35, Math.min(rh * 0.85, velY * throwSec));
      toLeft.value = curCx + shiftX;
      toTop.value = curCy + shiftY;
      toW.value = 0;
      toH.value = 0;
      toRadius.value = 60;

      dragX.value = 0;
      dragY.value = 0;
      dragScale.value = 1;
      dragRadius.value = 0;
      dragBackdrop.value = 1;
      phase.value = 1;
      morphT.value = 0;
      morphT.value = withTiming(
        1,
        {
          duration: 320,
          easing: ReEasing.out(ReEasing.cubic),
        },
        (finished) => {
          'worklet';
          if (finished) {
            runOnJS(finalizeClose)(opId);
          }
        }
      );
    },
    [
      phase,
      morphT,
      fromLeft,
      fromTop,
      fromW,
      fromH,
      fromRadius,
      toLeft,
      toTop,
      toW,
      toH,
      toRadius,
      dragX,
      dragY,
      dragScale,
      dragRadius,
      dragBackdrop,
      startBackdrop,
      hasTarget,
      targetLeft,
      targetTop,
      targetW,
      targetH,
      finalizeClose,
    ]
  );

  const triggerClose = useCallback(
    (afterClose?: () => void) => {
      if (closingRef.current || !sessionRef.current) return;
      const myOp = ++opIdRef.current;
      opIdShared.value = myOp;
      closingRef.current = true;
      isClosing.value = true;
      pendingAfterCloseRef.current = afterClose;
      // Pause playback in place — defer React state resets & TextureView unmount until finalizeClose
      try {
        player.pause();
      } catch {
        // Ignore player state errors during close
      }
      startCloseMorph(myOp);
    },
    [opIdShared, isClosing, player, startCloseMorph]
  );

  const openStory = useCallback(
    (params: OpenStoryParams) => {
      if (params.items.length === 0) return;
      const myOp = ++opIdRef.current;
      opIdShared.value = myOp;
      const mySessionId = ++sessionIdRef.current;

      closingRef.current = false;
      isClosing.value = false;
      setIsClosingUi(false);
      pendingAfterCloseRef.current = undefined;
      setVideoMounted(false);

      // Use cached rootRect synchronously for zero-wait Frame 0 open
      const rootRect =
        rootRectRef.current.width > 0 && rootRectRef.current.height > 0
          ? rootRectRef.current
          : { x: 0, y: 0, width: winWidth, height: winHeight };

      rootWShared.value = rootRect.width;
      rootHShared.value = rootRect.height;

      cancelAnimation(morphT);
      cancelAnimation(dragX);
      cancelAnimation(dragY);
      cancelAnimation(dragScale);
      cancelAnimation(dragRadius);
      cancelAnimation(dragBackdrop);

      const clampedIdx = Math.max(
        0,
        Math.min(params.initialIndex, params.items.length - 1)
      );
      const initialSlug = params.items[clampedIdx].club.slug;
      tileRectsRef.current = { [initialSlug]: params.origin };

      const target = applyTargetToShared(params.origin, rootRect);

      dragX.value = 0;
      dragY.value = 0;
      dragScale.value = 1;
      dragRadius.value = 0;
      dragBackdrop.value = 1;
      startBackdrop.value = 1;

      if (target.valid) {
        fromLeft.value = target.left;
        fromTop.value = target.top;
        fromW.value = target.width;
        fromH.value = target.height;
        fromRadius.value = 112;
      } else {
        const sw = rootRect.width * 0.9;
        const sh = rootRect.height * 0.9;
        fromLeft.value = (rootRect.width - sw) / 2;
        fromTop.value = (rootRect.height - sh) / 2 + 24;
        fromW.value = sw;
        fromH.value = sh;
        fromRadius.value = 28;
      }
      toLeft.value = 0;
      toTop.value = 0;
      toW.value = rootRect.width;
      toH.value = rootRect.height;
      toRadius.value = 0;
      phase.value = 0;
      morphT.value = 0;

      setSession(params);
      setIndex(clampedIdx);
      setPaused(false);
      setLogoFailed(false);
      setOpenNonce((n) => n + 1);

      if (params.getOriginForSlug) {
        params.items.forEach((it, i) => {
          if (i === clampedIdx) return;
          const slug = it.club.slug;
          params.getOriginForSlug?.(slug, (rect) => {
            if (sessionIdRef.current !== mySessionId) return;
            tileRectsRef.current[slug] = rect;
            const activeSlug =
              sessionRef.current?.items[indexRef.current]?.club.slug;
            if (activeSlug === slug) {
              applyTargetToShared(rect, rootRectRef.current);
            }
          });
        });
      }
      void myOp;
    },
    [
      opIdShared,
      isClosing,
      winWidth,
      winHeight,
      rootWShared,
      rootHShared,
      phase,
      morphT,
      fromLeft,
      fromTop,
      fromW,
      fromH,
      fromRadius,
      toLeft,
      toTop,
      toW,
      toH,
      toRadius,
      dragX,
      dragY,
      dragScale,
      dragRadius,
      dragBackdrop,
      startBackdrop,
      applyTargetToShared,
    ]
  );

  // Fire single UI-thread GPU morph synchronously after commit (zero passive-effect delay)
  useLayoutEffect(() => {
    if (openNonce === 0 || !session) return;
    const myOp = opIdRef.current;
    morphT.value = withTiming(
      1,
      {
        duration: 280,
        easing: ReEasing.bezier(0.22, 1, 0.36, 1),
      },
      (finished) => {
        'worklet';
        if (finished) {
          runOnJS(onOpenMorphDone)(myOp);
        }
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNonce]);

  // Keep pre-cached UI target tile synced when switching between clubs
  useEffect(() => {
    if (!session) return;
    const slug = session.items[index]?.club.slug;
    if (!slug) return;
    if (slug in tileRectsRef.current) {
      applyTargetToShared(tileRectsRef.current[slug], rootRectRef.current);
      return;
    }
    if (session.getOriginForSlug) {
      const mySessionId = sessionIdRef.current;
      session.getOriginForSlug(slug, (rect) => {
        if (sessionIdRef.current !== mySessionId) return;
        tileRectsRef.current[slug] = rect;
        if (indexRef.current === index) {
          applyTargetToShared(rect, rootRectRef.current);
        }
      });
    }
  }, [index, session, applyTargetToShared]);

  const closeStory = useCallback(() => {
    triggerClose();
  }, [triggerClose]);

  // Android hardware back closes the story overlay cleanly
  useEffect(() => {
    if (!session) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      triggerClose();
      return true;
    });
    return () => sub.remove();
  }, [session, triggerClose]);

  // Only swap video source when the target clip index actually changes (prevents frame-0 stall)
  useEffect(() => {
    if (!session) return;
    const targetIdx = index % STREAM_VIDEOS.length;
    if (targetIdx === loadedSourceIdxRef.current) return;
    loadedSourceIdxRef.current = targetIdx;
    try {
      void player.replaceAsync(STREAM_VIDEOS[targetIdx]).then(() => {
        if (
          sessionRef.current &&
          videoMountedRef.current &&
          !pausedRef.current &&
          !closingRef.current
        ) {
          player.play();
        }
      });
    } catch {
      // Ignore player swap errors during unmount
    }
  }, [index, session, player]);

  useEffect(() => {
    try {
      if (session && videoMounted && !paused && !closingRef.current) {
        player.play();
      } else {
        player.pause();
      }
    } catch {
      // Ignore player state errors during unmount
    }
  }, [session, videoMounted, paused, player]);

  useEffect(() => {
    setLogoFailed(false);
  }, [index]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY(10)
        .onUpdate((e) => {
          if (isClosing.value) return;
          const dy = Math.max(0, e.translationY);
          const dx = e.translationX * 0.78;
          const p = Math.min(1, dy / 300);
          dragX.value = dx;
          dragY.value = dy;
          dragScale.value = interpolate(
            p,
            [0, 1],
            [1, 0.68],
            Extrapolation.CLAMP
          );
          dragRadius.value = interpolate(
            p,
            [0, 0.25],
            [0, 28],
            Extrapolation.CLAMP
          );
          dragBackdrop.value = interpolate(
            p,
            [0, 1],
            [1, 0.14],
            Extrapolation.CLAMP
          );
        })
        .onEnd((e) => {
          if (isClosing.value) return;
          if (e.translationY > 100 || e.velocityY > 600) {
            isClosing.value = true;
            const nextOp = opIdShared.value + 1;
            opIdShared.value = nextOp;
            runOnJS(syncCloseStartFromUI)(nextOp);
            const isFlick =
              Math.hypot(e.velocityX, e.velocityY) > 650 ||
              Math.abs(e.velocityX) > 450 ||
              e.velocityY > 650;
            if (isFlick) {
              startCloseMorph(nextOp, e.velocityX * 0.85, Math.max(e.velocityY, 320));
            } else {
              // Gentle drop: shrink & fade out right on the spot where it was released
              startCloseMorph(nextOp, 0, 0);
            }
          } else {
            const snapSpring = { damping: 26, stiffness: 280 };
            dragX.value = withSpring(0, snapSpring);
            dragY.value = withSpring(0, snapSpring);
            dragScale.value = withSpring(1, snapSpring);
            dragRadius.value = withTiming(0, { duration: 180 });
            dragBackdrop.value = withTiming(1, { duration: 180 });
          }
        }),
    [
      isClosing,
      opIdShared,
      dragX,
      dragY,
      dragScale,
      dragRadius,
      dragBackdrop,
      syncCloseStartFromUI,
      startCloseMorph,
    ]
  );

  const backdropStyle = useAnimatedStyle(() => {
    const t = morphT.value;
    const opacity =
      phase.value === 1 ? 0 : dragBackdrop.value * t;
    return { opacity };
  });

  const chromeStyle = useAnimatedStyle(() => {
    if (phase.value === 1) return { opacity: 0 };
    return {
      opacity: interpolate(dragY.value, [0, 56], [1, 0], Extrapolation.CLAMP),
    };
  });

  const clipBoxStyle = useAnimatedStyle(() => {
    const rw = Math.max(1, rootWShared.value);
    const rh = Math.max(1, rootHShared.value);
    const t = morphT.value;

    const l = fromLeft.value + (toLeft.value - fromLeft.value) * t;
    const top = fromTop.value + (toTop.value - fromTop.value) * t;
    const w = fromW.value + (toW.value - fromW.value) * t;
    const h = fromH.value + (toH.value - fromH.value) * t;

    const sx = Math.max(0.01, w / rw);
    const sy = Math.max(0.01, h / rh);
    const tx = l + w / 2 - rw / 2 + dragX.value;
    const ty = top + h / 2 - rh / 2 + dragY.value;

    const isClose = phase.value === 1;
    const opacity = isClose
      ? interpolate(t, [0, 1], [1, 0], Extrapolation.CLAMP)
      : hasTarget.value
        ? 1
        : interpolate(t, [0, 0.3], [0, 1], Extrapolation.CLAMP);

    const baseR = fromRadius.value + (toRadius.value - fromRadius.value) * t;
    // During close only videoStage (which already has static borderRadius: 20) is visible —
    // skipping per-frame clip-path borderRadius eliminates Skia mask thrash
    const borderRadius = isClose ? 0 : Math.max(baseR, dragRadius.value);

    return {
      opacity,
      borderRadius,
      transform: [
        { translateX: tx },
        { translateY: ty },
        { scaleX: sx * dragScale.value },
        { scaleY: sy * dragScale.value },
      ],
    };
  });

  const innerContentStyle = useAnimatedStyle(() => {
    const isClose = phase.value === 1;
    if (isClose) {
      return {
        opacity: 1,
        transform: [{ scaleX: 1 }, { scaleY: 1 }],
      };
    }

    const rw = Math.max(1, rootWShared.value);
    const rh = Math.max(1, rootHShared.value);
    const t = morphT.value;

    const w = fromW.value + (toW.value - fromW.value) * t;
    const h = fromH.value + (toH.value - fromH.value) * t;
    const sx = Math.max(0.01, w / rw);
    const sy = Math.max(0.01, h / rh);
    const uniform = Math.max(sx, sy);

    const opacity = !hasTarget.value
      ? 1
      : interpolate(t, [0.1, 0.62], [0, 1], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [
        { scaleX: uniform / sx },
        { scaleY: uniform / sy },
      ],
    };
  });

  const coverOverlayStyle = useAnimatedStyle(() => {
    const rw = Math.max(1, rootWShared.value);
    const rh = Math.max(1, rootHShared.value);
    const t = morphT.value;

    const w = fromW.value + (toW.value - fromW.value) * t;
    const h = fromH.value + (toH.value - fromH.value) * t;
    const sx = Math.max(0.01, w / rw);
    const sy = Math.max(0.01, h / rh);
    const coverScale = Math.max(sx, sy);
    const cSx = coverScale / sx;
    const cSy = coverScale / sy;
    // Pin top edge of cover art so it matches contentPosition="top" inside the tile
    const topPinY = (rh * (cSy - 1)) / 2;

    const isClose = phase.value === 1;
    const opacity =
      !hasTarget.value || isClose
        ? 0
        : interpolate(t, [0.12, 0.65], [1, 0], Extrapolation.CLAMP);

    return {
      opacity,
      transform: [
        { translateY: topPinY },
        { scaleX: cSx },
        { scaleY: cSy },
      ],
    };
  });

  const current = session ? session.items[index] ?? session.items[0] : null;
  const club = current?.club ?? null;
  const logoUrl = club ? getTitleLogoUrl(club.currentShow) : null;

  const audience = useMemo(() => {
    if (!club) return [];
    const roster = club.members.map((m) => ({
      ...m,
      firstName: m.handle.split('_')[0],
    }));
    const extraHandles = [
      { handle: 'sora_k', color: '#4A1D3F', initials: 'SK' },
      { handle: 'haru_t', color: '#1E443B', initials: 'HT' },
      { handle: 'nina_m', color: '#3B285C', initials: 'NM' },
      { handle: 'toma_r', color: '#543318', initials: 'TR' },
      { handle: 'kuro_s', color: '#1F3A5F', initials: 'KS' },
      { handle: 'mei_n', color: '#4A1D3F', initials: 'MN' },
    ];
    const combined = [
      ...roster,
      ...extraHandles.map((ex) => ({
        ...ex,
        role: 'member' as const,
        onPace: true,
        progressEp: 4,
        firstName: ex.handle.split('_')[0],
      })),
    ];
    const seen = new Set<string>();
    const unique = combined.filter((p) => {
      if (seen.has(p.handle)) return false;
      seen.add(p.handle);
      return true;
    });
    return unique.slice(0, 9).map((p, idx) => ({
      ...p,
      coverUrl: CHARACTER_AVATARS[(idx + index) % CHARACTER_AVATARS.length],
    }));
  }, [club, index]);

  const goPrev = useCallback(() => {
    if (indexRef.current > 0) setIndex((prev) => prev - 1);
  }, []);

  const goNext = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    if (indexRef.current < s.items.length - 1) {
      setIndex((prev) => prev + 1);
    } else {
      triggerClose();
    }
  }, [triggerClose]);

  const ctxValue = useMemo(
    () => ({ openStory, closeStory }),
    [openStory, closeStory]
  );

  return (
    <StoryOverlayContext.Provider value={ctxValue}>
      <View
        ref={rootRef}
        collapsable={false}
        style={styles.providerRoot}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 0 && height > 0) {
            rootRectRef.current = {
              ...rootRectRef.current,
              width,
              height,
            };
            rootWShared.value = width;
            rootHShared.value = height;
            setRootSize((prev) =>
              prev.w === width && prev.h === height
                ? prev
                : { w: width, h: height }
            );
            measureRoot((measured) => {
              rootRectRef.current = measured;
              rootWShared.value = measured.width;
              rootHShared.value = measured.height;
            });
          }
        }}
      >
        {children}

        {session && club && current ? (
          <View
            style={styles.overlayContainer}
            pointerEvents={isClosingUi ? 'none' : 'auto'}
          >
            {/* Sibling backdrop scrim — never fades the card itself */}
            <Reanimated.View
              pointerEvents="none"
              style={[styles.backdrop, backdropStyle]}
            />

            <GestureDetector gesture={panGesture}>
              <Reanimated.View
                style={[
                  styles.clipBox,
                  { width: rootSize.w, height: rootSize.h },
                  clipBoxStyle,
                ]}
              >
                <Reanimated.View
                  style={[
                    styles.innerContent,
                    { width: rootSize.w, height: rootSize.h },
                    innerContentStyle,
                  ]}
                >
                  <View
                    style={[
                      styles.safe,
                      {
                        paddingTop: insets.top,
                        paddingBottom: insets.bottom,
                      },
                    ]}
                  >
                    <Reanimated.View
                      renderToHardwareTextureAndroid
                      style={[{ gap: 12 }, chromeStyle]}
                    >
                      {/* Instagram-style segmented story progress bars */}
                      <View style={styles.progressRow}>
                      {session.items.map((it, i) => (
                        <View key={it.club.slug} style={styles.progressTrack}>
                          {i < index ? (
                            <View
                              style={[styles.progressFill, { width: '100%' }]}
                            />
                          ) : i === index ? (
                            <ActiveStoryBar
                              key={`bar-${openNonce}-${index}`}
                              durationMs={STORY_DURATION_MS}
                              paused={paused || !videoMounted}
                              onComplete={goNext}
                            />
                          ) : null}
                        </View>
                      ))}
                    </View>

                    {/* Story Header: club name left, live meta right */}
                    <View style={styles.header}>
                      <Text style={styles.clubName} numberOfLines={1}>
                        {club.name}
                      </Text>
                      <Text style={styles.clubMeta} numberOfLines={1}>
                        {club.liveNow ? (
                          <Text style={styles.clubMetaLive}>LIVE</Text>
                        ) : null}
                        {club.liveNow ? ' · ' : ''}
                        {club.memberCount} in room
                      </Text>
                    </View>
                    </Reanimated.View>

                    {/* Upper: True 16:9 Playing Video Stage (pure, unobstructed) */}
                    <View style={styles.videoStage}>
                      {/* Zero-flash poster frame behind decoded video */}
                      <Image
                        source={
                          current.coverUrl
                            ? { uri: current.coverUrl }
                            : HERO_IMAGE
                        }
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                      />
                      {videoMounted ? (
                        <VideoView
                          player={player}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                          nativeControls={false}
                          surfaceType="textureView"
                        />
                      ) : null}
                    </View>

                    {/* Full-body Instagram Story tap zones (left = prev, center = pause, right = next) */}
                    <View
                      style={styles.fullBodyTapLayer}
                      pointerEvents="box-none"
                    >
                      <View style={styles.tapZones}>
                        <Pressable
                          style={styles.tapSide}
                          onPress={goPrev}
                          accessibilityLabel="Previous club"
                        />
                        <Pressable
                          style={styles.tapCenter}
                          onPress={() => setPaused((p) => !p)}
                          accessibilityLabel={paused ? 'Resume' : 'Pause'}
                        />
                        <Pressable
                          style={styles.tapSide}
                          onPress={goNext}
                          accessibilityLabel="Next club"
                        />
                      </View>
                    </View>

                    <Reanimated.View
                      renderToHardwareTextureAndroid
                      style={[{ flex: 1, gap: 12 }, chromeStyle]}
                    >
                    {/* Centered Title Logo Band demarcating video & meet grid */}
                    <View style={styles.logoDivider}>
                      {logoUrl && !logoFailed ? (
                        <Image
                          source={{ uri: logoUrl }}
                          style={{ width: '86%', height: 82 }}
                          contentFit="contain"
                          contentPosition="center"
                          cachePolicy="memory-disk"
                          onError={() => setLogoFailed(true)}
                        />
                      ) : (
                        <Text style={styles.showFallback} numberOfLines={1}>
                          {club.currentShow}
                        </Text>
                      )}
                    </View>

                    {/* Lower: Clean 3-column squircle member grid (no featured speakers) */}
                    <View style={styles.meetSection}>
                      <View style={styles.audienceGrid}>
                        {(club.memberCount > 9
                          ? audience.slice(0, 8)
                          : audience
                        ).map((person, i) => {
                          const isSpeaking = i === 1 && !paused;
                          return (
                            <View
                              key={person.handle}
                              style={styles.audienceItem}
                            >
                              <View style={styles.audienceAvatarWrap}>
                                <View
                                  style={[
                                    styles.audienceAvatar,
                                    isSpeaking && styles.audienceAvatarSpeaking,
                                  ]}
                                >
                                  {person.coverUrl ? (
                                    <Image
                                      source={{ uri: person.coverUrl }}
                                      style={StyleSheet.absoluteFill}
                                      contentFit="cover"
                                      contentPosition="top"
                                      cachePolicy="memory-disk"
                                    />
                                  ) : (
                                    <LinearGradient
                                      colors={[person.color, '#16161A']}
                                      start={{ x: 0, y: 0 }}
                                      end={{ x: 1, y: 1 }}
                                      style={StyleSheet.absoluteFill}
                                    />
                                  )}
                                </View>
                                {isSpeaking ? (
                                  <View style={styles.handBubble}>
                                    <SpeakingBars />
                                  </View>
                                ) : null}
                              </View>
                              <Text
                                style={styles.audienceName}
                                numberOfLines={1}
                              >
                                {person.firstName}
                              </Text>
                            </View>
                          );
                        })}

                        {club.memberCount > 9 ? (
                          <View style={styles.audienceItem}>
                            <View style={styles.moreAvatar}>
                              <View style={styles.moreCollage}>
                                {[0, 1, 2, 3].map((k) => (
                                  <Image
                                    key={k}
                                    source={{
                                      uri: CHARACTER_AVATARS[
                                        (k + index + 3) %
                                          CHARACTER_AVATARS.length
                                      ],
                                    }}
                                    style={styles.moreMiniTile}
                                    contentFit="cover"
                                    contentPosition="top"
                                    cachePolicy="memory-disk"
                                  />
                                ))}
                              </View>
                              <View style={styles.moreScrim} />
                              <Text style={styles.moreCount}>
                                +{club.memberCount - 8}
                              </Text>
                            </View>
                            <Text style={styles.audienceName} numberOfLines={1}>
                              others
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>

                    {/* Single clean bottom CTA */}
                    <View style={styles.controlsBar}>
                      <SpringPressable
                        onPress={() => {
                          const slug = club.slug;
                          triggerClose(() => router.push(`/clubs/${slug}`));
                        }}
                        style={styles.joinBtn}
                      >
                        <Text style={styles.joinBtnText}>Open Club</Text>
                      </SpringPressable>
                    </View>
                    </Reanimated.View>
                  </View>
                </Reanimated.View>

                <Reanimated.View
                  pointerEvents="none"
                  style={[styles.coverOverlay, coverOverlayStyle]}
                >
                  {current.coverUrl ? (
                    <Image
                      source={{ uri: current.coverUrl }}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                      contentPosition="top"
                      cachePolicy="memory-disk"
                    />
                  ) : index === 0 ? (
                    <Image
                      source={HERO_IMAGE}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={[club.accentColor, '#121216']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                </Reanimated.View>
              </Reanimated.View>
            </GestureDetector>
          </View>
        ) : null}
      </View>
    </StoryOverlayContext.Provider>
  );
}

const styles = StyleSheet.create({
  providerRoot: {
    flex: 1,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
  },
  clipBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    borderCurve: 'continuous',
  },
  innerContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    backgroundColor: 'transparent',
  },
  coverOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 25,
    backgroundColor: '#141416',
  },
  safe: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    paddingTop: 12,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.20)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.ink,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 2,
  },
  clubName: {
    flex: 1,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
  },
  clubMeta: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  clubMetaLive: {
    color: colors.coral,
    fontWeight: fontWeights.medium,
  },
  videoStage: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 20,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#141416',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  fullBodyTapLayer: {
    position: 'absolute',
    top: 86,
    bottom: 84,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  tapZones: {
    flex: 1,
    flexDirection: 'row',
  },
  tapSide: {
    flex: 1,
  },
  tapCenter: {
    flex: 1.4,
  },
  logoDivider: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 18,
    paddingBottom: 10,
  },
  showFallback: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  meetSection: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  audienceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 22,
    paddingHorizontal: 8,
  },
  audienceItem: {
    width: '31%',
    alignItems: 'center',
    gap: 7,
  },
  audienceAvatarWrap: {
    position: 'relative',
  },
  audienceAvatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#18181C',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  audienceAvatarSpeaking: {
    borderColor: colors.ink,
  },
  handBubble: {
    position: 'absolute',
    top: -4,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.2,
    height: 12,
  },
  waveBar: {
    width: 2.4,
    height: 12,
    borderRadius: 1.5,
    backgroundColor: colors.inkOnLight,
  },
  audienceName: {
    color: 'rgba(255,255,255,0.86)',
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
    textTransform: 'capitalize',
  },
  moreAvatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1C1C1E',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  moreCollage: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  moreMiniTile: {
    width: '50%',
    height: '50%',
  },
  moreScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10, 10, 14, 0.56)',
  },
  moreCount: {
    color: colors.ink,
    fontSize: 19,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.2,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    zIndex: 2,
  },
  controlsBar: {
    paddingTop: 6,
    paddingBottom: 16,
  },
  joinBtn: {
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinBtnText: {
    color: colors.inkOnLight,
    fontSize: 15,
    fontWeight: fontWeights.semibold,
  },
});
