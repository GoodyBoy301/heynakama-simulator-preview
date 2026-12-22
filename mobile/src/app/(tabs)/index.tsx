import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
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
import { ChevronRightIcon, CloseIcon, PlusIcon } from '@/components/Icons';
import { useLumaPush } from '@/components/LumaPushProvider';
import { LumaNewClubSheet } from '@/components/LumaSheets';
import { SearchHeader } from '@/components/SearchHeader';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../../assets/images/hero_anime.jpg');

export default function ClubsHomeScreen() {
  const router = useRouter();
  const { openLuma } = useLumaPush();
  const { state, createClub, redeemInviteCode, toggleJoinClub } = useApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  const [clubName, setClubName] = useState('');
  const [clubDesc, setClubDesc] = useState('');
  const [clubPrivate, setClubPrivate] = useState(false);

  const [inviteCode, setInviteCode] = useState('');
  const [inviteFeedback, setInviteFeedback] = useState<string | null>(null);
  const [inviteOk, setInviteOk] = useState(false);

  const myClubs = state.clubs.filter((c) => c.joined);
  const discoverClubs = state.clubs.filter((c) => !c.joined);
  const tonightPass = state.screenings[0];
  const liveParty = state.parties.find((p) => p.isLive) ?? state.parties[0];

  const handleCreateClub = () => {
    if (!clubName.trim()) return;
    const created = createClub({
      name: clubName,
      description: clubDesc,
      visibility: clubPrivate ? 'private' : 'public',
    });
    setClubName('');
    setClubDesc('');
    setClubPrivate(false);
    setCreateOpen(false);
    router.push(`/clubs/${created.slug}`);
  };

  const handleRedeem = () => {
    const res = redeemInviteCode(inviteCode);
    setInviteFeedback(res.message);
    setInviteOk(res.ok);
    if (res.ok && res.clubSlug) {
      setTimeout(() => {
        setInviteOpen(false);
        setInviteCode('');
        setInviteFeedback(null);
        router.push(`/clubs/${res.clubSlug}`);
      }, 450);
    }
  };

  const epLabel = tonightPass?.epLabel
    ? tonightPass.epLabel.split('·')[0].trim()
    : 'Ep 04';
  const showTitle = tonightPass?.showTitle ?? 'Cowboy Bebop';
  const timeLabel = tonightPass?.timeLabel ?? '20:00';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SearchHeader
        placeholder="Search clubs or anime"
        rightAction={{
          label: 'New Club',
          icon: <PlusIcon size={14} color={colors.inkOnLight} strokeWidth={42} />,
          onPress: () =>
            openLuma(<LumaNewClubSheet />, {
              gradient: ['#183538', '#101D20', '#0A0A0C'],
              bottomMeta: {
                placeholder: 'Search clubs or anime',
                ctaLabel: 'New Club',
                ctaIcon: <PlusIcon size={14} color={colors.inkOnLight} strokeWidth={42} />,
              },
            }),
          accessibilityLabel: 'New club',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Unobstructed photographic hero card */}
        <View style={styles.pass}>
          <View style={styles.passImg}>
            <Image
              source={HERO_IMAGE}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <LinearGradient
              colors={[
                'rgba(10,10,12,0.0)',
                'rgba(10,10,12,0.12)',
                'rgba(20,20,22,0.96)',
              ]}
              locations={[0, 0.48, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.passShow}>
              <Text style={styles.passMeta}>
                {liveParty?.isLive ? (
                  <Text style={styles.passLive}>Live</Text>
                ) : (
                  'Tonight'
                )}
                {` · ${epLabel} · ${timeLabel}`}
              </Text>
              <Text style={styles.passTitle} numberOfLines={1}>
                {showTitle}
              </Text>
            </View>
          </View>

          <View style={styles.passFooter}>
            <SpringPressable
              onPress={() => {
                if (liveParty) {
                  router.push(`/clubs/${liveParty.clubSlug}/party/${liveParty.id}`);
                } else {
                  router.push('/(tabs)/screenings');
                }
              }}
              style={styles.passCta}
            >
              <Text style={styles.passCtaText}>Join Party</Text>
            </SpringPressable>
            <SpringPressable
              onPress={() => {
                router.push('/(tabs)/screenings');
              }}
              style={styles.passSecondary}
            >
              <Text style={styles.passSecondaryText}>Pass</Text>
            </SpringPressable>
          </View>
        </View>

        {/* Quiet borderless iOS club rows directly on canvas */}
        <View style={styles.clubGroup}>
          {myClubs.map((club, idx) => (
            <SpringPressable
              key={club.id}
              onPress={() => router.push(`/clubs/${club.slug}`)}
              scaleTo={0.97}
              style={[
                styles.clubRow,
                idx > 0 && styles.clubRowHairline,
              ]}
            >
              <View style={styles.clubMeta}>
                <Text style={styles.clubName} numberOfLines={1}>
                  {club.name}
                </Text>
                <Text style={styles.clubSub} numberOfLines={1}>
                  {club.currentShow} · {club.nextScreening}
                </Text>
              </View>
              {club.liveNow ? (
                <Text style={styles.clubLive}>Live</Text>
              ) : (
                <ChevronRightIcon size={14} color="rgba(255,255,255,0.28)" strokeWidth={32} />
              )}
            </SpringPressable>
          ))}
        </View>

        {/* Subtle actions row */}
        <View style={styles.inlineActions}>
          <SpringPressable
            onPress={() => setCreateOpen(true)}
            style={styles.inlineActionBtn}
          >
            <Text style={styles.inlineActionText}>New club</Text>
          </SpringPressable>
          <Text style={styles.actionDot}>·</Text>
          <SpringPressable
            onPress={() => setInviteOpen(true)}
            style={styles.inlineActionBtn}
          >
            <Text style={styles.inlineActionText}>Redeem code</Text>
          </SpringPressable>
          <Text style={styles.actionDot}>·</Text>
          <SpringPressable
            onPress={() => router.push('/rooms/new')}
            style={styles.inlineActionBtn}
          >
            <Text style={styles.inlineActionText}>New room</Text>
          </SpringPressable>
          <Text style={styles.actionDot}>·</Text>
          <SpringPressable
            onPress={() => router.push('/lounge')}
            style={styles.inlineActionBtn}
          >
            <Text style={styles.inlineActionText}>Lounge</Text>
          </SpringPressable>
        </View>

        {/* Discover — borderless iOS rows */}
        {discoverClubs.length > 0 ? (
          <View style={styles.discoverSection}>
            <Text style={styles.sectionLabel}>Discover</Text>
            <View style={styles.clubGroup}>
              {discoverClubs.map((club, idx) => (
                <View
                  key={club.id}
                  style={[styles.clubRow, idx > 0 && styles.clubRowHairline]}
                >
                  <SpringPressable
                    onPress={() => router.push(`/clubs/${club.slug}`)}
                    scaleTo={0.97}
                    style={styles.clubMeta}
                  >
                    <Text style={styles.clubName} numberOfLines={1}>
                      {club.name}
                    </Text>
                    <Text style={styles.clubSub} numberOfLines={1}>
                      {club.description}
                    </Text>
                  </SpringPressable>
                  <SpringPressable
                    onPress={() => {
                      if (club.visibility === 'private') {
                        setInviteOpen(true);
                      } else {
                        toggleJoinClub(club.slug);
                      }
                    }}
                    style={styles.joinPill}
                  >
                    <Text style={styles.joinPillText}>
                      {club.visibility === 'private' ? 'Code' : 'Join'}
                    </Text>
                  </SpringPressable>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Create Club Modal */}
      <Modal
        visible={createOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setCreateOpen(false)}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.grabber} />
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>New club</Text>
              <SpringPressable
                onPress={() => setCreateOpen(false)}
                scaleTo={0.88}
                style={styles.closeBtn}
              >
                <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
              </SpringPressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Club name</Text>
              <TextInput
                value={clubName}
                onChangeText={setClubName}
                placeholder="Late Night Mecha"
                placeholderTextColor={colors.inkMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Vibe</Text>
              <TextInput
                value={clubDesc}
                onChangeText={setClubDesc}
                placeholder="One episode every Friday. No spoilers."
                placeholderTextColor={colors.inkMuted}
                style={[styles.input, { minHeight: 74, textAlignVertical: 'top' }]}
                multiline
              />
            </View>

            <View style={styles.segmentRow}>
              <SpringPressable
                onPress={() => setClubPrivate(false)}
                style={[styles.visBtn, !clubPrivate && styles.visBtnActive]}
              >
                <Text style={[styles.visText, !clubPrivate && styles.visTextActive]}>
                  Public
                </Text>
              </SpringPressable>
              <SpringPressable
                onPress={() => setClubPrivate(true)}
                style={[styles.visBtn, clubPrivate && styles.visBtnActive]}
              >
                <Text style={[styles.visText, clubPrivate && styles.visTextActive]}>
                  Invite-only
                </Text>
              </SpringPressable>
            </View>

            <Button
              label="Create Club"
              fullWidth
              disabled={!clubName.trim()}
              onPress={handleCreateClub}
            />
          </View>
        </View>
        </GestureHandlerRootView>
      </Modal>

      {/* Redeem Invite Code Modal */}
      <Modal
        visible={inviteOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setInviteOpen(false)}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.grabber} />
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>Join by invite</Text>
              <SpringPressable
                onPress={() => setInviteOpen(false)}
                scaleTo={0.88}
                style={styles.closeBtn}
              >
                <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
              </SpringPressable>
            </View>

            <Text style={styles.hint}>Try PAPRIKA-06 or KEY-FRAME-12.</Text>

            <TextInput
              value={inviteCode}
              onChangeText={(t) => {
                setInviteCode(t.toUpperCase());
                setInviteFeedback(null);
              }}
              placeholder="NKM-000-XXX"
              placeholderTextColor={colors.inkMuted}
              autoCapitalize="characters"
              style={[styles.input, styles.codeInput]}
            />

            {inviteFeedback ? (
              <Text style={[styles.feedback, { color: inviteOk ? colors.green : colors.coral }]}>
                {inviteFeedback}
              </Text>
            ) : null}

            <Button label="Redeem Code" fullWidth onPress={handleRedeem} />
          </View>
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
  pass: {
    borderRadius: 20,
    backgroundColor: '#141416',
    overflow: 'hidden',
  },
  passImg: {
    height: 204,
    padding: 16,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  passShow: {
    gap: 2,
    zIndex: 2,
  },
  passMeta: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12.5,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  passLive: {
    color: colors.coral,
    fontWeight: fontWeights.medium,
  },
  passTitle: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 27,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.55,
  },
  passFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
    backgroundColor: '#141416',
  },
  passCta: {
    flex: 1,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passCtaText: {
    color: colors.inkOnLight,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.15,
  },
  passSecondary: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passSecondaryText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 13.5,
    fontWeight: fontWeights.medium,
  },
  clubGroup: {
    paddingHorizontal: 2,
  },
  clubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 2,
  },
  clubRowHairline: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  clubMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  clubName: {
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 20,
    fontWeight: fontWeights.medium,
    letterSpacing: -0.2,
  },
  clubSub: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.regular,
  },
  clubLive: {
    color: colors.coral,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  inlineActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 4,
    paddingTop: 2,
  },
  inlineActionBtn: {
    paddingVertical: 4,
  },
  inlineActionText: {
    color: colors.inkSecondary,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
  },
  actionDot: {
    color: colors.inkMuted,
    fontSize: 12,
  },
  discoverSection: {
    gap: 4,
    paddingTop: 6,
  },
  sectionLabel: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: fontWeights.medium,
    paddingHorizontal: 4,
  },
  joinPill: {
    height: 30,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinPillText: {
    color: colors.ink,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.elevated,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: 20,
    paddingBottom: 34,
    gap: 14,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairlineStrong,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignSelf: 'center',
    marginBottom: 2,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: fontWeights.semibold,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    color: colors.inkSecondary,
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  input: {
    backgroundColor: colors.inset,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 15,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  codeInput: {
    fontFamily: fonts.mono,
    textAlign: 'center',
    letterSpacing: 1.5,
    fontSize: 17,
  },
  segmentRow: {
    flexDirection: 'row',
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    padding: 3,
    gap: 3,
  },
  visBtn: {
    flex: 1,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visBtnActive: {
    backgroundColor: colors.insetPressed,
  },
  visText: {
    color: colors.inkSecondary,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  visTextActive: {
    color: colors.ink,
    fontWeight: fontWeights.semibold,
  },
  hint: {
    color: colors.inkSecondary,
    fontSize: 13,
  },
  feedback: {
    fontSize: 13,
    fontWeight: fontWeights.medium,
    textAlign: 'center',
  },
});
