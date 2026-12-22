import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { CloseIcon } from '@/components/Icons';
import { SpringPressable } from '@/components/SpringPressable';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

export default function NewRoomSheet() {
  const router = useRouter();
  const { state, createRoom } = useApp();

  const [clubSlug, setClubSlug] = useState(state.clubs[0]?.slug ?? '90s-ova-sundays');
  const [showTitle, setShowTitle] = useState('Cowboy Bebop');
  const [ep, setEp] = useState('4');
  const [epTitle, setEpTitle] = useState('Gateway Shuffle');
  const [isPrivate, setIsPrivate] = useState(false);
  const [scheduleTonight, setScheduleTonight] = useState(false);
  const [invited, setInvited] = useState<string[]>(['yuna_m', 'ren_t']);

  const toggleInvite = (handle: string) => {
    setInvited((prev) =>
      prev.includes(handle) ? prev.filter((h) => h !== handle) : [...prev, handle]
    );
  };

  const handleStart = () => {
    const room = createRoom({
      clubSlug,
      showTitle,
      ep: Math.max(1, Number(ep) || 1),
      epTitle,
      isPrivate,
      scheduleLabel: scheduleTonight ? 'TONIGHT · 22:00' : 'LIVE NOW',
      invitedHandles: invited,
    });
    router.replace(`/clubs/${room.clubSlug}/party/${room.id}`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'top']}>
      <View style={styles.grabber} />
      <View style={styles.head}>
        <Text style={styles.title}>New watch room</Text>
        <SpringPressable
          onPress={() => router.back()}
          scaleTo={0.88}
          accessibilityLabel="Close"
          style={styles.closeBtn}
        >
          <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
        </SpringPressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Grouped inset form */}
        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.label}>Show</Text>
            <TextInput
              value={showTitle}
              onChangeText={setShowTitle}
              placeholder="Title"
              placeholderTextColor={colors.inkMuted}
              style={styles.input}
            />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.label}>Episode</Text>
            <TextInput
              value={ep}
              onChangeText={(t) => setEp(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
              placeholder="1"
              placeholderTextColor={colors.inkMuted}
              style={[styles.input, { fontFamily: fonts.mono }]}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Subtitle</Text>
            <TextInput
              value={epTitle}
              onChangeText={setEpTitle}
              placeholder="Episode name"
              placeholderTextColor={colors.inkMuted}
              style={styles.input}
            />
          </View>
        </View>

        {/* Club selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Club</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {state.clubs.slice(0, 4).map((club) => {
              const active = club.slug === clubSlug;
              return (
                <SpringPressable
                  key={club.id}
                  onPress={() => setClubSlug(club.slug)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {club.shortName}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Native iOS Green switches */}
        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Private room</Text>
              <Text style={styles.switchSub}>Invite-only link required</Text>
            </View>
            <Switch
              value={isPrivate}
              onValueChange={setIsPrivate}
              trackColor={{ false: '#39393D', true: colors.green }}
              thumbColor={colors.ink}
            />
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Schedule for tonight</Text>
              <Text style={styles.switchSub}>Drops a 22:00 pass instead of going live</Text>
            </View>
            <Switch
              value={scheduleTonight}
              onValueChange={setScheduleTonight}
              trackColor={{ false: '#39393D', true: colors.green }}
              thumbColor={colors.ink}
            />
          </View>
        </View>

        {/* Crew invites */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Invite crew ({invited.length})</Text>
          <View style={styles.crewRow}>
            {state.crew.map((member) => {
              const selected = invited.includes(member.handle);
              return (
                <SpringPressable
                  key={member.handle}
                  onPress={() => toggleInvite(member.handle)}
                  style={[styles.crewChip, selected && styles.crewChipActive]}
                >
                  <View style={[styles.crewDot, { backgroundColor: member.color }]}>
                    <Text style={styles.crewInitials}>{member.initials}</Text>
                  </View>
                  <Text style={[styles.crewName, selected && { color: colors.ink }]}>
                    @{member.handle.split('_')[0]}
                  </Text>
                </SpringPressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label={scheduleTonight ? 'Schedule Screening' : 'Start Screening'}
          fullWidth
          onPress={handleStart}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.elevated },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.24)',
    alignSelf: 'center',
    marginTop: 10,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
  },
  title: { color: colors.ink, fontSize: 22, fontWeight: fontWeights.semibold, letterSpacing: -0.4 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: 18 },
  group: {
    backgroundColor: colors.inset,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    minHeight: 52,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairlineStrong,
  },
  label: { color: colors.inkSecondary, fontSize: 14, fontWeight: fontWeights.medium, width: 72 },
  input: { flex: 1, color: colors.ink, fontSize: 15, textAlign: 'right', paddingVertical: 10 },
  section: { gap: 8 },
  sectionLabel: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: radii.pill,
    backgroundColor: colors.inset,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.ink },
  chipText: { color: colors.inkSecondary, fontSize: 13, fontWeight: fontWeights.medium },
  chipTextActive: { color: colors.inkOnLight, fontWeight: fontWeights.semibold },
  switchTitle: { color: colors.ink, fontSize: 15, fontWeight: fontWeights.medium },
  switchSub: { color: colors.inkMuted, fontSize: 12 },
  crewRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  crewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingLeft: 4,
    paddingRight: 11,
    height: 36,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  crewChipActive: {
    borderColor: colors.coral,
    backgroundColor: colors.coralTint,
  },
  crewDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crewInitials: { color: colors.ink, fontSize: 10, fontWeight: fontWeights.semibold },
  crewName: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: 10,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
});
