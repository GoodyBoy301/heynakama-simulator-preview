import { useRouter } from 'expo-router';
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
import { CheckIcon, CloseIcon, SearchIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const GENRES = ['All', 'Cyberpunk', 'Music', 'Sports', 'Fantasy', 'Mecha'];

export default function CrewScreen() {
  const router = useRouter();
  const { state, toggleCrewMember } = useApp();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');

  const filtered = state.crew.filter((c) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.handle.toLowerCase().includes(q) ||
      c.displayName.toLowerCase().includes(q) ||
      c.sharedShows.some((s) => s.toLowerCase().includes(q));
    const matchesGenre = genre === 'All' || c.genres.includes(genre);
    return matchesQuery && matchesGenre;
  });

  const selectedCount = state.crew.filter((c) => c.selected).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.head}>
        <View>
          <Text style={styles.title}>Curate crew</Text>
          <Text style={styles.sub}>Pick collaborators who match your pace.</Text>
        </View>
        <SpringPressable onPress={() => router.back()} scaleTo={0.88} style={styles.closeBtn}>
          <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={32} />
        </SpringPressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchBar}>
          <SearchIcon size={17} color={colors.inkMuted} strokeWidth={32} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search @handle or anime..."
            placeholderTextColor={colors.inkMuted}
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {GENRES.map((g) => {
            const active = genre === g;
            return (
              <SpringPressable
                key={g}
                onPress={() => setGenre(g)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{g}</Text>
              </SpringPressable>
            );
          })}
        </ScrollView>

        <View style={styles.list}>
          {filtered.map((person) => (
            <SpringPressable
              key={person.handle}
              onPress={() => {
                toggleCrewMember(person.handle);
              }}
              scaleTo={0.97}
              style={[styles.card, person.selected && styles.cardSelected]}
            >
              <View style={styles.cardTop}>
                <View style={[styles.avatar, { backgroundColor: person.color }]}>
                  <Text style={styles.initials}>{person.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{person.displayName}</Text>
                    <Text style={styles.match}>{person.matchPct}% match</Text>
                  </View>
                  <Text style={styles.handle}>@{person.handle}</Text>
                </View>
                <View style={[styles.checkCircle, person.selected && styles.checkCircleActive]}>
                  {person.selected ? <CheckIcon size={14} color={colors.inkOnLight} strokeWidth={44} /> : null}
                </View>
              </View>
              <Text style={styles.bio}>{person.bio}</Text>
              <View style={styles.tagRow}>
                {person.sharedShows.map((show) => (
                  <View key={show} style={styles.tag}>
                    <Text style={styles.tagText}>{show}</Text>
                  </View>
                ))}
              </View>
            </SpringPressable>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={`Save crew (${selectedCount} selected)`}
          fullWidth
          onPress={() => {
            router.back();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  title: { color: colors.ink, fontSize: 24, fontWeight: fontWeights.semibold, letterSpacing: -0.5 },
  sub: { color: colors.inkSecondary, fontSize: 13 },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: 14 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.elevated,
    borderRadius: radii.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: { flex: 1, color: colors.ink, fontSize: 15 },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 13,
    height: 34,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.ink },
  chipText: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  chipTextActive: { color: colors.inkOnLight, fontWeight: fontWeights.semibold },
  list: { gap: 10 },
  card: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 14,
    gap: 10,
  },
  cardSelected: { borderColor: colors.coralBorder },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.ink, fontSize: 13, fontWeight: fontWeights.semibold },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: colors.ink, fontSize: 15, fontWeight: fontWeights.semibold },
  match: {
    color: colors.green,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    backgroundColor: colors.greenTint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
    overflow: 'hidden',
    fontVariant: ['tabular-nums'],
  },
  handle: { color: colors.inkMuted, fontSize: 12 },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  bio: { color: colors.inkSecondary, fontSize: 13, lineHeight: 18 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  tagText: { color: colors.inkSecondary, fontSize: 11, fontWeight: fontWeights.medium },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
});
