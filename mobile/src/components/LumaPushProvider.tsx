import { LinearGradient } from 'expo-linear-gradient';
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
  AccessibilityInfo,
  BackHandler,
  Keyboard,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import Reanimated, {
  Easing,
  cancelAnimation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface LumaBottomMeta {
  placeholder?: string;
  ctaLabel?: string;
  ctaIcon?: React.ReactNode;
}

export interface LumaPushOptions {
  /** Subtle two- or three-stop background gradient inspired by Luma's tinted modals */
  gradient?: [string, string, ...string[]];
  /** Kept optional for call-site compatibility */
  bottomMeta?: LumaBottomMeta;
}

interface LumaContextValue {
  openLuma: (content: React.ReactNode, options?: LumaPushOptions) => void;
  closeLuma: (afterClose?: () => void) => void;
  isOpen: boolean;
}

const LumaPushContext = createContext<LumaContextValue | null>(null);

const DEFAULT_GRADIENT: [string, string, string] = [
  '#1C2526',
  '#111417',
  '#0A0A0C',
];

export function useLumaPush(): LumaContextValue {
  const ctx = useContext(LumaPushContext);
  if (!ctx) {
    throw new Error('useLumaPush must be used inside LumaPushProvider');
  }
  return ctx;
}

export function LumaPushProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { height: winHeight } = useWindowDimensions();
  const [containerHeight, setContainerHeight] = useState(0);
  // Measure actual root layout height so Android edge-to-edge modals travel 100% off-screen with zero pop
  const sheetHeight = Math.max(containerHeight || winHeight, 640);
  const baseOffsetY = Math.max(insets.top * 0.25, 4);

  const [content, setContent] = useState<React.ReactNode>(null);
  const [gradient, setGradient] = useState<[string, string, ...string[]]>(
    DEFAULT_GRADIENT
  );
  const [visible, setVisible] = useState(false);
  const [openNonce, setOpenNonce] = useState(0);

  // 0 = base screen full-size, 1 = sheet slid up from bottom with base scaled down
  const progress = useSharedValue(0);
  const sheetHeightShared = useSharedValue(sheetHeight);
  const baseOffsetYShared = useSharedValue(baseOffsetY);
  const opIdRef = useRef(0);
  const visibleRef = useRef(false);
  const pendingAfterCloseRef = useRef<(() => void) | undefined>(undefined);
  const reduceMotionRef = useRef(false);

  visibleRef.current = visible;
  sheetHeightShared.value = sheetHeight;
  baseOffsetYShared.value = baseOffsetY;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((val) => {
        reduceMotionRef.current = val;
      })
      .catch(() => {});
  }, []);

  const finishClose = useCallback((myOp: number) => {
    if (opIdRef.current !== myOp) return;
    const after = pendingAfterCloseRef.current;
    pendingAfterCloseRef.current = undefined;
    visibleRef.current = false;
    setVisible(false);
    setContent(null);
    after?.();
  }, []);

  const openLuma = useCallback(
    (node: React.ReactNode, options?: LumaPushOptions) => {
      cancelAnimation(progress);
      Keyboard.dismiss();
      ++opIdRef.current;
      pendingAfterCloseRef.current = undefined;
      const alreadyVisible = visibleRef.current;

      if (!alreadyVisible) {
        progress.value = 0;
      }

      setContent(node);
      setGradient(options?.gradient ?? DEFAULT_GRADIENT);
      setVisible(true);
      visibleRef.current = true;
      setOpenNonce((n) => n + 1);
    },
    [progress]
  );

  // Start the slide-up animation synchronously after commit so Frame 0 never skips
  useLayoutEffect(() => {
    if (openNonce === 0 || !visible) return;
    if (reduceMotionRef.current) {
      progress.value = 1;
      return;
    }
    progress.value = withTiming(1, {
      duration: 280,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openNonce]);

  const closeLuma = useCallback(
    (afterClose?: () => void) => {
      if (!visibleRef.current) return;
      cancelAnimation(progress);
      Keyboard.dismiss();
      const myOp = ++opIdRef.current;
      pendingAfterCloseRef.current = afterClose;

      if (reduceMotionRef.current) {
        progress.value = 0;
        finishClose(myOp);
        return;
      }

      progress.value = withTiming(
        0,
        {
          duration: 360,
          easing: Easing.bezier(0.32, 0.72, 0, 1),
        },
        (finished) => {
          'worklet';
          if (finished) {
            runOnJS(finishClose)(myOp);
          }
        }
      );
    },
    [progress, finishClose]
  );

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeLuma();
      return true;
    });
    return () => sub.remove();
  }, [visible, closeLuma]);

  const baseLayerStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      transform: [
        { scale: interpolate(p, [0, 1], [1, 0.94]) },
        { translateY: interpolate(p, [0, 1], [0, baseOffsetYShared.value]) },
      ],
    };
  });

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [0, 0.42]),
  }));

  const sheetLayerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [sheetHeightShared.value + 48, 0]
        ),
      },
    ],
  }));

  const ctx = useMemo(
    () => ({ openLuma, closeLuma, isOpen: visible }),
    [openLuma, closeLuma, visible]
  );

  return (
    <LumaPushContext.Provider value={ctx}>
      <View
        style={styles.root}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h > 0 && h !== containerHeight) setContainerHeight(h);
        }}
      >
        {/* Main App Content — stays in place, scales down with depth scrim over dark canvas */}
        <Reanimated.View
          pointerEvents={visible ? 'none' : 'auto'}
          style={[styles.layer, baseLayerStyle]}
        >
          {children}
          {visible ? (
            <Reanimated.View
              style={[styles.scrim, scrimStyle]}
              pointerEvents="none"
            />
          ) : null}
        </Reanimated.View>

        {/* Modal Sheet slides UP from below */}
        {visible ? (
          <Reanimated.View style={[styles.sheetLayer, sheetLayerStyle]}>
            <LinearGradient
              colors={gradient}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {content}
          </Reanimated.View>
        ) : null}
      </View>
    </LumaPushContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  layer: {
    flex: 1,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
    zIndex: 40,
  },
  sheetLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
    backgroundColor: '#111417',
    zIndex: 50,
  },
});
