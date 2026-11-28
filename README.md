<p align="center">
  <img src="assets/readme/banner.svg" alt="Ancestral — Plantas medicinales tradicionales en tu bolsillo" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK%2057-0e1f10?logo=expo&logoColor=white" alt="Expo SDK 57">
  <img src="https://img.shields.io/badge/React%20Native-0.86-14B68B?logo=react&logoColor=white" alt="React Native 0.86">
  <img src="https://img.shields.io/badge/TypeScript-6-1e4025?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Android%20%C2%B7%20iOS%20%C2%B7%20Web-5a9e62" alt="Android, iOS y Web">
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-F9D949" alt="En desarrollo">
  <img src="https://img.shields.io/badge/licencia-uso%20educativo-F56B2A" alt="Licencia de uso educativo">
</p>

**Ancestral** es una app móvil para conocer, identificar y conservar el saber de las **plantas medicinales tradicionales**. Reúne un catálogo de plantas, una cámara que reconoce plantas de una base de datos propia, un asistente con inteligencia artificial y juegos para aprender jugando.

Nació como proyecto de **Semilleros de Investigación** y sigue en desarrollo.

## 🏆 Reconocimientos

<p align="center">
  <img src="assets/readme/logros.svg" alt="RedCOLSI: 100 de 100 en el encuentro departamental y 95 de 100 en el encuentro nacional" width="100%">
</p>

En los encuentros de semilleros de **RedCOLSI**, Ancestral obtuvo **100 de 100 puntos**, con lo que clasificó a la etapa nacional, y en el **Encuentro Nacional** obtuvo **95 de 100 puntos**.

## ✨ Qué puedes hacer

<p align="center">
  <img src="assets/readme/funciones.svg" alt="Funciones: Inicio, Explorar, Cámara, Asistente IA, Juegos y Ajustes" width="100%">
</p>

| Pantalla | Para qué sirve |
| --- | --- |
| **Inicio** | Recordatorios del día, notas personales y una galería ancestral. |
| **Explorar** | Buscar plantas por nombre o uso y ver su nombre científico, usos y preparación. |
| **Cámara** | Tomar o elegir una foto y saber qué planta de la base de datos es. |
| **Asistente IA** | Preguntar por chat o por voz sobre las plantas. |
| **Juegos** | *Aventura Selva* (mundos, niveles y estrellas) y el *Botiquín del Pacífico*. |
| **Ajustes** | Elegir el proveedor de IA, el modelo y la clave. |

## 📷 Cómo funciona la cámara

<p align="center">
  <img src="assets/readme/camara.svg" alt="Foto, comparar con tu base de datos, resultado" width="100%">
</p>

1. **Foto**: tomas una foto o eliges una de tu galería.
2. **Comparar**: la IA recibe la foto junto con la lista de plantas de `data/plantas.json` y solo puede elegir entre ellas. Por cada coincidencia da un nivel de confianza y la razón.
3. **Resultado**: ves la planta con sus usos y su preparación. Si ninguna pasa el umbral de confianza, la app te dice que no la encontró en vez de inventar una respuesta.

## 🧩 Cómo está hecha

<p align="center">
  <img src="assets/readme/arquitectura.svg" alt="Arquitectura: pantallas, módulos de lógica y datos" width="100%">
</p>

- **Pantallas (`app/`)**: cada pestaña es un archivo, gracias a la navegación por archivos de *expo-router*.
- **Lógica (`lib/`)**: `plantas` busca plantas y reconoce fotos, `ai` se conecta con los proveedores de IA y `juegos` maneja niveles, sprites y progreso.
- **Datos y servicios**: las plantas viven en `data/plantas.json` y sus fotos en `assets/plantas/`. Las claves y el progreso de los juegos se guardan cifrados en el teléfono con *SecureStore*.

```
ancestral/
├── app/                 # Pantallas (rutas de expo-router)
│   ├── (tabs)/          # Inicio, Explorar, Cámara, Chat, Juegos, Ajustes
│   └── juegos/          # Niveles y botiquín
├── components/          # Barra de pestañas, tutorial inicial, modo de voz…
├── constants/           # Paleta de colores y tema
├── hooks/               # Tema y modo de voz
├── lib/                 # ai/, juegos/, plantas/
├── data/plantas.json    # Base de datos de plantas
├── assets/              # Íconos, fotos de plantas y gráficos
└── docs/                # Guías y especificaciones
```

## 🚀 Ejecutarla en tu equipo

```bash
npm install
cp .env.example .env     # y pon la URL de tu proxy de IA
npx expo start
```

Luego abre la app en Expo Go, en un emulador de Android o en el navegador (tecla `w`).

Para generar el APK, consulta [docs/APK_GUIDE.md](docs/APK_GUIDE.md).

## 🔒 Seguridad

- Ninguna clave de API está en el código. Cada persona pone la suya en **Ajustes**, y se guarda cifrada en su teléfono.
- La dirección del proxy de IA va en un archivo `.env`, que Git ignora. Usa `.env.example` como plantilla.
- Ojo: las variables `EXPO_PUBLIC_…` quedan dentro del APK. Por eso, el proxy debe tener sus propios límites de uso.

## 📚 Documentación

- [docs/APK_GUIDE.md](docs/APK_GUIDE.md): cómo compilar el APK.
- [docs/GAME_SPEC.md](docs/GAME_SPEC.md): especificación del juego *Aventura Selva*.
- [docs/ROADMAP_CAMERA.md](docs/ROADMAP_CAMERA.md): hoja de ruta del reconocimiento por cámara.
- [data/README.md](data/README.md): estructura de la base de datos de plantas.

## ⚕️ Aviso

La información de esta app es **educativa** y busca preservar el conocimiento tradicional. **No reemplaza la consulta con un profesional de la salud.**

## 📄 Licencia

© 2026 Harold Arce. **Todos los derechos reservados.** Este proyecto tiene una [licencia de uso educativo no comercial](LICENSE):

- ✅ Puedes verlo, estudiarlo y ejecutarlo para aprender o para evaluarlo académicamente, y citarlo mencionando al autor.
- ❌ No puedes usarlo con fines comerciales, volver a publicarlo, subirlo a tiendas de aplicaciones, presentarlo como tuyo en concursos o semilleros, ni extraer sus datos o imágenes sin permiso escrito.

¿Quieres colaborar o usarlo de otra forma? Escríbeme por GitHub.
