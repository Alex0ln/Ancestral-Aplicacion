import { generateObject } from 'ai';
import { z } from 'zod';

import { getModel } from '@/lib/ai/providers';
import { loadConfig } from '@/lib/ai/storage';
import { PLANTAS, plantasPromptList, type Planta } from './index';

const MatchSchema = z.object({
  matches: z.array(
    z.object({
      id: z.string().describe('id exacto de la planta de la lista cerrada'),
      confianza: z.number().min(0).max(1).describe('0-1 similitud visual'),
      razon: z.string().describe('por qué coincide visualmente'),
    })
  ),
  noEncontrada: z.boolean().describe('true si ninguna supera umbral 0.6'),
});

export type MatchResult = {
  planta: Planta;
  confianza: number;
  razon: string;
};

export type MatchResponse = {
  results: MatchResult[];
  noEncontrada: boolean;
  raw: z.infer<typeof MatchSchema>;
};

// Umbral igual a ROADMAP Fase 3.3: >0.85 seguro, 0.70-0.85 posible, <0.70 no encontrada
const UMBRAL_NO_ENCONTRADA = 0.6;

export async function matchImageWithAI(base64: string): Promise<MatchResponse> {
  const { provider, apiKey, model } = await loadConfig();
  if (!provider || !apiKey) {
    throw new Error('Configura tu proveedor de IA en Ajustes (Settings) para escanear. Ve a la pestaña Settings y guarda tu API key.');
  }

  const aiModel = getModel(provider, apiKey, model);

  // Optimizado para velocidad: prompt corto y directo, reduce tokens de entrada
  const system = `Eres un identificador botánico RÁPIDO y CERRADO. Solo puedes identificar plantas de esta base de datos de ${PLANTAS.length} especies. NUNCA inventes fuera de la lista. Responde CONCISO.

Lista cerrada (id | nombre):
${plantasPromptList()}

Reglas velocidad:
- Devuelve 1 a 2 matches máx, ordenados por confianza desc
- confianza 0-1 similitud visual
- Si mejor <${UMBRAL_NO_ENCONTRADA} => noEncontrada=true y matches vacío
- razon: 1 frase corta (<20 palabras) por qué coincide
- No agregues plantas fuera de la lista`;

  // El SDK ai espera image como URL o base64 con prefijo data: — recortamos si es muy grande para velocidad
  let b64 = base64.startsWith('data:') ? base64.split(',')[1] ?? base64 : base64;
  // Si la imagen supera ~900KB en base64, la IA tarda mucho: avisamos que se comprima antes (camera ya usa 0.5)
  const imagePart = `data:image/jpeg;base64,${b64}`;

  // Timeout de 25s para no quedar colgado — el scanner muestra progreso simulado mientras espera
  const timeout = (ms: number) => new Promise<never>((_, rej) => setTimeout(() => rej(new Error('Tiempo agotado. Intenta con mejor luz o modelo más rápido (ej: gpt-4o-mini / gemini-1.5-flash).')), ms));

  const { object } = await Promise.race([
    generateObject({
      model: aiModel,
      schema: MatchSchema,
      system,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: 'Identifica rápido la planta de la foto. Solo lista cerrada.' },
            { type: 'image', image: imagePart },
          ],
        },
      ],
      // menos tokens = respuesta más rápida
      maxOutputTokens: 512,
      temperature: 0,
    }),
    timeout(25000),
  ]);

  const results: MatchResult[] = object.matches
    .map((m) => {
      const planta = PLANTAS.find((p) => p.id === m.id);
      if (!planta) return null;
      return { planta, confianza: m.confianza, razon: m.razon } as MatchResult;
    })
    .filter(Boolean) as MatchResult[];

  // Ordenar por confianza y filtrar umbral
  results.sort((a, b) => b.confianza - a.confianza);

  const noEncontrada = object.noEncontrada || results.length === 0 || results[0].confianza < UMBRAL_NO_ENCONTRADA;

  return { results, noEncontrada, raw: object };
}

// Fallback local sin IA: búsqueda por texto (para pruebas sin API key)
export function matchByText(query: string): MatchResult[] {
  const q = query.toLowerCase();
  return PLANTAS.filter((p) => p.texto_busqueda.toLowerCase().includes(q))
    .slice(0, 3)
    .map((p) => ({ planta: p, confianza: 0.75, razon: 'Coincidencia por texto en usos/descripción' }));
}
