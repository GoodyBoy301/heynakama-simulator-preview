export interface AnimeSummary {
  id: number;
  titleEnglish: string;
  titleRomaji: string;
  coverUrl: string | null;
  coverColor: string;
  episodesTotal: number;
  score: number;
  year: number;
  genres: string[];
  studio: string;
}

export const OFFLINE_CATALOG: AnimeSummary[] = [
  {
    id: 1,
    titleEnglish: 'Cowboy Bebop',
    titleRomaji: 'Cowboy Bebop',
    coverUrl: null,
    coverColor: '#1E293B',
    episodesTotal: 26,
    score: 86,
    year: 1998,
    genres: ['Action', 'Sci-Fi', 'Neo-Noir'],
    studio: 'Sunrise',
  },
  {
    id: 154587,
    titleEnglish: "Frieren: Beyond Journey's End",
    titleRomaji: 'Sousou no Frieren',
    coverUrl: null,
    coverColor: '#1E3A5F',
    episodesTotal: 28,
    score: 91,
    year: 2023,
    genres: ['Adventure', 'Drama', 'Fantasy'],
    studio: 'Madhouse',
  },
  {
    id: 47,
    titleEnglish: 'Akira',
    titleRomaji: 'AKIRA',
    coverUrl: null,
    coverColor: '#7F1D1D',
    episodesTotal: 1,
    score: 82,
    year: 1988,
    genres: ['Cyberpunk', 'Sci-Fi', 'Action'],
    studio: 'Tokyo Movie Shinsha',
  },
  {
    id: 30,
    titleEnglish: 'Neon Genesis Evangelion',
    titleRomaji: 'Shin Seiki Evangelion',
    coverUrl: null,
    coverColor: '#312E81',
    episodesTotal: 26,
    score: 83,
    year: 1995,
    genres: ['Mecha', 'Psychological', 'Sci-Fi'],
    studio: 'Gainax',
  },
  {
    id: 205,
    titleEnglish: 'Samurai Champloo',
    titleRomaji: 'Samurai Champloo',
    coverUrl: null,
    coverColor: '#451A03',
    episodesTotal: 26,
    score: 84,
    year: 2004,
    genres: ['Action', 'Adventure', 'Hip-Hop'],
    studio: 'Manglobe',
  },
  {
    id: 20607,
    titleEnglish: 'Ping Pong the Animation',
    titleRomaji: 'Ping Pong THE ANIMATION',
    coverUrl: null,
    coverColor: '#172554',
    episodesTotal: 11,
    score: 85,
    year: 2014,
    genres: ['Sports', 'Drama', 'Psychological'],
    studio: 'Tatsunoko',
  },
  {
    id: 43,
    titleEnglish: 'Ghost in the Shell',
    titleRomaji: 'Koukaku Kidoutai',
    coverUrl: null,
    coverColor: '#064E3B',
    episodesTotal: 1,
    score: 81,
    year: 1995,
    genres: ['Cyberpunk', 'Sci-Fi', 'Thriller'],
    studio: 'Production I.G',
  },
  {
    id: 227,
    titleEnglish: 'FLCL',
    titleRomaji: 'FLCL',
    coverUrl: null,
    coverColor: '#7C2D12',
    episodesTotal: 6,
    score: 79,
    year: 2000,
    genres: ['Coming-of-Age', 'Mecha', 'Comedy'],
    studio: 'Gainax',
  },
  {
    id: 120377,
    titleEnglish: 'Cyberpunk: Edgerunners',
    titleRomaji: 'Cyberpunk: Edgerunners',
    coverUrl: null,
    coverColor: '#854D0E',
    episodesTotal: 10,
    score: 85,
    year: 2022,
    genres: ['Cyberpunk', 'Action', 'Sci-Fi'],
    studio: 'Trigger',
  },
  {
    id: 127230,
    titleEnglish: 'Chainsaw Man',
    titleRomaji: 'Chainsaw Man',
    coverUrl: null,
    coverColor: '#450A0A',
    episodesTotal: 12,
    score: 84,
    year: 2022,
    genres: ['Action', 'Supernatural', 'Dark'],
    studio: 'MAPPA',
  },
  {
    id: 113415,
    titleEnglish: 'Jujutsu Kaisen',
    titleRomaji: 'Jujutsu Kaisen',
    coverUrl: null,
    coverColor: '#1E1B4B',
    episodesTotal: 24,
    score: 86,
    year: 2020,
    genres: ['Action', 'Supernatural', 'Shonen'],
    studio: 'MAPPA',
  },
  {
    id: 171018,
    titleEnglish: 'DAN DA DAN',
    titleRomaji: 'Dandadan',
    coverUrl: null,
    coverColor: '#881337',
    episodesTotal: 12,
    score: 85,
    year: 2024,
    genres: ['Action', 'Comedy', 'Sci-Fi'],
    studio: 'Science SARU',
  },
  {
    id: 21507,
    titleEnglish: 'Mob Psycho 100',
    titleRomaji: 'Mob Psycho 100',
    coverUrl: null,
    coverColor: '#1F2937',
    episodesTotal: 12,
    score: 84,
    year: 2016,
    genres: ['Action', 'Comedy', 'Supernatural'],
    studio: 'Bones',
  },
  {
    id: 457,
    titleEnglish: 'Mushishi',
    titleRomaji: 'Mushishi',
    coverUrl: null,
    coverColor: '#14532D',
    episodesTotal: 26,
    score: 86,
    year: 2005,
    genres: ['Slice of Life', 'Mystery', 'Supernatural'],
    studio: 'Artland',
  },
  {
    id: 437,
    titleEnglish: 'Perfect Blue',
    titleRomaji: 'Perfect Blue',
    coverUrl: null,
    coverColor: '#3B0764',
    episodesTotal: 1,
    score: 84,
    year: 1998,
    genres: ['Psychological', 'Thriller', 'Drama'],
    studio: 'Madhouse',
  },
  {
    id: 1943,
    titleEnglish: 'Paprika',
    titleRomaji: 'Paprika',
    coverUrl: null,
    coverColor: '#991B1B',
    episodesTotal: 1,
    score: 79,
    year: 2006,
    genres: ['Sci-Fi', 'Mystery', 'Psychological'],
    studio: 'Madhouse',
  },
  {
    id: 339,
    titleEnglish: 'Serial Experiments Lain',
    titleRomaji: 'Serial Experiments Lain',
    coverUrl: null,
    coverColor: '#18181B',
    episodesTotal: 13,
    score: 80,
    year: 1998,
    genres: ['Cyberpunk', 'Mystery', 'Psychological'],
    studio: 'Triangle Staff',
  },
  {
    id: 130003,
    titleEnglish: 'Bocchi the Rock!',
    titleRomaji: 'Bocchi the Rock!',
    coverUrl: null,
    coverColor: '#831843',
    episodesTotal: 12,
    score: 87,
    year: 2022,
    genres: ['Music', 'Comedy', 'Slice of Life'],
    studio: 'CloverWorks',
  },
  {
    id: 101348,
    titleEnglish: 'Vinland Saga',
    titleRomaji: 'Vinland Saga',
    coverUrl: null,
    coverColor: '#292524',
    episodesTotal: 24,
    score: 87,
    year: 2019,
    genres: ['Action', 'Adventure', 'Drama'],
    studio: 'Wit Studio',
  },
  {
    id: 6,
    titleEnglish: 'Trigun',
    titleRomaji: 'TRIGUN',
    coverUrl: null,
    coverColor: '#78350F',
    episodesTotal: 26,
    score: 80,
    year: 1998,
    genres: ['Action', 'Sci-Fi', 'Western'],
    studio: 'Madhouse',
  },
];

const FALLBACK_COLORS = [
  '#1E293B',
  '#312E81',
  '#7F1D1D',
  '#064E3B',
  '#451A03',
  '#1E3A5F',
  '#3B0764',
  '#881337',
];

const SEARCH_QUERY = `
  query SearchAnime($search: String!, $perPage: Int) {
    Page(page: 1, perPage: $perPage) {
      media(search: $search, type: ANIME, sort: POPULARITY_DESC) {
        id
        title {
          english
          romaji
        }
        coverImage {
          large
          color
        }
        episodes
        averageScore
        seasonYear
        genres
        studios(isMain: true) {
          nodes {
            name
          }
        }
      }
    }
  }
`;

export async function searchAnime(
  query: string,
  perPage = 10
): Promise<{ results: AnimeSummary[]; source: 'live' | 'catalog' }> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: OFFLINE_CATALOG.slice(0, perPage), source: 'catalog' };
  }

  const localFilter = () => {
    const q = trimmed.toLowerCase();
    return OFFLINE_CATALOG.filter(
      (a) =>
        a.titleEnglish.toLowerCase().includes(q) ||
        a.titleRomaji.toLowerCase().includes(q) ||
        a.genres.some((g) => g.toLowerCase().includes(q)) ||
        a.studio.toLowerCase().includes(q)
    ).slice(0, perPage);
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        query: SEARCH_QUERY,
        variables: { search: trimmed, perPage },
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      return { results: localFilter(), source: 'catalog' };
    }

    const json = (await response.json()) as {
      data?: {
        Page?: {
          media?: Array<{
            id: number;
            title?: { english?: string | null; romaji?: string | null };
            coverImage?: { large?: string | null; color?: string | null };
            episodes?: number | null;
            averageScore?: number | null;
            seasonYear?: number | null;
            genres?: string[];
            studios?: { nodes?: Array<{ name?: string }> };
          }>;
        };
      };
    };

    const media = json.data?.Page?.media;
    if (!media || media.length === 0) {
      return { results: localFilter(), source: 'catalog' };
    }

    const mapped: AnimeSummary[] = media.map((m, idx) => ({
      id: m.id,
      titleEnglish: m.title?.english || m.title?.romaji || 'Untitled',
      titleRomaji: m.title?.romaji || m.title?.english || 'Untitled',
      coverUrl: m.coverImage?.large ?? null,
      coverColor: m.coverImage?.color || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
      episodesTotal: m.episodes ?? 12,
      score: m.averageScore ?? 80,
      year: m.seasonYear ?? 2024,
      genres: (m.genres ?? []).slice(0, 3),
      studio: m.studios?.nodes?.[0]?.name || 'Studio',
    }));

    return { results: mapped, source: 'live' };
  } catch {
    return { results: localFilter(), source: 'catalog' };
  }
}

export function findCatalogAnime(id: number): AnimeSummary | undefined {
  return OFFLINE_CATALOG.find((a) => a.id === id);
}

export interface AnimeMetaPatch {
  coverUrl: string | null;
  coverColor: string | null;
  synopsis: string | null;
}

const COVERS_QUERY = `
  query ($ids: [Int]) {
    Page(page: 1, perPage: 50) {
      media(id_in: $ids, type: ANIME) {
        id
        coverImage {
          extraLarge
          large
          color
        }
        description(asHtml: false)
      }
    }
  }
`;

const memoryMetaCache = new Map<number, AnimeMetaPatch>();

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchAnimeMetaByIds(
  ids: number[]
): Promise<Record<number, AnimeMetaPatch>> {
  const uniqueIds = Array.from(new Set(ids)).filter((id) => id > 0);
  const missing = uniqueIds.filter((id) => !memoryMetaCache.has(id));

  if (missing.length > 0) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          query: COVERS_QUERY,
          variables: { ids: missing },
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.ok) {
        const json = (await response.json()) as {
          data?: {
            Page?: {
              media?: Array<{
                id: number;
                coverImage?: {
                  extraLarge?: string | null;
                  large?: string | null;
                  color?: string | null;
                };
                description?: string | null;
              }>;
            };
          };
        };
        const media = json.data?.Page?.media ?? [];
        for (const m of media) {
          memoryMetaCache.set(m.id, {
            coverUrl: m.coverImage?.extraLarge || m.coverImage?.large || null,
            coverColor: m.coverImage?.color || null,
            synopsis: m.description ? stripHtmlTags(m.description) : null,
          });
        }
      }
    } catch {
      // Keep fallback gradients silently on network error
    }
  }

  const out: Record<number, AnimeMetaPatch> = {};
  for (const id of uniqueIds) {
    const hit = memoryMetaCache.get(id);
    if (hit) out[id] = hit;
  }
  return out;
}
