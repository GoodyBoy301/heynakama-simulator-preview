import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Reanimated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { GlassPlayer } from '@/components/GlassPlayer';
import { BookmarkIcon, HandIcon, PinIcon } from '@/components/Icons';
import { SpoilerBubble } from '@/components/SpoilerBubble';
import { SpringPressable } from '@/components/SpringPressable';
import { TopHeader } from '@/components/TopHeader';
import { REACTION_STAMPS } from '@/data/seed';
import { formatClock, useApp } from '@/store/AppContext';
import { colors, fontWeights, fonts, radii, spacing } from '@/theme/tokens';

type TrayTab = 'chat' | 'quotes' | 'queue';

interface Burst {
  id: number;
  label: string;
}

function ReactionBurstPill({
  id,
  label,
  onDone,
}: {
  id: number;
  label: string;
  onDone: (id: number) => void;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, { duration: 950 }, (finished) => {
      'worklet';
      if (finished) {
        runOnJS(onDone)(id);
      }
    });
  }, [id, onDone, progress]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.15, 0.8, 1], [0, 1, 1, 0]),
    transform: [{ translateY: interpolate(progress.value, [0, 1], [0, -78]) }],
  }));

  return (
    <Reanimated.View style={[styles.burstPill, animStyle]}>
      <Text style={styles.burstText}>{label}</Text>
    </Reanimated.View>
  );
}

export default function WatchPartyScreen() {
  const { partyId } = useLocalSearchParams<{ slug: string; partyId: string }>();
  const {
    state,
    sendPartyMessage,
    pinPartyMoment,
    toggleRaiseHand,
    toggleSavedQuote,
    switchPartyEpisode,
  } = useApp();

  const party = state.parties.find((p) => p.id === partyId) ?? state.parties[0];
  const [tray, setTray] = useState<TrayTab>('chat');
  const [draft, setDraft] = useState('');
  const [clockSec, setClockSec] = useState(party?.currentSec ?? 321);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const burstSeq = useRef(0);

  const removeBurst = useCallback((id: number) => {
    setBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  if (!party) return null;

  const triggerReaction = (stamp: string) => {
    const id = ++burstSeq.current;
    setBursts((prev) => [...prev.slice(-4), { id, label: stamp }]);
  };

  const handleSend = () => {
    if (!draft.trim()) return;
    sendPartyMessage(party.id, draft, formatClock(clockSec));
    setDraft('');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopHeader showBack title={party.clubName} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.stageWrap}>
          {/* Pure Liquid Glass OSD Player */}
          <GlassPlayer
            showTitle={party.showTitle}
            ep={party.ep}
            epTitle={party.epTitle}
            viewers={party.viewers}
            durationSec={party.durationSec}
            initialSec={party.currentSec}
            isLive={party.isLive}
            onTimeChange={setClockSec}
          />

          {/* Floating reaction bursts */}
          <View style={styles.burstLayer} pointerEvents="none">
            {bursts.map((b) => (
              <ReactionBurstPill
                key={b.id}
                id={b.id}
                label={b.label}
                onDone={removeBurst}
              />
            ))}
          </View>
        </View>

        {/* Action & reaction strip */}
        <View style={styles.actionBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stampRow}
          >
            {REACTION_STAMPS.map((stamp) => (
              <SpringPressable
                key={stamp}
                onPress={() => triggerReaction(stamp)}
                style={styles.stampBtn}
              >
                <Text style={styles.stampText}>{stamp}</Text>
              </SpringPressable>
            ))}
            <SpringPressable
              onPress={() => {
                pinPartyMoment(party.id, formatClock(clockSec));
              }}
              style={styles.utilPill}
            >
              <PinIcon size={13} color={colors.yuzu} strokeWidth={32} />
              <Text style={[styles.utilText, { color: colors.yuzu }]}>
                Pin {formatClock(clockSec)}
              </Text>
            </SpringPressable>
            <SpringPressable
              onPress={() => {
                toggleRaiseHand(party.id);
              }}
              style={[styles.utilPill, party.handRaised && styles.handActive]}
            >
              <HandIcon
                size={13}
                color={party.handRaised ? colors.ink : colors.inkSecondary}
                strokeWidth={36}
              />
              <Text style={[styles.utilText, party.handRaised && { color: colors.ink }]}>
                {party.handRaised ? 'Raised' : 'Hand'}
              </Text>
            </SpringPressable>
          </ScrollView>
        </View>

        {/* Segmented tray selector */}
        <View style={styles.trayWrap}>
          <View style={styles.segmented}>
            {(
              [
                { key: 'chat', label: 'Live Chat' },
                { key: 'quotes', label: 'Quotes' },
                { key: 'queue', label: 'Queue' },
              ] as const
            ).map((tab) => {
              const active = tray === tab.key;
              return (
                <SpringPressable
                  key={tab.key}
                  onPress={() => setTray(tab.key)}
                  style={[styles.segment, active && styles.segmentActive]}
                >
                  <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                    {tab.label}
                  </Text>
                </SpringPressable>
              );
            })}
          </View>
        </View>

        {/* Tray content */}
        <ScrollView contentContainerStyle={styles.trayScroll} showsVerticalScrollIndicator={false}>
          {tray === 'chat' ? (
            <View style={styles.chatList}>
              {party.messages.map((m) => (
                <SpoilerBubble
                  key={m.id}
                  author={m.author}
                  initials={m.initials}
                  color={m.color}
                  body={m.body}
                  timestamp={m.timeLabel}
                  isSelf={m.isSelf}
                />
              ))}
            </View>
          ) : null}

          {tray === 'quotes' ? (
            <View style={styles.cardList}>
              {party.quotes.map((q) => (
                <SpringPressable
                  key={q.id}
                  onPress={() => {
                    toggleSavedQuote(party.id, q.id);
                  }}
                  scaleTo={0.97}
                  style={[styles.quoteCard, q.saved && styles.quoteCardSaved]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={styles.quoteMeta}>
                      {q.timeLabel} · {q.speaker}
                    </Text>
                    <Text style={styles.quoteText}>“{q.text}”</Text>
                  </View>
                  <BookmarkIcon
                    size={18}
                    color={q.saved ? colors.yuzu : colors.inkMuted}
                    filled={q.saved}
                    strokeWidth={32}
                  />
                </SpringPressable>
              ))}
            </View>
          ) : null}

          {tray === 'queue' ? (
            <View style={styles.cardList}>
              {party.queue.map((item) => {
                const active = item.ep === party.ep;
                return (
                  <SpringPressable
                    key={item.ep}
                    onPress={() => {
                      switchPartyEpisode(party.id, item.ep);
                    }}
                    scaleTo={0.97}
                    style={[styles.queueRow, active && styles.queueRowActive]}
                  >
                    <Text style={styles.queueEp}>E{String(item.ep).padStart(2, '0')}</Text>
                    <Text style={styles.queueTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.queueDur}>
                      {active ? 'PLAYING' : item.duration}
                    </Text>
                  </SpringPressable>
                );
              })}
            </View>
          ) : null}
        </ScrollView>

        {tray === 'chat' ? (
          <View style={styles.composer}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="React with the room..."
              placeholderTextColor={colors.inkMuted}
              style={styles.input}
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
  safe: { flex: 1, backgroundColor: colors.cinema },
  stageWrap: { paddingHorizontal: spacing.lg, paddingTop: 4, position: 'relative' },
  burstLayer: {
    position: 'absolute',
    right: 28,
    bottom: 24,
    alignItems: 'flex-end',
  },
  burstPill: {
    backgroundColor: colors.coral,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  burstText: {
    fontFamily: fonts.mono,
    color: colors.ink,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  actionBar: { paddingTop: 12 },
  stampRow: { paddingHorizontal: spacing.lg, gap: 7, alignItems: 'center' },
  stampBtn: {
    height: 32,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    justifyContent: 'center',
  },
  stampText: {
    color: colors.ink,
    fontSize: 10.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.4,
  },
  utilPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 32,
    paddingHorizontal: 11,
    borderRadius: radii.pill,
    backgroundColor: colors.elevated,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
  },
  handActive: {
    backgroundColor: colors.coral,
    borderColor: colors.coral,
  },
  utilText: {
    color: colors.inkSecondary,
    fontSize: 10.5,
    fontWeight: fontWeights.semibold,
  },
  trayWrap: { paddingHorizontal: spacing.lg, paddingTop: 12, paddingBottom: 8 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.elevated,
    borderRadius: radii.pill,
    padding: 3,
    gap: 3,
  },
  segment: {
    flex: 1,
    height: 34,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: { backgroundColor: colors.insetPressed },
  segmentText: { color: colors.inkSecondary, fontSize: 12, fontWeight: fontWeights.medium },
  segmentTextActive: { color: colors.ink, fontWeight: fontWeights.semibold },
  trayScroll: { paddingHorizontal: spacing.lg, paddingBottom: 20, paddingTop: 4 },
  chatList: { gap: 12 },
  cardList: { gap: 8 },
  quoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.elevated,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 13,
  },
  quoteCardSaved: {
    borderColor: colors.yuzuBorder,
    backgroundColor: colors.yuzuTint,
  },
  quoteMeta: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
  quoteText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.elevated,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth * 2,
    borderColor: colors.hairline,
    padding: 13,
  },
  queueRowActive: {
    borderColor: colors.coralBorder,
    backgroundColor: colors.coralTint,
  },
  queueEp: {
    fontFamily: fonts.mono,
    color: colors.inkSecondary,
    fontSize: 11,
    fontWeight: fontWeights.semibold,
  },
  queueTitle: { color: colors.ink, fontSize: 14, fontWeight: fontWeights.medium, flex: 1 },
  queueDur: {
    fontFamily: fonts.mono,
    color: colors.coral,
    fontSize: 10,
    fontWeight: fontWeights.semibold,
  },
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
  input: {
    flex: 1,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.inset,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 14,
  },
});
