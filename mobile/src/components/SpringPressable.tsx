import React, { memo, useMemo } from 'react';
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);

const CLICK_DIP_TIMING = {
  duration: 48,
  easing: Easing.out(Easing.quad),
};

const CLICK_SPRING = {
  damping: 24,
  stiffness: 540,
  mass: 0.38,
};

export interface SpringPressableProps
  extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** Scale target when clicked (default 0.93 for buttons/pills; ~0.88–0.90 for small icon buttons; ~0.97 for large cards). */
  scaleTo?: number;
  children?: React.ReactNode;
}

function SpringPressableBase({
  style,
  scaleTo = 0.93,
  disabled,
  children,
  ...rest
}: SpringPressableProps) {
  const scale = useSharedValue(1);
  const isClickArmed = useSharedValue(false);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const touchFeedback = useMemo(
    () =>
      Gesture.Manual()
        .enabled(!disabled)
        .cancelsTouchesInView(false)
        .shouldCancelWhenOutside(true)
        .onTouchesDown((e) => {
          'worklet';
          const touch = e.changedTouches[0] ?? e.allTouches[0];
          if (touch) {
            startX.value = touch.absoluteX;
            startY.value = touch.absoluteY;
          }
          isClickArmed.value = true;
        })
        .onTouchesMove((e, stateManager) => {
          'worklet';
          if (!isClickArmed.value) return;
          const touch = e.changedTouches[0] ?? e.allTouches[0];
          if (!touch) return;
          const dx = Math.abs(touch.absoluteX - startX.value);
          const dy = Math.abs(touch.absoluteY - startY.value);
          if (dx > 8 || dy > 8) {
            isClickArmed.value = false;
            stateManager.fail();
          }
        })
        .onTouchesUp((e, stateManager) => {
          'worklet';
          if (isClickArmed.value) {
            isClickArmed.value = false;
            const touch = e.changedTouches[0] ?? e.allTouches[0];
            const withinBounds =
              !touch ||
              (Math.abs(touch.absoluteX - startX.value) <= 8 &&
                Math.abs(touch.absoluteY - startY.value) <= 8);
            if (withinBounds) {
              cancelAnimation(scale);
              scale.value = withSequence(
                withTiming(scaleTo, CLICK_DIP_TIMING),
                withSpring(1, CLICK_SPRING)
              );
            }
          }
          stateManager.fail();
        })
        .onTouchesCancelled((_, stateManager) => {
          'worklet';
          isClickArmed.value = false;
          stateManager.fail();
        }),
    [disabled, isClickArmed, scale, scaleTo, startX, startY]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={touchFeedback}>
      <AnimatedPressable
        {...rest}
        disabled={disabled}
        style={[style, animatedStyle]}
      >
        {children}
      </AnimatedPressable>
    </GestureDetector>
  );
}

export const SpringPressable = memo(SpringPressableBase);
