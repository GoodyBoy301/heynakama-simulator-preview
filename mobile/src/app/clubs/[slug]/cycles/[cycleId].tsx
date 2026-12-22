import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ChevronRightIcon, PlayCircleIcon, SearchIcon } from '@/components/Icons';
import { PosterTile } from '@/components/PosterTile';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { CyclePhase } from '@/data/seed';
import { AnimeSummary, searchAnime } from '@/lib/anilist';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const PHASES: CyclePhase[] = ['nominating', 'voting', 'active', 'completed'];

export default function CycleScreen() {
  const { slug, cycleId } = useLocalSearchParams<{ slug: string; cycleId: string }>();
  const router = useRouter();
  const { state, nominateAnime, toggleVote, advanceCyclePhase } = useApp();

  const [query, setQuery] = useState('');
  const [pitch, setPitch] = useState('');
  const [results, setResults] = useState<AnimeSummary[]>([]);

  const cycle = state.cycles.find((c) => c.id === cycleId);
  if (!cycle) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopHeader showBack title="Cycle" />
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Cycle not found.</Text>
          <Button label="Back to Clubs" onPress={() => router.replace('/(tabs)')} />
        </View>
      </SafeAreaView>
    );
  }

  const totalVotes = Math.max(
    1,
    cycle.nominations.reduce((acc, n) => acc + n.votes.length, 0)
  );

  const handleFind = async () => {
    const res = await searchAnime(query, 5);
    setResults(res.results);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title={`Cycle ${cycle.number}`} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{cycle.title}</Text>
          <Text style={styles.sub}>{cycle.paceNote}</Text>
        </View>

        {/* Phase stepper */}
        <View style={styles.stepper}>
          {PHASES.map((phase) => {
            const active = cycle.phase === phase;
            const passed = PHASES.indexOf(cycle.phase) > PHASES.indexOf(phase);
            return (
              <View
                key={phase}
                style={[
                  styles.stepPill,
                  active && styles.stepActive,
                  passed && styles.stepPassed,
                ]}
              >
                <Text
                  style={[
                    styles.stepText,
                    active && styles.stepTextActive,
                    passed && { color: colors.green },
                  ]}
                >
                  {phase.slice(0, 4).toUpperCase()}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Owner advance button */}
        <Button
          label={`Advance phase (now ${cycle.phase})`}
          variant="secondary"
          fullWidth
          onPress={() => {
            advanceCyclePhase(cycle.id);
          }}
        />

        {/* Ballot / Nominations */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ballot & Picks</Text>
          <View style={styles.list}>
            {cycle.nominations.map((nom) => {
              const voted = nom.votes.includes(state.user.username);
              const pct = Math.round((nom.votes.length / totalVotes) * 100);
              return (
                <View key={nom.id} style={styles.nomCard}>
                  <View style={styles.nomTop}>
                    <PosterTile
                      title={nom.anime.titleEnglish}
                      coverUrl={nom.anime.coverUrl}
                      coverColor={nom.anime.coverColor}
                      width={52}
                      compact
                      borderRadius={radii.sm}
                    />
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={styles.nomTitle}>{nom.anime.titleEnglish}</Text>
                      <Text style={styles.nomPitch}>{nom.pitch}</Text>
                      <Text style={styles.nomBy}>@{nom.nominatedBy} · {nom.anime.episodesTotal} eps</Text>
                    </View>
                    <Button
                      label={`${voted ? 'Voted' : 'Vote'} · ${nom.votes.length}`}
                      variant={voted ? 'coral' : 'secondary'}
                      compact
                      onPress={() => {
                        toggleVote(cycle.id, nom.id);
                      }}
                    />
                  </View>
                  <View style={styles.voteBarTrack}>
                    <View style={[styles.voteBarFill, { width: `${pct}%` }]} />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Nominate new show */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nominate a show</Text>
          <View style={styles.nomForm}>
            <View style={styles.searchRow}>
              <SearchIcon size={16} color={colors.inkMuted} strokeWidth={32} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={handleFind}
                placeholder="Search title to nominate..."
                placeholderTextColor={colors.inkMuted}
                style={styles.searchInput}
              />
              <Button label="Search" compact onPress={handleFind} />
            </View>
            <TextInput
              value={pitch}
              onChangeText={setPitch}
              placeholder="One-line pitch for the club..."
              placeholderTextColor={colors.inkMuted}
              style={styles.pitchInput}
            />
            {results.map((anime) => (
              <View key={anime.id} style={styles.resultRow}>
                <Text style={styles.resultTitle} numberOfLines={1}>
                  {anime.titleEnglish}
                </Text>
                <Button
                  label="Nominate"
                  variant="primary"
                  compact
                  onPress={() => {
                    nominateAnime(cycle.id, anime, pitch);
                    setResults([]);
                    setQuery('');
                    setPitch('');
                  }}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Schedule */}
        {cycle.schedule.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Paced Schedule</Text>
            <View style={styles.group}>
              {cycle.schedule.map((slot, idx) => (
                <SpringPressable
                  key={slot.ep}
                  onPress={() => router.push(`/clubs/${slug}/episodes/${slot.ep}`)}
                  scaleTo={0.97}
                  style={[
                    styles.schedRow,
                    idx < cycle.schedule.length - 1 && styles.rowBorder,
                  ]}
                >
                  <View style={styles.epBadge}>
                    <Text style={styles.epNum}>E{slot.ep}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{slot.title}</Text>
                    <Text style={styles.muted}>{slot.airDate}</Text>
                  </View>
                  {slot.partyId ? (
                    <SpringPressable
                      onPress={() => router.push(`/clubs/${slug}/party/${slot.partyId}`)}
                      style={styles.partyBtn}
                    >
                      <PlayCircleIcon size={16} color={colors.coral} strokeWidth={32} />
                      <Text style={styles.partyBtnText}>Party</Text>
                    </SpringPressable>
                  ) : (
                    <ChevronRightIcon size={16} color={colors.inkMuted} strokeWidth={32} />
                  )}
                </SpringPressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 40, gap: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { color: colors.inkSecondary, fontSize: 15 },
  header: { gap: 4 },
  title: { color: colors.ink, fontSize: 26, fontWeight: fontWeights.semibold, letterSpacing: -0.6 },
  sub: { color: colors.inkSecondary, fontSize: 14 },
  stepper: { flexDirection: 'row', gap: 6 },
  stepPill: {
    flex: 1,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepActive: { backgroundColor: colors.coral, borderColor: colors.coral },
  stepPassed: { backgroundColor: colors.greenTint, borderColor: 'rgba(48,209,88,0.4)' },
  stepText: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  stepTextActive: { color: colors.ink },
  section: { gap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: fontWeights.semibold },
  list: { gap: 10 },
  nomCard: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 12,
    gap: 10,
  },
  nomTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  nomTitle: { color: colors.ink, fontSize: 15, fontWeight: fontWeights.semibold },
  nomPitch: { color: colors.inkSecondary, fontSize: 12, lineHeight: 16 },
  nomBy: { color: colors.inkMuted, fontSize: 11 },
  voteBarTrack: { height: 4, borderRadius: 2, backgroundColor: colors.inset, overflow: 'hidden' },
  voteBarFill: { height: 4, borderRadius: 2, backgroundColor: colors.coral },
  nomForm: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 12,
    gap: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingLeft: 12,
    paddingRight: 4,
    height: 44,
  },
  searchInput: { flex: 1, color: colors.ink, fontSize: 14 },
  pitchInput: {
    backgroundColor: colors.inset,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.ink,
    fontSize: 14,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  resultTitle: { color: colors.ink, fontSize: 14, fontWeight: fontWeights.medium, flex: 1 },
  group: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    overflow: 'hidden',
  },
  schedRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  epBadge: {
    width: 38,
    height: 32,
    borderRadius: radii.sm,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  epNum: {
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
  },
  rowTitle: { color: colors.ink, fontSize: 14, fontWeight: fontWeights.semibold },
  muted: { color: colors.inkSecondary, fontSize: 12 },
  partyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.coralTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  partyBtnText: { color: colors.coral, fontSize: 11, fontWeight: fontWeights.semibold },
});
