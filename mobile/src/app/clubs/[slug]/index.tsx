import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AvatarStack } from '@/components/AvatarStack';
import { Button } from '@/components/Button';
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  PlayCircleIcon,
  PlusIcon,
} from '@/components/Icons';
import { PosterTile } from '@/components/PosterTile';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { OFFLINE_CATALOG, type AnimeSummary } from '@/lib/anilist';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

export default function ClubDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { state, toggleJoinClub, generateInviteCode, toggleVote, nominateAnime } = useApp();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [pitchOpen, setPitchOpen] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<AnimeSummary | null>(
    OFFLINE_CATALOG[9] ?? OFFLINE_CATALOG[0]
  );
  const [pitchText, setPitchText] = useState('');

  const quickPicks = useMemo(() => OFFLINE_CATALOG.slice(0, 12), []);

  const club = state.clubs.find((c) => c.slug === slug);
  if (!club) {
    return (
      <SafeAreaView style={styles.safe}>
        <TopHeader showBack title="Club not found" />
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>This club wandered off.</Text>
          <Button label="Back to Clubs" onPress={() => router.replace('/(tabs)')} />
        </View>
      </SafeAreaView>
    );
  }

  const cycles = state.cycles.filter((cy) => cy.clubSlug === club.slug);
  const openBallots = cycles.filter(
    (cy) => cy.phase === 'voting' || cy.phase === 'nominating'
  );
  const activeBallot = openBallots[0] ?? null;
  const liveParty = state.parties.find((p) => p.clubSlug === club.slug);

  const handleSubmitPitch = () => {
    if (!activeBallot || !selectedAnime || !pitchText.trim()) return;
    nominateAnime(activeBallot.id, selectedAnime, pitchText.trim());
    setPitchText('');
    setPitchOpen(false);
  };

  const copyCode = async (code: string) => {
    await Clipboard.setStringAsync(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title={club.shortName} showNewRoom />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Identity hero */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadges}>
            <View style={styles.visBadge}>
              <Text style={styles.visText}>{club.visibility.toUpperCase()}</Text>
            </View>
            {club.liveNow ? (
              <View style={styles.liveBadge}>
                <Text style={styles.liveText}>LIVE NOW</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.title}>{club.name}</Text>
          <Text style={styles.desc}>{club.description}</Text>

          <View style={styles.heroMeta}>
            <AvatarStack
              people={club.members.map((m) => ({ initials: m.initials, color: m.color }))}
              extraCount={Math.max(0, club.memberCount - 4)}
              size={28}
            />
            <Text style={styles.metaText}>
              {club.memberCount} members · {club.nextScreening}
            </Text>
          </View>

          <View style={styles.heroActions}>
            <Button
              label={club.joined ? 'Joined' : 'Join Club'}
              variant={club.joined ? 'secondary' : 'primary'}
              compact
              onPress={() => toggleJoinClub(club.slug)}
              style={{ flex: 1 }}
            />
            {liveParty ? (
              <Button
                label="Watch Party"
                variant="coral"
                compact
                icon={<PlayCircleIcon size={16} color={colors.ink} strokeWidth={32} />}
                onPress={() => router.push(`/clubs/${club.slug}/party/${liveParty.id}`)}
                style={{ flex: 1 }}
              />
            ) : null}
          </View>
        </View>

        {/* Up for Vote (club-specific recommendations) */}
        {openBallots.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Up for Vote</Text>
              <SpringPressable
                onPress={() => setPitchOpen(true)}
                style={styles.genBtn}
              >
                <PlusIcon size={13} color={colors.ink} strokeWidth={40} />
                <Text style={styles.genText}>Pitch</Text>
              </SpringPressable>
            </View>
            {openBallots.map((ballot) => {
              const sorted = [...ballot.nominations].sort(
                (a, b) => b.votes.length - a.votes.length
              );
              return (
                <View key={ballot.id} style={styles.group}>
                  {sorted.map((nom, idx) => {
                    const voted = nom.votes.includes(state.user.username);
                    return (
                      <View
                        key={nom.id}
                        style={[
                          styles.nomRow,
                          idx < sorted.length - 1 && styles.rowBorder,
                        ]}
                      >
                        <PosterTile
                          title={nom.anime.titleEnglish}
                          coverUrl={nom.anime.coverUrl}
                          coverColor={nom.anime.coverColor}
                          width={40}
                          aspectRatio={3 / 4}
                          compact
                        />
                        <SpringPressable
                          onPress={() =>
                            router.push(`/clubs/${club.slug}/cycles/${ballot.id}`)
                          }
                          scaleTo={0.97}
                          style={{ flex: 1, gap: 2 }}
                        >
                          <Text style={styles.rowTitle} numberOfLines={1}>
                            {nom.anime.titleEnglish}
                          </Text>
                          <Text style={styles.muted} numberOfLines={2}>
                            {nom.pitch}
                          </Text>
                          <Text style={styles.nomMeta}>
                            @{nom.nominatedBy} · {nom.anime.episodesTotal} ep
                          </Text>
                        </SpringPressable>
                        <SpringPressable
                          onPress={() => toggleVote(ballot.id, nom.id)}
                          scaleTo={0.90}
                          accessibilityLabel={
                            voted
                              ? `Remove vote for ${nom.anime.titleEnglish}`
                              : `Vote for ${nom.anime.titleEnglish}`
                          }
                          style={[
                            styles.voteBtn,
                            voted && styles.voteBtnActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.voteArrow,
                              voted && styles.voteTextActive,
                            ]}
                          >
                            ▲
                          </Text>
                          <Text
                            style={[
                              styles.voteCount,
                              voted && styles.voteTextActive,
                            ]}
                          >
                            {nom.votes.length}
                          </Text>
                        </SpringPressable>
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </View>
        ) : null}

        {/* Cycles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Watch Cycles</Text>
          <View style={styles.group}>
            {cycles.length === 0 ? (
              <View style={styles.emptyRow}>
                <Text style={styles.muted}>No active cycles yet. Check back Sunday.</Text>
              </View>
            ) : (
              cycles.map((cy, idx) => (
                <SpringPressable
                  key={cy.id}
                  onPress={() => router.push(`/clubs/${club.slug}/cycles/${cy.id}`)}
                  scaleTo={0.97}
                  style={[
                    styles.row,
                    idx < cycles.length - 1 && styles.rowBorder,
                  ]}
                >
                  <View style={{ flex: 1, gap: 3 }}>
                    <View style={styles.cycleHead}>
                      <Text style={styles.rowTitle}>{cy.title}</Text>
                      <View
                        style={[
                          styles.phaseBadge,
                          cy.phase === 'active' && { backgroundColor: colors.greenTint },
                          cy.phase === 'voting' && { backgroundColor: colors.coralTint },
                        ]}
                      >
                        <Text
                          style={[
                            styles.phaseText,
                            cy.phase === 'active' && { color: colors.green },
                            cy.phase === 'voting' && { color: colors.coral },
                          ]}
                        >
                          {cy.phase.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.muted}>{cy.paceNote}</Text>
                  </View>
                  <ChevronRightIcon size={16} color={colors.inkMuted} strokeWidth={32} />
                </SpringPressable>
              ))
            )}
          </View>
        </View>

        {/* Quick Thread jump */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Episode Threads</Text>
          <View style={styles.group}>
            {[4, 5].map((ep, idx) => (
              <SpringPressable
                key={ep}
                onPress={() => router.push(`/clubs/${club.slug}/episodes/${ep}`)}
                scaleTo={0.97}
                style={[
                  styles.row,
                  idx === 0 && styles.rowBorder,
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.rowTitle}>
                    Ep {ep} · {ep === 4 ? 'Unlocked' : 'Spoiler-gated'}
                  </Text>
                  <Text style={styles.muted}>
                    {ep === 4 ? 'Gateway Shuffle · 3 notes' : 'Ballad of Fallen Angels · Mark watched to read'}
                  </Text>
                </View>
                <ChevronRightIcon size={16} color={colors.inkMuted} strokeWidth={36} />
              </SpringPressable>
            ))}
          </View>
        </View>

        {/* Roster */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Roster</Text>
            <SpringPressable onPress={() => router.push('/clubs/crew')}>
              <Text style={styles.link}>Curate crew</Text>
            </SpringPressable>
          </View>
          <View style={styles.group}>
            {club.members.map((m, idx) => (
              <SpringPressable
                key={m.handle}
                onPress={() => router.push(`/u/${m.handle}`)}
                scaleTo={0.97}
                style={[
                  styles.row,
                  idx < club.members.length - 1 && styles.rowBorder,
                ]}
              >
                <View style={[styles.memberAvatar, { backgroundColor: m.color }]}>
                  <Text style={styles.memberInitials}>{m.initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>@{m.handle}</Text>
                  <Text style={styles.muted}>
                    {m.role} · Ep {m.progressEp}
                  </Text>
                </View>
                <View
                  style={[
                    styles.paceBadge,
                    m.onPace && { backgroundColor: colors.greenTint },
                  ]}
                >
                  <Text
                    style={[
                      styles.paceText,
                      m.onPace && { color: colors.green },
                    ]}
                  >
                    {m.onPace ? 'On pace' : 'Behind'}
                  </Text>
                </View>
              </SpringPressable>
            ))}
          </View>
        </View>

        {/* Invite codes */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Invite Codes</Text>
            <SpringPressable
              onPress={() => {
                generateInviteCode(club.slug);
              }}
              style={styles.genBtn}
            >
              <PlusIcon size={13} color={colors.ink} strokeWidth={40} />
              <Text style={styles.genText}>Generate</Text>
            </SpringPressable>
          </View>
          <View style={styles.group}>
            {club.inviteCodes.map((code, idx) => {
              const copied = copiedCode === code;
              return (
                <SpringPressable
                  key={code}
                  onPress={() => copyCode(code)}
                  scaleTo={0.97}
                  style={[
                    styles.row,
                    idx < club.inviteCodes.length - 1 && styles.rowBorder,
                  ]}
                >
                  <Text style={styles.codeText}>{code}</Text>
                  {copied ? (
                    <View style={styles.copiedRow}>
                      <CheckIcon size={14} color={colors.green} strokeWidth={40} />
                      <Text style={[styles.muted, { color: colors.green }]}>Copied</Text>
                    </View>
                  ) : (
                    <CopyIcon size={16} color={colors.inkSecondary} strokeWidth={32} />
                  )}
                </SpringPressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={pitchOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPitchOpen(false)}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>Pitch an anime</Text>
              <SpringPressable
                onPress={() => setPitchOpen(false)}
                scaleTo={0.88}
                style={styles.closeBtn}
                accessibilityLabel="Close"
              >
                <CloseIcon size={18} color={colors.ink} strokeWidth={34} />
              </SpringPressable>
            </View>
            <Text style={styles.muted}>
              For {activeBallot?.title ?? club.name}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {quickPicks.map((anime) => {
                const active = selectedAnime?.id === anime.id;
                return (
                  <SpringPressable
                    key={anime.id}
                    onPress={() => setSelectedAnime(anime)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        active && styles.chipTextActive,
                      ]}
                      numberOfLines={1}
                    >
                      {anime.titleEnglish}
                    </Text>
                  </SpringPressable>
                );
              })}
            </ScrollView>
            <TextInput
              value={pitchText}
              onChangeText={setPitchText}
              placeholder="Short pitch for the club…"
              placeholderTextColor={colors.inkMuted}
              style={styles.modalInput}
              multiline
            />
            <Button
              label="Submit Recommendation"
              fullWidth
              onPress={handleSubmitPitch}
              disabled={!selectedAnime || !pitchText.trim()}
            />
          </View>
        </View>
        </GestureHandlerRootView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 40, gap: 18 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  emptyTitle: { color: colors.ink, fontSize: 18, fontWeight: fontWeights.semibold },
  heroCard: {
    backgroundColor: colors.elevated,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 18,
    gap: 10,
  },
  heroBadges: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  visBadge: {
    backgroundColor: colors.inset,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  visText: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.coralTint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  liveText: {
    fontFamily: fonts.mono,
    color: colors.coral,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  title: { color: colors.ink, fontSize: 26, fontWeight: fontWeights.semibold, letterSpacing: -0.6 },
  desc: { color: colors.inkSecondary, fontSize: 14, lineHeight: 20 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 },
  metaText: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  heroActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  section: { gap: 10 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: fontWeights.semibold },
  link: { color: colors.coral, fontSize: 13, fontWeight: fontWeights.medium },
  group: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
  },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
  emptyRow: { padding: 16 },
  cycleHead: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  rowTitle: { color: colors.ink, fontSize: 15, fontWeight: fontWeights.semibold },
  muted: { color: colors.inkSecondary, fontSize: 12 },
  phaseBadge: {
    backgroundColor: colors.inset,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  phaseText: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  memberAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberInitials: { color: colors.ink, fontSize: 11, fontWeight: fontWeights.semibold },
  paceBadge: {
    backgroundColor: colors.inset,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  paceText: { color: colors.inkSecondary, fontSize: 11, fontWeight: fontWeights.medium },
  genBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.inset,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  genText: { color: colors.ink, fontSize: 12, fontWeight: fontWeights.medium },
  codeText: {
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 14,
    fontWeight: fontWeights.semibold,
    letterSpacing: 1,
  },
  copiedRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  nomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  nomMeta: {
    color: colors.inkMuted,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  voteBtn: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  voteBtnActive: {
    backgroundColor: colors.ink,
  },
  voteArrow: {
    color: colors.inkMuted,
    fontSize: 9,
    lineHeight: 10,
  },
  voteCount: {
    color: colors.ink,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  voteTextActive: {
    color: colors.inkOnLight,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#141416',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: spacing.lg,
    paddingTop: 18,
    paddingBottom: 34,
    gap: 12,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: fontWeights.semibold,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    height: 32,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.ink,
  },
  chipText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  chipTextActive: {
    color: colors.inkOnLight,
    fontWeight: fontWeights.semibold,
  },
  modalInput: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    color: colors.ink,
    fontSize: 14.5,
    textAlignVertical: 'top',
  },
});
