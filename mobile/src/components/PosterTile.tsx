import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { fontWeights, radii } from '@/theme/tokens';

interface PosterTileProps {
  title: string;
  coverUrl?: string | null;
  coverColor?: string;
  width?: number;
  aspectRatio?: number;
  compact?: boolean;
  borderRadius?: number;
}

function makeMonogram(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return title.slice(0, 2).toUpperCase();
}

export const PosterTile = memo(function PosterTile({
  title,
  coverUrl,
  coverColor = '#1E293B',
  width,
  aspectRatio = 2 / 3,
  compact = false,
  borderRadius = radii.md,
}: PosterTileProps) {
  return (
    <View
      style={[
        styles.container,
        compact && styles.containerCompact,
        {
          backgroundColor: coverColor,
          aspectRatio,
          borderRadius,
          width,
        },
      ]}
    >
      {coverUrl ? (
        <Image
          source={{ uri: coverUrl }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
      ) : (
        <>
          <LinearGradient
            colors={[coverColor, '#101014']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {compact ? (
            <Text style={styles.monogram} numberOfLines={1}>
              {makeMonogram(title)}
            </Text>
          ) : (
            <View style={styles.labelWrap}>
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  containerCompact: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogram: {
    color: 'rgba(255,255,255,0.48)',
    fontSize: 13,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.2,
  },
  labelWrap: {
    padding: 8,
  },
  title: {
    color: 'rgba(255,255,255,0.90)',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.2,
  },
});
