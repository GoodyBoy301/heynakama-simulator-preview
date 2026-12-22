import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PlusIcon } from '@/components/Icons';
import { useLumaPush } from '@/components/LumaPushProvider';
import { LumaNewRoomSheet } from '@/components/LumaSheets';
import { PosterTile } from '@/components/PosterTile';
import { SeatPicker } from '@/components/SeatPicker';
import { SearchHeader } from '@/components/SearchHeader';
import { SpringPressable } from '@/components/SpringPressable';
import { WalletPass } from '@/components/WalletPass';
import { WEEK_DAYS } from '@/data/seed';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

export default function ScreeningsScreen() {
  const router = useRouter();
  const { openLuma } = useLumaPush();
  const { state, reserveSeat, toggleRsvp } = useApp();
  const [selectedDay, setSelectedDay] = useState<string>('ALL');

  const featured = state.screenings[0];
  const filtered =
    selectedDay === 'ALL'
      ? state.screenings
      : state.screenings.filter((s) => s.dayKey === selectedDay);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
        <SearchHeader
          placeholder="Search screenings"
          rightAction={{
            label: 'New Room',
            icon: <PlusIcon size={14} color={colors.inkOnLight} strokeWidth={42} />,
            onPress: () =>
              openLuma(<LumaNewRoomSheet />, {
                gradient: ['#202145', '#131326', '#0A0A0C'],
                bottomMeta: {
                  placeholder: 'Search screenings',
                  ctaLabel: 'New Room',
                  ctaIcon: <PlusIcon size={14} color={colors.inkOnLight} strokeWidth={42} />,
                },
              }),
            accessibilityLabel: 'New room',
          }}
        />

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Clean borderless calendar strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.calendarRow}
          >
            <SpringPressable
              onPress={() => setSelectedDay('ALL')}
              style={[styles.dayPill, selectedDay === 'ALL' && styles.dayPillActive]}
            >
              <Text style={[styles.dayShort, selectedDay === 'ALL' && styles.dayTextActive]}>
                All
              </Text>
              <Text style={[styles.dayNum, selectedDay === 'ALL' && styles.dayTextActive]}>
                7d
              </Text>
            </SpringPressable>
            {WEEK_DAYS.map((day) => {
              const active = selectedDay === day.key;
              return (
                <SpringPressable
                  key={day.key}
                  onPress={() => setSelectedDay(day.key)}
                  style={[styles.dayPill, active && styles.dayPillActive]}
                >
                  <Text style={[styles.dayShort, active && styles.dayTextActive]}>
                    {day.short}
                  </Text>
                  <Text style={[styles.dayNum, active && styles.dayTextActive]}>
                    {day.num}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>

          {/* Calm featured pass */}
          {featured ? (
            <WalletPass
              screening={featured}
              actionLabel="Enter Room"
              onAction={() => router.push('/clubs/90s-ova-sundays/party/party-ova-live')}
            />
          ) : null}

          {/* Borderless Lineup rows directly on canvas */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lineup</Text>
            {filtered.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No screenings on this day.</Text>
                <SpringPressable
                  onPress={() => setSelectedDay('ALL')}
                  style={styles.rsvpPill}
                >
                  <Text style={styles.rsvpText}>Show week</Text>
                </SpringPressable>
              </View>
            ) : (
              <View style={styles.listGroup}>
                {filtered.map((scr, idx) => (
                  <View
                    key={scr.id}
                    style={[styles.eventRow, idx > 0 && styles.rowHairline]}
                  >
                    <View style={styles.eventMetaCol}>
                      <Text style={styles.eventTitle} numberOfLines={1}>
                        {scr.showTitle}
                      </Text>
                      <Text style={styles.eventSub} numberOfLines={1}>
                        {`${scr.dateLabel} · ${scr.reservedSlot || scr.timeLabel} · ${scr.roomLabel}`}
                        {scr.reservedSeat ? ` · ${scr.reservedSeat}` : ''}
                      </Text>
                      <Text style={styles.eventGoing}>
                        {`${scr.epLabel.split('·')[0].trim()} · ${scr.totalGoing} going`}
                      </Text>
                    </View>

                    <SpringPressable
                      onPress={() => toggleRsvp(scr.id)}
                      style={[
                        styles.rsvpPill,
                        scr.rsvped && styles.rsvpPillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.rsvpText,
                          scr.rsvped && styles.rsvpTextActive,
                        ]}
                      >
                        {scr.rsvped ? 'Going' : 'RSVP'}
                      </Text>
                    </SpringPressable>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Interactive Seat & Time-Slot Picker */}
          {featured ? (
            <View style={styles.section}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>Pick a seat</Text>
                <Text style={styles.sectionMeta}>{featured.roomLabel}</Text>
              </View>
              <SeatPicker
                slots={featured.slots}
                initialSeat={featured.reservedSeat}
                initialSlot={featured.reservedSlot}
                onReserve={(seat, slot) => reserveSeat(featured.id, seat, slot)}
              />
            </View>
          ) : null}

          {/* Archive strip */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Archive</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.archiveRow}
            >
              {state.archive.map((mem) => (
                <View key={mem.id} style={styles.archiveCard}>
                  <PosterTile
                    title={mem.title}
                    coverColor={mem.color}
                    width={128}
                    aspectRatio={4 / 3}
                    borderRadius={12}
                  />
                  <Text style={styles.archiveDate}>
                    {mem.date} · {mem.attendees} there
                  </Text>
                  <Text style={styles.archiveClub} numberOfLines={1}>
                    {mem.club}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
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
    gap: 16,
  },
  calendarRow: {
    gap: 4,
  },
  dayPill: {
    width: 46,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayPillActive: {
    backgroundColor: colors.ink,
  },
  dayShort: {
    color: colors.inkMuted,
    fontSize: 10.5,
    fontWeight: fontWeights.medium,
  },
  dayNum: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  dayTextActive: {
    color: colors.inkOnLight,
  },
  section: {
    gap: 8,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    color: colors.inkMuted,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
    paddingHorizontal: 2,
  },
  sectionMeta: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: fontWeights.regular,
  },
  listGroup: {
    paddingHorizontal: 2,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 2,
  },
  rowHairline: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  eventMetaCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  eventTitle: {
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 20,
    fontWeight: fontWeights.medium,
    letterSpacing: -0.2,
  },
  eventSub: {
    color: colors.inkSecondary,
    fontSize: 12.5,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  eventGoing: {
    color: colors.inkMuted,
    fontSize: 12,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  rsvpPill: {
    height: 30,
    paddingHorizontal: 13,
    borderRadius: radii.pill,
    backgroundColor: '#222225',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rsvpPillActive: {
    backgroundColor: 'rgba(255, 77, 77, 0.16)',
  },
  rsvpText: {
    color: colors.ink,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
  },
  rsvpTextActive: {
    color: colors.coral,
  },
  emptyBox: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    color: colors.inkMuted,
    fontSize: 14,
  },
  archiveRow: {
    gap: 12,
  },
  archiveCard: {
    width: 128,
    gap: 5,
  },
  archiveDate: {
    color: colors.inkSecondary,
    fontSize: 11.5,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  archiveClub: {
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: fontWeights.regular,
  },
});
