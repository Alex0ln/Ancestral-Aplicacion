# Ancestral — Spec para IA: Juego "Aventura Selva" (Diseño que te gustó)

Este spec es para que una IA (Muse, GPT, etc.) genere el juego tal cual te gustó (figuras, mapa serpenteante, paleta mint).

## 1. Stack
- Expo SDK 57 (ver docs https://docs.expo.dev/versions/v57.0.0/), expo-router, React Native, TypeScript, expo-secure-store, expo-haptics, react-native-reanimated, expo-image.
- No usar WebView. Todo nativo RN.

## 2. Paleta (Imagen 1 turismo claro)
```
mintBg #E6F5ED, teal #14B68B, tealDark #0E8C6B, tealLight #BFEAD8, orange #F56B2A, yellow #F9D949
ink #0e1f10, forest #1e4025, sage #5a9e62, foam #d4edcc, cream #f8f4ec, parchment #f2ead8,
border rgba(14,31,16,0.07)
```
Fondo app: mintBg. Cards: #fff. TopPill: #fff.

## 3. Figuras (las que te gustaron - Imagen 1,2,3)
- **Explorador niño**: 12 poses en sheet 6x2 `assets/game/personajes/explorador-sheet.png` (hoja, libroRoca, corriendo, binoculares, señala, mapa, brazosAbiertos, sembrando, escribiendo, pensando, caminandoEspalda, celebrando). Ver `lib/juegos/assets.ts: EXPLORADOR_SPRITES`, `lib/juegos/Sprite.tsx` recorte `View overflowHidden + Image margin`.
- **Guía local niña**: 6 poses 6x1 `assets/game/personajes/guia-sheet.png` (caminando, riendo, celebrando, señala, sembrando, canasta). `GUIA_SPRITES`.
- **Fauna/Objetos**: tucán 🦜, cangrejo 🦀 (obstáculo), tortuga, guacamayo, jaguar, etc. Objetos: canasta 🧺, mortero 🪵, frasco 🧪, libro 📖, binoculares 🔭. Todo en `lib/juegos/assets.ts`.

## 4. Datos plantas (relacionado a tu página)
- Fuente única: `data/plantas.json` 36 plantas, tipo `Planta {id, nombre_comun, nombre_cientifico, categoria_tradicional, usos_principales, preparacion_sugerida, fotos[]}` (`lib/plantas/index.ts`, `lib/plantas/images.ts` con `require` estático).
- Cada nivel usa `plantaId` real. Usa `getPlantaMainImage(planta)` para foto. Nunca inventar plantas, solo las 36.

## 5. Estructura juego
- **WORLDS** 5 en `lib/juegos/data.ts`: w1 Casa del Sabedor (#2e6b38) 3 niveles, w2 Río de lo Fresco (#3a8a5c), w3 Montaña Fuerte (#1e4025), w4 Valle Caliente (#b8922a), w5 Jardín Sagrado (#0e1f10). Cada `Level {id,title,subtitle,emoji,color,accent,questions[1],reward}`.
- **15 niveles** (1-1..5-3) ejemplo: 1-1 Matarratón baño fresco, 1-2 Santa María hoja caliente, 1-3 Sauco jarabe, ... 5-3 Verdolaga. `ALL_LEVELS` y `isUnlocked(levelId, progress)` desbloquear secuencial.

## 6. Pantallas
### `app/(tabs)/juegos.tsx` (mapa serpenteante - diseño que te gustó)
- Header: pill `● ANCESTRAL · PACÍFICO · JUEGO`, título `Explora la selva y aprende jugando` (teal/orange), subtítulo, botones `❓ Cómo jugar` + `Reiniciar progreso`.
- Hero card blanca 360px: `heroIlluWrap` con `heroCircle` 88px mintBg/tealLight con `Sprite explorador corriendo`, `heroGuiaMini` 44px, `heroLeaf` decor, tucán, título `¡Explora La Belleza!`, objRow 4 chips, cartel madera `La naturaleza también es medicina` parchment.
- Stats card: niveles/total, % progreso, ⭐ estrellas, progressTrack.
- Mapa: `mapCard` blanco 20px con `mapBg` (hill, cloud, river, palmera, casa), `dottedPath` 34 dots teal/gray, `pathColumn` con `worldPill` + `levelRow` zigzag (`left/right` por idx%2). Nodo circular 58px con `PLANTA_EMOJI` o `lvl.emoji`, `checkBadge` teal, `nodeShadow`, `card` blanca con `cardImgTop` mintBg, `cardPrice` teal, título/sub, `miniMapLine`, `playPill` ink.
- GuidesRow 4 chips con Sprites.
- Footer CTA: Escanear planta, Ver herbario, Ver intro otra vez.
- Intro gamificado 4 pasos modal (`SecureStore INTRO_KEY`): hoja, guía, herramientas, sendero. `introIcon` 64px con `Sprite`.

### `app/juegos/[id].tsx` (quiz)
- TopBar: back, world/label, iconCircle teal/naranja, progressDots.
- HeroRow: `heroCircle` 64px con `Sprite` según estado (`pensando` → `celebrando`/`sembrando`), `exprBadge`, `tucanBadge`, bubble con título/bubbleObjRow, guidesRow 3, cartel madera.
- QuestionCard blanca 20px con `qHeader` (icon, label, foto real planta), `qText`, `qHint`, animated `shake/scale`.
- Opciones 3 con `optCircle` + `signal` (teal/yellow/red), `signalRow`, explain `explainOk/Bad` con `explainPlanta` foto + nombre, rewardRow, cta `Continuar`/`Intentar`.

## 7. Mecánicas a pulir (si IA mejora)
- Hearts 3, score +10 (first try) / +5 (retry), combo racha, pistas tucán (letra) + categoría, estrellas 3 por nivel, progreso `SecureStore` `lib/juegos/storage.ts`, haptics.

## 8. Archivos clave
- `lib/juegos/assets.ts`, `lib/juegos/Sprite.tsx`, `lib/juegos/data.ts`, `lib/juegos/storage.ts`, `lib/plantas/images.ts`, `assets/game/personajes/*`, `assets/plantas/*`

## 9. Prompt para IA
"Crea un juego nativo Expo con el diseño mint #E6F5ED/teal #14B68B, mapa serpenteante vertical zigzag con 5 mundos y 15 niveles serpenteantes, nodos circulares con Sprites del explorador (6x2 sheet) y guía (6x1), herbario de 36 plantas reales de data/plantas.json con fotos, quiz 1 pregunta x nivel con 3 opciones y explicación. Usa paleta, carteles madera, chips, y animaciones reanimated como arriba. No WebView."

