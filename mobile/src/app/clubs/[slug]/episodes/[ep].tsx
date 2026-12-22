import { useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { LockClosedIcon, LockOpenIcon } from '@/components/Icons';
import { SpoilerBubble } from '@/components/SpoilerBubble';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

export default function EpisodeThreadScreen() {
  const { slug, ep } = useLocalSearchParams<{ slug: string; ep: string }>();
  const epNum = Math.max(1, Number(ep) || 1);
  const { state, unlockEpisode, addEpisodeComment, addMomentHighlight } = useApp();

  const key = `${slug}:${epNum}`;
  const thread = state.threads[key] ?? {
    key,
    clubSlug: slug || '90s-ova-sundays',
    animeId: 1,
    showTitle: state.clubs.find((c) => c.slug === slug)?.currentShow ?? 'Cowboy Bebop',
    ep: epNum,
    epTitle: `Episode ${epNum}`,
    comments: [],
    highlights: [],
  };

  const watchEntry = state.watchlist.find((w) => w.animeId === thread.animeId);
  const watchedEp = watchEntry?.episodesWatched ?? 0;
  const isLocked = epNum > watchedEp;

  const [draft, setDraft] = useState('');
  const [markSpoiler, setMarkSpoiler] = useState(false);
  const [noteTime, setNoteTime] = useState('05:21');
  const [noteText, setNoteText] = useState('');
  const [showHighlightForm, setShowHighlightForm] = useState(false);

  const handleUnlock = () => {
    unlockEpisode(thread.animeId, epNum);
  };

  const handleSend = () => {
    if (!draft.trim()) return;
    addEpisodeComment(thread.clubSlug, epNum, draft, markSpoiler);
    setDraft('');
    setMarkSpoiler(false);
  };

  const handleAddHighlight = () => {
    if (!noteText.trim()) return;
    addMomentHighlight(thread.clubSlug, epNum, noteTime, noteText, 'SAKUGA');
    setNoteText('');
    setShowHighlightForm(false);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title={`Ep ${epNum} Thread`} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={styles.kicker}>
              {thread.showTitle.toUpperCase()} · EP {String(epNum).padStart(2, '0')}
            </Text>
            <Text style={styles.title}>{thread.epTitle}</Text>
            <View style={styles.gateStatus}>
              {isLocked ? (
                <LockClosedIcon size={13} color={colors.yuzu} strokeWidth={32} />
              ) : (
                <LockOpenIcon size={13} color={colors.green} strokeWidth={32} />
              )}
              <Text style={[styles.gateStatusText, { color: isLocked ? colors.yuzu : colors.green }]}>
                {isLocked
                  ? `Locked · You are on Ep ${watchedEp}`
                  : `Unlocked · Watched through Ep ${watchedEp}`}
              </Text>
            </View>
          </View>

          {isLocked ? (
            <View style={styles.gateCard}>
              <View style={styles.gateIconWrap}>
                <LockClosedIcon size={24} color={colors.yuzu} strokeWidth={32} />
              </View>
              <Text style={styles.gateTitle}>Ep {epNum} spoilers. Finish it first.</Text>
              <Text style={styles.gateSub}>
                Threads and moment timestamps stay hidden until your watchlist hits Ep {epNum}.
              </Text>
              <Button
                label={`Mark Ep ${epNum} watched to unlock`}
                variant="primary"
                fullWidth
                onPress={handleUnlock}
              />
            </View>
          ) : (
            <>
              {/* Moment highlights */}
              <View style={styles.section}>
                <View style={styles.sectionHead}>
                  <Text style={styles.sectionTitle}>Moment Highlights</Text>
                  <SpringPressable onPress={() => setShowHighlightForm((v) => !v)}>
                    <Text style={styles.link}>{showHighlightForm ? 'Close' : '+ Add'}</Text>
                  </SpringPressable>
                </View>

                {showHighlightForm ? (
                  <View style={styles.hlForm}>
                    <TextInput
                      value={noteTime}
                      onChangeText={setNoteTime}
                      placeholder="05:21"
                      placeholderTextColor={colors.inkMuted}
                      style={[styles.input, { width: 78, fontFamily: fonts.mono }]}
                    />
                    <TextInput
                      value={noteText}
                      onChangeText={setNoteText}
                      placeholder="What hit hard?"
                      placeholderTextColor={colors.inkMuted}
                      style={[styles.input, { flex: 1 }]}
                    />
                    <Button label="Save" compact onPress={handleAddHighlight} />
                  </View>
                ) : null}

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hlRow}
                >
                  {thread.highlights.map((h) => (
                    <View key={h.id} style={styles.hlCard}>
                      <View style={styles.hlTop}>
                        <Text style={styles.hlTime}>{h.timeLabel}</Text>
                        <Text style={styles.hlTag}>{h.tag}</Text>
                      </View>
                      <Text style={styles.hlNote} numberOfLines={2}>
                        {h.note}
                      </Text>
                      <Text style={styles.hlBy}>@{h.author}</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Telegram-style discussion */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Discussion</Text>
                <View style={styles.messages}>
                  {thread.comments.length === 0 ? (
                    <Text style={styles.emptyMsg}>No notes yet. Drop the first take.</Text>
                  ) : (
                    thread.comments.map((c) => (
                      <SpoilerBubble
                        key={c.id}
                        author={c.author}
                        initials={c.initials}
                        color={c.color}
                        body={c.body}
                        timestamp={c.timestamp}
                        spoiler={c.spoiler}
                        spoilerEp={epNum}
                        isSelf={c.isSelf}
                      />
                    ))
                  )}
                </View>
              </View>
            </>
          )}
        </ScrollView>

        {!isLocked ? (
          <View style={styles.composer}>
            <SpringPressable
              onPress={() => setMarkSpoiler((v) => !v)}
              scaleTo={0.88}
              style={[styles.spBtn, markSpoiler && styles.spBtnActive]}
              accessibilityLabel="Mark as spoiler"
            >
              <LockClosedIcon
                size={16}
                color={markSpoiler ? colors.yuzu : colors.inkSecondary}
                strokeWidth={36}
              />
            </SpringPressable>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={markSpoiler ? 'Spoiler-gated note...' : 'Add to the thread...'}
              placeholderTextColor={colors.inkMuted}
              style={styles.composerInput}
              onSubmitEditing={handleSend}
            />
            <Button label="Send" compact disabled={!draft.trim()} onPress={handleSend} />
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: 28, gap: 18 },
  header: { gap: 4 },
  kicker: {
    fontFamily: fonts.mono,
    color: colors.coral,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.8,
  },
  title: { color: colors.ink, fontSize: 26, fontWeight: fontWeights.semibold, letterSpacing: -0.6 },
  gateStatus: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  gateStatusText: { fontSize: 12, fontWeight: fontWeights.medium },
  gateCard: {
    backgroundColor: colors.yuzuTint,
    borderWidth: 1,
    borderColor: colors.yuzuBorder,
    borderRadius: radii.xl,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  gateIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,214,10,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gateTitle: { color: colors.yuzu, fontSize: 18, fontWeight: fontWeights.semibold, textAlign: 'center' },
  gateSub: { color: colors.inkSecondary, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  section: { gap: 10 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: fontWeights.semibold },
  link: { color: colors.coral, fontSize: 13, fontWeight: fontWeights.medium },
  hlForm: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    backgroundColor: colors.elevated,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    paddingHorizontal: 12,
    height: 40,
    color: colors.ink,
    fontSize: 13,
  },
  hlRow: { gap: 10 },
  hlCard: {
    width: 190,
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 12,
    gap: 6,
  },
  hlTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hlTime: {
    fontFamily: fonts.mono,
    color: colors.yuzu,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
    fontVariant: ['tabular-nums'],
  },
  hlTag: {
    fontFamily: fonts.mono,
    color: colors.inkMuted,
    fontSize: 9,
    fontWeight: fontWeights.semibold,
  },
  hlNote: { color: colors.ink, fontSize: 13, lineHeight: 18, fontWeight: fontWeights.medium },
  hlBy: { color: colors.inkMuted, fontSize: 11 },
  messages: { gap: 12 },
  emptyMsg: { color: colors.inkMuted, fontSize: 13, textAlign: 'center', paddingVertical: 16 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.hairline,
    backgroundColor: colors.elevated,
  },
  spBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.inset,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spBtnActive: {
    backgroundColor: colors.yuzuTint,
    borderWidth: 1,
    borderColor: colors.yuzuBorder,
  },
  composerInput: {
    flex: 1,
    height: 38,
    backgroundColor: colors.inset,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 14,
  },
});
