import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PauseIcon, PlayIcon, SkipBackIcon, SkipForwardIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { formatClock } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii } from '@/theme/tokens';

const HERO_IMAGE = require('../../assets/images/hero_anime.jpg');

const CHAPTERS = [
  { label: 'OP', sec: 90 },
  { label: 'Part A', sec: 240 },
  { label: 'Part B', sec: 780 },
  { label: 'ED', sec: 1320 },
];

interface GlassPlayerProps {
  showTitle: string;
  ep: number;
  epTitle: string;
  viewers: number;
  durationSec: number;
  initialSec: number;
  isLive: boolean;
  onTimeChange?: (sec: number) => void;
}

// Pure Liquid Glass OSD Watch Party Player (single canonical player surface)
export function GlassPlayer({
  showTitle,
  ep,
  epTitle,
  viewers,
  durationSec,
  initialSec,
  isLive,
  onTimeChange,
}: GlassPlayerProps) {
  const [playing, setPlaying] = useState(true);
  const [currentSec, setCurrentSec] = useState(initialSec);
  const [showOsd, setShowOsd] = useState(true);
  const [barWidth, setBarWidth] = useState(240);

  useEffect(() => {
    setCurrentSec(initialSec);
  }, [initialSec, ep]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev >= durationSec ? 0 : prev + 1;
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playing, durationSec]);

  useEffect(() => {
    onTimeChange?.(currentSec);
  }, [currentSec, onTimeChange]);

  const seekTo = (sec: number) => {
    const clamped = Math.max(0, Math.min(durationSec, sec));
    setCurrentSec(clamped);
  };

  const progress = durationSec > 0 ? currentSec / durationSec : 0;

  const activeChapter = [...CHAPTERS].reverse().find((ch) => currentSec >= ch.sec)?.label ?? 'OP';

  const onScrubLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={styles.stage}>
      <Pressable
        onPress={() => setShowOsd((v) => !v)}
        style={StyleSheet.absoluteFill}
        accessibilityLabel="Toggle player controls"
      >
        <Image
          source={HERO_IMAGE}
          style={styles.videoImage}
          contentFit="cover"
          cachePolicy="memory-disk"
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.52)', 'rgba(0,0,0,0.16)', 'rgba(0,0,0,0.78)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Pressable>

      {showOsd ? (
        <View style={styles.osdLayer} pointerEvents="box-none">
          {/* Top frosted status pills */}
          <View style={styles.topRow}>
            <View style={styles.glassPill}>
              <Text style={styles.glassPillText}>
                {isLive ? 'LIVE' : 'SYNCED'} · {viewers} watching
              </Text>
            </View>
            <View style={styles.glassPill}>
              <Text style={styles.glassPillMuted}>Host Sync</Text>
            </View>
          </View>

          {/* Center circular Liquid Glass transport */}
          <View style={styles.transportRow}>
            <SpringPressable
              onPress={() => seekTo(currentSec - 10)}
              scaleTo={0.88}
              accessibilityLabel="Skip back 10 seconds"
            >
              <View style={styles.circleSm}>
                <SkipBackIcon size={20} color={colors.ink} strokeWidth={34} />
                <Text style={styles.skipNum}>10</Text>
              </View>
            </SpringPressable>

            <SpringPressable
              onPress={() => {
                setPlaying((p) => !p);
              }}
              scaleTo={0.88}
              accessibilityLabel={playing ? 'Pause' : 'Play'}
            >
              <View style={styles.circleLg}>
                {playing ? (
                  <PauseIcon size={26} color={colors.ink} />
                ) : (
                  <PlayIcon size={26} color={colors.ink} />
                )}
              </View>
            </SpringPressable>

            <SpringPressable
              onPress={() => seekTo(currentSec + 10)}
              scaleTo={0.88}
              accessibilityLabel="Skip forward 10 seconds"
            >
              <View style={styles.circleSm}>
                <SkipForwardIcon size={20} color={colors.ink} strokeWidth={34} />
                <Text style={styles.skipNum}>10</Text>
              </View>
            </SpringPressable>
          </View>

          {/* Bottom Liquid Glass scrubber & chapters */}
          <View style={styles.bottomGlass}>
            <View style={styles.titleRow}>
              <Text style={styles.showLine} numberOfLines={1}>
                {showTitle} · Ep {ep}
              </Text>
              <Text style={styles.clock}>
                {formatClock(currentSec)} / {formatClock(durationSec)}
              </Text>
            </View>

            <Pressable
              onLayout={onScrubLayout}
              onPress={(e) => {
                const ratio = Math.max(0, Math.min(1, e.nativeEvent.locationX / Math.max(1, barWidth)));
                seekTo(Math.round(ratio * durationSec));
              }}
              style={styles.scrubHit}
            >
              <View style={styles.scrubTrack}>
                <View style={[styles.scrubFill, { width: `${progress * 100}%` }]} />
                <View style={[styles.scrubThumb, { left: `${progress * 100}%` }]} />
              </View>
            </Pressable>

            <View style={styles.chapterRow}>
              <View style={styles.chapters}>
                {CHAPTERS.map((ch) => {
                  const active = activeChapter === ch.label;
                  return (
                    <SpringPressable
                      key={ch.label}
                      onPress={() => seekTo(ch.sec)}
                      style={[styles.chapterPill, active && styles.chapterActive]}
                    >
                      <Text style={[styles.chapterText, active && styles.chapterTextActive]}>
                        {ch.label}
                      </Text>
                    </SpringPressable>
                  );
                })}
              </View>
              <Text style={styles.epSubtitle} numberOfLines={1}>
                {epTitle}
              </Text>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: colors.cinema,
    borderRadius: radii.lg,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  videoImage: {
    ...StyleSheet.absoluteFill,
  },
  osdLayer: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  glassPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: 'rgba(20, 20, 24, 0.82)',
    borderRadius: radii.pill,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassHighlight,
  },
  glassPillText: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  glassPillMuted: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 11,
    fontWeight: fontWeights.medium,
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  circleSm: {
    width: 46,
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    backgroundColor: 'rgba(20, 20, 24, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassHighlight,
  },
  circleLg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'rgba(20, 20, 24, 0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  skipNum: {
    position: 'absolute',
    fontSize: 8,
    fontWeight: fontWeights.semibold,
    color: colors.ink,
    top: 19,
  },
  bottomGlass: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: 'rgba(20, 20, 24, 0.86)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.glassHighlight,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  showLine: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: fontWeights.semibold,
    flexShrink: 1,
  },
  clock: {
    fontFamily: fonts.mono,
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  scrubHit: {
    height: 18,
    justifyContent: 'center',
  },
  scrubTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.24)',
    position: 'relative',
  },
  scrubFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  scrubThumb: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.ink,
    top: -3,
    marginLeft: -5,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chapters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  chapterPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  chapterActive: {
    backgroundColor: colors.coral,
  },
  chapterText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  chapterTextActive: {
    color: colors.ink,
  },
  epSubtitle: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 10,
    fontWeight: fontWeights.medium,
    flexShrink: 1,
  },
});
