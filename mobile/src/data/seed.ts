import { AnimeSummary, OFFLINE_CATALOG } from '@/lib/anilist';

export type WatchStatus =
  | 'watching'
  | 'completed'
  | 'plan_to_watch'
  | 'on_hold'
  | 'dropped';

export type CyclePhase = 'nominating' | 'voting' | 'active' | 'completed';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  initials: string;
  email: string;
  bio: string;
  avatarColor: string;
  streakWeeks: number;
  matchPct: number;
  favorites: Array<AnimeSummary | null>; // 9 slots (3x3)
}

export interface ClubMember {
  handle: string;
  initials: string;
  role: 'owner' | 'mod' | 'member';
  color: string;
  onPace: boolean;
  progressEp: number;
}

export interface Club {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  visibility: 'public' | 'private';
  memberCount: number;
  joined: boolean;
  role: 'owner' | 'mod' | 'member';
  inviteCodes: string[];
  accentColor: string;
  currentShow: string;
  nextScreening: string;
  liveNow: boolean;
  members: ClubMember[];
}

export interface Nomination {
  id: string;
  anime: AnimeSummary;
  nominatedBy: string;
  pitch: string;
  votes: string[]; // handles
}

export interface ScheduleSlot {
  ep: number;
  title: string;
  airDate: string;
  partyId?: string;
}

export interface WatchCycle {
  id: string;
  clubSlug: string;
  number: number;
  title: string;
  phase: CyclePhase;
  winnerAnime: AnimeSummary | null;
  nominations: Nomination[];
  schedule: ScheduleSlot[];
  paceNote: string;
}

export interface EpisodeComment {
  id: string;
  author: string;
  initials: string;
  color: string;
  body: string;
  timestamp: string;
  spoiler: boolean;
  isSelf?: boolean;
}

export interface MomentHighlight {
  id: string;
  timeLabel: string;
  note: string;
  tag: 'SAKUGA' | 'QUOTE' | 'TURN' | 'OST';
  author: string;
}

export interface EpisodeThread {
  key: string; // `${clubSlug}:${ep}`
  clubSlug: string;
  animeId: number;
  showTitle: string;
  ep: number;
  epTitle: string;
  comments: EpisodeComment[];
  highlights: MomentHighlight[];
}

export interface PartyMessage {
  id: string;
  author: string;
  initials: string;
  color: string;
  body: string;
  timeLabel: string;
  isSelf?: boolean;
}

export interface SyncedQuote {
  id: string;
  timeLabel: string;
  speaker: string;
  text: string;
  saved: boolean;
}

export interface WatchParty {
  id: string;
  clubSlug: string;
  clubName: string;
  showTitle: string;
  ep: number;
  epTitle: string;
  hostHandle: string;
  viewers: number;
  isLive: boolean;
  isPrivate: boolean;
  scheduleLabel: string;
  durationSec: number;
  currentSec: number;
  handRaised: boolean;
  invitedHandles: string[];
  messages: PartyMessage[];
  quotes: SyncedQuote[];
  queue: Array<{ ep: number; title: string; duration: string }>;
}

export interface ScreeningEvent {
  id: string;
  dayKey: string; // e.g. 'THU 12'
  dateLabel: string;
  timeLabel: string;
  clubSlug: string;
  clubName: string;
  showTitle: string;
  epLabel: string;
  roomLabel: string;
  hostHandle: string;
  ticketCode: string;
  rsvped: boolean;
  reservedSeat: string | null;
  reservedSlot: string;
  slots: string[];
  attendees: Array<{ initials: string; color: string }>;
  totalGoing: number;
}

export interface FeedStory {
  id: string;
  handle: string;
  initials: string;
  color: string;
  label: string;
  live: boolean;
  clubSlug: string;
}

export interface FeedPost {
  id: string;
  author: string;
  initials: string;
  color: string;
  clubName: string;
  timeAgo: string;
  body: string;
  spoilerEp: number | null;
  clipMeta?: {
    showTitle: string;
    startSec: number;
    endSec: number;
    aspect: string;
    quality: string;
  };
  hasHeroArt?: boolean;
  showTitle?: string;
  reactions: Array<{ stamp: string; count: number; active: boolean }>;
}

export interface ListEntry {
  id: string;
  animeId: number;
  titleEnglish: string;
  titleRomaji: string;
  coverUrl: string | null;
  coverColor: string;
  episodesTotal: number;
  status: WatchStatus;
  episodesWatched: number;
  score: number | null;
  updatedAt: string;
}

export interface CrewCandidate {
  handle: string;
  displayName: string;
  initials: string;
  color: string;
  matchPct: number;
  bio: string;
  genres: string[];
  sharedShows: string[];
  selected: boolean;
}

export interface LoungeTrack {
  id: string;
  title: string;
  artist: string;
  show: string;
  durationSec: number;
  accentColor: string;
}

export interface DialogueLine {
  id: string;
  timeLabel: string;
  speaker: string;
  text: string;
  bookmarked: boolean;
}

export interface ArchiveMemory {
  id: string;
  date: string;
  title: string;
  club: string;
  attendees: number;
  color: string;
}

export interface AppState {
  signedIn: boolean;
  user: UserProfile;
  clubs: Club[];
  cycles: WatchCycle[];
  threads: Record<string, EpisodeThread>;
  parties: WatchParty[];
  screenings: ScreeningEvent[];
  archive: ArchiveMemory[];
  stories: FeedStory[];
  feed: FeedPost[];
  watchlist: ListEntry[];
  crew: CrewCandidate[];
  loungeTracks: LoungeTrack[];
  soundscapes: string[];
  dialogue: DialogueLine[];
}

export const WEEK_DAYS = [
  { key: 'MON 09', short: 'M', num: '09', hasEvent: false },
  { key: 'TUE 10', short: 'T', num: '10', hasEvent: true },
  { key: 'WED 11', short: 'W', num: '11', hasEvent: false },
  { key: 'THU 12', short: 'T', num: '12', hasEvent: true },
  { key: 'FRI 13', short: 'F', num: '13', hasEvent: true },
  { key: 'SAT 14', short: 'S', num: '14', hasEvent: true },
  { key: 'SUN 15', short: 'S', num: '15', hasEvent: true },
];

export const TAKEN_SEATS: Record<string, { initials: string; color: string }> = {
  A2: { initials: 'YN', color: '#2563EB' },
  A4: { initials: 'RN', color: '#30D158' },
  B1: { initials: 'KS', color: '#6366F1' },
  B3: { initials: 'MI', color: '#FF4D4D' },
  B5: { initials: 'SO', color: '#D97706' },
  C4: { initials: 'HA', color: '#0EA5E9' },
};

export const REACTION_STAMPS = ['PEAK', 'SAKUGA', 'NO WAY', 'COOK'] as const;

export function createSeedState(): AppState {
  const bebop = OFFLINE_CATALOG[0];
  const frieren = OFFLINE_CATALOG[1];
  const akira = OFFLINE_CATALOG[2];
  const eva = OFFLINE_CATALOG[3];
  const champloo = OFFLINE_CATALOG[4];
  const pingpong = OFFLINE_CATALOG[5];
  const gits = OFFLINE_CATALOG[6];
  const flcl = OFFLINE_CATALOG[7];
  const edgerunners = OFFLINE_CATALOG[8];
  const dandadan = OFFLINE_CATALOG[11];
  const lain = OFFLINE_CATALOG[16];
  const perfectBlue = OFFLINE_CATALOG[14];

  const baseMembers: ClubMember[] = [
    { handle: 'akira_k', initials: 'AK', role: 'owner', color: '#FF4D4D', onPace: true, progressEp: 4 },
    { handle: 'yuna_m', initials: 'YN', role: 'mod', color: '#2563EB', onPace: true, progressEp: 5 },
    { handle: 'ren_t', initials: 'RN', role: 'member', color: '#30D158', onPace: true, progressEp: 4 },
    { handle: 'kai_s', initials: 'KS', role: 'member', color: '#52525B', onPace: false, progressEp: 2 },
    { handle: 'mina_h', initials: 'MI', role: 'member', color: '#3F3F46', onPace: true, progressEp: 6 },
  ];

  const clubs: Club[] = [
    {
      id: 'club-ova',
      slug: '90s-ova-sundays',
      name: '90s OVA Sundays',
      shortName: '90s OVA',
      description: 'Cel-animated OVAs, neon rain, and sharp frame notes. No spoilers ahead of schedule.',
      visibility: 'public',
      memberCount: 18,
      joined: true,
      role: 'owner',
      inviteCodes: ['OVA-90S-NIGHT', 'TOKYO-ROOF-42'],
      accentColor: '#FF4D4D',
      currentShow: 'Cowboy Bebop',
      nextScreening: 'Tonight · 20:00',
      liveNow: true,
      members: baseMembers,
    },
    {
      id: 'club-chill',
      slug: 'studio-chill',
      name: 'Studio Chill',
      shortName: 'Chill',
      description: 'Late-night cozy episodes, OST listening rooms, and Sunday movie picks.',
      visibility: 'public',
      memberCount: 32,
      joined: true,
      role: 'member',
      inviteCodes: ['CHILL-OST-88'],
      accentColor: '#2563EB',
      currentShow: "Frieren: Beyond Journey's End",
      nextScreening: 'Fri · 21:30',
      liveNow: false,
      members: baseMembers.slice(0, 4),
    },
    {
      id: 'club-shonen',
      slug: 'shonen-weekly',
      name: 'Shonen Weekly',
      shortName: 'Shonen',
      description: 'Simulcast watch parties every Sunday night. Fast chat, clean spoiler gates.',
      visibility: 'public',
      memberCount: 45,
      joined: true,
      role: 'member',
      inviteCodes: ['SIMUL-SUN-07'],
      accentColor: '#30D158',
      currentShow: 'DAN DA DAN',
      nextScreening: 'Sun · 19:00',
      liveNow: true,
      members: baseMembers.slice(1, 5),
    },
    {
      id: 'club-satoshi',
      slug: 'satoshi-kon-archive',
      name: 'Satoshi Kon Archive',
      shortName: 'Kon Lab',
      description: 'Match cuts, dream logic, and deep-dive movie nights once a month.',
      visibility: 'private',
      memberCount: 14,
      joined: false,
      role: 'member',
      inviteCodes: ['PAPRIKA-06'],
      accentColor: '#FFD60A',
      currentShow: 'Perfect Blue',
      nextScreening: 'Sat · 22:00',
      liveNow: false,
      members: baseMembers.slice(0, 3),
    },
    {
      id: 'club-sarus',
      slug: 'science-saru-club',
      name: 'Sakuga & Line Art',
      shortName: 'Sakuga',
      description: 'Frame-by-frame animation nerds trading clips from Yuasa, Trigger, and SARU.',
      visibility: 'public',
      memberCount: 27,
      joined: false,
      role: 'member',
      inviteCodes: ['KEY-FRAME-12'],
      accentColor: '#FF4D4D',
      currentShow: 'Ping Pong the Animation',
      nextScreening: 'Tue · 21:00',
      liveNow: false,
      members: baseMembers.slice(1, 4),
    },
  ];

  const cycles: WatchCycle[] = [
    {
      id: 'cycle-bebop-04',
      clubSlug: '90s-ova-sundays',
      number: 4,
      title: 'Cycle 04 · Midnight Jazz',
      phase: 'active',
      winnerAnime: bebop,
      paceNote: '2 eps / week · Ep 4 unlocked tonight',
      nominations: [
        { id: 'nom-1', anime: bebop, nominatedBy: 'akira_k', pitch: 'Still the tightest 26-episode groove ever made.', votes: ['akira_k', 'yuna_m', 'ren_t', 'mina_h'] },
        { id: 'nom-2', anime: gits, nominatedBy: 'yuna_m', pitch: 'Rainy rooftop pacing made for a Friday double feature.', votes: ['yuna_m', 'kai_s'] },
        { id: 'nom-3', anime: lain, nominatedBy: 'ren_t', pitch: 'Wired paranoia aged way too well.', votes: ['ren_t'] },
      ],
      schedule: [
        { ep: 1, title: 'Asteroid Blues', airDate: 'Jun 02', partyId: 'party-ova-live' },
        { ep: 2, title: 'Stray Dog Strut', airDate: 'Jun 05' },
        { ep: 3, title: 'Honky Tonk Women', airDate: 'Jun 09' },
        { ep: 4, title: 'Gateway Shuffle', airDate: 'Tonight · 20:00', partyId: 'party-ova-live' },
        { ep: 5, title: 'Ballad of Fallen Angels', airDate: 'Jun 16' },
        { ep: 6, title: 'Sympathy for the Devil', airDate: 'Jun 19' },
      ],
    },
    {
      id: 'cycle-ova-05',
      clubSlug: '90s-ova-sundays',
      number: 5,
      title: 'Cycle 05 · Summer Ballot',
      phase: 'voting',
      winnerAnime: null,
      paceNote: 'Ballot closes Sunday at midnight',
      nominations: [
        { id: 'nom-4', anime: flcl, nominatedBy: 'akira_k', pitch: 'Six episodes, zero wasted frames, loud guitars.', votes: ['akira_k', 'ren_t'] },
        { id: 'nom-5', anime: perfectBlue, nominatedBy: 'yuna_m', pitch: 'Best thriller edit sequence of the 90s.', votes: ['yuna_m', 'mina_h', 'kai_s'] },
        { id: 'nom-6', anime: edgerunners, nominatedBy: 'kai_s', pitch: 'Neon tragedy in one weekend sprint.', votes: ['kai_s'] },
      ],
      schedule: [],
    },
    {
      id: 'cycle-frieren-02',
      clubSlug: 'studio-chill',
      number: 2,
      title: 'Cycle 02 · Quiet Roads',
      phase: 'active',
      winnerAnime: frieren,
      paceNote: '1 ep / Friday · Lounge stays open after',
      nominations: [
        { id: 'nom-7', anime: frieren, nominatedBy: 'mina_h', pitch: 'Soft lighting, Evan Call score, peak comfort.', votes: ['mina_h', 'akira_k', 'yuna_m'] },
      ],
      schedule: [
        { ep: 12, title: 'A Real Hero', airDate: 'Jun 06' },
        { ep: 13, title: 'Aversion to One’s Own Kind', airDate: 'Fri · 21:30', partyId: 'party-chill-ep13' },
        { ep: 14, title: 'Privilege of the Young', airDate: 'Jun 20' },
      ],
    },
    {
      id: 'cycle-shonen-08',
      clubSlug: 'shonen-weekly',
      number: 8,
      title: 'Cycle 08 · Sunday Heat',
      phase: 'nominating',
      winnerAnime: dandadan,
      paceNote: 'Open nominations for next month',
      nominations: [
        { id: 'nom-8', anime: pingpong, nominatedBy: 'ren_t', pitch: 'Eleven perfect episodes of pure swagger.', votes: ['ren_t', 'akira_k'] },
      ],
      schedule: [
        { ep: 4, title: 'Kicking Turbo Granny’s Ass', airDate: 'Sun · 19:00', partyId: 'party-shonen-live' },
      ],
    },
  ];

  const threads: Record<string, EpisodeThread> = {
    '90s-ova-sundays:4': {
      key: '90s-ova-sundays:4',
      clubSlug: '90s-ova-sundays',
      animeId: bebop.id,
      showTitle: 'Cowboy Bebop',
      ep: 4,
      epTitle: 'Gateway Shuffle',
      comments: [
        {
          id: 'c-1',
          author: 'yuna_m',
          initials: 'YN',
          color: '#2563EB',
          body: 'That cold open with the horn stab hits harder every single rewatch.',
          timestamp: '19:42',
          spoiler: false,
        },
        {
          id: 'c-2',
          author: 'ren_t',
          initials: 'RN',
          color: '#30D158',
          body: 'The hyperspace gate drift sequence has zero CG shortcuts. Pure hand-drawn perspective.',
          timestamp: '19:48',
          spoiler: false,
        },
        {
          id: 'c-3',
          author: 'mina_h',
          initials: 'MI',
          color: '#52525B',
          body: 'When Spike tossed the vial back through the airlock I literally lost it.',
          timestamp: '19:53',
          spoiler: true,
        },
      ],
      highlights: [
        { id: 'h-1', timeLabel: '03:12', note: 'Redtail barrel roll into the gate ring', tag: 'SAKUGA', author: 'akira_k' },
        { id: 'h-2', timeLabel: '14:40', note: 'Faye bluffing the eco-crew with zero hesitation', tag: 'TURN', author: 'yuna_m' },
        { id: 'h-3', timeLabel: '21:08', note: 'Harmonica cue before the credits roll', tag: 'OST', author: 'ren_t' },
      ],
    },
    '90s-ova-sundays:5': {
      key: '90s-ova-sundays:5',
      clubSlug: '90s-ova-sundays',
      animeId: bebop.id,
      showTitle: 'Cowboy Bebop',
      ep: 5,
      epTitle: 'Ballad of Fallen Angels',
      comments: [
        {
          id: 'c-4',
          author: 'yuna_m',
          initials: 'YN',
          color: '#2563EB',
          body: 'The stained-glass fall with Rain playing is peak 90s television. Arguably the best 3 minutes in anime.',
          timestamp: '20:15',
          spoiler: true,
        },
        {
          id: 'c-5',
          author: 'mina_h',
          initials: 'MI',
          color: '#52525B',
          body: 'First real glimpse of Vicious and Spike’s past without over-explaining a single frame.',
          timestamp: '20:19',
          spoiler: true,
        },
      ],
      highlights: [
        { id: 'h-4', timeLabel: '16:22', note: 'Cathedral stained glass slow-motion drop', tag: 'SAKUGA', author: 'yuna_m' },
        { id: 'h-5', timeLabel: '18:04', note: 'Green Bird vocal cut as the rose hits the ground', tag: 'OST', author: 'mina_h' },
      ],
    },
  };

  const parties: WatchParty[] = [
    {
      id: 'party-ova-live',
      clubSlug: '90s-ova-sundays',
      clubName: '90s OVA Sundays',
      showTitle: 'Cowboy Bebop',
      ep: 4,
      epTitle: 'Gateway Shuffle',
      hostHandle: 'akira_k',
      viewers: 18,
      isLive: true,
      isPrivate: false,
      scheduleLabel: 'LIVE NOW',
      durationSec: 1440,
      currentSec: 321,
      handRaised: false,
      invitedHandles: ['yuna_m', 'ren_t', 'mina_h'],
      messages: [
        { id: 'pm-1', author: 'yuna_m', initials: 'YN', color: '#2563EB', body: 'Ep 4 starts in 5. Pull up.', timeLabel: '04:12' },
        { id: 'pm-2', author: 'ren_t', initials: 'RN', color: '#30D158', body: 'Snacks secured. Sync looks crisp.', timeLabel: '04:48' },
        { id: 'pm-3', author: 'mina_h', initials: 'MI', color: '#52525B', body: 'That bassline transition right here.', timeLabel: '05:19' },
      ],
      quotes: [
        { id: 'q-1', timeLabel: '02:14', speaker: 'Jet', text: 'There are three things I hate: kids, pets, and women with attitude.', saved: true },
        { id: 'q-2', timeLabel: '05:18', speaker: 'Spike', text: 'Whatever happens, happens.', saved: false },
        { id: 'q-3', timeLabel: '18:40', speaker: 'Faye', text: 'Don’t lose your cool before the payout hits.', saved: false },
      ],
      queue: [
        { ep: 4, title: 'Gateway Shuffle', duration: '24:00' },
        { ep: 5, title: 'Ballad of Fallen Angels', duration: '24:00' },
        { ep: 6, title: 'Sympathy for the Devil', duration: '24:00' },
      ],
    },
    {
      id: 'party-chill-ep13',
      clubSlug: 'studio-chill',
      clubName: 'Studio Chill',
      showTitle: "Frieren: Beyond Journey's End",
      ep: 13,
      epTitle: 'Aversion to One’s Own Kind',
      hostHandle: 'mina_h',
      viewers: 9,
      isLive: false,
      isPrivate: false,
      scheduleLabel: 'FRI · 21:30',
      durationSec: 1440,
      currentSec: 0,
      handRaised: false,
      invitedHandles: ['akira_k', 'yuna_m'],
      messages: [
        { id: 'pm-4', author: 'mina_h', initials: 'MI', color: '#52525B', body: 'Bring tea. We roll right at 21:30.', timeLabel: '00:00' },
      ],
      quotes: [
        { id: 'q-4', timeLabel: '11:05', speaker: 'Himmel', text: 'It’s not just about saving the world. It’s about remembering the road.', saved: false },
      ],
      queue: [
        { ep: 13, title: 'Aversion to One’s Own Kind', duration: '24:00' },
        { ep: 14, title: 'Privilege of the Young', duration: '24:00' },
      ],
    },
  ];

  const screenings: ScreeningEvent[] = [
    {
      id: 'scr-1',
      dayKey: 'THU 12',
      dateLabel: '12 JUN',
      timeLabel: '20:00',
      clubSlug: '90s-ova-sundays',
      clubName: '90s OVA Sundays',
      showTitle: 'Cowboy Bebop',
      epLabel: 'EP 04 · GATEWAY SHUFFLE',
      roomLabel: 'ROOFTOP 02',
      hostHandle: 'akira_k',
      ticketCode: 'NKM-042-B4',
      rsvped: true,
      reservedSeat: 'B4',
      reservedSlot: '20:00',
      slots: ['19:30', '20:00', '22:30'],
      attendees: [
        { initials: 'AK', color: '#FF4D4D' },
        { initials: 'YN', color: '#2563EB' },
        { initials: 'RN', color: '#30D158' },
      ],
      totalGoing: 18,
    },
    {
      id: 'scr-2',
      dayKey: 'FRI 13',
      dateLabel: '13 JUN',
      timeLabel: '21:30',
      clubSlug: 'studio-chill',
      clubName: 'Studio Chill',
      showTitle: "Frieren: Beyond Journey's End",
      epLabel: 'EP 13 · QUIET ROADS',
      roomLabel: 'LOUNGE 01',
      hostHandle: 'mina_h',
      ticketCode: 'NKM-109-A3',
      rsvped: true,
      reservedSeat: 'A3',
      reservedSlot: '21:30',
      slots: ['20:00', '21:30', '23:00'],
      attendees: [
        { initials: 'MI', color: '#52525B' },
        { initials: 'YN', color: '#2563EB' },
      ],
      totalGoing: 11,
    },
    {
      id: 'scr-3',
      dayKey: 'SAT 14',
      dateLabel: '14 JUN',
      timeLabel: '22:00',
      clubSlug: '90s-ova-sundays',
      clubName: '90s OVA Sundays',
      showTitle: 'Akira',
      epLabel: 'FEATURE · 4K RESTORED',
      roomLabel: 'MAIN HALL',
      hostHandle: 'yuna_m',
      ticketCode: 'NKM-888-C2',
      rsvped: false,
      reservedSeat: null,
      reservedSlot: '22:00',
      slots: ['19:00', '22:00', '00:00'],
      attendees: [
        { initials: 'YN', color: '#2563EB' },
        { initials: 'KS', color: '#6366F1' },
        { initials: 'RN', color: '#30D158' },
      ],
      totalGoing: 29,
    },
    {
      id: 'scr-4',
      dayKey: 'SUN 15',
      dateLabel: '15 JUN',
      timeLabel: '19:00',
      clubSlug: 'shonen-weekly',
      clubName: 'Shonen Weekly',
      showTitle: 'DAN DA DAN',
      epLabel: 'EP 04 · SIMULCAST',
      roomLabel: 'STAGE A',
      hostHandle: 'ren_t',
      ticketCode: 'NKM-311-B2',
      rsvped: false,
      reservedSeat: null,
      reservedSlot: '19:00',
      slots: ['18:00', '19:00', '21:00'],
      attendees: [
        { initials: 'RN', color: '#30D158' },
        { initials: 'AK', color: '#FF4D4D' },
      ],
      totalGoing: 41,
    },
    {
      id: 'scr-5',
      dayKey: 'TUE 10',
      dateLabel: '10 JUN',
      timeLabel: '21:00',
      clubSlug: 'science-saru-club',
      clubName: 'Sakuga & Line Art',
      showTitle: 'Ping Pong the Animation',
      epLabel: 'EP 08 · DOUBLE FEATURE',
      roomLabel: 'FRAME LAB',
      hostHandle: 'yuna_m',
      ticketCode: 'NKM-204-A1',
      rsvped: false,
      reservedSeat: null,
      reservedSlot: '21:00',
      slots: ['20:00', '21:00'],
      attendees: [{ initials: 'YN', color: '#2563EB' }],
      totalGoing: 9,
    },
  ];

  const archive: ArchiveMemory[] = [
    { id: 'ar-1', date: '08 JUN', title: 'Ghost in the Shell', club: '90s OVA Sundays', attendees: 24, color: '#064E3B' },
    { id: 'ar-2', date: '01 JUN', title: 'Perfect Blue', club: 'Satoshi Kon Archive', attendees: 16, color: '#3B0764' },
    { id: 'ar-3', date: '25 MAY', title: 'Samurai Champloo', club: '90s OVA Sundays', attendees: 21, color: '#451A03' },
  ];

  const stories: FeedStory[] = [
    { id: 'st-1', handle: 'akira_k', initials: 'AK', color: '#FF4D4D', label: 'Live Ep 4', live: true, clubSlug: '90s-ova-sundays' },
    { id: 'st-2', handle: 'yuna_m', initials: 'YN', color: '#2563EB', label: 'Bebop OST', live: true, clubSlug: '90s-ova-sundays' },
    { id: 'st-3', handle: 'ren_t', initials: 'RN', color: '#30D158', label: 'Dandadan', live: false, clubSlug: 'shonen-weekly' },
    { id: 'st-4', handle: 'mina_h', initials: 'MI', color: '#52525B', label: 'Frieren', live: false, clubSlug: 'studio-chill' },
    { id: 'st-5', handle: 'kai_s', initials: 'KS', color: '#6366F1', label: 'Kon cuts', live: false, clubSlug: 'satoshi-kon-archive' },
  ];

  const feed: FeedPost[] = [
    {
      id: 'fp-1',
      author: 'akira_k',
      initials: 'AK',
      color: '#FF4D4D',
      clubName: '90s OVA Sundays',
      timeAgo: '14m ago',
      body: 'Rooftop projector is warm. Ep 4 starts in 5 — pull up.',
      spoilerEp: null,
      hasHeroArt: true,
      showTitle: 'Cowboy Bebop · Ep 04',
      reactions: [
        { stamp: 'PEAK', count: 14, active: true },
        { stamp: 'SAKUGA', count: 6, active: false },
      ],
    },
    {
      id: 'fp-2',
      author: 'yuna_m',
      initials: 'YN',
      color: '#2563EB',
      clubName: '90s OVA Sundays',
      timeAgo: '2h ago',
      body: 'Ep 12 spoilers. Finish it first. That stained-glass shot is still unmatched 27 years later.',
      spoilerEp: 12,
      reactions: [
        { stamp: 'NO WAY', count: 9, active: false },
        { stamp: 'COOK', count: 11, active: false },
      ],
    },
    {
      id: 'fp-3',
      author: 'ren_t',
      initials: 'RN',
      color: '#30D158',
      clubName: 'Sakuga & Line Art',
      timeAgo: '5h ago',
      body: 'Trimmed the 18-second bicycle sprint from Ping Pong. Pure charcoal energy.',
      spoilerEp: null,
      clipMeta: {
        showTitle: 'Ping Pong the Animation',
        startSec: 321,
        endSec: 339,
        aspect: '16:9',
        quality: '1080p · Subbed',
      },
      reactions: [
        { stamp: 'SAKUGA', count: 22, active: true },
        { stamp: 'PEAK', count: 8, active: false },
      ],
    },
  ];

  const watchlist: ListEntry[] = [
    {
      id: 'wl-1',
      animeId: bebop.id,
      titleEnglish: bebop.titleEnglish,
      titleRomaji: bebop.titleRomaji,
      coverUrl: null,
      coverColor: bebop.coverColor,
      episodesTotal: 26,
      status: 'watching',
      episodesWatched: 4,
      score: 10,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-2',
      animeId: frieren.id,
      titleEnglish: frieren.titleEnglish,
      titleRomaji: frieren.titleRomaji,
      coverUrl: null,
      coverColor: frieren.coverColor,
      episodesTotal: 28,
      status: 'watching',
      episodesWatched: 14,
      score: 9,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-3',
      animeId: akira.id,
      titleEnglish: akira.titleEnglish,
      titleRomaji: akira.titleRomaji,
      coverUrl: null,
      coverColor: akira.coverColor,
      episodesTotal: 1,
      status: 'completed',
      episodesWatched: 1,
      score: 10,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-4',
      animeId: eva.id,
      titleEnglish: eva.titleEnglish,
      titleRomaji: eva.titleRomaji,
      coverUrl: null,
      coverColor: eva.coverColor,
      episodesTotal: 26,
      status: 'completed',
      episodesWatched: 26,
      score: 9,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-5',
      animeId: champloo.id,
      titleEnglish: champloo.titleEnglish,
      titleRomaji: champloo.titleRomaji,
      coverUrl: null,
      coverColor: champloo.coverColor,
      episodesTotal: 26,
      status: 'plan_to_watch',
      episodesWatched: 0,
      score: null,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wl-6',
      animeId: pingpong.id,
      titleEnglish: pingpong.titleEnglish,
      titleRomaji: pingpong.titleRomaji,
      coverUrl: null,
      coverColor: pingpong.coverColor,
      episodesTotal: 11,
      status: 'on_hold',
      episodesWatched: 5,
      score: 8,
      updatedAt: new Date().toISOString(),
    },
  ];

  const crew: CrewCandidate[] = [
    {
      handle: 'yuna_m',
      displayName: 'Yuna Mori',
      initials: 'YN',
      color: '#2563EB',
      matchPct: 96,
      bio: 'Satoshi Kon edits & rainy city-pop OST collector.',
      genres: ['Cyberpunk', 'Thriller', 'Music'],
      sharedShows: ['Cowboy Bebop', 'Perfect Blue', 'Akira'],
      selected: true,
    },
    {
      handle: 'ren_t',
      displayName: 'Ren Takahashi',
      initials: 'RN',
      color: '#30D158',
      matchPct: 92,
      bio: 'Frame-by-frame Yuasa fanatic. Always on time for screenings.',
      genres: ['Sports', 'Action', 'Sci-Fi'],
      sharedShows: ['Ping Pong', 'FLCL', 'DAN DA DAN'],
      selected: true,
    },
    {
      handle: 'mina_h',
      displayName: 'Mina Hayashi',
      initials: 'MI',
      color: '#52525B',
      matchPct: 88,
      bio: 'Tea + Frieren Fridays. Keeps the spoiler gates honest.',
      genres: ['Fantasy', 'Slice of Life', 'Drama'],
      sharedShows: ['Frieren', 'Mushishi'],
      selected: false,
    },
    {
      handle: 'kai_s',
      displayName: 'Kai Sato',
      initials: 'KS',
      color: '#6366F1',
      matchPct: 84,
      bio: 'Mecha kits, Trigger sakuga, and midnight double features.',
      genres: ['Mecha', 'Cyberpunk', 'Action'],
      sharedShows: ['Evangelion', 'Edgerunners'],
      selected: false,
    },
    {
      handle: 'sora_n',
      displayName: 'Sora Nakata',
      initials: 'SO',
      color: '#D97706',
      matchPct: 81,
      bio: 'Late-night radio nerd building the perfect study lounge.',
      genres: ['Music', 'Hip-Hop', 'Mystery'],
      sharedShows: ['Samurai Champloo', 'Serial Experiments Lain'],
      selected: false,
    },
  ];

  const loungeTracks: LoungeTrack[] = [
    { id: 'tr-1', title: 'Night Drive OP 1', artist: 'Seatbelts · Tape 04', show: 'Cowboy Bebop', durationSec: 214, accentColor: '#FF4D4D' },
    { id: 'tr-2', title: 'Shinjuku Rain Loop', artist: 'Kenji Kawai Mix', show: 'Ghost in the Shell', durationSec: 248, accentColor: '#2563EB' },
    { id: 'tr-3', title: 'Rooftop Tape Side B', artist: 'Nujabes Tribute', show: 'Samurai Champloo', durationSec: 196, accentColor: '#30D158' },
  ];

  const dialogue: DialogueLine[] = [
    { id: 'dl-1', timeLabel: '03:18', speaker: 'Spike', text: 'I’m not going there to die. I’m going to find out if I’m really alive.', bookmarked: true },
    { id: 'dl-2', timeLabel: '07:42', speaker: 'Jet', text: 'Look at the stars. Even out here someone is running late.', bookmarked: false },
    { id: 'dl-3', timeLabel: '12:05', speaker: 'Frieren', text: 'It was just a short trip — ten years goes by faster than you think.', bookmarked: false },
    { id: 'dl-4', timeLabel: '19:33', speaker: 'Kusanagi', text: 'The net is vast and infinite. Save a seat for your friends.', bookmarked: false },
  ];

  return {
    signedIn: true,
    user: {
      id: 'user-akira',
      username: 'akira_k',
      displayName: 'Akira K.',
      initials: 'AK',
      email: 'akira@nakama.club',
      bio: '90s OVA enjoyer, rooftop projectionist, anti-spoiler extremist.',
      avatarColor: '#FF4D4D',
      streakWeeks: 12,
      matchPct: 92,
      favorites: [bebop, akira, frieren, eva, champloo, pingpong, gits, flcl, perfectBlue],
    },
    clubs,
    cycles,
    threads,
    parties,
    screenings,
    archive,
    stories,
    feed,
    watchlist,
    crew,
    loungeTracks,
    soundscapes: ['Tokyo Rain', 'Projector Hum', 'Vinyl Crackle', 'Night Train'],
    dialogue,
  };
}
