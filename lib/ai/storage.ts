import * as SecureStore from 'expo-secure-store';

import type { ProviderId } from './providers';

const PROVIDER_KEY = 'ai_provider';
const API_KEY_KEY = 'ai_api_key';
const MODEL_KEY = 'ai_model';

export type AiConfig = {
  provider: ProviderId | null;
  apiKey: string | null;
  model: string | null;
};

// Configuración por defecto del asistente empaquetado en la app.
// La URL real del proxy (Cloudflare Worker) NO va en el código: ponla en un
// archivo .env (que Git ignora) como EXPO_PUBLIC_AI_PROXY_URL. Ver .env.example.
export const DEFAULT_CONFIG: AiConfig = {
  provider: 'proxy',
  apiKey: process.env.EXPO_PUBLIC_AI_PROXY_URL || 'https://TU-WORKER.workers.dev/v1',
  model: 'gpt-4o-mini',
};

export function resolveConfig(config: AiConfig): AiConfig {
  if (config.provider && config.apiKey) return config;
  return DEFAULT_CONFIG;
}

export async function saveConfig(provider: string, apiKey: string, model?: string): Promise<void> {
  await SecureStore.setItemAsync(PROVIDER_KEY, provider);
  await SecureStore.setItemAsync(API_KEY_KEY, apiKey);
  if (model) await SecureStore.setItemAsync(MODEL_KEY, model);
}

export async function loadConfig(): Promise<AiConfig> {
  const [provider, apiKey, model] = await Promise.all([
    SecureStore.getItemAsync(PROVIDER_KEY),
    SecureStore.getItemAsync(API_KEY_KEY),
    SecureStore.getItemAsync(MODEL_KEY),
  ]);
  return {
    provider: (provider as ProviderId) ?? null,
    apiKey: apiKey ?? null,
    model: model ?? null,
  };
}
