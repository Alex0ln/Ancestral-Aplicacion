# Ancestral — Generar APK (Android)

Expo SDK 57 + expo-router. Dos formas: **EAS Build (recomendado)** o **local con prebuild**.

## Opción A — EAS Build (más simple, sin Android Studio)

```bash
npm install -g eas-cli
eas login
eas build:configure
# elige Android → genera eas.json
```

Edita `eas.json` para APK (no AAB):
```json
{
  "build": {
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "android": { "buildType": "apk" } }
  }
}
```

Luego:
```bash
eas build --platform android --profile preview
# o local:
eas build --platform android --profile preview --local
```

El APK queda en `https://expo.dev` o en `C:\...\ancestral\` si usas `--local`.

## Opción B — Local (requiere Android Studio + JDK 17)

```bash
npx expo prebuild --clean
npx expo run:android --variant release
# APK en android/app/build/outputs/apk/release/app-release.apk
```

## Antes de compilar
1. Revisa `app.json`: `name`, `slug`, `version`, `android.package` (ej. `com.buenaventura.ancestral`), iconos en `assets/images/`.
2. Fotos ya empaquetadas: `assets/plantas/` (43) y `assets/game/` (cuando recortes la Imagen 2).
3. `npx tsc --noEmit --skipLibCheck` debe pasar.

## Imagenes del juego (Imagen 2)
Recorta la lámina en archivos individuales y colócalos así (nombres exactos de `lib/juegos/assets.ts`):
```
assets/game/personajes/principal.png        // explorador con lupa
assets/game/personajes/guia-local.png
assets/game/personajes/companero.png
assets/game/personajes/tucan.png
assets/game/personajes/cangrejo.png
assets/game/plantas/hoja-coca.png ... (6)
assets/game/objetos/canasta.png, mortero.png, frasco.png, mochila.png, libro.png, binoculares.png
```
Descomenta los `require()` en `lib/juegos/assets.ts` — el código ya tiene fallback emoji.

## Gamificación implementada
1. **Intro 4 pasos** (guardada en SecureStore `ancestral_juego_intro_v1`): Explorador → Guía → Herramientas → Sendero.
2. **5 mundos / 15 niveles** lineales `isUnlocked()` — desbloqueo secuencial, 3★ por nivel, progreso % y barra teal.
3. **Recompensas**: cada nivel `reward` (🌟🍃) + ⭐⭐⭐, señal verde ✓ / amarilla ! / roja • .
4. **Objetos**: canasta/libro/binoculares aparecen en hero y quiz; tucán mascota y cangrejo obstáculo.
