import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { colors, fontWeights, fonts } from '@/theme/tokens';

// Exact PingFangSC-Semibold vector outline for 仲, normalized into 100x100 (62% optical fill)
const HANKO_PATH =
  'M56.37 19.91 Q56.37 19.91 56.98 19.91 Q56.98 19.91 63.78 19.91 Q63.78 23.45 63.78 27.00 Q63.78 30.54 63.78 34.08 Q63.78 34.08 56.37 34.08 Q56.37 30.54 56.37 26.99 Q56.37 23.45 56.37 19.91 Z M56.37 56.02 Q56.37 56.02 57.20 56.02 Q57.20 56.02 63.78 56.02 Q63.78 62.24 63.78 68.44 Q63.78 74.65 63.78 80.85 Q63.78 80.85 56.37 80.85 Q56.37 74.65 56.37 68.44 Q56.37 62.23 56.37 56.02 Z M56.41 34.08 Q56.41 34.08 57.25 34.08 Q57.25 34.08 63.72 34.08 Q63.72 39.57 63.72 45.07 Q63.72 50.54 63.72 56.02 Q63.72 56.02 56.41 56.02 Q56.41 50.54 56.41 45.07 Q56.41 39.57 56.41 34.08 Z M40.33 30.64 Q40.33 30.64 41.16 30.64 Q41.16 30.64 47.58 30.64 Q47.58 38.52 47.58 46.40 Q47.58 54.29 47.58 62.17 Q47.58 62.17 40.33 62.17 Q40.33 54.29 40.33 46.40 Q40.33 38.52 40.33 30.64 Z M72.65 30.64 Q72.65 30.64 78.76 30.64 Q78.76 30.64 79.90 30.64 Q79.90 38.52 79.90 46.41 Q79.90 54.29 79.90 62.17 Q79.90 62.17 72.65 62.17 Q72.65 54.29 72.65 46.41 Q72.65 38.52 72.65 30.64 Z M76.27 30.64 Q76.27 30.64 76.27 37.52 Q76.27 37.52 43.95 37.52 Q43.95 37.52 43.95 30.64 Q43.95 30.64 76.27 30.64 Z M76.06 52.58 Q76.06 52.58 76.06 59.47 Q76.06 59.47 44.18 59.47 Q44.18 59.47 44.18 52.58 Q44.18 52.58 76.06 52.58 Z M22.35 52.76 Q22.35 52.76 20.10 45.25 Q25.10 39.25 28.55 32.50 Q31.97 25.81 34.06 19.00 Q34.06 19.00 40.81 22.05 Q38.18 30.45 33.77 37.94 Q29.06 45.91 22.35 52.76 Z M27.56 40.94 Q27.56 40.94 28.38 39.77 Q28.38 39.77 34.84 29.99 Q34.84 43.47 34.84 56.52 Q34.84 68.87 34.84 81.00 Q34.84 81.00 27.56 81.00 Q27.56 68.87 27.56 57.36 Q27.56 49.39 27.56 40.94 Z';

export function HankoSeal({ size = 28 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Rect width={100} height={100} rx={25} fill={colors.coral} />
        <Path d={HANKO_PATH} fill={colors.ink} fillRule="nonzero" />
      </Svg>
    </View>
  );
}

export function NakamaWordmark({ size = 23 }: { size?: number }) {
  return (
    <Text
      style={[
        styles.wordmark,
        {
          fontSize: size,
          lineHeight: Math.round(size * 1.15),
        },
      ]}
    >
      nakama
    </Text>
  );
}

export function NakamaLockup({
  sealSize = 28,
  wordmarkSize = 24,
  gap = 10,
}: {
  sealSize?: number;
  wordmarkSize?: number;
  gap?: number;
}) {
  return (
    <View style={[styles.lockup, { gap }]}>
      <HankoSeal size={sealSize} />
      <NakamaWordmark size={wordmarkSize} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordmark: {
    fontFamily: fonts.wordmark,
    fontWeight: fontWeights.regular,
    color: colors.ink,
    letterSpacing: -0.45,
  },
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
