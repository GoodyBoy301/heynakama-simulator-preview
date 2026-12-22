import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { Button } from '@/components/Button';
import { CloseIcon, DownloadIcon, RefreshIcon } from '@/components/Icons';
import { PosterTile } from '@/components/PosterTile';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { WEEK_DAYS } from '@/data/seed';
import { OFFLINE_CATALOG } from '@/lib/anilist';
import { useApp } from '@/store/AppContext';
import { useOtaUpdate } from '@/store/UpdateContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

export default function ProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const router = useRouter();
  const { state, updateBio, setFavoriteSlot, signOut, resetDemoData } = useApp();
  const {
    status: otaStatus,
    appVersion,
    channel,
    isOtaSupported,
    updateId,
    lastCheckedAt,
    checkForUpdate,
    previewOtaUpdate,
    restoreToast,
  } = useOtaUpdate();

  const isSelf = !username || username === state.user.username;
  const crewMatch = state.crew.find((c) => c.handle === username);

  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(state.user.bio);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);

  const displayName = isSelf ? state.user.displayName : crewMatch?.displayName ?? `@${username}`;
  const handle = isSelf ? state.user.username : crewMatch?.handle ?? username;
  const initials = isSelf ? state.user.initials : crewMatch?.initials ?? handle.slice(0, 2).toUpperCase();
  const avatarColor = isSelf ? state.user.avatarColor : crewMatch?.color ?? colors.cobalt;
  const bio = isSelf ? state.user.bio : crewMatch?.bio ?? 'Late-night club regular.';
  const matchPct = isSelf ? state.user.matchPct : crewMatch?.matchPct ?? 86;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title="Nakama Card" rightSlot={<View />} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Nakama Card header */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
              <Text style={styles.initials}>{initials}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name}>{displayName}</Text>
              <Text style={styles.handle}>@{handle}</Text>
            </View>
            <View style={styles.matchPill}>
              <Text style={styles.matchText}>{matchPct}% overlap</Text>
            </View>
          </View>

          {editingBio ? (
            <View style={{ gap: 8 }}>
              <TextInput
                value={bioDraft}
                onChangeText={setBioDraft}
                style={styles.bioInput}
                multiline
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button
                  label="Save bio"
                  compact
                  onPress={() => {
                    updateBio(bioDraft);
                    setEditingBio(false);
                  }}
                />
                <Button
                  label="Cancel"
                  variant="secondary"
                  compact
                  onPress={() => {
                    setBioDraft(state.user.bio);
                    setEditingBio(false);
                  }}
                />
              </View>
            </View>
          ) : (
            <SpringPressable
              disabled={!isSelf}
              onPress={() => {
                setBioDraft(state.user.bio);
                setEditingBio(true);
              }}
              scaleTo={0.97}
            >
              <Text style={styles.bio}>{bio}</Text>
              {isSelf ? <Text style={styles.editHint}>Tap bio to edit</Text> : null}
            </SpringPressable>
          )}

          {/* Club badges */}
          <View style={styles.badgeRow}>
            {state.clubs
              .filter((c) => c.joined)
              .map((c) => (
                <SpringPressable
                  key={c.id}
                  onPress={() => router.push(`/clubs/${c.slug}`)}
                  style={styles.clubChip}
                >
                  <Text style={styles.clubChipText}>{c.shortName}</Text>
                </SpringPressable>
              ))}
          </View>
        </View>

        {/* 3x3 Favorite anime poster grid */}
        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>3×3 Favorites</Text>
            {isSelf ? <Text style={styles.muted}>Tap any tile to swap</Text> : null}
          </View>
          <View style={styles.grid3x3}>
            {state.user.favorites.slice(0, 9).map((anime, idx) => (
              <SpringPressable
                key={idx}
                disabled={!isSelf}
                onPress={() => {
                  setPickerSlot(idx);
                }}
                scaleTo={0.95}
                style={styles.gridCell}
              >
                <PosterTile
                  title={anime?.titleEnglish ?? 'Pick'}
                  coverUrl={anime?.coverUrl}
                  coverColor={anime?.coverColor ?? colors.inset}
                  aspectRatio={1}
                  compact
                />
              </SpringPressable>
            ))}
          </View>
        </View>

        {/* 7-day screening week */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Screening Week</Text>
          <View style={styles.weekRow}>
            {WEEK_DAYS.map((d) => (
              <View
                key={d.key}
                style={[styles.weekCell, d.hasEvent && styles.weekCellActive]}
              >
                <Text style={styles.weekShort}>{d.short}</Text>
                <Text style={[styles.weekNum, d.hasEvent && { color: colors.ink }]}>{d.num}</Text>
              </View>
            ))}
          </View>
        </View>

        {isSelf ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App & Updates</Text>
            <View style={styles.otaGroup}>
              <View style={[styles.otaRow, styles.otaRowBorder]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.otaTitle}>Version {appVersion}</Text>
                  <Text style={styles.muted}>
                    {updateId ? `Update ${updateId}` : isOtaSupported ? 'Embedded build' : 'Expo Go runtime'}
                    {lastCheckedAt ? ` · Checked ${lastCheckedAt}` : ''}
                  </Text>
                </View>
                <View style={[styles.modePill, isOtaSupported && styles.modePillLive]}>
                  <Text style={[styles.modePillText, isOtaSupported && { color: colors.green }]}>
                    {isOtaSupported ? channel.toUpperCase() : 'EXPO GO'}
                  </Text>
                </View>
              </View>

              <SpringPressable
                onPress={() => checkForUpdate({ interactive: true })}
                scaleTo={0.97}
                style={[
                  styles.otaRow,
                  styles.otaRowBorder,
                ]}
              >
                <RefreshIcon size={17} color={colors.ink} strokeWidth={32} />
                <Text style={[styles.otaTitle, { flex: 1 }]}>Check for updates</Text>
              </SpringPressable>

              <SpringPressable
                onPress={previewOtaUpdate}
                scaleTo={0.97}
                style={[
                  styles.otaRow,
                  otaStatus === 'closed' && styles.otaRowBorder,
                ]}
              >
                <DownloadIcon size={17} color={colors.coral} strokeWidth={32} />
                <View style={{ flex: 1, gap: 1 }}>
                  <Text style={styles.otaTitle}>Preview OTA update</Text>
                  <Text style={styles.muted}>Test the download and restart flow</Text>
                </View>
              </SpringPressable>

              {otaStatus === 'closed' ? (
                <SpringPressable
                  onPress={restoreToast}
                  scaleTo={0.97}
                  style={styles.otaRow}
                >
                  <DownloadIcon size={17} color={colors.ink} strokeWidth={32} />
                  <View style={{ flex: 1, gap: 1 }}>
                    <Text style={styles.otaTitle}>Show minimized update</Text>
                    <Text style={styles.muted}>Restore the update toast</Text>
                  </View>
                </SpringPressable>
              ) : null}
            </View>
          </View>
        ) : null}

        {isSelf ? (
          <View style={styles.accountActions}>
            <Button
              label="Sign out"
              variant="secondary"
              fullWidth
              onPress={() => {
                signOut();
                router.replace('/auth');
              }}
            />
            <Button
              label="Reset demo data"
              variant="ghost"
              fullWidth
              onPress={async () => {
                await resetDemoData();
              }}
            />
          </View>
        ) : null}
      </ScrollView>

      {/* Swap favorite tile modal */}
      <Modal visible={pickerSlot !== null} transparent animationType="slide" onRequestClose={() => setPickerSlot(null)}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.grabber} />
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Pick slot {(pickerSlot ?? 0) + 1}</Text>
              <SpringPressable
                onPress={() => setPickerSlot(null)}
                scaleTo={0.88}
                style={styles.closeBtn}
              >
                <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
              </SpringPressable>
            </View>
            <ScrollView style={{ maxHeight: 340 }} contentContainerStyle={{ gap: 8 }}>
              {OFFLINE_CATALOG.map((anime) => (
                <SpringPressable
                  key={anime.id}
                  onPress={() => {
                    if (pickerSlot !== null) setFavoriteSlot(pickerSlot, anime);
                    setPickerSlot(null);
                  }}
                  scaleTo={0.97}
                  style={styles.pickRow}
                >
                  <View style={[styles.pickDot, { backgroundColor: anime.coverColor }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickTitle}>{anime.titleEnglish}</Text>
                    <Text style={styles.muted}>{anime.year} · {anime.studio}</Text>
                  </View>
                </SpringPressable>
              ))}
            </ScrollView>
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
  card: {
    backgroundColor: colors.elevated,
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 18,
    gap: 14,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.ink, fontSize: 17, fontWeight: fontWeights.semibold },
  name: { color: colors.ink, fontSize: 20, fontWeight: fontWeights.semibold, letterSpacing: -0.3 },
  handle: { color: colors.inkSecondary, fontSize: 13, fontWeight: fontWeights.regular },
  matchPill: {
    backgroundColor: colors.greenTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  matchText: {
    color: colors.green,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  bio: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  editHint: { color: colors.inkMuted, fontSize: 11, marginTop: 4 },
  bioInput: {
    backgroundColor: colors.inset,
    borderRadius: radii.md,
    padding: 12,
    color: colors.ink,
    fontSize: 14,
    minHeight: 68,
    textAlignVertical: 'top',
  },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  clubChip: {
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  clubChipText: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  section: { gap: 10 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: fontWeights.semibold },
  muted: { color: colors.inkMuted, fontSize: 12 },
  grid3x3: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCell: { width: '31.6%' },
  weekRow: { flexDirection: 'row', gap: 6 },
  weekCell: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    gap: 2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.hairline,
  },
  weekCellActive: { borderColor: colors.coralBorder, backgroundColor: colors.coralTint },
  weekShort: { color: colors.inkMuted, fontSize: 10, fontWeight: fontWeights.semibold },
  weekNum: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  accountActions: { gap: 8, marginTop: 4 },
  otaGroup: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    overflow: 'hidden',
  },
  otaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    minHeight: 52,
    paddingVertical: 10,
  },
  otaRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  otaTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.medium,
  },
  modePill: {
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  modePillLive: {
    backgroundColor: colors.greenTint,
  },
  modePillText: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.elevated,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: 20,
    paddingBottom: 32,
    gap: 12,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignSelf: 'center',
  },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { color: colors.ink, fontSize: 18, fontWeight: fontWeights.semibold },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  pickDot: { width: 32, height: 32, borderRadius: radii.sm },
  pickTitle: { color: colors.ink, fontSize: 14, fontWeight: fontWeights.semibold },
});
