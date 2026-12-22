import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';
import {
  useStoryOverlay,
  type StoryOriginRect,
} from '@/components/ClubStoryModal';
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  ExtensionIcon,
  PlayIcon,
  PlusIcon,
} from '@/components/Icons';
import { useLumaPush } from '@/components/LumaPushProvider';
import { LumaAddonsSheet } from '@/components/LumaSheets';
import { SearchHeader } from '@/components/SearchHeader';
import { SpringPressable } from '@/components/SpringPressable';
import { getAddonShelfItems, useAddons } from '@/lib/addons';
import {
  OFFLINE_CATALOG,
  fetchAnimeMetaByIds,
  type AnimeMetaPatch,
  type AnimeSummary,
} from '@/lib/anilist';
import { getTitleLogoUrl } from '@/lib/titleLogos';
import { useApp } from '@/store/AppContext';
import { colors, fontWeights, radii, spacing } from '@/theme/tokens';

const HERO_IMAGE = require('../../../assets/images/hero_anime.jpg');
const COVERS_STORAGE_KEY = '@nakama_covers_v1';

const REPLAY_META: Record<string, { duration: string; progress: number }> = {
  'ar-1': { duration: '1h 22m', progress: 0.64 },
  'ar-2': { duration: '1h 21m', progress: 0.28 },
  'ar-3': { duration: '24m', progress: 0.85 },
};

const POSTER_FALLBACK_TINTS = [
  '#1F3A5F',
  '#4A1D3F',
  '#1E443B',
  '#3B285C',
  '#543318',
  '#23314A',
];

const TitleLogo = memo(function TitleLogo({
  title,
  height,
  maxWidth = '100%',
  fallbackStyle,
  numberOfLines = 1,
}: {
  title: string;
  height: number;
  maxWidth?: number | `${number}%`;
  fallbackStyle: object;
  numberOfLines?: number;
}) {
  const [failed, setFailed] = useState(false);
  const logoUrl = getTitleLogoUrl(title);
  if (!logoUrl || failed) {
    return (
      <Text style={fallbackStyle} numberOfLines={numberOfLines}>
        {title}
      </Text>
    );
  }
  return (
    <Image
      source={{ uri: logoUrl }}
      style={{ width: '100%', maxWidth, height }}
      contentFit="contain"
      contentPosition="left bottom"
      cachePolicy="memory-disk"
      onError={() => setFailed(true)}
    />
  );
});

const UPCOMING_OFFSETS_MS: Record<string, number> = {
  'scr-1': (2 * 60 + 14) * 60 * 1000, // 2h 14m
  'scr-2': (27 * 60 + 30) * 60 * 1000, // 1d 3h 30m
  'scr-3': (3 * 24 * 60 + 4 * 60) * 60 * 1000, // 3d 4h
  'scr-4': (5 * 24 * 60 + 2 * 60) * 60 * 1000, // 5d 2h
};

function formatHumanCountdown(id: string, index: number, elapsedMs: number): string {
  const base =
    UPCOMING_OFFSETS_MS[id] ?? (index + 1) * 18 * 60 * 60 * 1000;
  const remaining = Math.max(0, base - elapsedMs);
  if (remaining < 60 * 1000) return 'Starting now';
  const totalMin = Math.floor(remaining / (60 * 1000));
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days >= 2) return `In ${days} days`;
  if (days === 1) return hours > 0 ? `Tomorrow · ${hours}h` : 'Tomorrow';
  if (hours > 0) return mins > 0 ? `In ${hours}h ${mins}m` : `In ${hours}h`;
  return `In ${mins}m`;
}

// Shared 30s countdown ticker so only CountdownText leaf nodes re-render
const COUNTDOWN_STARTED_AT = Date.now();
const countdownListeners = new Set<() => void>();
let countdownTimer: ReturnType<typeof setInterval> | null = null;

function subscribeCountdown(cb: () => void) {
  countdownListeners.add(cb);
  if (!countdownTimer) {
    countdownTimer = setInterval(() => {
      countdownListeners.forEach((fn) => fn());
    }, 30_000);
  }
  return () => {
    countdownListeners.delete(cb);
    if (countdownListeners.size === 0 && countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  };
}

const CountdownText = memo(function CountdownText({
  id,
  index,
  rsvped,
}: {
  id: string;
  index: number;
  rsvped: boolean;
}) {
  const [, setTick] = useState(0);
  useEffect(() => subscribeCountdown(() => setTick((n) => n + 1)), []);
  const elapsedMs = Date.now() - COUNTDOWN_STARTED_AT;
  return (
    <Text style={[styles.upcomingTime, rsvped && styles.upcomingMetaGoing]}>
      {formatHumanCountdown(id, index, elapsedMs)}
    </Text>
  );
});

const UpcomingStreamCard = memo(function UpcomingStreamCard({
  id,
  index,
  showTitle,
  clubName,
  cover,
  fallbackColor,
  rsvped,
  onToggle,
}: {
  id: string;
  index: number;
  showTitle: string;
  clubName: string;
  cover: string | null;
  fallbackColor: string;
  rsvped: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <View style={[styles.upcomingCard, rsvped && styles.upcomingCardGoing]}>
      <View style={styles.upcomingTop}>
        <View style={styles.upcomingPoster}>
          {cover ? (
            <Image
              source={{ uri: cover }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              cachePolicy="memory-disk"
            />
          ) : (
            <LinearGradient
              colors={[fallbackColor, '#141416']}
              style={StyleSheet.absoluteFill}
            />
          )}
        </View>
        <View style={styles.upcomingMetaCol}>
          <CountdownText id={id} index={index} rsvped={rsvped} />
          <Text style={styles.upcomingShow} numberOfLines={2}>
            {showTitle}
          </Text>
          <Text style={[styles.upcomingRoom, rsvped && styles.upcomingMetaGoing]} numberOfLines={1}>
            {clubName}
          </Text>
        </View>
      </View>

      {rsvped && (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={styles.ticketPerforation}
        >
          <View style={[styles.ticketNotch, styles.ticketNotchLeft]} />
          <Svg width="100%" height={2}>
            <Line
              x1={0}
              y1={1}
              x2="100%"
              y2={1}
              stroke="rgba(255,255,255,0.55)"
              strokeDasharray="4 5"
            />
          </Svg>
          <View style={[styles.ticketNotch, styles.ticketNotchRight]} />
        </View>
      )}

      <SpringPressable
        onPress={() => onToggle(id)}
        style={[styles.remindBtn, rsvped && styles.remindBtnActive]}
      >
        {rsvped ? (
          <CheckIcon size={13} color={colors.ink} strokeWidth={40} />
        ) : null}
        <Text
          style={[
            styles.remindText,
            rsvped && styles.remindTextActive,
          ]}
        >
          {rsvped ? 'Going' : 'Remind me'}
        </Text>
      </SpringPressable>
    </View>
  );
});

function resolvePosterColor(rawColor: string, seedIndex: number): string {
  const c = rawColor.trim().toLowerCase();
  if (
    c === '#1c1c1e' ||
    c === '#18181a' ||
    c === '#141416' ||
    c === '#000000' ||
    c === '#111827' ||
    c === '#0f172a' ||
    c === '#1f2937' ||
    c === '#27272a' ||
    c === '#18181b'
  ) {
    return POSTER_FALLBACK_TINTS[seedIndex % POSTER_FALLBACK_TINTS.length];
  }
  return rawColor;
}

export default function WatchScreen() {
  const router = useRouter();
  const { openLuma } = useLumaPush();
  const { openStory } = useStoryOverlay();
  const { state, addAnimeToList, toggleRsvp } = useApp();
  const { addons, toggleAddon } = useAddons();

  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [selectedTitle, setSelectedTitle] = useState<{
    anime: AnimeSummary;
    source: string;
    tint: string;
  } | null>(null);
  const [metaMap, setMetaMap] = useState<Record<number, AnimeMetaPatch>>({});
  const storyTileRefs = useRef<Record<string, React.ComponentRef<typeof View> | null>>({});
  const storyTileRectsRef = useRef<Record<string, StoryOriginRect | null>>({});

  const getOriginForSlug = useCallback(
    (slug: string, cb: (rect: StoryOriginRect | null) => void) => {
      const node = storyTileRefs.current[slug];
      if (node && typeof node.measureInWindow === 'function') {
        node.measureInWindow((x, y, width, height) => {
          const rect = width > 0 && height > 0 ? { x, y, width, height } : null;
          storyTileRectsRef.current[slug] = rect;
          cb(rect);
        });
      } else {
        cb(storyTileRectsRef.current[slug] ?? null);
      }
    },
    []
  );

  const cacheAllStoryTiles = useCallback(() => {
    Object.entries(storyTileRefs.current).forEach(([slug, node]) => {
      if (node && typeof node.measureInWindow === 'function') {
        node.measureInWindow((x, y, width, height) => {
          storyTileRectsRef.current[slug] =
            width > 0 && height > 0 ? { x, y, width, height } : null;
        });
      }
    });
  }, []);

  useEffect(() => {
    let active = true;
    const ids = OFFLINE_CATALOG.map((a) => a.id);

    AsyncStorage.getItem(COVERS_STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as Record<number, AnimeMetaPatch>;
        if (parsed && typeof parsed === 'object') {
          setMetaMap(parsed);
        }
      })
      .catch(() => {})
      .finally(() => {
        fetchAnimeMetaByIds(ids).then((fresh) => {
          if (!active || Object.keys(fresh).length === 0) return;
          setMetaMap((prev) => {
            const merged = { ...prev, ...fresh };
            void AsyncStorage.setItem(
              COVERS_STORAGE_KEY,
              JSON.stringify(merged)
            ).catch(() => {});
            return merged;
          });
          const coverUrls = Object.values(fresh)
            .map((m) => m.coverUrl)
            .filter((u): u is string => Boolean(u));
          const logoUrls = OFFLINE_CATALOG.map((a) =>
            getTitleLogoUrl(a.titleEnglish)
          ).filter((u): u is string => Boolean(u));
          void Image.prefetch([...coverUrls, ...logoUrls], 'memory-disk').catch(() => {});
        });
      });

    return () => {
      active = false;
    };
  }, []);

  const q = submittedQuery.trim().toLowerCase();

  const filteredArchive = useMemo(() => {
    if (!q) return state.archive;
    return state.archive.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.club.toLowerCase().includes(q)
    );
  }, [state.archive, q]);

  const installedAddons = useMemo(
    () => addons.filter((a) => a.installed),
    [addons]
  );

  const liveChannels = useMemo(() => {
    const avatarAnimeIds = [1, 154587, 120377, 171018, 30, 227, 47];
    return state.clubs.slice(0, 7).map((club, idx) => ({
      club,
      clubSlug: club.slug,
      clubName: club.name,
      initials: club.shortName.slice(0, 2).toUpperCase(),
      color: club.accentColor,
      live: club.liveNow,
      coverUrl: metaMap[avatarAnimeIds[idx % avatarAnimeIds.length]]?.coverUrl ?? null,
    }));
  }, [state.clubs, metaMap]);

  const hasMixedLiveStatus = useMemo(
    () => liveChannels.some((c) => c.live) && liveChannels.some((c) => !c.live),
    [liveChannels]
  );

  const getReplayRoute = (clubName: string) => {
    const match = state.parties.find(
      (p) =>
        state.clubs.find((c) => c.slug === p.clubSlug)?.name === clubName
    );
    if (match) return `/clubs/${match.clubSlug}/party/${match.id}`;
    return '/clubs/90s-ova-sundays/party/party-ova-live';
  };

  const openAddonsSheet = useCallback(() => {
    openLuma(
      <LumaAddonsSheet
        addons={addons}
        onToggle={toggleAddon}
      />,
      {
        gradient: ['#24242A', '#141418', '#0A0A0C'],
        bottomMeta: {
          placeholder: 'Search anime & clubs',
          ctaLabel: 'Addons',
          ctaIcon: (
            <ExtensionIcon size={15} color={colors.inkOnLight} strokeWidth={38} />
          ),
        },
      }
    );
  }, [openLuma, addons, toggleAddon]);

  const shelfTitle = (addonId: string, name: string) => {
    if (addonId === 'cno-to') return 'Streaming on cno.to';
    if (addonId === 'anilist') return 'Trending on AniList';
    return name;
  };

  const filterAnime = (items: AnimeSummary[]) => {
    if (!q) return items;
    return items.filter(
      (item) =>
        item.titleEnglish.toLowerCase().includes(q) ||
        item.titleRomaji.toLowerCase().includes(q) ||
        item.studio.toLowerCase().includes(q)
    );
  };

  const formatScore = (score: number) =>
    score > 10 ? (score / 10).toFixed(1) : score.toFixed(1);

  const selectedMeta = selectedTitle ? metaMap[selectedTitle.anime.id] : undefined;
  const selectedCover = selectedTitle
    ? selectedMeta?.coverUrl || selectedTitle.anime.coverUrl
    : null;
  const selectedSaved = selectedTitle
    ? state.watchlist.some((w) => w.animeId === selectedTitle.anime.id)
    : false;

  const liveParty = state.parties.find((p) => p.isLive) ?? state.parties[0];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <SearchHeader
        value={query}
        onChangeText={setQuery}
        onSubmit={() => setSubmittedQuery(query)}
        onClear={() => setSubmittedQuery('')}
        placeholder="Search anime & clubs"
        rightAction={{
          label: 'Addons',
          icon: <ExtensionIcon size={15} color={colors.inkOnLight} strokeWidth={38} />,
          onPress: openAddonsSheet,
          accessibilityLabel: 'Manage addons',
        }}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Live Channels Avatar Strip (inspired by streaming app rail) */}
        {!q && liveChannels.length > 0 ? (
          <ScrollView
            horizontal
            bounces={false}
            overScrollMode="never"
            showsHorizontalScrollIndicator={false}
            onLayout={cacheAllStoryTiles}
            onScrollEndDrag={cacheAllStoryTiles}
            onMomentumScrollEnd={cacheAllStoryTiles}
            contentContainerStyle={styles.avatarRow}
          >
            {liveChannels.map((ch, idx) => (
              <Pressable
                key={ch.clubSlug}
                onPress={() => {
                  openStory({
                    items: liveChannels.map((c) => ({
                      club: c.club,
                      coverUrl: c.coverUrl,
                    })),
                    initialIndex: idx,
                    origin: storyTileRectsRef.current[ch.clubSlug] ?? null,
                    getOriginForSlug,
                  });
                }}
                style={({ pressed }) => [
                  styles.avatarItem,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  ref={(el) => {
                    storyTileRefs.current[ch.clubSlug] = el;
                  }}
                  collapsable={false}
                  style={styles.stickerWrap}
                >
                  <View
                    style={[
                      styles.avatarCircle,
                      { backgroundColor: ch.color },
                    ]}
                  >
                    {ch.coverUrl ? (
                      <Image
                        source={{ uri: ch.coverUrl }}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        contentPosition="top"
                        cachePolicy="memory-disk"
                      />
                    ) : idx === 0 ? (
                      <Image
                        source={HERO_IMAGE}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                      />
                    ) : (
                      <LinearGradient
                        colors={[ch.color, '#121216']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    {!ch.coverUrl && idx !== 0 ? (
                      <Text style={styles.avatarInitials}>{ch.initials}</Text>
                    ) : null}
                  </View>
                  {ch.live && hasMixedLiveStatus ? (
                    <View style={styles.liveTag}>
                      <Text style={styles.liveTagText}>LIVE</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.avatarHandle} numberOfLines={1}>
                  {ch.clubName}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {/* Featured Stream Card (glass caption pill + circular play button) */}
        {!q && liveParty ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Live Now</Text>
            </View>
            <ScrollView
              horizontal
              bounces={false}
              overScrollMode="never"
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hScroll}
            >
              <SpringPressable
                onPress={() =>
                  router.push(
                    `/clubs/${liveParty.clubSlug}/party/${liveParty.id}`
                  )
                }
                scaleTo={0.97}
                style={styles.streamCard}
              >
                <Image
                  source={HERO_IMAGE}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                />
                <LinearGradient
                  colors={[
                    'rgba(0,0,0,0)',
                    'rgba(0,0,0,0.28)',
                    'rgba(0,0,0,0.78)',
                  ]}
                  locations={[0.38, 0.68, 1]}
                  style={StyleSheet.absoluteFill}
                />
                <View style={styles.streamTop}>
                  <View style={styles.liveTagPill}>
                    <Text style={styles.liveTagPillText}>LIVE</Text>
                  </View>
                </View>

                <View style={styles.streamBottom}>
                  <View style={styles.streamTextCol}>
                    <TitleLogo
                      title={liveParty.showTitle}
                      height={54}
                      maxWidth="92%"
                      fallbackStyle={styles.streamShowTitle}
                    />
                  </View>
                  <View style={styles.circlePlayBtn}>
                    <PlayIcon size={19} color={colors.inkOnLight} />
                  </View>
                </View>
              </SpringPressable>

              {/* Secondary card from archive with real cover artwork */}
              {state.archive[0] ? (
                <SpringPressable
                  onPress={() => router.push(getReplayRoute(state.archive[0].club))}
                  scaleTo={0.97}
                  style={styles.streamCard}
                >
                  {(() => {
                    const match = OFFLINE_CATALOG.find(
                      (a) =>
                        a.titleEnglish.toLowerCase() ===
                        state.archive[0].title.toLowerCase()
                    );
                    const cover = match
                      ? metaMap[match.id]?.coverUrl ?? null
                      : null;
                    return cover ? (
                      <Image
                        source={{ uri: cover }}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        cachePolicy="memory-disk"
                      />
                    ) : (
                      <LinearGradient
                        colors={[state.archive[0].color, '#121216']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                    );
                  })()}
                  <LinearGradient
                    colors={[
                      'rgba(0,0,0,0)',
                      'rgba(0,0,0,0.28)',
                      'rgba(0,0,0,0.78)',
                    ]}
                    locations={[0.38, 0.68, 1]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.streamTop}>
                    <View style={styles.replayBadgePill}>
                      <Text style={styles.replayBadgeText}>REPLAY</Text>
                    </View>
                  </View>
                  <View style={styles.streamBottom}>
                    <View style={styles.streamTextCol}>
                      <TitleLogo
                        title={state.archive[0].title}
                        height={48}
                        maxWidth="92%"
                        fallbackStyle={styles.streamShowTitle}
                      />
                    </View>
                    <View style={styles.circlePlayBtn}>
                      <PlayIcon size={19} color={colors.inkOnLight} />
                    </View>
                  </View>
                </SpringPressable>
              ) : null}
            </ScrollView>
          </View>
        ) : null}

        {/* Upcoming Streams (saturated tonal cards + full-width Remind me pill) */}
        {!q && state.screenings.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Upcoming Streams</Text>
              <SpringPressable
                onPress={() => router.push('/(tabs)/screenings')}
                style={styles.actionPill}
              >
                <Text style={styles.actionPillText}>See all</Text>
                <ChevronRightIcon size={12} color={colors.ink} strokeWidth={40} />
              </SpringPressable>
            </View>
            <ScrollView
              horizontal
              bounces={false}
              overScrollMode="never"
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hScroll}
            >
              {state.screenings.slice(0, 4).map((scr, idx) => {
                const catalogMatch = OFFLINE_CATALOG.find(
                  (a) =>
                    a.titleEnglish.toLowerCase() === scr.showTitle.toLowerCase()
                );
                const cover = catalogMatch
                  ? metaMap[catalogMatch.id]?.coverUrl ?? null
                  : null;
                return (
                  <UpcomingStreamCard
                    key={scr.id}
                    id={scr.id}
                    index={idx}
                    showTitle={scr.showTitle}
                    clubName={scr.clubName}
                    cover={cover}
                    fallbackColor={catalogMatch?.coverColor ?? '#2A2A32'}
                    rsvped={scr.rsvped}
                    onToggle={toggleRsvp}
                  />
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* Past Streams (Continue Watching) */}
        {filteredArchive.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Continue Watching</Text>
            </View>
            <ScrollView
              horizontal
              bounces={false}
              overScrollMode="never"
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.hScroll}
            >
              {filteredArchive.map((item) => {
                const meta = REPLAY_META[item.id] ?? {
                  duration: '48m',
                  progress: 0.42,
                };
                const catalogMatch = OFFLINE_CATALOG.find(
                  (a) => a.titleEnglish.toLowerCase() === item.title.toLowerCase()
                );
                const replayCover = catalogMatch
                  ? metaMap[catalogMatch.id]?.coverUrl ?? null
                  : null;
                return (
                  <SpringPressable
                    key={item.id}
                    onPress={() => router.push(getReplayRoute(item.club))}
                    scaleTo={0.97}
                    style={styles.replayCard}
                  >
                    {replayCover ? (
                      <Image
                        source={{ uri: replayCover }}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                        contentPosition="top"
                        cachePolicy="memory-disk"
                      />
                    ) : (
                      <LinearGradient
                        colors={[item.color, '#121216']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={StyleSheet.absoluteFill}
                      />
                    )}
                    <LinearGradient
                      colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.30)', 'rgba(0,0,0,0.78)']}
                      locations={[0.35, 0.66, 1]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={styles.streamTop}>
                      <Text style={styles.durationPill}>{meta.duration}</Text>
                    </View>
                    <View style={styles.replayFooter}>
                      <View style={styles.streamBottom}>
                        <View style={styles.streamTextCol}>
                          <TitleLogo
                            title={item.title}
                            height={42}
                            maxWidth="92%"
                            fallbackStyle={styles.replayCardTitle}
                          />
                        </View>
                        <View style={styles.circlePlayBtn}>
                          <PlayIcon size={19} color={colors.inkOnLight} />
                        </View>
                      </View>
                      <View style={styles.progressTrack}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${Math.round(meta.progress * 100)}%` },
                          ]}
                        />
                      </View>
                    </View>
                  </SpringPressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* Addon-Powered Poster Rails */}
        {installedAddons.map((addon) => {
          const items = filterAnime(getAddonShelfItems(addon.id));
          if (items.length === 0) return null;
          return (
            <View key={addon.id} style={styles.section}>
              <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>
                  {shelfTitle(addon.id, addon.name)}
                </Text>
                <SpringPressable
                  onPress={openAddonsSheet}
                  style={styles.actionPill}
                >
                  <Text style={styles.actionPillText}>{addon.source}</Text>
                  <ChevronRightIcon size={12} color="rgba(255,255,255,0.72)" strokeWidth={38} />
                </SpringPressable>
              </View>
              <ScrollView
                horizontal
                bounces={false}
                overScrollMode="never"
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.hScroll}
              >
                {items.map((anime, idx) => {
                  const meta = metaMap[anime.id];
                  const coverUrl = meta?.coverUrl || anime.coverUrl;
                  const tint = resolvePosterColor(
                    meta?.coverColor || anime.coverColor,
                    idx
                  );
                  return (
                    <SpringPressable
                      key={`${addon.id}-${anime.id}`}
                      onPress={() =>
                        setSelectedTitle({
                          anime,
                          source: addon.source,
                          tint,
                        })
                      }
                      scaleTo={0.97}
                      style={styles.posterCard}
                    >
                      {coverUrl ? (
                        <Image
                          source={{ uri: coverUrl }}
                          style={StyleSheet.absoluteFill}
                          contentFit="cover"
                          contentPosition="top"
                          cachePolicy="memory-disk"
                        />
                      ) : (
                        <LinearGradient
                          colors={[tint, '#0E0E12']}
                          start={{ x: 0.1, y: 0 }}
                          end={{ x: 0.9, y: 1 }}
                          style={StyleSheet.absoluteFill}
                        />
                      )}
                      <LinearGradient
                        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.26)', 'rgba(0,0,0,0.78)']}
                        locations={[0.46, 0.72, 1]}
                        style={StyleSheet.absoluteFill}
                      />
                      <View style={styles.posterBottom}>
                        <TitleLogo
                          title={anime.titleEnglish}
                          height={46}
                          fallbackStyle={styles.posterTitle}
                          numberOfLines={2}
                        />
                      </View>
                    </SpringPressable>
                  );
                })}
              </ScrollView>
            </View>
          );
        })}

        {installedAddons.length === 0 ? (
          <View style={styles.emptyAddons}>
            <Text style={styles.emptyTitle}>No addons installed</Text>
            <Text style={styles.emptySub}>
              Install cno.to, AniList, or paste a manifest URL to power this page.
            </Text>
            <SpringPressable
              onPress={openAddonsSheet}
              style={styles.playBtn}
            >
              <Text style={styles.playBtnText}>Browse Addons</Text>
            </SpringPressable>
          </View>
        ) : null}
      </ScrollView>

      {/* Title Detail Bottom Sheet */}
      <Modal
        visible={selectedTitle !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTitle(null)}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setSelectedTitle(null)}
          >
          <Pressable style={styles.detailSheet} onPress={() => {}}>
            {selectedTitle ? (
              <>
                <View style={styles.detailBanner}>
                  {selectedCover ? (
                    <Image
                      source={{ uri: selectedCover }}
                      style={StyleSheet.absoluteFill}
                      contentFit="cover"
                    />
                  ) : (
                    <LinearGradient
                      colors={[selectedTitle.tint, '#141416']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <LinearGradient
                    colors={['rgba(20,20,22,0.12)', 'rgba(20,20,22,0.98)']}
                    locations={[0.25, 1]}
                    style={StyleSheet.absoluteFill}
                  />
                  <SpringPressable
                    onPress={() => setSelectedTitle(null)}
                    scaleTo={0.88}
                    style={styles.detailCloseBtn}
                    accessibilityLabel="Close"
                  >
                    <CloseIcon size={17} color={colors.ink} strokeWidth={34} />
                  </SpringPressable>
                  <View style={styles.detailBannerText}>
                    <Text style={styles.heroEyebrow}>
                      {selectedTitle.anime.year} ·{' '}
                      {selectedTitle.anime.episodesTotal} ep ·{' '}
                      {formatScore(selectedTitle.anime.score)} ·{' '}
                      {selectedTitle.source}
                    </Text>
                    <TitleLogo
                      title={selectedTitle.anime.titleEnglish}
                      height={48}
                      maxWidth="82%"
                      fallbackStyle={styles.detailTitle}
                      numberOfLines={2}
                    />
                  </View>
                </View>

                <View style={styles.detailBody}>
                  <View style={styles.genreRow}>
                    {selectedTitle.anime.genres.slice(0, 3).map((g) => (
                      <View key={g} style={styles.genrePill}>
                        <Text style={styles.genreText}>{g}</Text>
                      </View>
                    ))}
                    <Text style={styles.studioText}>
                      {selectedTitle.anime.studio}
                    </Text>
                  </View>

                  <Text style={styles.synopsis} numberOfLines={4}>
                    {selectedMeta?.synopsis ||
                      `${selectedTitle.anime.titleEnglish} (${selectedTitle.anime.titleRomaji}) — produced by ${selectedTitle.anime.studio}. Available via ${selectedTitle.source}.`}
                  </Text>

                  <View style={styles.heroActions}>
                    <SpringPressable
                      onPress={() => {
                        setSelectedTitle(null);
                        router.push('/clubs/90s-ova-sundays/party/party-ova-live');
                      }}
                      style={styles.playBtn}
                    >
                      <PlayIcon size={13} color={colors.inkOnLight} />
                      <Text style={styles.playBtnText}>Watch Party</Text>
                    </SpringPressable>
                    <SpringPressable
                      onPress={() => {
                        if (!selectedSaved) {
                          addAnimeToList(selectedTitle.anime, 'plan_to_watch');
                        }
                      }}
                      style={styles.listBtn}
                    >
                      {selectedSaved ? (
                        <CheckIcon size={14} color={colors.green} strokeWidth={38} />
                      ) : (
                        <PlusIcon size={14} color={colors.ink} strokeWidth={38} />
                      )}
                      <Text
                        style={[
                          styles.listBtnText,
                          selectedSaved && { color: colors.green },
                        ]}
                      >
                        {selectedSaved ? 'In List' : 'My List'}
                      </Text>
                    </SpringPressable>
                  </View>
                </View>
              </>
            ) : null}
          </Pressable>
        </Pressable>
        </GestureHandlerRootView>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
    overflow: 'hidden',
  },
  scroll: {
    paddingBottom: spacing.dockClearance,
    gap: 22,
  },
  avatarRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: 2,
    paddingBottom: 6,
    gap: 12,
  },
  avatarItem: {
    alignItems: 'center',
    gap: 6,
    width: 94,
  },
  stickerWrap: {
    width: 90,
    height: 54,
    borderRadius: 20,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.48)',
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 17,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: fontWeights.semibold,
  },
  avatarHandle: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontWeight: fontWeights.medium,
  },
  liveTag: {
    position: 'absolute',
    bottom: -2,
    backgroundColor: colors.coral,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: radii.pill,
  },
  liveTagText: {
    color: colors.ink,
    fontSize: 8.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.4,
  },
  section: {
    gap: 11,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 28,
    paddingLeft: 12,
    paddingRight: 9,
    borderRadius: radii.pill,
    backgroundColor: '#1C1C1E',
  },
  actionPillText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 12,
    fontWeight: fontWeights.medium,
  },
  hScroll: {
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
  streamCard: {
    width: 292,
    height: 208,
    borderRadius: 22,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#141416',
    justifyContent: 'space-between',
    padding: 14,
  },
  streamTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  liveTagPill: {
    backgroundColor: colors.coral,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radii.pill,
  },
  liveTagPillText: {
    color: colors.ink,
    fontSize: 9.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.5,
  },
  replayBadgePill: {
    backgroundColor: 'rgba(0,0,0,0.52)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radii.pill,
  },
  replayBadgeText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 9.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0.5,
  },
  streamBottom: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  streamTextCol: {
    flex: 1,
    gap: 2,
  },
  streamClubMeta: {
    color: 'rgba(255,255,255,0.74)',
    fontSize: 11.5,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  streamShowTitle: {
    color: colors.ink,
    fontSize: 21,
    lineHeight: 24,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  streamEpMeta: {
    color: 'rgba(255,255,255,0.62)',
    fontSize: 12,
    fontWeight: fontWeights.regular,
    fontVariant: ['tabular-nums'],
  },
  replayCardTitle: {
    color: colors.ink,
    fontSize: 16,
    lineHeight: 19,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.05,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  circlePlayBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
  },
  upcomingCard: {
    width: 248,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: '#16161A',
    padding: 15,
    gap: 14,
    justifyContent: 'space-between',
    position: 'relative',
    overflow: 'hidden',
  },
  upcomingCardGoing: {
    backgroundColor: colors.cobaltDark,
    borderRadius: 20,
    gap: 9,
  },
  ticketPerforation: {
    position: 'relative',
  },
  ticketNotch: {
    position: 'absolute',
    top: -7,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.page,
  },
  ticketNotchLeft: {
    left: -23,
  },
  ticketNotchRight: {
    right: -23,
  },
  upcomingTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  upcomingPoster: {
    width: 54,
    height: 70,
    borderRadius: 15,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#1E1E22',
  },
  upcomingMetaCol: {
    flex: 1,
    gap: 3,
  },
  upcomingTime: {
    color: colors.coral,
    fontSize: 11.5,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  upcomingShow: {
    color: colors.ink,
    fontSize: 15.5,
    lineHeight: 19,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0,
  },
  upcomingRoom: {
    color: colors.inkMuted,
    fontSize: 12,
  },
  upcomingMetaGoing: {
    color: '#E4EDFF',
  },
  remindBtn: {
    flexDirection: 'row',
    gap: 6,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  remindBtnActive: {
    backgroundColor: '#173EAE',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  remindText: {
    color: colors.inkOnLight,
    fontSize: 13.5,
    fontWeight: fontWeights.semibold,
  },
  remindTextActive: {
    color: colors.ink,
    fontWeight: fontWeights.medium,
  },
  replayCard: {
    width: 244,
    height: 158,
    borderRadius: 24,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#141416',
    justifyContent: 'space-between',
    padding: 13,
    position: 'relative',
  },
  replayFooter: {
    gap: 10,
  },
  durationPill: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 10.5,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
    backgroundColor: 'rgba(0,0,0,0.44)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  posterCard: {
    width: 142,
    height: 204,
    borderRadius: 22,
    borderCurve: 'continuous',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: '#18181A',
  },
  posterBottom: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 2,
  },
  posterTitle: {
    color: colors.ink,
    fontSize: 14.5,
    lineHeight: 17.5,
    fontWeight: fontWeights.semibold,
    letterSpacing: 0,
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  posterMeta: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  heroEyebrow: {
    color: 'rgba(255,255,255,0.74)',
    fontSize: 12,
    fontWeight: fontWeights.medium,
    fontVariant: ['tabular-nums'],
  },
  heroActions: {
    flexDirection: 'row',
    gap: 10,
  },
  playBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.ink,
  },
  playBtnText: {
    color: colors.inkOnLight,
    fontSize: 14.5,
    fontWeight: fontWeights.semibold,
  },
  listBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  listBtnText: {
    color: colors.ink,
    fontSize: 14.5,
    fontWeight: fontWeights.medium,
  },
  emptyAddons: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
    gap: 10,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: fontWeights.semibold,
  },
  emptySub: {
    color: colors.inkMuted,
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  detailSheet: {
    backgroundColor: '#141416',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    paddingBottom: 34,
  },
  detailBanner: {
    height: 196,
    justifyContent: 'space-between',
    padding: 16,
  },
  detailCloseBtn: {
    alignSelf: 'flex-end',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailBannerText: {
    gap: 3,
  },
  detailTitle: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: fontWeights.semibold,
    letterSpacing: -0.1,
  },
  detailBody: {
    paddingHorizontal: spacing.lg,
    paddingTop: 4,
    gap: 14,
  },
  genreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  genrePill: {
    backgroundColor: '#222225',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  genreText: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 11.5,
    fontWeight: fontWeights.medium,
  },
  studioText: {
    color: colors.inkMuted,
    fontSize: 12,
    marginLeft: 4,
  },
  synopsis: {
    color: 'rgba(255,255,255,0.76)',
    fontSize: 14,
    lineHeight: 20,
  },
  pressed: {},
});
