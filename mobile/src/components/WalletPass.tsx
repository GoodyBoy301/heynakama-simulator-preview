import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CheckIcon, CopyIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { ScreeningEvent } from '@/data/seed';
import { colors, fontWeights, radii } from '@/theme/tokens';

const HERO_IMAGE = require('../../assets/images/hero_anime.jpg');

interface WalletPassProps {
  screening: ScreeningEvent;
  onAction?: () => void;
  actionLabel?: string;
  notchColor?: string;
}

export function WalletPass({
  screening,
  onAction,
  actionLabel = 'Enter Room',
}: WalletPassProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(screening.ticketCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const epShort = screening.epLabel.split('·')[0].trim();

  return (
    <View style={styles.card}>
      <View style={styles.bannerWrap}>
        <Image
          source={HERO_IMAGE}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={['rgba(10,10,12,0.0)', 'rgba(10,10,12,0.18)', 'rgba(20,20,22,0.98)']}
          locations={[0, 0.5, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.bannerBottom}>
          <Text style={styles.epLabel}>
            {`${epShort} · ${screening.dateLabel} · ${screening.reservedSlot || screening.timeLabel}`}
          </Text>
          <Text style={styles.showTitle} numberOfLines={1}>
            {screening.showTitle}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.infoRow}>
          <Text style={styles.infoText} numberOfLines={1}>
            {`${screening.roomLabel} · Seat ${screening.reservedSeat || 'Open'}`}
          </Text>
          <SpringPressable
            onPress={handleCopy}
            hitSlop={6}
            style={styles.codeBtn}
            accessibilityLabel="Copy ticket code"
          >
            {copied ? (
              <CheckIcon size={13} color={colors.green} strokeWidth={40} />
            ) : (
              <CopyIcon size={13} color={colors.inkSecondary} strokeWidth={34} />
            )}
            <Text style={[styles.codeText, copied && { color: colors.green }]}>
              {copied ? 'Copied' : screening.ticketCode}
            </Text>
          </SpringPressable>
        </View>

        {onAction ? (
          <SpringPressable
            onPress={onAction}
            style={styles.actionBtn}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </SpringPressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#141416',
    borderRadius: 20,
    overflow: 'hidden',
  },
  bannerWrap: {
    height: 158,
    justifyContent: 'flex-end',
    padding: 16,
  },
  bannerBottom: {
    gap: 2,
    zIndex: 2,
  },
  epLabel: {
    color: 'rgba(255,255,255,0.74)',
    fontSize: 12.5,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  showTitle: {
    color: colors.ink,
    fontSize: 23,
    lineHeight: 27,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.5,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 2,
    paddingBottom: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoText: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.regular,
    flexShrink: 1,
  },
  codeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
  },
  codeText: {
    color: colors.inkSecondary,
    fontSize: 11.5,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  actionBtn: {
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: colors.inkOnLight,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.15,
  },
});
