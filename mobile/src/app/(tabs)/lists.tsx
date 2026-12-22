import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Button } from '@/components/Button';
import { CheckIcon, CloseIcon, UserIcon } from '@/components/Icons';
import { useLumaPush } from '@/components/LumaPushProvider';
import { LumaProfileSheet } from '@/components/LumaSheets';
import { PosterTile } from '@/components/PosterTile';
import { SearchHeader } from '@/components/SearchHeader';
import { SpringPressable } from '@/components/SpringPressable';
import { ListEntry, WatchStatus } from '@/data/seed';
import { AnimeSummary, searchAnime } from '@/lib/anilist';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

const STATUS_TABS: Array<{ key: 'all' | WatchStatus; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'watching', label: 'Watching' },
  { key: 'completed', label: 'Completed' },
  { key: 'plan_to_watch', label: 'Planned' },
  { key: 'on_hold', label: 'On Hold' },
  { key: 'dropped', label: 'Dropped' },
];

const STATUS_LABEL: Record<WatchStatus, string> = {
  watching: 'Watching',
  completed: 'Completed',
  plan_to_watch: 'Planned',
  on_hold: 'On hold',
  dropped: 'Dropped',
};

export default function ListsScreen() {
  const router = useRouter();
  const { openLuma } = useLumaPush();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { state, addAnimeToList, incrementEpisode, updateListEntry } = useApp();

  const [filter, setFilter] = useState<'all' | WatchStatus>('all');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<AnimeSummary[]>([]);
  const [searchSource, setSearchSource] = useState<'live' | 'catalog' | null>(null);
  const [editing, setEditing] = useState<ListEntry | null>(null);

  const runSearch = useCallback(async (term: string) => {
    if (!term.trim()) return;
    setSearching(true);
    const res = await searchAnime(term, 8);
    setResults(res.results);
    setSearchSource(res.source);
    setSearching(false);
  }, []);

  useEffect(() => {
    if (typeof q === 'string' && q.trim()) {
      setQuery(q);
      void runSearch(q);
    }
  }, [q, runSearch]);

  const handleSearch = () => {
    void runSearch(query);
  };

  const filteredList =
    filter === 'all'
      ? state.watchlist
      : state.watchlist.filter((item) => item.status === filter);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
        <SearchHeader
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
          onClear={() => {
            setResults([]);
            setSearchSource(null);
          }}
          loading={searching}
          placeholder="Search AniList"
          rightAction={
            state.signedIn
              ? {
                  label: 'My Profile',
                  icon: <UserIcon size={14} color={colors.inkOnLight} strokeWidth={38} />,
                  onPress: () =>
                    openLuma(<LumaProfileSheet />, {
                      gradient: ['#2C1A1E', '#161114', '#0A0A0C'],
                      bottomMeta: {
                        placeholder: 'Search AniList',
                        ctaLabel: 'My Profile',
                        ctaIcon: <UserIcon size={14} color={colors.inkOnLight} strokeWidth={38} />,
                      },
                    }),
                  accessibilityLabel: `Open profile @${state.user.username}`,
                }
              : {
                  label: 'Sign In',
                  onPress: () =>
                    openLuma(<LumaProfileSheet />, {
                      gradient: ['#2C1A1E', '#161114', '#0A0A0C'],
                      bottomMeta: {
                        placeholder: 'Search AniList',
                        ctaLabel: 'My Profile',
                        ctaIcon: <UserIcon size={14} color={colors.inkOnLight} strokeWidth={38} />,
                      },
                    }),
                  accessibilityLabel: 'Sign in',
                }
          }
        />

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {results.length > 0 ? (
            <View style={styles.resultsSection}>
              <View style={styles.resultsHead}>
                <Text style={styles.resultsTitle}>
                  {searchSource === 'live' ? 'AniList' : 'Matches'}
                </Text>
                <SpringPressable onPress={() => setResults([])}>
                  <Text style={styles.clearText}>Clear</Text>
                </SpringPressable>
              </View>
              {results.map((anime, idx) => {
                const alreadyAdded = state.watchlist.some((w) => w.animeId === anime.id);
                return (
                  <View
                    key={anime.id}
                    style={[styles.resultRow, idx > 0 && styles.rowHairline]}
                  >
                    <PosterTile
                      title={anime.titleEnglish}
                      coverUrl={anime.coverUrl}
                      coverColor={anime.coverColor}
                      width={40}
                      aspectRatio={3 / 4}
                      compact
                      borderRadius={8}
                    />
                    <View style={styles.entryBody}>
                      <Text style={styles.entryTitle} numberOfLines={1}>
                        {anime.titleEnglish}
                      </Text>
                      <Text style={styles.entryMeta} numberOfLines={1}>
                        {anime.year} · {anime.episodesTotal} eps · {anime.studio}
                      </Text>
                    </View>
                    <SpringPressable
                      disabled={alreadyAdded}
                      onPress={() => addAnimeToList(anime, 'plan_to_watch')}
                      style={[
                        styles.addPill,
                        alreadyAdded && styles.addPillDone,
                      ]}
                    >
                      <Text
                        style={[
                          styles.addPillText,
                          alreadyAdded && styles.addPillDoneText,
                        ]}
                      >
                        {alreadyAdded ? 'Added' : 'Add'}
                      </Text>
                    </SpringPressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Quiet pill filter strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {STATUS_TABS.map((tab) => {
              const active = filter === tab.key;
              return (
                <SpringPressable
                  key={tab.key}
                  onPress={() => setFilter(tab.key)}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                >
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    {tab.label}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>

          {/* Borderless iOS list rows directly on canvas */}
          <View style={styles.listGroup}>
            {filteredList.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>Nothing here yet.</Text>
              </View>
            ) : (
              filteredList.map((entry, idx) => {
                const pct =
                  entry.episodesTotal > 0
                    ? Math.min(100, Math.round((entry.episodesWatched / entry.episodesTotal) * 100))
                    : 0;
                const isDone = entry.episodesWatched >= entry.episodesTotal;
                const showBar = !isDone && entry.episodesWatched > 0;
                return (
                  <SpringPressable
                    key={entry.id}
                    onPress={() => setEditing(entry)}
                    scaleTo={0.97}
                    style={[
                      styles.entryRow,
                      idx > 0 && styles.rowHairline,
                    ]}
                  >
                    <PosterTile
                      title={entry.titleEnglish}
                      coverUrl={entry.coverUrl}
                      coverColor={entry.coverColor}
                      width={44}
                      aspectRatio={3 / 4}
                      compact
                      borderRadius={8}
                    />
                    <View style={styles.entryBody}>
                      <Text style={styles.entryTitle} numberOfLines={1}>
                        {entry.titleEnglish}
                      </Text>
                      <Text style={styles.entryMeta} numberOfLines={1}>
                        {`${entry.episodesWatched}/${entry.episodesTotal} · ${STATUS_LABEL[entry.status]}`}
                        {entry.score !== null ? ` · ${entry.score}/10` : ''}
                      </Text>
                      {showBar ? (
                        <View style={styles.progressTrack}>
                          <View style={[styles.progressFill, { width: `${pct}%` }]} />
                        </View>
                      ) : null}
                    </View>

                    {isDone ? (
                      <View style={styles.doneMark} accessibilityLabel="Completed">
                        <CheckIcon size={16} color={colors.green} strokeWidth={40} />
                      </View>
                    ) : (
                      <SpringPressable
                        onPress={() => incrementEpisode(entry.animeId)}
                        scaleTo={0.88}
                        accessibilityLabel={`Mark next episode of ${entry.titleEnglish}`}
                        style={styles.stepBtn}
                      >
                        <Text style={styles.stepText}>+1</Text>
                      </SpringPressable>
                    )}
                  </SpringPressable>
                );
              })
            )}
          </View>
        </ScrollView>

        {/* Score & Status Editor Sheet */}
        <Modal
          visible={Boolean(editing)}
          transparent
          animationType="slide"
          onRequestClose={() => setEditing(null)}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            <View style={styles.modalBackdrop}>
            {editing ? (
              <View style={styles.sheet}>
                <View style={styles.grabber} />
                <View style={styles.sheetHead}>
                  <Text style={styles.sheetTitle} numberOfLines={1}>
                    {editing.titleEnglish}
                  </Text>
                  <SpringPressable
                    onPress={() => setEditing(null)}
                    scaleTo={0.88}
                    style={styles.closeBtn}
                  >
                    <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
                  </SpringPressable>
                </View>

                <Text style={styles.sheetLabel}>Status</Text>
                <View style={styles.statusGrid}>
                  {STATUS_TABS.filter((t) => t.key !== 'all').map((tab) => {
                    const statusVal = tab.key as WatchStatus;
                    const active = editing.status === statusVal;
                    return (
                      <SpringPressable
                        key={tab.key}
                        onPress={() => {
                          updateListEntry(editing.animeId, { status: statusVal });
                          setEditing({ ...editing, status: statusVal });
                        }}
                        style={[styles.statusChip, active && styles.statusChipActive]}
                      >
                        <Text
                          style={[
                            styles.statusChipText,
                            active && styles.statusChipTextActive,
                          ]}
                        >
                          {tab.label}
                        </Text>
                      </SpringPressable>
                    );
                  })}
                </View>

                <Text style={styles.sheetLabel}>Score</Text>
                <View style={styles.scoreRow}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                    const active = editing.score === num;
                    return (
                      <SpringPressable
                        key={num}
                        onPress={() => {
                          updateListEntry(editing.animeId, { score: num });
                          setEditing({ ...editing, score: num });
                        }}
                        scaleTo={0.90}
                        style={[styles.scoreBtn, active && styles.scoreBtnActive]}
                      >
                        <Text
                          style={[
                            styles.scoreBtnText,
                            active && styles.scoreBtnTextActive,
                          ]}
                        >
                          {num}
                        </Text>
                      </SpringPressable>
                    );
                  })}
                </View>

                <Button label="Done" fullWidth onPress={() => setEditing(null)} />
              </View>
            ) : null}
          </View>
          </GestureHandlerRootView>
        </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.dockClearance,
    gap: 14,
  },
  resultsSection: {
    gap: 2,
  },
  resultsHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
    paddingBottom: 4,
  },
  resultsTitle: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  clearText: {
    color: colors.coral,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 2,
  },
  addPill: {
    height: 30,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPillDone: {
    backgroundColor: '#222225',
  },
  addPillText: {
    color: colors.inkOnLight,
    fontSize: 12.5,
    fontWeight: fontWeights.semibold,
  },
  addPillDoneText: {
    color: colors.inkMuted,
    fontWeight: fontWeights.medium,
  },
  filterRow: {
    gap: 6,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 13,
    height: 32,
    borderRadius: radii.pill,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: colors.ink,
  },
  filterText: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  filterTextActive: {
    color: colors.inkOnLight,
    fontWeight: fontWeights.semibold,
  },
  listGroup: {
    paddingHorizontal: 2,
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.inkMuted,
    fontSize: 14,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 2,
  },
  rowHairline: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  entryBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  entryTitle: {
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 20,
    fontWeight: fontWeights.medium,
    letterSpacing: -0.2,
  },
  entryMeta: {
    color: colors.inkSecondary,
    fontSize: 12.5,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: 2.5,
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  stepBtn: {
    height: 30,
    minWidth: 42,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: colors.ink,
    fontSize: 12.5,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  doneMark: {
    width: 34,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.elevated,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: 20,
    paddingBottom: 34,
    gap: 14,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignSelf: 'center',
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sheetTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: fontWeights.semibold,
    flex: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetLabel: {
    color: colors.inkSecondary,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.inset,
  },
  statusChipActive: {
    backgroundColor: colors.ink,
  },
  statusChipText: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  statusChipTextActive: {
    color: colors.inkOnLight,
    fontWeight: fontWeights.semibold,
  },
  scoreRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  scoreBtn: {
    width: 32,
    height: 38,
    borderRadius: radii.sm,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreBtnActive: {
    backgroundColor: colors.coral,
  },
  scoreBtnText: {
    color: colors.inkSecondary,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  scoreBtnTextActive: {
    color: colors.ink,
  },
});
