import { fetch as expoFetch } from 'expo/fetch';

const streamingFetch = expoFetch as unknown as typeof globalThis.fetch;
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

export type ProviderId = 'openai' | 'anthropic' | 'google' | 'proxy';

export type ProviderInfo = {
  id: ProviderId;
  name: string;
  defaultModel: string;
};

export const PROVIDERS: ProviderInfo[] = [
  { id: 'openai', name: 'OpenAI', defaultModel: 'gpt-4o-mini' },
  { id: 'anthropic', name: 'Anthropic', defaultModel: 'claude-3-5-haiku-latest' },
  { id: 'google', name: 'Google', defaultModel: 'gemini-1.5-flash' },
  { id: 'proxy', name: 'Asistente Ancestral', defaultModel: 'gpt-4o-mini' },
];

export function getProvider(id: string): ProviderInfo {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
}

export function getModel(providerId: string, apiKey: string, modelId?: string | null) {
  const provider = getProvider(providerId);
  const model = modelId || provider.defaultModel;
  switch (provider.id) {
    case 'openai': {
      const openai = createOpenAI({ apiKey, fetch: streamingFetch });
      return openai(model);
    }
    case 'anthropic': {
      const anthropic = createAnthropic({
        apiKey,
        fetch: streamingFetch,
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      });
      return anthropic(model);
    }
    case 'google': {
      const google = createGoogleGenerativeAI({ apiKey, fetch: streamingFetch });
      return google(model);
    }
    case 'proxy': {
      // apiKey aquí es la URL base del proxy (ej: https://abc.workers.dev/v1)
      const proxy = createOpenAI({ apiKey: 'proxy', baseURL: apiKey.trim(), fetch: streamingFetch });
      return proxy(model);
    }
  }
}

function startsWithLetter(id: string) {
  return /^[a-z]/i.test(id);
}

async function fetchWithTimeout(url: string, init?: RequestInit, ms = 20000): Promise<Response> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') {
      throw new Error('Tiempo de espera agotado. Revisa la URL y tu conexión.');
    }
    throw e;
  } finally {
    clearTimeout(t);
  }
}

export async function listModels(providerId: string, apiKey: string): Promise<string[]> {
  switch (getProvider(providerId).id) {
    case 'openai': {
      const res = await fetchWithTimeout('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const json = (await res.json()) as { data?: Array<{ id: string }> };
      return (json.data ?? [])
        .map((m) => m.id)
        .filter(startsWithLetter)
        .sort();
    }
    case 'anthropic': {
      const res = await fetchWithTimeout('https://api.anthropic.com/v1/models?limit=100', {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const json = (await res.json()) as { data?: Array<{ id: string }> };
      return (json.data ?? []).map((m) => m.id).sort();
    }
    case 'google': {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const json = (await res.json()) as { models?: Array<{ name: string }> };
      return (json.models ?? [])
        .map((m) => m.name.replace(/^models\//, ''))
        .filter(startsWithLetter)
        .sort();
    }
    case 'proxy': {
      const res = await fetchWithTimeout(`${apiKey.trim()}/models`, {
        headers: { Authorization: 'Bearer proxy' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const json = (await res.json()) as { data?: Array<{ id: string }> };
      return (json.data ?? [])
        .map((m) => m.id)
        .filter(startsWithLetter)
        .sort();
    }
  }
}
