import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LockClosedIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { colors, fontWeights, fonts, radii } from '@/theme/tokens';

interface SpoilerBubbleProps {
  author: string;
  initials: string;
  color: string;
  body: string;
  timestamp: string;
  spoiler?: boolean;
  spoilerEp?: number;
  isSelf?: boolean;
}

export function SpoilerBubble({
  author,
  initials,
  color,
  body,
  timestamp,
  spoiler = false,
  spoilerEp,
  isSelf = false,
}: SpoilerBubbleProps) {
  const [revealed, setRevealed] = useState(!spoiler);

  const handleReveal = () => {
    setRevealed(true);
  };

  return (
    <View style={[styles.row, isSelf && styles.rowSelf]}>
      {!isSelf ? (
        <View style={[styles.avatar, { backgroundColor: color }]}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      ) : null}

      <View style={styles.bubbleWrap}>
        <View style={[styles.metaRow, isSelf && styles.metaSelf]}>
          <Text style={styles.author}>@{author}</Text>
          <Text style={styles.time}>{timestamp}</Text>
        </View>

        {!revealed ? (
          <SpringPressable
            onPress={handleReveal}
            scaleTo={0.97}
            style={styles.lockedBubble}
            accessibilityLabel="Reveal spoiler"
          >
            <LockClosedIcon size={14} color={colors.yuzu} strokeWidth={36} />
            <Text style={styles.lockedText}>
              {spoilerEp ? `Ep ${spoilerEp} spoilers` : 'Spoiler'} · Tap to reveal
            </Text>
          </SpringPressable>
        ) : (
          <View
            style={[
              styles.bubble,
              isSelf && styles.bubbleSelf,
              spoiler && styles.bubbleRevealedSpoiler,
            ]}
          >
            <Text style={styles.body}>{body}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  rowSelf: {
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  initials: {
    color: colors.ink,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  bubbleWrap: {
    maxWidth: '82%',
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
  metaSelf: {
    justifyContent: 'flex-end',
  },
  author: {
    color: colors.inkSecondary,
    fontSize: 11,
    fontWeight: fontWeights.medium,
  },
  time: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  bubble: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderBottomLeftRadius: 6,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  bubbleSelf: {
    backgroundColor: colors.inset,
    borderBottomLeftRadius: radii.lg,
    borderBottomRightRadius: 6,
  },
  bubbleRevealedSpoiler: {
    borderColor: colors.yuzuBorder,
  },
  lockedBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.yuzuTint,
    borderWidth: 1,
    borderColor: colors.yuzuBorder,
    borderRadius: radii.lg,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  lockedText: {
    color: colors.yuzu,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  body: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: fontWeights.regular,
  },
});
