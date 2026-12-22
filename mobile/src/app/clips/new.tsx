import { Image } from 'expo-image';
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
import { formatClock, useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../../assets/images/hero_anime.jpg');
const CLIP_MAX = 1440;

export default function ClipEditorScreen() {
  const router = useRouter();
  const { shareClipToFeed } = useApp();

  const [showTitle, setShowTitle] = useState('Cowboy Bebop');
  const [startSec, setStartSec] = useState(321);
  const [endSec, setEndSec] = useState(339);
  const [note, setNote] = useState('Still one of the cleanest cel-animated shots ever cut.');
  const [spoiler, setSpoiler] = useState(false);

  const clampStart = (val: number) => {
    const next = Math.max(0, Math.min(endSec - 2, val));
    setStartSec(next);
  };

  const clampEnd = (val: number) => {
    const next = Math.max(startSec + 2, Math.min(CLIP_MAX, val));
    setEndSec(next);
  };

  const duration = endSec - startSec;
  const startPct = (startSec / 600) * 100;
  const widthPct = Math.max(12, Math.min(100 - Math.min(startPct, 85), (duration / 120) * 100));

  const handleShare = () => {
    shareClipToFeed({
      showTitle,
      startSec,
      endSec,
      aspect: '16:9',
      quality: '1080p · Subbed',
      note,
      spoilerEp: spoiler ? 5 : null,
    });
    router.replace('/(tabs)/feed');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.head}>
        <Text style={styles.title}>Trim clip</Text>
        <SpringPressable onPress={() => router.back()} scaleTo={0.88} style={styles.closeBtn}>
          <CloseIcon size={18} color={colors.inkSecondary} strokeWidth={36} />
        </SpringPressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Preview stage */}
        <View style={styles.preview}>
          <Image
            source={HERO_IMAGE}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            cachePolicy="memory-disk"
          />
          <View style={styles.previewTop}>
            <Text style={styles.specPill}>16:9 · 1080p · Subbed</Text>
            <Text style={styles.durPill}>{duration}s</Text>
          </View>
          <View style={styles.previewBottom}>
            <Text style={styles.previewTitle}>{showTitle}</Text>
            <Text style={styles.previewRange}>
              {formatClock(startSec)} – {formatClock(endSec)}
            </Text>
          </View>
        </View>

        {/* Pill timeline */}
        <View style={styles.timelineCard}>
          <View style={styles.timelineRow}>
            <View style={styles.pillMuted} />
            <View style={[styles.pillSelected, { width: `${Math.max(28, Math.min(62, widthPct * 2))}%` }]}>
              <Text style={styles.pillSelectedText}>
                {formatClock(startSec)}–{formatClock(endSec)}
              </Text>
            </View>
            <View style={styles.pillMuted} />
          </View>
        </View>

        {/* Accessible numeric start/end bounds */}
        <View style={styles.boundsRow}>
          <View style={styles.boundCard}>
            <Text style={styles.boundLabel}>START (S)</Text>
            <View style={styles.stepper}>
              <SpringPressable onPress={() => clampStart(startSec - 1)} scaleTo={0.88} style={styles.stepBtn}>
                <Text style={styles.stepText}>-1</Text>
              </SpringPressable>
              <TextInput
                value={String(startSec)}
                onChangeText={(t) => clampStart(Number(t.replace(/\D/g, '')) || 0)}
                keyboardType="number-pad"
                style={styles.boundInput}
              />
              <SpringPressable onPress={() => clampStart(startSec + 1)} scaleTo={0.88} style={styles.stepBtn}>
                <Text style={styles.stepText}>+1</Text>
              </SpringPressable>
            </View>
          </View>

          <View style={styles.boundCard}>
            <Text style={styles.boundLabel}>END (S)</Text>
            <View style={styles.stepper}>
              <SpringPressable onPress={() => clampEnd(endSec - 1)} scaleTo={0.88} style={styles.stepBtn}>
                <Text style={styles.stepText}>-1</Text>
              </SpringPressable>
              <TextInput
                value={String(endSec)}
                onChangeText={(t) => clampEnd(Number(t.replace(/\D/g, '')) || 0)}
                keyboardType="number-pad"
                style={styles.boundInput}
              />
              <SpringPressable onPress={() => clampEnd(endSec + 1)} scaleTo={0.88} style={styles.stepBtn}>
                <Text style={styles.stepText}>+1</Text>
              </SpringPressable>
            </View>
          </View>
        </View>

        {/* Show & caption */}
        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Show</Text>
          <TextInput
            value={showTitle}
            onChangeText={setShowTitle}
            style={styles.input}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Note for Feed</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            multiline
            style={[styles.input, { minHeight: 74, textAlignVertical: 'top' }]}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>Tag as Ep 5 spoiler</Text>
            <Text style={styles.switchSub}>Blurs clip in Feed behind Yuzu gate</Text>
          </View>
          <Switch
            value={spoiler}
            onValueChange={setSpoiler}
            trackColor={{ false: '#39393D', true: colors.yuzu }}
            thumbColor={colors.ink}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button label="Share to Feed" fullWidth onPress={handleShare} />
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
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: 16 },
  preview: {
    aspectRatio: 16 / 9,
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: colors.cinema,
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  previewTop: { flexDirection: 'row', justifyContent: 'space-between' },
  specPill: {
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  durPill: {
    fontFamily: fonts.mono,
    color: colors.inkOnLight,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
    backgroundColor: colors.yuzu,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  previewBottom: {
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: radii.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewTitle: { color: colors.ink, fontSize: 13, fontWeight: fontWeights.semibold },
  previewRange: {
    fontFamily: fonts.mono,
    color: colors.yuzu,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  timelineCard: {
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillMuted: { flex: 1, height: 26, borderRadius: radii.pill, backgroundColor: colors.inset },
  pillSelected: {
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.yuzu,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  pillSelectedText: {
    fontFamily: fonts.mono,
    color: colors.inkOnLight,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  boundsRow: { flexDirection: 'row', gap: 10 },
  boundCard: {
    flex: 1,
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    padding: 12,
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  boundLabel: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: { fontFamily: fonts.mono, color: colors.ink, fontSize: 12, fontWeight: fontWeights.semibold },
  boundInput: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.semibold,
  },
  fieldGroup: { gap: 6 },
  fieldLabel: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  input: {
    backgroundColor: colors.elevated,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    paddingHorizontal: 13,
    paddingVertical: 11,
    color: colors.ink,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  switchTitle: { color: colors.ink, fontSize: 14, fontWeight: fontWeights.medium },
  switchSub: { color: colors.inkMuted, fontSize: 12 },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
  },
});
