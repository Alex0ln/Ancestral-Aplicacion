# Roadmap - Cámara con Reconocimiento Privado (Embeddings)

> Sistema cerrado: solo reconoce plantas de TU base de datos. Nada de IA abierta.
> Stack: Expo 57 + expo-camera + Insforge (BD + Storage + Vector) + Embeddings (CLIP / BioCLIP) + Búsqueda por foto y texto.

---

## Fase 0 - Preparación de tu Base de Datos
*Objetivo: dejar tu data lista para que la IA la pueda usar.*

- [ ] 0.1 Migrar/crear BD en **Insforge**: crear proyecto y tablas `plantas` y `plantas_fotos`
- [ ] 0.2 Estandarizar campos en Insforge: `id`, `nombre_cientifico`, `origen`, `preparacion`, `descripcion`, `patologias[]`, `fotos[]`
- [ ] 0.3 Limpiar fotos: mínimo 3-5 fotos por planta (diferente luz, ángulo, hoja/flor) y subirlas a **Insforge Storage**
- [ ] 0.4 Normalizar nombres de archivos y tamaños (ej: 1024x1024, jpg)
- [ ] 0.5 Crear en Insforge tabla vectorial `plantas_embeddings`: `id | planta_id | embedding[] (vector 512/768) | foto_url | tipo (imagen/texto)`
- [ ] 0.6 Exportar BD actual a JSON/CSV para importar masivo a Insforge

## Fase 1 - Generación de Embeddings (Una sola vez)
*Objetivo: sacarle la "huella digital" a cada foto tuya.*

- [ ] 1.1 Elegir modelo de embeddings: `CLIP ViT-B/32` (general) o `BioCLIP` (especializado en plantas)
- [ ] 1.2 Crear script `scripts/generate-embeddings.ts` que lee tu BD y genera embeddings
- [ ] 1.3 Generar embedding por CADA foto (no por planta) y guardarlo con `planta_id`
- [ ] 1.4 Guardar embeddings directo en **Insforge** tabla `plantas_embeddings` (vector)
- [ ] 1.5 Generar también embeddings de TEXTO para `descripcion + patologias` y guardarlos en Insforge (para el buscador)
- [ ] 1.6 Probar búsqueda vectorial nativa de Insforge (similitud coseno) con una foto de prueba

## Fase 2 - Cámara en la App
*Objetivo: tomar foto y convertirla en embedding al instante.*
*Archivo principal: `app/(tabs)/camera.tsx`*

- [ ] 2.1 Instalar dependencias: `npx expo install expo-camera expo-image-picker expo-file-system`
- [ ] 2.2 Configurar permiso en `app.json` -> `["expo-camera", { "cameraPermission": "..." }]`
- [ ] 2.3 Implementar `useCameraPermissions()` + `CameraView` + botón de captura
- [ ] 2.4 Implementar alternativa Galería con `expo-image-picker`
- [ ] 2.5 Preview de foto tomada + botones "Repetir" / "Analizar"
- [ ] 2.6 Convertir foto a base64 para generar embedding

## Fase 3 - Motor de Match (El Cerebro)
*Objetivo: comparar huella nueva vs huellas guardadas.*

- [ ] 3.1 Crear `lib/embeddings/match.ts` -> función `findBestMatch(queryEmbedding)` que consulta a **Insforge Vector Search**
- [ ] 3.2 Implementar búsqueda por similitud coseno en Insforge (top 3 resultados)
- [ ] 3.3 Definir umbral de confianza: ej: `>0.85 = match seguro`, `0.70-0.85 = posible`, `<0.70 = no encontrada`
- [ ] 3.4 Si no hay match, devolver mensaje claro: "No está en tu base de datos"
- [ ] 3.5 Si hay match, traer TODA la info de tu BD en Insforge (nombre científico, origen, preparación, patologías)
- [ ] 3.6 Crear Insforge Function `generateQueryEmbedding(base64)` para generar embedding de la foto nueva en el servidor
- [ ] 3.7 Loguear matches en tabla `match_logs` de Insforge para ajustar umbral después

## Fase 4 - Buscador (Reutiliza el mismo motor)
*Objetivo: el mismo sistema sirve para buscar con texto.*

- [ ] 4.1 Crear pantalla/componente `components/plant-search.tsx`
- [ ] 4.2 Input de texto -> generar `textEmbedding` -> comparar contra embeddings de texto de tu BD
- [ ] 4.3 Mostrar resultados como lista con foto + nombre + % de coincidencia
- [ ] 4.4 Filtros opcionales: por origen, por patología
- [ ] 4.5 Conectar buscador con la cámara (mismo `match.ts`)

## Fase 5 - UI de Resultados
*Objetivo: mostrar TU información de forma clara.*

- [ ] 5.1 Card de resultado: foto de referencia vs foto tomada
- [ ] 5.2 Mostrar: nombre científico, origen, descripción, preparación, patologías
- [ ] 5.3 Badge de confianza (%)
- [ ] 5.4 Botones: "Ver detalle completo" / "Buscar de nuevo" / "Consultar en Chat"
- [ ] 5.5 Estado vacío y estado de error bien diseñados

## Fase 6 - Pruebas y Ajustes
*Objetivo: que no falle en campo.*

- [ ] 6.1 Probar con 10 fotos nuevas por planta (que NO estén en la BD) y medir aciertos
- [ ] 6.2 Ajustar umbral según falsos positivos/negativos
- [ ] 6.3 Probar con poca luz / fondo con muchas plantas
- [ ] 6.4 Probar buscador de texto con sinónimos ("dolor de cabeza" vs "cefalea")
- [ ] 6.5 Agregar más fotos a plantas que fallen mucho

## Fase 7 - Optimización y Deploy
*Objetivo: que sea rápido y funcione offline si lo necesitas.*

- [ ] 7.1 Configurar Insforge como backend único: Auth + DB + Vector + Storage + Functions
- [ ] 7.2 Crear API en Insforge `POST /match` (Insforge Function) para búsqueda por foto/texto
- [ ] 7.3 Configurar cache de resultados en Insforge
- [ ] 7.4 Optimizar costos: quantizar embeddings si es necesario
- [ ] 7.5 Build de prueba con `npx expo prebuild` y test en dispositivo real contra Insforge prod

---

### Cómo usar este archivo
Marca con `[x]` lo que termines. Ejemplo:
- [x] 0.1 Definir dónde vive la BD
- [ ] 0.2 Estandarizar campos

### Próximo paso inmediato
Empezar por **Fase 0.1 y 0.2**. Sin eso no se puede generar ningún embedding.
