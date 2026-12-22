import { useSegments } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Reanimated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HankoSeal } from '@/components/BrandMark';
import { CheckIcon, CloseIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { useOtaUpdate } from '@/store/UpdateContext';
import { colors, fontWeights, radii } from '@/theme/tokens';

const DOTS_SEQ = ['.', '..', '...', '..'];

function CoralSpinner({ size = 14 }: { size?: number }) {
  const spin = useSharedValue(0);

  useEffect(() => {
    spin.value = withRepeat(
      withTiming(360, { duration: 680, easing: Easing.linear }),
      -1,
      false
    );
    return () => cancelAnimation(spin);
  }, [spin]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin.value}deg` }],
  }));

  return (
    <Reanimated.View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: 'rgba(255,255,255,0.22)',
          borderTopColor: colors.coral,
        },
        spinStyle,
      ]}
    />
  );
}

export function OtaUpdateOverlay({
  onlyOutsideTabs = false,
}: {
  onlyOutsideTabs?: boolean;
}) {
  const segments = useSegments();
  const inTabs = segments[0] === '(tabs)';
  const insets = useSafeAreaInsets();
  const {
    status,
    progress,
    statusNote,
    errorMessage,
    startDownload,
    applyUpdate,
    checkForUpdate,
    minimizeToast,
    dismissOverlay,
  } = useOtaUpdate();

  const shouldShow = status !== 'idle' && status !== 'closed';
  const [rendered, setRendered] = useState(shouldShow);
  const [displayStatus, setDisplayStatus] = useState(status);
  const [dotIdx, setDotIdx] = useState(2);
  const [reduceMotion, setReduceMotion] = useState(false);

  const prevShouldShowRef = useRef(false);
  const exitOpIdRef = useRef(0);
  const swapOpIdRef = useRef(0);

  const slideAnim = useSharedValue(shouldShow ? 0 : 32);
  const scaleAnim = useSharedValue(shouldShow ? 1 : 0.74);
  const opacityAnim = useSharedValue(shouldShow ? 1 : 0);
  const contentOpacity = useSharedValue(1);
  const contentY = useSharedValue(0);
  const progressShared = useSharedValue(Math.max(0, Math.min(1, progress)));

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  const finishExit = useCallback((myOp: number) => {
    if (exitOpIdRef.current !== myOp) return;
    setRendered(false);
  }, []);

  // Enter / exit toast behind the floating dock
  useEffect(() => {
    const wasShown = prevShouldShowRef.current;
    prevShouldShowRef.current = shouldShow;

    if (shouldShow && !wasShown) {
      const myOp = ++exitOpIdRef.current;
      ++swapOpIdRef.current;
      setDisplayStatus(status);
      setRendered(true);
      cancelAnimation(contentOpacity);
      cancelAnimation(contentY);
      contentOpacity.value = 1;
      contentY.value = 0;

      cancelAnimation(slideAnim);
      cancelAnimation(scaleAnim);
      cancelAnimation(opacityAnim);

      if (reduceMotion) {
        slideAnim.value = 0;
        scaleAnim.value = 1;
        opacityAnim.value = withTiming(1, { duration: 180 });
      } else {
        const enterEase = Easing.bezier(0.22, 1, 0.36, 1);
        slideAnim.value = 32;
        scaleAnim.value = 0.74;
        opacityAnim.value = 0;
        slideAnim.value = withTiming(0, { duration: 300, easing: enterEase });
        scaleAnim.value = withTiming(1, { duration: 300, easing: enterEase });
        opacityAnim.value = withTiming(1, { duration: 175, easing: enterEase });
      }
      void myOp;
      return;
    }

    if (!shouldShow && wasShown) {
      const myOp = ++exitOpIdRef.current;
      const exitEase = Easing.bezier(0.4, 0, 1, 1);
      cancelAnimation(slideAnim);
      cancelAnimation(scaleAnim);
      cancelAnimation(opacityAnim);

      slideAnim.value = withTiming(reduceMotion ? 0 : 30, {
        duration: 210,
        easing: exitEase,
      });
      scaleAnim.value = withTiming(reduceMotion ? 1 : 0.72, {
        duration: 210,
        easing: exitEase,
      });
      // Opacity finishes in half the time (105ms vs 210ms move) so it never overlaps the nav bar
      opacityAnim.value = withTiming(
        0,
        { duration: 105, easing: exitEase },
        (finished) => {
          'worklet';
          if (finished) {
            runOnJS(finishExit)(myOp);
          }
        }
      );
    }
  }, [
    shouldShow,
    status,
    reduceMotion,
    slideAnim,
    scaleAnim,
    opacityAnim,
    contentOpacity,
    contentY,
    finishExit,
  ]);

  const applyStatusSwap = useCallback(
    (myOp: number, nextStatus: typeof status) => {
      if (swapOpIdRef.current !== myOp) return;
      setDisplayStatus(nextStatus);
      contentY.value = 2;
      const inEase = Easing.bezier(0.22, 1, 0.36, 1);
      contentOpacity.value = withTiming(1, { duration: 130, easing: inEase });
      contentY.value = withTiming(0, { duration: 130, easing: inEase });
    },
    [contentOpacity, contentY]
  );

  // Smooth sequential cross-fade between visible states on GPU (zero LayoutAnimation)
  useEffect(() => {
    if (!shouldShow || !rendered || status === displayStatus) return;

    const myOp = ++swapOpIdRef.current;
    if (reduceMotion) {
      setDisplayStatus(status);
      contentOpacity.value = 1;
      contentY.value = 0;
      return;
    }

    const outEase = Easing.bezier(0.4, 0, 1, 1);
    cancelAnimation(contentOpacity);
    cancelAnimation(contentY);
    contentY.value = withTiming(-2, { duration: 70, easing: outEase });
    contentOpacity.value = withTiming(
      0,
      { duration: 70, easing: outEase },
      (finished) => {
        'worklet';
        if (finished) {
          runOnJS(applyStatusSwap)(myOp, status);
        }
      }
    );
  }, [
    status,
    displayStatus,
    shouldShow,
    rendered,
    reduceMotion,
    contentOpacity,
    contentY,
    applyStatusSwap,
  ]);

  useEffect(() => {
    progressShared.value = withTiming(Math.max(0, Math.min(1, progress)), {
      duration: 60,
      easing: Easing.linear,
    });
  }, [progress, progressShared]);

  useEffect(() => {
    if (displayStatus !== 'downloading') return;
    const t = setInterval(() => {
      setDotIdx((i) => (i + 1) % DOTS_SEQ.length);
    }, 360);
    return () => clearInterval(t);
  }, [displayStatus]);

  const wrapStyle = useAnimatedStyle(() => ({
    opacity: opacityAnim.value,
    transform: [
      { translateY: slideAnim.value },
      { scale: scaleAnim.value },
    ],
  }));

  const innerStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentY.value }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: progressShared.value }],
  }));

  if (!rendered) return null;
  if (onlyOutsideTabs && inTabs) return null;

  const pct = Math.round(Math.max(0, Math.min(1, progress)) * 100);
  const bottomOffset = Math.max(insets.bottom, 12) + 70;

  return (
    <View style={styles.layer} pointerEvents="box-none">
      <Reanimated.View
        style={[styles.wrap, { bottom: bottomOffset }, wrapStyle]}
        pointerEvents="box-none"
      >
        <View style={styles.toast}>
          <View style={styles.tint} />

          <Reanimated.View style={[styles.inner, innerStyle]}>
            {displayStatus === 'checking' ? (
              <View style={styles.row}>
                <CoralSpinner size={14} />
                <Text style={styles.title}>Checking…</Text>
              </View>
            ) : null}

            {displayStatus === 'available' ? (
              <View style={styles.row}>
                <HankoSeal size={24} />
                <Text style={[styles.title, styles.flex]} numberOfLines={1}>
                  New version
                </Text>
                <View style={styles.actions}>
                  <SpringPressable
                    onPress={startDownload}
                    accessibilityRole="button"
                    style={styles.ctaBtn}
                  >
                    <Text style={styles.ctaText}>Update</Text>
                  </SpringPressable>
                  <SpringPressable
                    onPress={minimizeToast}
                    scaleTo={0.88}
                    accessibilityLabel="Minimize update"
                    hitSlop={8}
                    style={styles.closeBtn}
                  >
                    <CloseIcon
                      size={16}
                      color="rgba(255,255,255,0.78)"
                      strokeWidth={40}
                    />
                  </SpringPressable>
                </View>
              </View>
            ) : null}

            {displayStatus === 'downloading' ? (
              <View style={styles.stack}>
                <View style={styles.row}>
                  <HankoSeal size={24} />
                  <View style={styles.labelRow}>
                    <Text style={styles.title}>Updating nakama</Text>
                    <Text style={styles.dots}>
                      {pct >= 100 ? '...' : DOTS_SEQ[dotIdx]}
                    </Text>
                  </View>
                  <Text style={styles.pct}>{pct}%</Text>
                </View>
                <View style={styles.track}>
                  <Reanimated.View style={[styles.fill, fillStyle]} />
                </View>
              </View>
            ) : null}

            {displayStatus === 'ready' ? (
              <View style={styles.row}>
                <HankoSeal size={24} />
                <Text style={[styles.title, styles.flex]} numberOfLines={1}>
                  Update ready
                </Text>
                <View style={styles.actions}>
                  <SpringPressable
                    onPress={applyUpdate}
                    accessibilityRole="button"
                    style={styles.ctaBtn}
                  >
                    <Text style={styles.ctaText}>Restart</Text>
                  </SpringPressable>
                  <SpringPressable
                    onPress={minimizeToast}
                    scaleTo={0.88}
                    accessibilityLabel="Minimize update"
                    hitSlop={8}
                    style={styles.closeBtn}
                  >
                    <CloseIcon
                      size={16}
                      color="rgba(255,255,255,0.78)"
                      strokeWidth={40}
                    />
                  </SpringPressable>
                </View>
              </View>
            ) : null}

            {displayStatus === 'applying' ? (
              <View style={styles.row}>
                <CoralSpinner size={14} />
                <Text style={styles.title}>Restarting…</Text>
              </View>
            ) : null}

            {displayStatus === 'up_to_date' ? (
              <SpringPressable
                onPress={dismissOverlay}
                scaleTo={0.97}
                style={styles.row}
              >
                <View style={styles.checkDot}>
                  <CheckIcon size={14} color={colors.green} strokeWidth={46} />
                </View>
                <Text style={styles.title}>{statusNote || 'Up to date'}</Text>
              </SpringPressable>
            ) : null}

            {displayStatus === 'error' ? (
              <View style={styles.row}>
                <View style={styles.errorDot} />
                <Text style={[styles.title, styles.flex]} numberOfLines={1}>
                  {errorMessage || 'Update failed'}
                </Text>
                <SpringPressable
                  onPress={() => checkForUpdate({ interactive: true })}
                  style={styles.ctaBtn}
                >
                  <Text style={styles.ctaText}>Retry</Text>
                </SpringPressable>
              </View>
            ) : null}
          </Reanimated.View>
        </View>
      </Reanimated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    ...StyleSheet.absoluteFill,
    zIndex: 15,
  },
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 368,
    borderRadius: 30,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  tint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 28, 30, 0.92)',
  },
  inner: {
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  stack: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 36,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  labelRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: fontWeights.regular,
    letterSpacing: -0.1,
  },
  dots: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: fontWeights.regular,
    width: 18,
  },
  pct: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  track: {
    width: '100%',
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.coral,
    transformOrigin: 'left center',
  },
  ctaBtn: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    color: colors.inkOnLight,
    fontSize: 12.5,
    fontWeight: fontWeights.semibold,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDot: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(48, 209, 88, 0.16)',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(48, 209, 88, 0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.coral,
  },
});
