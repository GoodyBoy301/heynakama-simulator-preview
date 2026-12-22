import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HankoSeal } from '@/components/BrandMark';
import { Button } from '@/components/Button';
import { colors, fontWeights, fonts, spacing } from '@/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <HankoSeal size={48} />
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>This screening ended.</Text>
        <Text style={styles.sub}>
          The room or invite link you opened is gone or expired.
        </Text>
        <Button label="Back to Clubs" onPress={() => router.replace('/(tabs)')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: 12,
  },
  code: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 13,
    fontWeight: fontWeights.semibold,
    letterSpacing: 2,
    marginTop: 6,
  },
  title: { color: colors.ink, fontSize: 24, fontWeight: fontWeights.semibold, letterSpacing: -0.5 },
  sub: { color: colors.inkSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 6 },
});
