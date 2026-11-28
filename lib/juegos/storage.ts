import * as SecureStore from 'expo-secure-store';

const KEY = 'ancestral_juegos_progress_v1';

export type Progress = {
  completed: string[]; // level ids
  stars: Record<string, number>; // levelId -> 1-3
  current: string | null;
};

const DEFAULT: Progress = { completed: [], stars: {}, current: null };

export async function loadProgress(): Promise<Progress> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return DEFAULT;
    return JSON.parse(raw) as Progress;
  } catch {
    return DEFAULT;
  }
}

export async function saveProgress(p: Progress) {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(p));
  } catch {}
}

export function isUnlocked(levelId: string, progress: Progress, allIds: string[]): boolean {
  const idx = allIds.indexOf(levelId);
  if (idx === 0) return true;
  const prev = allIds[idx - 1];
  return progress.completed.includes(prev);
}
