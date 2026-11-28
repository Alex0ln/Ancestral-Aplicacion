import plantasData from '@/data/plantas.json';

export type Planta = {
  id: string;
  excel_row: number;
  nombre_comun: string;
  nombre_cientifico: string;
  categoria_tradicional: string;
  usos_principales: string;
  preparacion_sugerida: string;
  fotos: string[];
  texto_busqueda: string;
};

export const PLANTAS: Planta[] = plantasData as Planta[];

// Helpers para UI
export function getPlantaById(id: string): Planta | undefined {
  return PLANTAS.find((p) => p.id === id);
}

export function searchPlantas(query: string): Planta[] {
  const q = query.toLowerCase().trim();
  if (!q) return PLANTAS;
  return PLANTAS.filter((p) => p.texto_busqueda.toLowerCase().includes(q));
}

// Para el prompt del LLM: lista compacta cerrada
export function plantasPromptList(): string {
  return PLANTAS.map(
    (p, i) =>
      `${i + 1}. id=${p.id} | ${p.nombre_comun} (${p.nombre_cientifico}) | categoria=${p.categoria_tradicional} | usos=${p.usos_principales}`
  ).join('\n');
}

export const PLANTAS_COUNT = PLANTAS.length;
