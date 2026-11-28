import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { useSyncExternalStore } from 'react';

// Elige la mejor voz en español disponible: preferencia es-CO, luego es-419,
// y entre ellas las de red (suele ser la voz neural, menos robótica).
let cachedVoice: Speech.Voice | null = null;
async function getBestSpanishVoice(): Promise<Speech.Voice | null> {
  if (cachedVoice) return cachedVoice;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const es = voices.filter((v) => v.language.toLowerCase().startsWith('es'));
    if (es.length === 0) return null;
    const network = es.filter((v) => !/local/i.test(v.identifier));
    const pool = network.length > 0 ? network : es;
    cachedVoice =
      pool.find((v) => v.language.toLowerCase().startsWith('es-co')) ??
      pool.find((v) => v.language.toLowerCase().startsWith('es-419')) ??
      pool[0];
    return cachedVoice;
  } catch {
    return null;
  }
}

// Estado global compartido: todas las pantallas ven el mismo voiceMode,
// así el botón de voz se sincroniza al navegar entre pestañas.
type VoiceState = { voiceMode: boolean; speakingKey: string | null };
let state: VoiceState = { voiceMode: false, speakingKey: null };
const listeners = new Set<() => void>();

function emit() {
  state = { ...state };
  listeners.forEach((l) => l());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function getSnapshot(): VoiceState {
  return state;
}

function setSpeakingKey(key: string | null) {
  if (state.speakingKey === key) return;
  state.speakingKey = key;
  emit();
}

function clearSpeakingKey(key: string) {
  if (state.speakingKey === key) setSpeakingKey(null);
}

function speak(key: string, text: string, force = false) {
  if (!state.voiceMode && !force) return;
  Speech.stop();
  Haptics.selectionAsync();
  setSpeakingKey(key);
  getBestSpanishVoice().then((best) => {
    Speech.speak(text, {
      language: best?.language ?? 'es-CO',
      voice: best?.identifier,
      rate: 0.95,
      onDone: () => clearSpeakingKey(key),
      onStopped: () => clearSpeakingKey(key),
      onError: () => clearSpeakingKey(key),
    });
  });
}

function toggleVoiceMode() {
  const next = !state.voiceMode;
  state.voiceMode = next;
  Speech.stop();
  setSpeakingKey(null);
  emit();
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  const msg = next
    ? 'Modo lectura activado. Toca cualquier texto para escucharlo.'
    : 'Modo lectura desactivado.';
  getBestSpanishVoice().then((best) => {
    Speech.speak(msg, { language: best?.language ?? 'es-CO', voice: best?.identifier, rate: 0.95 });
  });
}

export function useVoiceMode() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { voiceMode: snapshot.voiceMode, speakingKey: snapshot.speakingKey, speak, toggleVoiceMode };
}
