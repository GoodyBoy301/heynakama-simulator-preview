import React, { memo, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, Keyboard, Platform, StyleSheet, View } from 'react-native';
import Reanimated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BookIcon,
  CloudDownloadIcon,
  HomeIcon,
  PlayCircleIcon,
  TicketIcon,
} from '@/components/Icons';
import { OtaUpdateOverlay } from '@/components/OtaUpdateOverlay';
import { SpringPressable } from '@/components/SpringPressable';
import { SearchInputFocusContext } from '@/store/SearchInputFocusContext';
import { useOtaUpdate } from '@/store/UpdateContext';
import { colors, radii } from '@/theme/tokens';

interface DockTabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  emitter: {
    emit: (options: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
}

const TAB_CONFIG: Record<string, { label: string; Icon: typeof HomeIcon }> = {
  index: { label: 'Clubs', Icon: HomeIcon },
  screenings: { label: 'Screenings', Icon: TicketIcon },
  feed: { label: 'Rewatch', Icon: PlayCircleIcon },
  lists: { label: 'Lists', Icon: BookIcon },
};

const DOCK_HEIGHT = 60;
const ITEM_WIDTH = 68;
const ITEM_HEIGHT = 48;
const ITEM_GAP = 6;
const ROW_PADDING = 6;
const OTA_GAP = 10;
const TAB_STEP = ITEM_WIDTH + ITEM_GAP;
const ICON_SIZE = 24;

function FloatingDockBase({ state, emitter, navigateToTab }: DockTabBarProps) {
  const insets = useSafeAreaInsets();
  const { searchInputFocused, setSearchInputFocused } = useContext(SearchInputFocusContext);
  const bottomOffset = Math.max(insets.bottom, 12);
  const { status, restoreToast } = useOtaUpdate();
  const showOtaBtn = status === 'closed';
  const [reduceMotion, setReduceMotion] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
      setSearchInputFocused(false);
    });

    return () => {
      show.remove();
      hide.remove();
    };
  }, [setSearchInputFocused]);

  const tabCount = state.routes.length;
  const dockWidth =
    ROW_PADDING * 2 +
    tabCount * ITEM_WIDTH +
    Math.max(0, tabCount - 1) * ITEM_GAP;
  const clusterWidth = dockWidth + OTA_GAP + DOCK_HEIGHT;
  const dockCenterOffset = (OTA_GAP + DOCK_HEIGHT) / 2;

  const otaProgress = useSharedValue(showOtaBtn ? 1 : 0);
  const otaScale = useSharedValue(showOtaBtn ? 1 : 0.5);
  const otaOpacity = useSharedValue(showOtaBtn ? 1 : 0);
  const dotScale = useSharedValue(showOtaBtn ? 1 : 0);
  const activeTabX = useSharedValue(state.index * TAB_STEP);

  useEffect(() => {
    const targetX = state.index * TAB_STEP;
    if (reduceMotion) {
      activeTabX.value = targetX;
      return;
    }
    activeTabX.value = withSpring(targetX, {
      damping: 28,
      stiffness: 460,
      mass: 0.6,
    });
  }, [state.index, reduceMotion, activeTabX]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const enterEase = Easing.bezier(0.22, 1, 0.36, 1);
    const fadeOutEase = Easing.bezier(0.4, 0, 1, 1);

    if (showOtaBtn) {
      if (reduceMotion) {
        otaProgress.value = 1;
        otaScale.value = 1;
        dotScale.value = 1;
        otaOpacity.value = withTiming(1, { duration: 140 });
        return;
      }

      otaProgress.value = withDelay(
        40,
        withTiming(1, { duration: 280, easing: enterEase })
      );
      otaScale.value = withDelay(
        40,
        withTiming(1, { duration: 300, easing: enterEase })
      );
      otaOpacity.value = withDelay(
        60,
        withTiming(1, { duration: 90, easing: enterEase })
      );
      dotScale.value = withDelay(
        140,
        withTiming(1, { duration: 220, easing: enterEase })
      );
    } else {
      otaOpacity.value = withTiming(0, { duration: 90, easing: fadeOutEase });
      otaScale.value = withTiming(reduceMotion ? 1 : 0.5, {
        duration: 260,
        easing: enterEase,
      });
      dotScale.value = withTiming(0, { duration: 120 });
      otaProgress.value = withTiming(0, {
        duration: 260,
        easing: enterEase,
      });
    }
  }, [
    showOtaBtn,
    reduceMotion,
    otaProgress,
    otaScale,
    otaOpacity,
    dotScale,
  ]);

  const dockStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -dockCenterOffset * otaProgress.value }],
  }));

  const otaWrapStyle = useAnimatedStyle(() => ({
    opacity: otaOpacity.value,
    transform: [
      { translateX: interpolate(otaProgress.value, [0, 1], [-28, 0]) },
      { scale: otaScale.value },
    ],
  }));

  const activePillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeTabX.value }],
  }));

  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
  }));

  return (
    <>
      {/* Render OTA toast directly behind the dock so minimize/re-expand slides cleanly beneath it */}
      <OtaUpdateOverlay />

      <View
        style={[styles.wrap, { bottom: bottomOffset }, (keyboardVisible || searchInputFocused) && styles.hidden]}
        pointerEvents="box-none"
      >
        <View
          style={[
            styles.cluster,
            { width: clusterWidth, height: DOCK_HEIGHT },
          ]}
          pointerEvents="box-none"
        >
          <Reanimated.View
            style={[
              styles.dock,
              {
                left: dockCenterOffset,
                width: dockWidth,
                height: DOCK_HEIGHT,
              },
              dockStyle,
            ]}
          >
            <View style={styles.tintOverlay} />
            <View style={styles.row}>
              <Reanimated.View
                pointerEvents="none"
                style={[styles.activePill, activePillStyle]}
              />
              {state.routes.map((route, index) => {
                const focused = state.index === index;
                const cfg = TAB_CONFIG[route.name] ?? {
                  label: route.name,
                  Icon: HomeIcon,
                };
                const Icon = cfg.Icon;

                const onPress = () => {
                  const event = emitter.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) {
                    const targetX = index * TAB_STEP;
                    if (reduceMotion) {
                      activeTabX.value = targetX;
                    } else {
                      activeTabX.value = withSpring(targetX, {
                        damping: 28,
                        stiffness: 460,
                        mass: 0.6,
                      });
                    }
                    navigateToTab(route.key);
                  }
                };

                return (
                  <SpringPressable
                    key={route.key}
                    onPress={onPress}
                    scaleTo={0.88}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: focused }}
                    accessibilityLabel={cfg.label}
                    style={styles.item}
                  >
                    <Icon
                      size={ICON_SIZE}
                      color={
                        focused ? colors.inkOnLight : 'rgba(255,255,255,0.62)'
                      }
                      strokeWidth={32}
                    />
                  </SpringPressable>
                );
              })}
            </View>
          </Reanimated.View>

          <Reanimated.View
            style={[styles.otaBtnWrap, otaWrapStyle]}
            pointerEvents={showOtaBtn ? 'auto' : 'none'}
          >
            <SpringPressable
              onPress={restoreToast}
              scaleTo={0.9}
              accessibilityRole="button"
              accessibilityLabel="Show update"
            >
              <View style={styles.otaBtn}>
                <View style={styles.tintOverlay} />
                <View style={styles.otaIconWrap}>
                  <CloudDownloadIcon
                    size={ICON_SIZE}
                    color="rgba(255,255,255,0.72)"
                    strokeWidth={32}
                  />
                  <Reanimated.View style={[styles.otaDot, dotStyle]} />
                </View>
              </View>
            </SpringPressable>
          </Reanimated.View>
        </View>
      </View>
    </>
  );
}

export const FloatingDock = memo(FloatingDockBase);

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 30,
  },
  hidden: {
    display: 'none',
  },
  cluster: {
    position: 'relative',
  },
  dock: {
    position: 'absolute',
    top: 0,
    borderRadius: radii.pill,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.16)',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  tintOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(28, 28, 30, 0.92)',
  },
  row: {
    position: 'relative',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    padding: ROW_PADDING,
    gap: ITEM_GAP,
  },
  activePill: {
    position: 'absolute',
    left: ROW_PADDING,
    top: ROW_PADDING,
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
  },
  item: {
    width: ITEM_WIDTH,
    height: ITEM_HEIGHT,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  otaBtnWrap: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: DOCK_HEIGHT,
    height: DOCK_HEIGHT,
  },
  otaBtn: {
    width: DOCK_HEIGHT,
    height: DOCK_HEIGHT,
    borderRadius: DOCK_HEIGHT / 2,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  otaIconWrap: {
    position: 'relative',
    zIndex: 2,
    width: DOCK_HEIGHT,
    height: DOCK_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otaDot: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.coral,
    borderWidth: 1.5,
    borderColor: '#141416',
  },
});
