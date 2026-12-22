import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { OFFLINE_CATALOG, type AnimeSummary } from '@/lib/anilist';

export type AddonCategory = 'metadata' | 'streams';

export interface AddonManifest {
  id: string;
  name: string;
  source: string;
  description: string;
  version: string;
  category: AddonCategory;
  accent: string;
  installed: boolean;
}

const STORAGE_KEY = '@nakama_addons_v2';

export const DEFAULT_ADDONS: AddonManifest[] = [
  {
    id: 'anilist',
    name: 'AniList',
    source: 'anilist.co',
    description: 'Metadata, cover art, trending rails, and live anime search.',
    version: '1.4.0',
    category: 'metadata',
    accent: '#2563EB',
    installed: true,
  },
  {
    id: 'cno-to',
    name: 'cno.to',
    source: 'cno.to',
    description: 'Sub & dub stream catalogs for club screenings and solo rewatches.',
    version: '0.9.2',
    category: 'streams',
    accent: '#FF4D4D',
    installed: true,
  },
];

export function useAddons() {
  const [addons, setAddons] = useState<AddonManifest[]>(DEFAULT_ADDONS);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as AddonManifest[];
        if (!Array.isArray(parsed)) return;

        setAddons(
          DEFAULT_ADDONS.map((addon) => {
            const saved = parsed.find((entry) => entry?.id === addon.id);
            return typeof saved?.installed === 'boolean'
              ? { ...addon, installed: saved.installed }
              : addon;
          })
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const toggleAddon = useCallback(
    (id: string) => {
      setAddons((prev) => {
        const next = prev.map((a) =>
          a.id === id ? { ...a, installed: !a.installed } : a
        );
        void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    []
  );

  return { addons, toggleAddon };
}

export function getAddonShelfItems(addonId: string): AnimeSummary[] {
  switch (addonId) {
    case 'anilist':
      return [...OFFLINE_CATALOG].sort((a, b) => b.score - a.score).slice(0, 8);
    case 'cno-to':
      return [
        OFFLINE_CATALOG[0],
        OFFLINE_CATALOG[8],
        OFFLINE_CATALOG[11],
        OFFLINE_CATALOG[2],
        OFFLINE_CATALOG[4],
        OFFLINE_CATALOG[6],
      ].filter(Boolean) as AnimeSummary[];
    default:
      return [];
  }
}
