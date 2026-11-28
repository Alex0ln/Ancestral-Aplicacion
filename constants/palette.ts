/**
 * Paleta ancestral - colores base reutilizables en toda la app.
 * Centralizados para evitar duplicación entre tabs (home, explore, etc).
 * Ver uso: `import { Palette as COLORS } from '@/constants/palette'`
 */

export const Palette = {
  bg: '#0E1F16',
  card: '#16291E',
  sage: '#A8C8A8',
  green: '#3D6B4A',
  cream: '#F2F0E6',
} as const;

export type PaletteKey = keyof typeof Palette;

/**
 * Opacidades predefinidas para variantes translúcidas.
 * Evita magic strings como `+ '33'` dispersos en StyleSheet.
 */
export const PaletteOpacity = {
  cardAlt: '33', // green + 33 = 20% opacity
  tipsCardBg: '22',
  tipsCardBorder: '55',
  userBubbleBorder: '44',
  topBorder: '66',
  placeholder: '77',
  userBubbleBg: '55',
} as const;

/**
 * Helpers para generar colores con opacidad sin concatenar manualmente.
 * Ej: `withOpacity(Palette.green, PaletteOpacity.cardAlt)` -> '#3D6B4A33'
 */
export function withOpacity(color: string, opacityHex: string): string {
  return `${color}${opacityHex}`;
}
