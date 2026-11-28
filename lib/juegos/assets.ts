// Assets del juego - Ancestral Pacifico
// Sheets: guarda los PNG recortados/sheets en assets/game/...
// Imagen 1: explorador 12 poses (6 cols x 2 rows)
// Imagen 3: guía local 6 poses (6 cols x 1 row)
// Imagen 2: animales + plantas + objetos (4 rows mixtas) - usa sheet general o recortes individuales

export const GAME_PALETTE = {
  mintBg: '#E6F5ED',
  mintCard: '#FFFFFF',
  teal: '#14B68B',
  tealDark: '#0E8C6B',
  tealLight: '#BFEAD8',
  orange: '#F56B2A',
  yellow: '#F9D949',
  ink: '#0e1f10',
  forest: '#1e4025',
  sage: '#5a9e62',
  mist: '#9dc9a0',
  foam: '#d4edcc',
  cream: '#f8f4ec',
  parchment: '#f2ead8',
  text: '#2a2a2a',
  textLight: '#6b6b6b',
  border: 'rgba(14,31,16,0.07)',
} as const;

// ── Sheets (reemplaza los placeholders 1x1 con tus PNG reales) ──
// Guarda:
//  - Imagen 1 (niño explorador 12 poses) como assets/game/personajes/explorador-sheet.png
//  - Imagen 3 (niña guia 6 poses) como assets/game/personajes/guia-sheet.png
//  - Imagen 2 (animales/plantas/objetos) como assets/game/objetos/sheet.png si quieres usarla
export const SHEETS = {
  explorador: require('@/assets/game/personajes/explorador-sheet.png'),
  guia: require('@/assets/game/personajes/guia-sheet.png'),
  objetos: require('@/assets/game/objetos/sheet.png'),
} as const;

// Grid definitions
export const EXPLORADOR_GRID = { cols: 6, rows: 2 } as const;
export const GUIA_GRID = { cols: 6, rows: 1 } as const;

// Mapeo semántico -> celda (col, row)
export const EXPLORADOR_SPRITES = {
  hoja: { col: 0, row: 0 },       // sostiene hoja
  libroRoca: { col: 1, row: 0 },  // sentado leyendo libro
  corriendo: { col: 2, row: 0 },
  binoculares: { col: 3, row: 0 },
  senala: { col: 4, row: 0 },     // pointing
  mapa: { col: 5, row: 0 },
  brazosAbiertos: { col: 0, row: 1 },
  sembrando: { col: 1, row: 1 },  // agachado plantando
  escribiendo: { col: 2, row: 1 },// en tronco escribiendo
  pensando: { col: 3, row: 1 },   // mano en cabeza
  caminandoEspalda: { col: 4, row: 1 },
  celebrando: { col: 5, row: 1 }, // salto puño arriba
} as const;

export const GUIA_SPRITES = {
  caminando: { col: 0, row: 0 },
  riendo: { col: 1, row: 0 },
  celebrando: { col: 2, row: 0 },
  senala: { col: 3, row: 0 },
  sembrando: { col: 4, row: 0 },
  canasta: { col: 5, row: 0 },    // con canasta de hojas
} as const;

// Helper para obtener estilo de recorte (usado por <Image> dentro de <View overflow hidden>)
export function getSpriteStyle(
  col: number,
  row: number,
  cols: number,
  rows: number,
  size: number
) {
  // Si la dummy es 1x1, esto igual no crashea; el usuario debe reemplazar el PNG real
  return {
    width: size * cols,
    height: size * rows,
    marginLeft: -col * size,
    marginTop: -row * size,
  } as const;
}

// ── Compat: mantiene imports viejos para no romper juegos.tsx / [id].tsx ──
export const PERSONAJES = {
  principal: SHEETS.explorador,
  guiaLocal: SHEETS.guia,
  companero: SHEETS.explorador,
  tucan: null as any,
  cangrejo: null as any,
} as const;

export const PERSONAJE_EMOJI = {
  principal: '🧒🏾',
  guiaLocal: '👩🏾‍🌾',
  companero: '🧑🏾‍🌾',
  tucan: '🦜',
  cangrejo: '🦀',
} as const;

export const PLANTA_EMOJI: Record<string, string> = {
  'planta-06-matarrat-n': '🌿',
  'planta-07-santa-mar-a': '🍃',
  'planta-08-gavilana': '🌱',
  'planta-09-albahaca-negra': '🌿',
  'planta-10-anam': '🧄',
  'planta-11-sauco': '🌸',
  'planta-21-hierbabuena': '🍃',
  'planta-26-jengibre': '🫚',
  'planta-27-limoncillo-hierba-lim-n': '🍋',
  'planta-28-or-gano': '🌿',
  'planta-30-verdolaga': '🥗',
  'planta-31-yarumo': '🌳',
  'planta-34-guayabo': '🍈',
  'planta-38-azafr-n-c-rcuma': '✨',
};

export const ILUSTRACIONES = {
  hojaCoca: null as any,
  jengibreSilvestre: null as any,
  guayacan: null as any,
  sangreDeDrago: null as any,
  unaDeGato: null as any,
  hierbaLuisa: null as any,
} as const;

export const OBJETOS_EMOJI = {
  canasta: '🧺',
  mortero: '🪵',
  frasco: '🧪',
  mochila: '🎒',
  libro: '📖',
  binoculares: '🔭',
} as const;

export const UI_ICONS = {
  hoja: { emoji: '🍃', bg: '#1B7A4A' },
  corazon: { emoji: '❤️', bg: '#E94E4E' },
  gota: { emoji: '💧', bg: '#3A9AD9' },
  libro: { emoji: '📖', bg: '#F5B731' },
  tuerca: { emoji: '⚙️', bg: '#7A5AF5' },
  pausa: { emoji: '⏸️', bg: '#6B4A35' },
} as const;

export const SENALES_EMOJI = {
  check: '✅',
  alerta: '⚠️',
  pinRojo: '📍',
  flechaMadera: '➡️',
} as const;

export const CARTEL_TEXTO = 'La naturaleza también es medicina';
