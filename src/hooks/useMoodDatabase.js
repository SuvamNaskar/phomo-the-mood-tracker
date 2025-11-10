import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const crypto =
  typeof window !== 'undefined' && window.crypto ? window.crypto : undefined;

const STORAGE_KEY = 'phomo:moodEntries:v1';

const defaultActivities = [
  'Study Grind',
  'Gym Glow',
  'Creative Flow',
  'Mindful Break',
  'Social Buzz',
  'Self-Care',
  'Game Night',
  'Chill Vibes',
];

const memoryCache = {
  entries: null,
};

function safeParse(value) {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry) => ({
      ...entry,
      createdAt: entry.createdAt ?? new Date().toISOString(),
      id: entry.id ?? crypto.randomUUID?.() ?? String(Date.now()),
    }));
  } catch (error) {
    console.warn('[mood-db] Failed to parse entries', error);
    return [];
  }
}

function loadEntries() {
  if (memoryCache.entries) {
    return memoryCache.entries;
  }

  const raw =
    typeof window === 'undefined'
      ? null
      : window.localStorage?.getItem(STORAGE_KEY);
  memoryCache.entries = safeParse(raw);
  return memoryCache.entries;
}

function persistEntries(entries) {
  memoryCache.entries = entries;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(entries));
    }
  } catch (error) {
    console.warn('[mood-db] Failed to persist entries', error);
  }
}

const MOOD_PRESETS = [
  { value: 5, label: 'Radiant', emoji: '🌞', color: '#fce570' },
  { value: 4, label: 'Good', emoji: '✨', color: '#b7f399' },
  { value: 3, label: 'Chill', emoji: '🌈', color: '#93c5fd' },
  { value: 2, label: 'Meh', emoji: '🫥', color: '#fda4af' },
  { value: 1, label: 'Low', emoji: '🌧️', color: '#c4b5fd' },
];

function toEntryPayload(partial) {
  return {
    id:
      crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.round(Math.random() * 10_000)}`,
    createdAt: new Date().toISOString(),
    moodScore: partial.moodScore ?? 3,
    moodLabel: partial.moodLabel ?? 'Chill',
    moodEmoji: partial.moodEmoji ?? '🌈',
    energy: partial.energy ?? 50,
    activities: partial.activities ?? [],
    note: partial.note?.trim() ?? '',
    color: partial.color ?? '#93c5fd',
  };
}

export function useMoodDatabase() {
  const [entries, setEntries] = useState(() => loadEntries());
  const firstRenderRef = useRef(true);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    persistEntries(entries);
  }, [entries]);

  const addEntry = useCallback((partialEntry) => {
    setEntries((prev) => {
      const next = [toEntryPayload(partialEntry), ...prev];
      return next.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
  }, []);

  const deleteEntry = useCallback((id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setEntries([]);
  }, []);

  const latestEntry = entries[0] ?? null;

  const stats = useMemo(() => {
    if (!entries.length) {
      return {
        streak: 0,
        avgMood: 0,
        avgEnergy: 0,
        activityHeatmap: {},
        trend: 'steady',
      };
    }

    const now = new Date();
    const lastSevenDays = entries.filter((entry) => {
      const entryDate = new Date(entry.createdAt);
      return now - entryDate <= 7 * 24 * 60 * 60 * 1000;
    });

    const avgMood =
      lastSevenDays.reduce((sum, entry) => sum + Number(entry.moodScore ?? 0), 0) /
      (lastSevenDays.length || 1);

    const avgEnergy =
      lastSevenDays.reduce((sum, entry) => sum + Number(entry.energy ?? 0), 0) /
      (lastSevenDays.length || 1);

    const activityHeatmap = lastSevenDays.reduce((acc, entry) => {
      entry.activities.forEach((activity) => {
        const key = activity.trim();
        if (!key) return;
        acc[key] = (acc[key] ?? 0) + 1;
      });
      return acc;
    }, {});

    const lastThree = entries.slice(0, 3);
    const trend =
      lastThree.length < 3
        ? 'steady'
        : (() => {
            const deltas = [];
            for (let i = 0; i < lastThree.length - 1; i += 1) {
              deltas.push(lastThree[i].moodScore - lastThree[i + 1].moodScore);
            }
            const sum = deltas.reduce((acc, value) => acc + value, 0);
            if (sum > 0.5) return 'up';
            if (sum < -0.5) return 'down';
            return 'steady';
          })();

    const streak = entries.reduce((count, entry) => {
      const entryDate = new Date(entry.createdAt);
      const dayDiff = Math.floor((now - entryDate) / (24 * 60 * 60 * 1000));
      if (dayDiff === count) {
        return count + 1;
      }
      if (dayDiff > count) {
        return count;
      }
      return count;
    }, 0);

    return {
      streak,
      avgMood: Number(avgMood.toFixed(1)),
      avgEnergy: Math.round(avgEnergy),
      activityHeatmap,
      trend,
    };
  }, [entries]);

  return {
    entries,
    latestEntry,
    stats,
    addEntry,
    deleteEntry,
    clearAll,
    moodPresets: MOOD_PRESETS,
    defaultActivities,
  };
}

export function formatTimestamp(isoString) {
  const options = {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  };
  return new Date(isoString).toLocaleString(undefined, options);
}


