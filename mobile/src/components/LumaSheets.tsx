import { useRouter } from 'expo-router';
import React, { memo, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/Icons';
import { useLumaPush } from '@/components/LumaPushProvider';
import { SpringPressable } from '@/components/SpringPressable';
import { type AddonManifest } from '@/lib/addons';
import { useApp } from '@/store/AppContext';
import { useOtaUpdate } from '@/store/UpdateContext';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

function LumaSheetContainer({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.safe,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      {children}
    </View>
  );
}

const SpringToggle = memo(function SpringToggle({
  value,
  onToggle,
}: {
  value: boolean;
  onToggle: () => void;
}) {
  const progress = useSharedValue(value ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(value ? 1 : 0, {
      damping: 20,
      stiffness: 460,
      mass: 0.45,
    });
  }, [value, progress]);

  const activeTrackStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 18 }],
  }));

  const onMarkStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  return (
    <SpringPressable
      onPress={onToggle}
      scaleTo={0.92}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={styles.toggleTrack}
    >
      <Reanimated.View
        pointerEvents="none"
        style={[styles.toggleTrackActive, activeTrackStyle]}
      />
      <Reanimated.View
        pointerEvents="none"
        style={[styles.toggleOnMark, onMarkStyle]}
      />
      <Reanimated.View pointerEvents="none" style={[styles.toggleThumb, thumbStyle]} />
    </SpringPressable>
  );
});

function LumaSheetHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <View style={styles.topBar}>
      <SpringPressable
        onPress={onClose}
        scaleTo={0.88}
        accessibilityLabel="Back"
        style={styles.closeBtn}
      >
        <ChevronLeftIcon size={18} color={colors.ink} strokeWidth={36} />
      </SpringPressable>
      <Text style={styles.topTitle}>{title}</Text>
      <SpringPressable
        onPress={onClose}
        scaleTo={0.88}
        accessibilityLabel="Close"
        style={styles.closeBtn}
      >
        <CloseIcon size={17} color={colors.ink} strokeWidth={36} />
      </SpringPressable>
    </View>
  );
}

export function LumaNewClubSheet() {
  const router = useRouter();
  const { createClub } = useApp();
  const { closeLuma } = useLumaPush();

  const [clubName, setClubName] = useState('');
  const [clubDesc, setClubDesc] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  const canCreate = clubName.trim().length > 0;

  const handleSubmit = () => {
    if (!canCreate) return;
    const created = createClub({
      name: clubName.trim(),
      description: clubDesc.trim() || 'Weekly watch nights and zero spoilers.',
      visibility: isPrivate ? 'private' : 'public',
    });
    closeLuma(() => router.push(`/clubs/${created.slug}`));
  };

  return (
    <LumaSheetContainer>
      <LumaSheetHeader title="New Club" onClose={() => closeLuma()} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          value={clubName}
          onChangeText={setClubName}
          placeholder="Club Name"
          placeholderTextColor="rgba(255,255,255,0.42)"
          style={styles.heroInput}
        />

        <View style={styles.group}>
          <TextInput
            value={clubDesc}
            onChangeText={setClubDesc}
            placeholder="Describe the vibe or schedule…"
            placeholderTextColor="rgba(255,255,255,0.40)"
            style={styles.multilineInput}
            multiline
          />
        </View>

        <View style={styles.group}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Visibility</Text>
            <View style={styles.segmentWrap}>
              <SpringPressable
                onPress={() => setIsPrivate(false)}
                style={[styles.segBtn, !isPrivate && styles.segBtnActive]}
              >
                <Text
                  style={[styles.segText, !isPrivate && styles.segTextActive]}
                >
                  Public
                </Text>
              </SpringPressable>
              <SpringPressable
                onPress={() => setIsPrivate(true)}
                style={[styles.segBtn, isPrivate && styles.segBtnActive]}
              >
                <Text
                  style={[styles.segText, isPrivate && styles.segTextActive]}
                >
                  Invite
                </Text>
              </SpringPressable>
            </View>
          </View>
        </View>

        <SpringPressable
          disabled={!canCreate}
          onPress={handleSubmit}
          style={[
            styles.primaryBtn,
            !canCreate && styles.primaryBtnDisabled,
          ]}
        >
          <Text
            style={[
              styles.primaryBtnText,
              !canCreate && styles.primaryBtnTextDisabled,
            ]}
          >
            Create Club
          </Text>
        </SpringPressable>
      </ScrollView>
    </LumaSheetContainer>
  );
}

export function LumaNewRoomSheet() {
  const router = useRouter();
  const { state, createRoom } = useApp();
  const { closeLuma } = useLumaPush();

  const [showTitle, setShowTitle] = useState('Cowboy Bebop');
  const [epNum, setEpNum] = useState('5');
  const [epTitle, setEpTitle] = useState('Ballad of Fallen Angels');
  const [clubSlug, setClubSlug] = useState(
    state.clubs[0]?.slug ?? '90s-ova-sundays'
  );
  const [isPrivate, setIsPrivate] = useState(false);

  const canCreate = showTitle.trim().length > 0;

  const handleSubmit = () => {
    if (!canCreate) return;
    const room = createRoom({
      clubSlug,
      showTitle: showTitle.trim(),
      ep: Math.max(1, parseInt(epNum, 10) || 1),
      epTitle: epTitle.trim() || `Episode ${epNum || 1}`,
      isPrivate,
      scheduleLabel: 'Tonight · 21:00',
      invitedHandles: [],
    });
    closeLuma(() => router.push(`/clubs/${room.clubSlug}/party/${room.id}`));
  };

  return (
    <LumaSheetContainer>
      <LumaSheetHeader title="New Room" onClose={() => closeLuma()} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          value={showTitle}
          onChangeText={setShowTitle}
          placeholder="Show Title"
          placeholderTextColor="rgba(255,255,255,0.42)"
          style={styles.heroInput}
        />

        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Episode</Text>
            <TextInput
              value={epNum}
              onChangeText={setEpNum}
              keyboardType="number-pad"
              placeholder="1"
              placeholderTextColor="rgba(255,255,255,0.38)"
              style={styles.inlineInput}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Title</Text>
            <TextInput
              value={epTitle}
              onChangeText={setEpTitle}
              placeholder="Episode title"
              placeholderTextColor="rgba(255,255,255,0.38)"
              style={[styles.inlineInput, { flex: 1 }]}
            />
          </View>
        </View>

        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Access</Text>
            <View style={styles.segmentWrap}>
              <SpringPressable
                onPress={() => setIsPrivate(false)}
                style={[styles.segBtn, !isPrivate && styles.segBtnActive]}
              >
                <Text
                  style={[styles.segText, !isPrivate && styles.segTextActive]}
                >
                  Open
                </Text>
              </SpringPressable>
              <SpringPressable
                onPress={() => setIsPrivate(true)}
                style={[styles.segBtn, isPrivate && styles.segBtnActive]}
              >
                <Text
                  style={[styles.segText, isPrivate && styles.segTextActive]}
                >
                  Private
                </Text>
              </SpringPressable>
            </View>
          </View>
          <ScrollView
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.clubChipRow}
          >
            {state.clubs.slice(0, 5).map((c) => {
              const active = c.slug === clubSlug;
              return (
                <SpringPressable
                  key={c.slug}
                  onPress={() => setClubSlug(c.slug)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {c.shortName}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>
        </View>

        <SpringPressable
          disabled={!canCreate}
          onPress={handleSubmit}
          style={[
            styles.primaryBtn,
            !canCreate && styles.primaryBtnDisabled,
          ]}
        >
          <Text
            style={[
              styles.primaryBtnText,
              !canCreate && styles.primaryBtnTextDisabled,
            ]}
          >
            Launch Room
          </Text>
        </SpringPressable>
      </ScrollView>
    </LumaSheetContainer>
  );
}

export function LumaAddonsSheet({
  addons: initialAddons,
  onToggle,
}: {
  addons: AddonManifest[];
  onToggle: (id: string) => void;
}) {
  const { closeLuma } = useLumaPush();
  const [localAddons, setLocalAddons] = useState<AddonManifest[]>(initialAddons);

  const handleToggle = (id: string) => {
    setLocalAddons((prev) =>
      prev.map((a) => (a.id === id ? { ...a, installed: !a.installed } : a))
    );
    onToggle(id);
  };

  return (
    <LumaSheetContainer>
      <LumaSheetHeader title="Addons" onClose={() => closeLuma()} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.addonList}>
            {localAddons.map((addon) => (
              <View
                key={addon.id}
                style={[
                  styles.addonCard,
                  addon.installed && styles.addonCardInstalled,
                ]}
              >
                <View style={styles.addonCardTop}>
                  <View
                    style={[
                      styles.addonIcon,
                      addon.installed && styles.addonIconInstalled,
                    ]}
                  >
                    <Text
                      style={[
                        styles.addonLetter,
                        addon.installed && styles.addonLetterInstalled,
                      ]}
                    >
                      {addon.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.addonMeta}>
                    <Text style={styles.addonName} numberOfLines={1}>
                      {addon.name}
                    </Text>
                    <Text style={styles.addonSource} numberOfLines={1}>
                      {addon.source}  v{addon.version}
                    </Text>
                  </View>
                  <SpringToggle
                    value={addon.installed}
                    onToggle={() => handleToggle(addon.id)}
                  />
                </View>
                <Text style={styles.addonDesc} numberOfLines={2}>
                  {addon.description}
                </Text>
              </View>
            ))}
          </View>
      </ScrollView>
    </LumaSheetContainer>
  );
}

export function LumaProfileSheet() {
  const router = useRouter();
  const { state, signOut } = useApp();
  const { status, checkForUpdate, restoreToast } = useOtaUpdate();
  const { closeLuma } = useLumaPush();

  const joinedCount = state.clubs.filter((c) => c.joined).length;

  return (
    <LumaSheetContainer>
      <LumaSheetHeader
        title={state.signedIn ? 'My Profile' : 'Sign In'}
        onClose={() => closeLuma()}
      />
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileHero}>
          <View
            style={[
              styles.profileAvatar,
              { backgroundColor: state.user.avatarColor },
            ]}
          >
            <Text style={styles.profileInitials}>{state.user.initials}</Text>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.profileName}>{state.user.displayName}</Text>
            <Text style={styles.profileHandle}>@{state.user.username}</Text>
          </View>
        </View>

        <View style={styles.group}>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Clubs joined</Text>
            <Text style={styles.rowValue}>{joinedCount}</Text>
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Watchlist</Text>
            <Text style={styles.rowValue}>{state.watchlist.length}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Streak</Text>
            <Text style={styles.rowValue}>{state.user.streakWeeks} weeks</Text>
          </View>
        </View>

        <View style={styles.group}>
          <SpringPressable
            onPress={() =>
              closeLuma(() => router.push(`/u/${state.user.username}`))
            }
            scaleTo={0.97}
            style={[
              styles.row,
              styles.rowBorder,
            ]}
          >
            <Text style={styles.rowLabel}>Open full profile</Text>
            <ChevronRightIcon size={15} color="rgba(255,255,255,0.52)" strokeWidth={36} />
          </SpringPressable>
          <SpringPressable
            onPress={() => {
              if (status === 'closed') {
                restoreToast();
                closeLuma();
              } else {
                void checkForUpdate();
                closeLuma();
              }
            }}
            scaleTo={0.97}
            style={styles.row}
          >
            <Text style={styles.rowLabel}>
              {status === 'closed' ? 'Show minimized update' : 'Check for updates'}
            </Text>
            <ChevronRightIcon size={15} color="rgba(255,255,255,0.52)" strokeWidth={36} />
          </SpringPressable>
        </View>

        <SpringPressable
          onPress={() => {
            if (state.signedIn) {
              signOut();
            }
            closeLuma(() => router.replace('/auth'));
          }}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>
            {state.signedIn ? 'Sign Out' : 'Sign In'}
          </Text>
        </SpringPressable>
      </ScrollView>
    </LumaSheetContainer>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: 12,
    paddingBottom: 14,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.05,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 40,
    gap: 14,
  },
  heroInput: {
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    color: colors.ink,
    fontSize: 20,
    fontWeight: fontWeights.semibold,
  },
  multilineInput: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 88,
    color: colors.ink,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  group: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.10)',
  },
  rowLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.medium,
  },
  rowValue: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 14.5,
    fontVariant: ['tabular-nums'],
  },
  inlineInput: {
    color: colors.ink,
    fontSize: 15,
    textAlign: 'right',
    minWidth: 60,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderRadius: radii.pill,
    padding: 2,
  },
  segBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  segBtnActive: {
    backgroundColor: colors.ink,
  },
  segText: {
    color: 'rgba(255,255,255,0.68)',
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
  },
  segTextActive: {
    color: colors.inkOnLight,
  },
  clubChipRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.ink,
  },
  chipText: {
    color: colors.ink,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
  },
  chipTextActive: {
    color: colors.inkOnLight,
  },
  primaryBtn: {
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  primaryBtnDisabled: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  primaryBtnText: {
    color: colors.inkOnLight,
    fontSize: 15.5,
    fontWeight: fontWeights.semibold,
  },
  primaryBtnTextDisabled: {
    color: 'rgba(255,255,255,0.38)',
  },
  addonList: {
    gap: 10,
  },
  addonCard: {
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.065)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 15,
    gap: 10,
  },
  addonCardInstalled: {
    backgroundColor: 'rgba(255,255,255,0.085)',
    borderColor: 'transparent',
  },
  addonCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addonIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderCurve: 'continuous',
    backgroundColor: '#242429',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addonIconInstalled: {
    backgroundColor: colors.ink,
  },
  addonLetter: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: fontWeights.medium,
  },
  addonLetterInstalled: {
    color: colors.inkOnLight,
  },
  addonMeta: {
    flex: 1,
    gap: 2,
  },
  addonName: {
    color: colors.ink,
    fontSize: 15.5,
    fontWeight: fontWeights.medium,
    letterSpacing: -0.1,
  },
  addonSource: {
    color: 'rgba(255,255,255,0.44)',
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  addonDesc: {
    color: 'rgba(255,255,255,0.60)',
    fontSize: 13,
    lineHeight: 18,
  },
  togglePill: {
    height: 34,
    minWidth: 78,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  togglePillOn: {
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  toggleText: {
    color: colors.inkOnLight,
    fontSize: 13,
    fontWeight: fontWeights.medium,
  },
  toggleTextOn: {
    color: 'rgba(255,255,255,0.88)',
  },
  toggleTrack: {
    width: 54,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#B4B4BA',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  toggleTrackActive: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#2A2A2E',
    borderRadius: 15,
  },
  toggleOnMark: {
    position: 'absolute',
    left: 10,
    width: 1.5,
    height: 10,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  toggleThumb: {
    position: 'absolute',
    left: 2,
    top: 2,
    width: 32,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
  },
  profileHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 8,
    paddingHorizontal: 2,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 20,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: fontWeights.semibold,
  },
  profileName: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: fontWeights.semibold,
  },
  profileHandle: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 13.5,
  },
});
