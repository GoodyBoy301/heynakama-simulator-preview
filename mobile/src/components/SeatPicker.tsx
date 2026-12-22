import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Button } from '@/components/Button';
import { SpringPressable } from '@/components/SpringPressable';
import { TAKEN_SEATS } from '@/data/seed';
import { colors, fontWeights, fonts, radii } from '@/theme/tokens';

const ROWS = ['A', 'B', 'C'];
const COLS = [1, 2, 3, 4, 5, 6];

interface SeatPickerProps {
  slots: string[];
  initialSeat: string | null;
  initialSlot: string;
  onReserve: (seat: string, slot: string) => void;
}

export function SeatPicker({
  slots,
  initialSeat,
  initialSlot,
  onReserve,
}: SeatPickerProps) {
  const [selectedSeat, setSelectedSeat] = useState<string>(initialSeat || 'B4');
  const [selectedSlot, setSelectedSlot] = useState<string>(initialSlot || slots[0]);
  const [confirmed, setConfirmed] = useState(false);

  const handleSeat = (id: string) => {
    setSelectedSeat(id);
    setConfirmed(false);
  };

  const handleReserve = () => {
    onReserve(selectedSeat, selectedSlot);
    setConfirmed(true);
  };

  return (
    <View style={styles.container}>
      {/* Screen arc */}
      <View style={styles.screenWrap}>
        <Svg width="100%" height={26} viewBox="0 0 280 26">
          <Path
            d="M 16 20 Q 140 2 264 20"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
        <Text style={styles.screenLabel}>SCREEN</Text>
      </View>

      {/* Seat grid */}
      <View style={styles.grid}>
        {ROWS.map((row) => (
          <View key={row} style={styles.row}>
            <Text style={styles.rowLabel}>{row}</Text>
            <View style={styles.seats}>
              {COLS.map((col) => {
                const id = `${row}${col}`;
                const taken = TAKEN_SEATS[id];
                const isSelected = selectedSeat === id;
                const isAisleAfter = col === 3;
                return (
                  <SpringPressable
                    key={id}
                    disabled={Boolean(taken)}
                    onPress={() => handleSeat(id)}
                    scaleTo={0.90}
                    accessibilityLabel={taken ? `Seat ${id} taken` : `Seat ${id}`}
                    style={[
                      styles.seat,
                      taken && styles.seatTaken,
                      isSelected && styles.seatSelected,
                      isAisleAfter && { marginRight: 10 },
                    ]}
                  >
                    {taken ? (
                      <Text style={styles.seatInitials}>{taken.initials}</Text>
                    ) : (
                      <Text style={[styles.seatText, isSelected && styles.seatTextSelected]}>
                        {col}
                      </Text>
                    )}
                  </SpringPressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <LegendItem color={colors.inset} label="Open" />
        <LegendItem color={colors.coral} label="You" />
        <LegendItem color={colors.elevated} label="Crew" border />
      </View>

      {/* Segmented time slot control */}
      <View style={styles.segmented}>
        {slots.map((slot) => {
          const active = selectedSlot === slot;
          return (
            <SpringPressable
              key={slot}
              onPress={() => {
                setSelectedSlot(slot);
                setConfirmed(false);
              }}
              style={[styles.segment, active && styles.segmentActive]}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>{slot}</Text>
            </SpringPressable>
          );
        })}
      </View>

      <Button
        label={
          confirmed
            ? `Seat ${selectedSeat} saved · ${selectedSlot}`
            : `Reserve ${selectedSeat} · ${selectedSlot}`
        }
        variant={confirmed ? 'coral' : 'primary'}
        fullWidth
        onPress={handleReserve}
      />
    </View>
  );
}

function LegendItem({ color, label, border }: { color: string; label: string; border?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View
        style={[
          styles.legendSwatch,
          { backgroundColor: color },
          border && { borderWidth: 1, borderColor: colors.hairlineStrong },
        ]}
      />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.cinema,
    borderRadius: radii.xl,
    padding: 18,
    gap: 16,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  screenWrap: {
    alignItems: 'center',
    gap: 2,
  },
  screenLabel: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.medium,
    letterSpacing: 2,
  },
  grid: {
    gap: 10,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowLabel: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 11,
    fontWeight: fontWeights.medium,
    width: 14,
  },
  seats: {
    flexDirection: 'row',
    gap: 8,
  },
  seat: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatTaken: {
    backgroundColor: colors.elevated,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  seatSelected: {
    backgroundColor: colors.coral,
  },
  seatText: {
    color: colors.inkSecondary,
    fontSize: 12,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  seatTextSelected: {
    color: colors.ink,
    fontWeight: fontWeights.semibold,
  },
  seatInitials: {
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendText: {
    color: colors.inkSecondary,
    fontSize: 11,
    fontWeight: fontWeights.medium,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.elevated,
    borderRadius: radii.pill,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    height: 36,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    backgroundColor: colors.insetPressed,
  },
  segmentText: {
    color: colors.inkSecondary,
    fontSize: 12.5,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  segmentTextActive: {
    color: colors.ink,
    fontWeight: fontWeights.semibold,
  },
});
