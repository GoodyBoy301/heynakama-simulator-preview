import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { SpringPressable } from '@/components/SpringPressable';
import { colors, fontWeights, radii } from '@/theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'coral' | 'cobalt' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  pending?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  pending = false,
  disabled = false,
  fullWidth = false,
  icon,
  style,
  compact = false,
}: ButtonProps) {
  const isBlocked = disabled || pending;
  const textColor = variant === 'primary' ? colors.inkOnLight : colors.ink;

  const handlePress = () => {
    if (isBlocked) return;
    onPress();
  };

  return (
    <SpringPressable
      onPress={handlePress}
      disabled={isBlocked}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.base,
        compact ? styles.compact : styles.regular,
        variantStyles[variant],
        fullWidth && styles.fullWidth,
        isBlocked && styles.disabled,
        style,
      ]}
    >
      {pending ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, compact && styles.labelCompact, { color: textColor }]}>
            {label}
          </Text>
        </>
      )}
    </SpringPressable>
  );
}

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.ink,
  },
  secondary: {
    backgroundColor: colors.inset,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  coral: {
    backgroundColor: colors.coral,
  },
  cobalt: {
    backgroundColor: colors.cobalt,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
});

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radii.pill,
  },
  regular: {
    minHeight: 46,
    paddingHorizontal: 20,
  },
  compact: {
    minHeight: 38,
    paddingHorizontal: 14,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontSize: 15,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.2,
  },
  labelCompact: {
    fontSize: 13,
  },
});
