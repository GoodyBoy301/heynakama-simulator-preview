import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AppState,
  Club,
  CyclePhase,
  FeedPost,
  ListEntry,
  WatchParty,
  WatchStatus,
  createSeedState,
} from '@/data/seed';
import { AnimeSummary } from '@/lib/anilist';

const STORAGE_KEY = '@nakama_mobile_state_v1';

const PHASE_ORDER: CyclePhase[] = ['nominating', 'voting', 'active', 'completed'];

interface AppContextValue {
  state: AppState;
  hydrated: boolean;
  // Auth & profile
  signIn: (email: string) => void;
  signOut: () => void;
  updateBio: (bio: string) => void;
  setFavoriteSlot: (index: number, anime: AnimeSummary | null) => void;
  resetDemoData: () => Promise<void>;
  // Clubs & cycles
  createClub: (input: { name: string; description: string; visibility: 'public' | 'private' }) => Club;
  toggleJoinClub: (slug: string) => void;
  redeemInviteCode: (code: string) => { ok: boolean; clubSlug?: string; message: string };
  generateInviteCode: (slug: string) => string;
  nominateAnime: (cycleId: string, anime: AnimeSummary, pitch: string) => void;
  toggleVote: (cycleId: string, nominationId: string) => void;
  advanceCyclePhase: (cycleId: string) => void;
  // Episodes
  unlockEpisode: (animeId: number, ep: number) => void;
  addEpisodeComment: (clubSlug: string, ep: number, body: string, spoiler: boolean) => void;
  addMomentHighlight: (
    clubSlug: string,
    ep: number,
    timeLabel: string,
    note: string,
    tag: 'SAKUGA' | 'QUOTE' | 'TURN' | 'OST'
  ) => void;
  // Parties & rooms
  createRoom: (input: {
    clubSlug: string;
    showTitle: string;
    ep: number;
    epTitle: string;
    isPrivate: boolean;
    scheduleLabel: string;
    invitedHandles: string[];
  }) => WatchParty;
  sendPartyMessage: (partyId: string, body: string, timeLabel: string) => void;
  pinPartyMoment: (partyId: string, timeLabel: string) => void;
  toggleRaiseHand: (partyId: string) => void;
  toggleSavedQuote: (partyId: string, quoteId: string) => void;
  switchPartyEpisode: (partyId: string, ep: number) => void;
  // Screenings
  reserveSeat: (screeningId: string, seat: string, slot: string) => void;
  toggleRsvp: (screeningId: string) => void;
  // Feed & clips
  createFeedPost: (body: string, spoilerEp: number | null, clubName?: string) => void;
  toggleFeedReaction: (postId: string, stamp: string) => void;
  shareClipToFeed: (input: {
    showTitle: string;
    startSec: number;
    endSec: number;
    aspect: string;
    quality: string;
    note: string;
    spoilerEp: number | null;
  }) => void;
  // Lists
  addAnimeToList: (anime: AnimeSummary, status?: WatchStatus) => void;
  incrementEpisode: (animeId: number) => void;
  updateListEntry: (animeId: number, patch: Partial<Pick<ListEntry, 'status' | 'score' | 'episodesWatched'>>) => void;
  // Crew & lounge
  toggleCrewMember: (handle: string) => void;
  toggleLoungeBookmark: (lineId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `club-${Date.now()}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as Partial<AppState>;
        if (parsed && parsed.user && Array.isArray(parsed.clubs)) {
          setState((prev) => ({ ...prev, ...parsed }));
        }
      })
      .catch(() => {
        // Ignore storage errors and keep seed state
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {
        // Ignore persistence write failures in private/restricted storage
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [state, hydrated]);

  const signIn = useCallback((email: string) => {
    const clean = email.trim().toLowerCase() || 'akira@nakama.club';
    const handle = clean.split('@')[0].replace(/[^a-z0-9_]/g, '_') || 'akira_k';
    setState((prev) => ({
      ...prev,
      signedIn: true,
      user: {
        ...prev.user,
        email: clean,
        username: handle,
        initials: handle.slice(0, 2).toUpperCase(),
      },
    }));
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, signedIn: false }));
  }, []);

  const updateBio = useCallback((bio: string) => {
    setState((prev) => ({ ...prev, user: { ...prev.user, bio: bio.trim() } }));
  }, []);

  const setFavoriteSlot = useCallback((index: number, anime: AnimeSummary | null) => {
    setState((prev) => {
      const next = [...prev.user.favorites];
      while (next.length < 9) next.push(null);
      next[index] = anime;
      return { ...prev, user: { ...prev.user, favorites: next.slice(0, 9) } };
    });
  }, []);

  const resetDemoData = useCallback(async () => {
    const fresh = createSeedState();
    setState(fresh);
    await AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const createClub = useCallback(
    (input: { name: string; description: string; visibility: 'public' | 'private' }) => {
      const slug = `${makeSlug(input.name)}-${Math.floor(Math.random() * 90 + 10)}`;
      const code = `${slug.slice(0, 4).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
      const club: Club = {
        id: `club-${Date.now()}`,
        slug,
        name: input.name.trim() || 'Midnight Club',
        shortName: (input.name.trim() || 'Club').slice(0, 10),
        description: input.description.trim() || 'Weekly watch parties with clean spoiler gates.',
        visibility: input.visibility,
        memberCount: 1,
        joined: true,
        role: 'owner',
        inviteCodes: [code],
        accentColor: '#FF4D4D',
        currentShow: 'Cowboy Bebop',
        nextScreening: 'Fri · 21:00',
        liveNow: false,
        members: [
          {
            handle: state.user.username,
            initials: state.user.initials,
            role: 'owner',
            color: '#FF4D4D',
            onPace: true,
            progressEp: 1,
          },
        ],
      };
      setState((prev) => ({ ...prev, clubs: [club, ...prev.clubs] }));
      return club;
    },
    [state.user.initials, state.user.username]
  );

  const toggleJoinClub = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      clubs: prev.clubs.map((c) => {
        if (c.slug !== slug) return c;
        const joined = !c.joined;
        return {
          ...c,
          joined,
          memberCount: Math.max(1, c.memberCount + (joined ? 1 : -1)),
        };
      }),
    }));
  }, []);

  const redeemInviteCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return { ok: false, message: 'Enter an invite code first.' };
      const club = state.clubs.find((c) => c.inviteCodes.includes(normalized));
      if (!club) {
        return { ok: false, message: 'Code not found. Try PAPRIKA-06 or KEY-FRAME-12.' };
      }
      setState((prev) => ({
        ...prev,
        clubs: prev.clubs.map((c) =>
          c.slug === club.slug
            ? { ...c, joined: true, memberCount: c.joined ? c.memberCount : c.memberCount + 1 }
            : c
        ),
      }));
      return { ok: true, clubSlug: club.slug, message: `Joined ${club.name}.` };
    },
    [state.clubs]
  );

  const generateInviteCode = useCallback((slug: string) => {
    const code = `NKM-${slug.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    setState((prev) => ({
      ...prev,
      clubs: prev.clubs.map((c) =>
        c.slug === slug ? { ...c, inviteCodes: [code, ...c.inviteCodes].slice(0, 5) } : c
      ),
    }));
    return code;
  }, []);

  const nominateAnime = useCallback((cycleId: string, anime: AnimeSummary, pitch: string) => {
    setState((prev) => ({
      ...prev,
      cycles: prev.cycles.map((cy) => {
        if (cy.id !== cycleId) return cy;
        if (cy.nominations.some((n) => n.anime.id === anime.id)) return cy;
        return {
          ...cy,
          nominations: [
            {
              id: `nom-${Date.now()}`,
              anime,
              nominatedBy: prev.user.username,
              pitch: pitch.trim() || 'Strong late-night pick.',
              votes: [prev.user.username],
            },
            ...cy.nominations,
          ],
        };
      }),
    }));
  }, []);

  const toggleVote = useCallback((cycleId: string, nominationId: string) => {
    setState((prev) => ({
      ...prev,
      cycles: prev.cycles.map((cy) => {
        if (cy.id !== cycleId) return cy;
        return {
          ...cy,
          nominations: cy.nominations.map((nom) => {
            if (nom.id !== nominationId) return nom;
            const hasVoted = nom.votes.includes(prev.user.username);
            return {
              ...nom,
              votes: hasVoted
                ? nom.votes.filter((v) => v !== prev.user.username)
                : [...nom.votes, prev.user.username],
            };
          }),
        };
      }),
    }));
  }, []);

  const advanceCyclePhase = useCallback((cycleId: string) => {
    setState((prev) => ({
      ...prev,
      cycles: prev.cycles.map((cy) => {
        if (cy.id !== cycleId) return cy;
        const idx = PHASE_ORDER.indexOf(cy.phase);
        const nextPhase = PHASE_ORDER[(idx + 1) % PHASE_ORDER.length];
        const topNom = [...cy.nominations].sort((a, b) => b.votes.length - a.votes.length)[0];
        return {
          ...cy,
          phase: nextPhase,
          winnerAnime: nextPhase === 'active' && topNom ? topNom.anime : cy.winnerAnime,
        };
      }),
    }));
  }, []);

  const unlockEpisode = useCallback((animeId: number, ep: number) => {
    setState((prev) => {
      const exists = prev.watchlist.some((w) => w.animeId === animeId);
      if (exists) {
        return {
          ...prev,
          watchlist: prev.watchlist.map((w) =>
            w.animeId === animeId
              ? {
                  ...w,
                  episodesWatched: Math.max(w.episodesWatched, ep),
                  status: ep >= w.episodesTotal ? 'completed' : 'watching',
                  updatedAt: new Date().toISOString(),
                }
              : w
          ),
        };
      }
      return {
        ...prev,
        watchlist: [
          {
            id: `wl-${Date.now()}`,
            animeId,
            titleEnglish: 'Club Screening',
            titleRomaji: 'Club Screening',
            coverUrl: null,
            coverColor: '#1E293B',
            episodesTotal: 26,
            status: 'watching',
            episodesWatched: ep,
            score: null,
            updatedAt: new Date().toISOString(),
          },
          ...prev.watchlist,
        ],
      };
    });
  }, []);

  const addEpisodeComment = useCallback(
    (clubSlug: string, ep: number, body: string, spoiler: boolean) => {
      const clean = body.trim();
      if (!clean) return;
      const key = `${clubSlug}:${ep}`;
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setState((prev) => {
        const existing = prev.threads[key] ?? {
          key,
          clubSlug,
          animeId: 1,
          showTitle: prev.clubs.find((c) => c.slug === clubSlug)?.currentShow ?? 'Club Show',
          ep,
          epTitle: `Episode ${ep}`,
          comments: [],
          highlights: [],
        };
        return {
          ...prev,
          threads: {
            ...prev.threads,
            [key]: {
              ...existing,
              comments: [
                ...existing.comments,
                {
                  id: `c-${Date.now()}`,
                  author: prev.user.username,
                  initials: prev.user.initials,
                  color: '#FF4D4D',
                  body: clean,
                  timestamp: time,
                  spoiler,
                  isSelf: true,
                },
              ],
            },
          },
        };
      });
    },
    []
  );

  const addMomentHighlight = useCallback(
    (
      clubSlug: string,
      ep: number,
      timeLabel: string,
      note: string,
      tag: 'SAKUGA' | 'QUOTE' | 'TURN' | 'OST'
    ) => {
      const clean = note.trim();
      if (!clean) return;
      const key = `${clubSlug}:${ep}`;
      setState((prev) => {
        const existing = prev.threads[key];
        if (!existing) return prev;
        return {
          ...prev,
          threads: {
            ...prev.threads,
            [key]: {
              ...existing,
              highlights: [
                { id: `h-${Date.now()}`, timeLabel: timeLabel.trim() || '05:21', note: clean, tag, author: prev.user.username },
                ...existing.highlights,
              ],
            },
          },
        };
      });
    },
    []
  );

  const createRoom = useCallback(
    (input: {
      clubSlug: string;
      showTitle: string;
      ep: number;
      epTitle: string;
      isPrivate: boolean;
      scheduleLabel: string;
      invitedHandles: string[];
    }) => {
      const club = state.clubs.find((c) => c.slug === input.clubSlug) ?? state.clubs[0];
      const room: WatchParty = {
        id: `party-${Date.now()}`,
        clubSlug: club.slug,
        clubName: club.name,
        showTitle: input.showTitle.trim() || club.currentShow,
        ep: input.ep,
        epTitle: input.epTitle.trim() || `Episode ${input.ep}`,
        hostHandle: state.user.username,
        viewers: Math.max(1, input.invitedHandles.length + 1),
        isLive: input.scheduleLabel === 'LIVE NOW',
        isPrivate: input.isPrivate,
        scheduleLabel: input.scheduleLabel,
        durationSec: 1440,
        currentSec: 0,
        handRaised: false,
        invitedHandles: input.invitedHandles,
        messages: [
          {
            id: `pm-${Date.now()}`,
            author: state.user.username,
            initials: state.user.initials,
            color: '#FF4D4D',
            body: `Room open for ${input.showTitle.trim() || club.currentShow} Ep ${input.ep}. Pull up.`,
            timeLabel: '00:00',
            isSelf: true,
          },
        ],
        quotes: [
          { id: `q-${Date.now()}`, timeLabel: '01:20', speaker: 'Host', text: 'Tap bookmark anytime to save a line.', saved: false },
        ],
        queue: [
          { ep: input.ep, title: input.epTitle.trim() || `Episode ${input.ep}`, duration: '24:00' },
          { ep: input.ep + 1, title: `Episode ${input.ep + 1}`, duration: '24:00' },
        ],
      };
      setState((prev) => ({ ...prev, parties: [room, ...prev.parties] }));
      return room;
    },
    [state.clubs, state.user.initials, state.user.username]
  );

  const sendPartyMessage = useCallback((partyId: string, body: string, timeLabel: string) => {
    const clean = body.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) =>
        p.id === partyId
          ? {
              ...p,
              messages: [
                ...p.messages,
                {
                  id: `pm-${Date.now()}`,
                  author: prev.user.username,
                  initials: prev.user.initials,
                  color: '#FF4D4D',
                  body: clean,
                  timeLabel,
                  isSelf: true,
                },
              ],
            }
          : p
      ),
    }));
  }, []);

  const pinPartyMoment = useCallback((partyId: string, timeLabel: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) =>
        p.id === partyId
          ? {
              ...p,
              messages: [
                ...p.messages,
                {
                  id: `pm-${Date.now()}`,
                  author: prev.user.username,
                  initials: prev.user.initials,
                  color: '#FF4D4D',
                  body: `Pinned moment @ ${timeLabel}`,
                  timeLabel,
                  isSelf: true,
                },
              ],
            }
          : p
      ),
    }));
  }, []);

  const toggleRaiseHand = useCallback((partyId: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) =>
        p.id === partyId ? { ...p, handRaised: !p.handRaised } : p
      ),
    }));
  }, []);

  const toggleSavedQuote = useCallback((partyId: string, quoteId: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) =>
        p.id === partyId
          ? {
              ...p,
              quotes: p.quotes.map((q) => (q.id === quoteId ? { ...q, saved: !q.saved } : q)),
            }
          : p
      ),
    }));
  }, []);

  const switchPartyEpisode = useCallback((partyId: string, ep: number) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) => {
        if (p.id !== partyId) return p;
        const match = p.queue.find((item) => item.ep === ep);
        return {
          ...p,
          ep,
          epTitle: match?.title ?? `Episode ${ep}`,
          currentSec: 0,
        };
      }),
    }));
  }, []);

  const reserveSeat = useCallback((screeningId: string, seat: string, slot: string) => {
    setState((prev) => ({
      ...prev,
      screenings: prev.screenings.map((s) =>
        s.id === screeningId
          ? {
              ...s,
              rsvped: true,
              reservedSeat: seat,
              reservedSlot: slot,
              timeLabel: slot,
              ticketCode: `NKM-${String(Math.floor(100 + Math.random() * 899))}-${seat}`,
              totalGoing: s.rsvped ? s.totalGoing : s.totalGoing + 1,
            }
          : s
      ),
    }));
  }, []);

  const toggleRsvp = useCallback((screeningId: string) => {
    setState((prev) => ({
      ...prev,
      screenings: prev.screenings.map((s) => {
        if (s.id !== screeningId) return s;
        const next = !s.rsvped;
        return {
          ...s,
          rsvped: next,
          totalGoing: Math.max(1, s.totalGoing + (next ? 1 : -1)),
        };
      }),
    }));
  }, []);

  const createFeedPost = useCallback((body: string, spoilerEp: number | null, clubName = '90s OVA Sundays') => {
    const clean = body.trim();
    if (!clean) return;
    setState((prev) => {
      const post: FeedPost = {
        id: `fp-${Date.now()}`,
        author: prev.user.username,
        initials: prev.user.initials,
        color: '#FF4D4D',
        clubName,
        timeAgo: 'Just now',
        body: clean,
        spoilerEp,
        reactions: [{ stamp: 'PEAK', count: 1, active: true }],
      };
      return { ...prev, feed: [post, ...prev.feed] };
    });
  }, []);

  const toggleFeedReaction = useCallback((postId: string, stamp: string) => {
    setState((prev) => ({
      ...prev,
      feed: prev.feed.map((post) => {
        if (post.id !== postId) return post;
        const existing = post.reactions.find((r) => r.stamp === stamp);
        if (!existing) {
          return {
            ...post,
            reactions: [...post.reactions, { stamp, count: 1, active: true }],
          };
        }
        return {
          ...post,
          reactions: post.reactions
            .map((r) =>
              r.stamp === stamp
                ? { ...r, active: !r.active, count: Math.max(0, r.count + (r.active ? -1 : 1)) }
                : r
            )
            .filter((r) => r.count > 0 || r.active),
        };
      }),
    }));
  }, []);

  const shareClipToFeed = useCallback(
    (input: {
      showTitle: string;
      startSec: number;
      endSec: number;
      aspect: string;
      quality: string;
      note: string;
      spoilerEp: number | null;
    }) => {
      setState((prev) => {
        const post: FeedPost = {
          id: `fp-${Date.now()}`,
          author: prev.user.username,
          initials: prev.user.initials,
          color: '#FF4D4D',
          clubName: '90s OVA Sundays',
          timeAgo: 'Just now',
          body: input.note.trim() || `Cut from ${input.showTitle}.`,
          spoilerEp: input.spoilerEp,
          clipMeta: {
            showTitle: input.showTitle,
            startSec: input.startSec,
            endSec: input.endSec,
            aspect: input.aspect,
            quality: input.quality,
          },
          reactions: [{ stamp: 'SAKUGA', count: 1, active: true }],
        };
        return { ...prev, feed: [post, ...prev.feed] };
      });
    },
    []
  );

  const addAnimeToList = useCallback((anime: AnimeSummary, status: WatchStatus = 'plan_to_watch') => {
    setState((prev) => {
      if (prev.watchlist.some((w) => w.animeId === anime.id)) return prev;
      return {
        ...prev,
        watchlist: [
          {
            id: `wl-${Date.now()}`,
            animeId: anime.id,
            titleEnglish: anime.titleEnglish,
            titleRomaji: anime.titleRomaji,
            coverUrl: anime.coverUrl,
            coverColor: anime.coverColor,
            episodesTotal: anime.episodesTotal,
            status,
            episodesWatched: status === 'completed' ? anime.episodesTotal : 0,
            score: null,
            updatedAt: new Date().toISOString(),
          },
          ...prev.watchlist,
        ],
      };
    });
  }, []);

  const incrementEpisode = useCallback((animeId: number) => {
    setState((prev) => ({
      ...prev,
      watchlist: prev.watchlist.map((w) => {
        if (w.animeId !== animeId) return w;
        const nextEp = Math.min(w.episodesTotal, w.episodesWatched + 1);
        return {
          ...w,
          episodesWatched: nextEp,
          status: nextEp >= w.episodesTotal ? 'completed' : 'watching',
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const updateListEntry = useCallback(
    (animeId: number, patch: Partial<Pick<ListEntry, 'status' | 'score' | 'episodesWatched'>>) => {
      setState((prev) => ({
        ...prev,
        watchlist: prev.watchlist.map((w) =>
          w.animeId === animeId ? { ...w, ...patch, updatedAt: new Date().toISOString() } : w
        ),
      }));
    },
    []
  );

  const toggleCrewMember = useCallback((handle: string) => {
    setState((prev) => ({
      ...prev,
      crew: prev.crew.map((c) => (c.handle === handle ? { ...c, selected: !c.selected } : c)),
    }));
  }, []);

  const toggleLoungeBookmark = useCallback((lineId: string) => {
    setState((prev) => ({
      ...prev,
      dialogue: prev.dialogue.map((line) =>
        line.id === lineId ? { ...line, bookmarked: !line.bookmarked } : line
      ),
    }));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      hydrated,
      signIn,
      signOut,
      updateBio,
      setFavoriteSlot,
      resetDemoData,
      createClub,
      toggleJoinClub,
      redeemInviteCode,
      generateInviteCode,
      nominateAnime,
      toggleVote,
      advanceCyclePhase,
      unlockEpisode,
      addEpisodeComment,
      addMomentHighlight,
      createRoom,
      sendPartyMessage,
      pinPartyMoment,
      toggleRaiseHand,
      toggleSavedQuote,
      switchPartyEpisode,
      reserveSeat,
      toggleRsvp,
      createFeedPost,
      toggleFeedReaction,
      shareClipToFeed,
      addAnimeToList,
      incrementEpisode,
      updateListEntry,
      toggleCrewMember,
      toggleLoungeBookmark,
    }),
    [
      state,
      hydrated,
      signIn,
      signOut,
      updateBio,
      setFavoriteSlot,
      resetDemoData,
      createClub,
      toggleJoinClub,
      redeemInviteCode,
      generateInviteCode,
      nominateAnime,
      toggleVote,
      advanceCyclePhase,
      unlockEpisode,
      addEpisodeComment,
      addMomentHighlight,
      createRoom,
      sendPartyMessage,
      pinPartyMoment,
      toggleRaiseHand,
      toggleSavedQuote,
      switchPartyEpisode,
      reserveSeat,
      toggleRsvp,
      createFeedPost,
      toggleFeedReaction,
      shareClipToFeed,
      addAnimeToList,
      incrementEpisode,
      updateListEntry,
      toggleCrewMember,
      toggleLoungeBookmark,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
