import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NakamaWordmark } from '@/components/BrandMark';
import { ChevronLeftIcon, PlusIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

interface TopHeaderProps {
  title?: string;
  showBack?: boolean;
  showBrand?: boolean;
  showNewRoom?: boolean;
  rightSlot?: React.ReactNode;
}

export function TopHeader({
  title,
  showBack = false,
  showBrand = false,
  showNewRoom = false,
  rightSlot,
}: TopHeaderProps) {
  const router = useRouter();
  const { state } = useApp();

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showBack ? (
          <SpringPressable
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/(tabs)');
              }
            }}
            scaleTo={0.88}
            accessibilityLabel="Back"
            style={styles.iconBtn}
          >
            <ChevronLeftIcon size={20} color={colors.ink} strokeWidth={32} />
          </SpringPressable>
        ) : null}

        {showBrand ? (
          <SpringPressable
            onPress={() => router.push('/(tabs)')}
            hitSlop={8}
            style={styles.brandTap}
          >
            <NakamaWordmark size={23} />
          </SpringPressable>
        ) : title ? (
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        ) : null}
      </View>

      <View style={styles.right}>
        {rightSlot}
        {showNewRoom ? (
          <SpringPressable
            onPress={() => {
              router.push('/rooms/new');
            }}
            scaleTo={0.88}
            accessibilityLabel="New watch room"
            style={styles.iconBtn}
          >
            <PlusIcon size={20} color={colors.ink} strokeWidth={32} />
          </SpringPressable>
        ) : null}

        {!rightSlot ? (
          state.signedIn ? (
            <SpringPressable
              onPress={() => router.push(`/u/${state.user.username}`)}
              style={styles.profilePill}
            >
              <View style={[styles.avatarDot, { backgroundColor: state.user.avatarColor }]}>
                <Text style={styles.avatarText}>{state.user.initials}</Text>
              </View>
              <Text style={styles.handle}>@{state.user.username}</Text>
            </SpringPressable>
          ) : (
            <SpringPressable
              onPress={() => router.push('/auth')}
              style={styles.signInPill}
            >
              <Text style={styles.signInText}>Sign in</Text>
            </SpringPressable>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: 52,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  brandTap: {
    minHeight: 44,
    justifyContent: 'center',
  },
  title: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.25,
    flexShrink: 1,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 2,
    height: 36,
  },
  avatarDot: {
    width: 24,
    height: 24,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  handle: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  signInPill: {
    backgroundColor: colors.cobalt,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    height: 38,
    justifyContent: 'center',
  },
  signInText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: fontWeights.semibold,
  },
});
