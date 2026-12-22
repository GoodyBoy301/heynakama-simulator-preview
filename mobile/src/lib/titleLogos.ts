const IMDB_IDS_BY_TITLE: Record<string, string> = {
  'cowboy bebop': 'tt0213338',
  "frieren: beyond journey's end": 'tt22248376',
  akira: 'tt0094625',
  'neon genesis evangelion': 'tt0112159',
  'samurai champloo': 'tt0423731',
  'ping pong the animation': 'tt3592032',
  'ghost in the shell': 'tt0113568',
  flcl: 'tt0279077',
  'cyberpunk: edgerunners': 'tt12590266',
  'dan da dan': 'tt30217403',
  'perfect blue': 'tt0156887',
  'serial experiments lain': 'tt0500092',
  'bocchi the rock!': 'tt17158756',
  'vinland saga': 'tt10233448',
};

export function getTitleLogoUrl(title: string): string | null {
  const key = title.trim().toLowerCase();
  const imdbId = IMDB_IDS_BY_TITLE[key];
  if (!imdbId) return null;
  return `https://images.metahub.space/logo/medium/${imdbId}/img`;
}
