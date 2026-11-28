# Game Assets - Ancestral

## Sheets implementados

### 1. Explorador (12 poses) -> `personajes/explorador-sheet.png`
Imagen 1 que enviaste: 2 filas x 6 cols
- Fila 0: hoja | libroRoca | corriendo | binoculares | señala | mapa
- Fila 1: brazosAbiertos | sembrando | escribiendo | pensando | caminandoEspalda | celebrando
Mapeado en `lib/juegos/assets.ts:EXPLORADOR_SPRITES` y grilla `6x2`

### 2. Guía local (6 poses) -> `personajes/guia-sheet.png`
Imagen 3 que enviaste: 1 fila x 6 cols
- caminando | riendo | celebrando | señala | sembrando | canasta
Mapeado en `lib/juegos/assets.ts:GUIA_SPRITES` grilla `6x1`

### 3. Objetos/Plantas/Animales -> `objetos/sheet.png` + `plantas/sheet.png`
Imagen 2 (4 filas mixtas). Por ahora se usa emoji fallback + fotos reales de `assets/plantas/*.png` (ya integrado en quiz via `lib/plantas/images.ts`).

## Cómo reemplazar los placeholders

Los PNG actuales en `assets/game/...` son 1x1 transparentes. Para ver los sprites reales:

1. Guarda Imagen 1.png como `assets/game/personajes/explorador-sheet.png` (sobrescribe)
2. Guarda Imagen 3.png como `assets/game/personajes/guia-sheet.png` (sobrescribe)
3. Opcional: guarda Imagen 2.png como `assets/game/objetos/sheet.png`

NO necesitas recortar manualmente: el componente `lib/juegos/Sprite.tsx` recorta automáticamente por celda usando `View overflow:hidden + Image margin`.

## Uso en código

```tsx
import { SHEETS, EXPLORADOR_GRID, EXPLORADOR_SPRITES } from '@/lib/juegos/assets';
import { Sprite } from '@/lib/juegos/Sprite';

// Explorador corriendo en círculo 88px
<Sprite sheet={SHEETS.explorador} col={EXPLORADOR_SPRITES.corriendo.col} row={EXPLORADOR_SPRITES.corriendo.row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={88} />

// Guía con canasta 26px
<Sprite sheet={SHEETS.guia} col={GUIA_SPRITES.canasta.col} row={GUIA_SPRITES.canasta.row} cols={GUIA_GRID.cols} rows={GUIA_GRID.rows} size={26} />
```

Integrado ya en:
- `app/(tabs)/juegos.tsx` hero + chips + intro
- `app/juegos/[id].tsx` avatar según estado (pensando/celebrando/sembrando) + burbuja + guías

## Próximos pasos
- Si me envías tu código del `.txt`, lo integro tal cual (el archivo estaba vacío).
- Para fondo transparente perfecto, recorta los sheets con https://www.remove.bg o Photoshop y vuelve a guardar.
- Si quieres sprites individuales en vez de sheet, dímelo y genero script de recorte automático con `sharp`.
