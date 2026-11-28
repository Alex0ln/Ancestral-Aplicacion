import * as SecureStore from 'expo-secure-store';

const KEY = 'ancestral_botiquin_v2';
const NOTAS_KEY = 'ancestral_notas_v1';

export type BotiquinProgress = {
  best: number;
  games: number;
  wins: number;
  perfect: number;
  maxc: number;
  badges: string[];
  found: string[]; // k de planta
  stars: number;
  snd: boolean;
};

export type Nota = {
  id: string;
  text: string;
  createdAt: number;
  plantaK?: string;
};

const DEFAULT: BotiquinProgress = {
  best: 0,
  games: 0,
  wins: 0,
  perfect: 0,
  maxc: 0,
  badges: [],
  found: [],
  stars: 0,
  snd: true,
};

export async function loadBotiquinProgress(): Promise<BotiquinProgress> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return { ...DEFAULT };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT, ...parsed, found: parsed.found || [], badges: parsed.badges || [] };
  } catch {
    return { ...DEFAULT };
  }
}

export async function saveBotiquinProgress(p: BotiquinProgress) {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(p));
  } catch {}
}

export async function resetBotiquinProgress() {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {}
}

// Notas
export async function loadNotas(): Promise<Nota[]> {
  try {
    const raw = await SecureStore.getItemAsync(NOTAS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Nota[];
  } catch {
    return [];
  }
}

export async function saveNotas(notas: Nota[]) {
  try {
    await SecureStore.setItemAsync(NOTAS_KEY, JSON.stringify(notas));
  } catch {}
}

export async function addNota(text: string, plantaK?: string): Promise<Nota[]> {
  const notas = await loadNotas();
  const nova: Nota = { id: Date.now().toString(), text: text.trim(), createdAt: Date.now(), plantaK };
  const next = [nova, ...notas];
  await saveNotas(next);
  return next;
}

export async function deleteNota(id: string): Promise<Nota[]> {
  const notas = await loadNotas();
  const next = notas.filter((n) => n.id !== id);
  await saveNotas(next);
  return next;
}
