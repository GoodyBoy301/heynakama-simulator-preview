import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontWeights, radii } from '@/theme/tokens';

interface AvatarStackProps {
  people: Array<{ initials: string; color: string }>;
  extraCount?: number;
  size?: number;
}

export function AvatarStack({ people, extraCount = 0, size = 26 }: AvatarStackProps) {
  return (
    <View style={styles.row}>
      {people.slice(0, 4).map((p, idx) => (
        <View
          key={`${p.initials}-${idx}`}
          style={[
            styles.avatar,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: p.color,
              marginLeft: idx === 0 ? 0 : -8,
              zIndex: 10 - idx,
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize: Math.max(9, Math.round(size * 0.36)) }]}>
            {p.initials}
          </Text>
        </View>
      ))}
      {extraCount > 0 ? (
        <View
          style={[
            styles.extraPill,
            { height: size, marginLeft: -6 },
          ]}
        >
          <Text style={styles.extraText}>+{extraCount}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.elevated,
  },
  initials: {
    color: colors.ink,
    fontWeight: fontWeights.semibold,
  },
  extraPill: {
    borderRadius: radii.pill,
    backgroundColor: colors.inset,
    borderWidth: 2,
    borderColor: colors.elevated,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  extraText: {
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
});
