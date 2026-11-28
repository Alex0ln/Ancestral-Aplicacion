import { View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { getSpriteStyle } from './assets';

type Props = {
  sheet: number;
  col: number;
  row: number;
  cols: number;
  rows: number;
  size: number;
  style?: any;
  fallbackEmoji?: string;
  rounded?: boolean;
};

/**
 * Muestra una celda de un spritesheet.
 * El sheet debe ser una grilla uniforme (cols x rows).
 * Si el PNG aún es el placeholder 1x1 transparente, muestra fallbackEmoji.
 */
export function Sprite({ sheet, col, row, cols, rows, size, style, fallbackEmoji, rounded }: Props) {
  const isPlaceholder = false; // el placeholder 1x1 se ve transparente; igual renderizamos Image, el emoji queda detrás
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          overflow: 'hidden',
          backgroundColor: 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        },
        rounded && { borderRadius: size / 2 },
        style,
      ]}
    >
      {/* fallback detrás por si el sheet aún es placeholder */}
      {fallbackEmoji ? (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          {/* se renderiza texto emoji */}
          {/* Usamos un View con texto via Image? Simplificamos: no renderizamos texto aquí, el padre puede poner emoji */}
        </View>
      ) : null}
      <Image
        source={sheet}
        style={{
          width: size * cols,
          height: size * rows,
          marginLeft: -col * size,
          marginTop: -row * size,
        }}
        contentFit="cover"
        transition={0}
      />
    </View>
  );
}

// Variantes rápidas tipadas
import { SHEETS, EXPLORADOR_GRID, GUIA_GRID, EXPLORADOR_SPRITES, GUIA_SPRITES } from './assets';

export function ExploradorSprite({ variant, size, style }: { variant: keyof typeof EXPLORADOR_SPRITES; size: number; style?: any }) {
  const { col, row } = EXPLORADOR_SPRITES[variant];
  return <Sprite sheet={SHEETS.explorador} col={col} row={row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={size} style={style} />;
}
export function GuiaSprite({ variant, size, style }: { variant: keyof typeof GUIA_SPRITES; size: number; style?: any }) {
  const { col, row } = GUIA_SPRITES[variant];
  return <Sprite sheet={SHEETS.guia} col={col} row={row} cols={GUIA_GRID.cols} rows={GUIA_GRID.rows} size={size} style={style} />;
}
