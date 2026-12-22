import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { BookmarkIcon, PauseIcon, PlayIcon, SkipForwardIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { formatClock, useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../assets/images/hero_anime.jpg');

export default function LoungeScreen() {
  const { state, toggleLoungeBookmark } = useApp();

  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [trackSec, setTrackSec] = useState(64);
  const [soundscape, setSoundscape] = useState(state.soundscapes[0] ?? 'Tokyo Rain');

  const [sprintPreset, setSprintPreset] = useState(25);
  const [sprintSec, setSprintSec] = useState(25 * 60);
  const [sprintRunning, setSprintRunning] = useState(false);

  const track = state.loungeTracks[trackIdx] ?? state.loungeTracks[0];

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      setTrackSec((s) => (s >= track.durationSec ? 0 : s + 1));
    }, 1000);
    return () => clearInterval(t);
  }, [playing, track.durationSec]);

  useEffect(() => {
    if (!sprintRunning) return;
    const t = setInterval(() => {
      setSprintSec((s) => {
        if (s <= 1) {
          setSprintRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [sprintRunning]);

  const selectPreset = (mins: number) => {
    setSprintPreset(mins);
    setSprintSec(mins * 60);
    setSprintRunning(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title="OST Lounge" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Inset-artwork OST mini-player */}
        <View style={styles.playerCard}>
          <View style={styles.playerRow}>
            <Image
              source={HERO_IMAGE}
              style={styles.artwork}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.trackKicker}>NOW SPINNING</Text>
              <Text style={styles.trackTitle} numberOfLines={1}>{track.title}</Text>
              <Text style={styles.trackArtist} numberOfLines={1}>
                {track.artist} · {track.show}
              </Text>
            </View>
            <SpringPressable
              onPress={() => {
                setPlaying((p) => !p);
              }}
              scaleTo={0.88}
              style={[styles.playBtn, !playing && styles.playBtnIconOffset]}
            >
              {playing ? (
                <PauseIcon size={19} color={colors.inkOnLight} />
              ) : (
                <PlayIcon size={19} color={colors.inkOnLight} />
              )}
            </SpringPressable>
            <SpringPressable
              onPress={() => {
                setTrackIdx((i) => (i + 1) % state.loungeTracks.length);
                setTrackSec(0);
              }}
              scaleTo={0.88}
              style={styles.nextBtn}
            >
              <SkipForwardIcon size={18} color={colors.ink} strokeWidth={32} />
            </SpringPressable>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, (trackSec / track.durationSec) * 100)}%`,
                  backgroundColor: track.accentColor,
                },
              ]}
            />
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.clock}>{formatClock(trackSec)}</Text>
            <Text style={styles.clock}>{formatClock(track.durationSec)}</Text>
          </View>
        </View>

        {/* Soundscapes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ambient layer</Text>
          <View style={styles.chipRow}>
            {state.soundscapes.map((s) => {
              const active = soundscape === s;
              return (
                <SpringPressable
                  key={s}
                  onPress={() => {
                    setSoundscape(s);
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{s}</Text>
                </SpringPressable>
              );
            })}
          </View>
        </View>

        {/* Working 25:00 Focus Sprint timer */}
        <View style={styles.sprintCard}>
          <Text style={styles.sprintKicker}>FOCUS SPRINT · {soundscape.toUpperCase()}</Text>
          <Text style={styles.sprintClock}>{formatClock(sprintSec)}</Text>
          <View style={styles.presetRow}>
            {[15, 25, 45].map((mins) => {
              const active = sprintPreset === mins;
              return (
                <SpringPressable
                  key={mins}
                  onPress={() => selectPreset(mins)}
                  style={[styles.presetPill, active && styles.presetActive]}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>
                    {mins}m
                  </Text>
                </SpringPressable>
              );
            })}
          </View>
          <View style={styles.sprintBtns}>
            <Button
              label={sprintRunning ? 'Pause' : 'Start Sprint'}
              variant={sprintRunning ? 'secondary' : 'coral'}
              onPress={() => setSprintRunning((r) => !r)}
              style={{ flex: 1 }}
            />
            <Button
              label="Reset"
              variant="secondary"
              onPress={() => {
                setSprintRunning(false);
                setSprintSec(sprintPreset * 60);
              }}
            />
          </View>
        </View>

        {/* Synced dialogue with Yuzu bookmark toggle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Synced Dialogue</Text>
          <View style={styles.list}>
            {state.dialogue.map((line) => (
              <SpringPressable
                key={line.id}
                onPress={() => {
                  toggleLoungeBookmark(line.id);
                }}
                scaleTo={0.97}
                style={[styles.lineCard, line.bookmarked && styles.lineCardSaved]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.lineMeta}>
                    {line.timeLabel} · {line.speaker}
                  </Text>
                  <Text style={styles.lineText}>“{line.text}”</Text>
                </View>
                <BookmarkIcon
                  size={18}
                  color={line.bookmarked ? colors.yuzu : colors.inkMuted}
                  filled={line.bookmarked}
                  strokeWidth={32}
                />
              </SpringPressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 40, gap: 18 },
  playerCard: {
    backgroundColor: colors.elevated,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 14,
    gap: 12,
  },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  artwork: { width: 56, height: 56, borderRadius: radii.md },
  trackKicker: {
    fontFamily: fonts.mono,
    color: colors.coral,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.7,
  },
  trackTitle: { color: colors.ink, fontSize: 16, fontWeight: fontWeights.semibold },
  trackArtist: { color: colors.inkSecondary, fontSize: 12 },
  playBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtnIconOffset: {
    paddingLeft: 3,
  },
  nextBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: colors.inset, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  clock: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  section: { gap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: fontWeights.semibold },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.inkSecondary, fontSize: 13, fontWeight: fontWeights.medium },
  chipTextActive: { color: colors.inkOnLight, fontWeight: fontWeights.semibold },
  sprintCard: {
    backgroundColor: colors.cinema,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  sprintKicker: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
    letterSpacing: 1,
  },
  sprintClock: {
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 48,
    fontWeight: fontWeights.semibold,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  presetRow: { flexDirection: 'row', gap: 8 },
  presetPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
  },
  presetActive: { backgroundColor: colors.insetPressed },
  presetText: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  presetTextActive: { color: colors.ink, fontWeight: fontWeights.semibold },
  sprintBtns: { flexDirection: 'row', gap: 10, width: '100%' },
  list: { gap: 8 },
  lineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 13,
  },
  lineCardSaved: {
    borderColor: colors.yuzuBorder,
    backgroundColor: colors.yuzuTint,
  },
  lineMeta: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  lineText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
});
