import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { ThemedView } from '@/components/themed-view';
import { PLANTAS_COUNT } from '@/lib/plantas';
import { matchImageWithAI, type MatchResult } from '@/lib/plantas/match';

const C = {
  ink: '#0e1f10',
  deep: '#152918',
  forest: '#1e4025',
  moss: '#2e6b38',
  sage: '#5a9e62',
  mist: '#9dc9a0',
  foam: '#d4edcc',
  cream: '#f8f4ec',
  parchment: '#f2ead8',
  white: '#ffffff',
  text: '#2a2a2a',
  textLight: '#6b6b6b',
};

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const { width: winW } = useWindowDimensions();
  const pulse = useSharedValue(1);
  const scanLine = useSharedValue(0);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.04, { duration: 1300, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse]);
  useEffect(() => {
    scanLine.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [scanLine]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const scanLineStyle = useAnimatedStyle(() => ({ top: `${scanLine.value * 78 + 10}%` as any, opacity: 0.9 }));

  const [photo, setPhoto] = useState<{ uri: string; base64?: string } | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [results, setResults] = useState<MatchResult[] | null>(null);
  const [noEncontrada, setNoEncontrada] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Progreso simulado tipo "42%" de la imagen â€” da sensaciÃ³n de velocidad aunque la IA estÃ© trabajando
  useEffect(() => {
    if (!isAnalyzing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScanProgress(0);
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScanProgress(8);
    const id = setInterval(() => {
      setScanProgress((p) => {
        if (p >= 88) return p; // se queda en 88% hasta que llegue respuesta real
        const inc = p < 30 ? 9 : p < 60 ? 6 : 3;
        return Math.min(88, p + inc + Math.random() * 4);
      });
    }, 420);
    return () => clearInterval(id);
  }, [isAnalyzing]);

  if (!permission) {
    return (
      <ThemedView style={[styles.center, { backgroundColor: C.cream }]}>
        <ActivityIndicator color={C.forest} />
      </ThemedView>
    );
  }

  if (!permission.granted) {
    return (
      <ThemedView style={[styles.center, { backgroundColor: C.cream }]}>
        <Text style={styles.permissionTitle}>CÃ¡mara</Text>
        <Text style={styles.permissionHint}>Necesitamos permiso para escanear plantas de tu base de datos ({PLANTAS_COUNT} especies).</Text>
        <Pressable onPress={requestPermission} style={[styles.primaryBtn, { flex: 0, alignSelf: 'center', paddingHorizontal: 28 }]}>
          <Text style={styles.primaryBtnText}>Conceder permiso</Text>
        </Pressable>
      </ThemedView>
    );
  }

  async function analyzeBase64(b64: string) {
    setIsAnalyzing(true);
    setError(null);
    setResults(null);
    setNoEncontrada(false);
    setScanProgress(8);
    try {
      const { results: r, noEncontrada: nf } = await matchImageWithAI(b64);
      setScanProgress(100);
      // pequeÃ±a pausa para ver el 100%
      await new Promise((res) => setTimeout(res, 350));
      setResults(r);
      setNoEncontrada(nf);
    } catch (e: any) {
      setError(e?.message ?? String(e));
      setScanProgress(0);
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleTakePicture() {
    if (!cameraRef.current || isCapturing || isAnalyzing) return;
    try {
      setIsCapturing(true);
      setError(null);
      // quality 0.5 = mucho mÃ¡s rÃ¡pido de enviar a la IA (antes 0.7)
      const pic = await cameraRef.current.takePictureAsync({ quality: 0.5, base64: true, skipProcessing: true });
      if (pic?.uri) {
        const next = { uri: pic.uri, base64: pic.base64 };
        setPhoto(next);
        if (pic.base64) {
          // Auto-analizar de inmediato â€” sin pulsar "Analizar"
          analyzeBase64(pic.base64);
        }
      }
    } catch (e: any) {
      setError(e?.message ?? 'Error al capturar');
    } finally {
      setIsCapturing(false);
    }
  }

  async function handlePickFromGallery() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.5,
      base64: true,
      allowsEditing: false,
    });
    if (!res.canceled && res.assets[0]) {
      const a = res.assets[0];
      const next = { uri: a.uri, base64: a.base64 ?? undefined };
      setPhoto(next);
      setResults(null);
      setNoEncontrada(false);
      setError(null);
      if (a.base64) analyzeBase64(a.base64);
    }
  }

  async function handleAnalyze() {
    if (!photo?.base64) {
      setError('No hay imagen para analizar. Toma otra foto.');
      return;
    }
    analyzeBase64(photo.base64);
  }

  function handleRetake() {
    setPhoto(null);
    setResults(null);
    setNoEncontrada(false);
    setError(null);
    setScanProgress(0);
  }

  function toggleFacing() {
    setFacing((c) => (c === 'back' ? 'front' : 'back'));
  }

  // Estado preview (foto tomada) â€” responsive con overlay scanner tipo imagen 42%
  if (photo) {
    const previewH = winW < 360 ? 220 : winW < 400 ? 260 : 320;
    return (
      <View style={styles.previewRoot}>
        <ScrollView contentContainerStyle={styles.previewScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.previewImageWrap}>
            <Image source={{ uri: photo.uri }} style={[styles.previewImage, { height: previewH }]} />
            {/* Overlay scanner â€” visible mientras analiza, estilo de la imagen de referencia */}
            {isAnalyzing ? (
              <View style={styles.scannerOverlay}>
                <Text style={styles.scannerTitle}>Identifying Plant</Text>
                {/* Brackets esquinas */}
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
                {/* puntos decorativos como en imagen */}
                <View style={styles.dot} />
                <View style={[styles.dot, { top: '38%', right: '28%' }]} />
                <View style={[styles.dotSmall, { top: '52%', left: '28%' }]} />
                <View style={[styles.dotSmall, { bottom: '32%', left: '38%' }]} />
                {/* lÃ­nea de escaneo animada */}
                <Animated.View style={[styles.scanLine, scanLineStyle]} />
                {/* progreso inferior */}
                <View style={styles.progressWrap}>
                  <Text style={styles.progressPercent}>{Math.round(scanProgress)}%</Text>
                  <Text style={styles.progressLabel}>Please wait, plant identification under process</Text>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${scanProgress}%` }]} />
                  </View>
                </View>
              </View>
            ) : null}
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={handleAnalyze} style={[styles.primaryBtn, { marginTop: 10 }]}>
                <Text style={styles.primaryBtnText}>Reintentar</Text>
              </Pressable>
            </View>
          ) : null}

          {isAnalyzing ? (
            <View style={styles.analyzingBox}>
              <ActivityIndicator color={C.forest} />
              <Text style={styles.analyzingText}>Analizando contra {PLANTAS_COUNT} plantasâ€¦ {Math.round(scanProgress)}%</Text>
              <Text style={styles.analyzingSub}>La naturaleza estÃ¡ susurrando â€” modelo rÃ¡pido activo</Text>
            </View>
          ) : null}

          {noEncontrada ? (
            <View style={styles.resultCardEmpty}>
              <Text style={styles.emptyIcon}>ðŸŒ¿</Text>
              <Text style={styles.emptyTitle}>No estÃ¡ en tu base de datos</Text>
              <Text style={styles.emptyHint}>La foto no coincide con ninguna de tus {PLANTAS_COUNT} especies (umbral &lt; 0.6). Prueba con mejor luz o fondo neutro.</Text>
            </View>
          ) : null}

          {results && results.length > 0
            ? results.map((r) => (
                <View key={r.planta.id} style={styles.resultCard}>
                  <View style={styles.resultHeader}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{Math.round(r.confianza * 100)}% coincidencia</Text>
                    </View>
                    <View style={styles.badgeDot} />
                  </View>
                  <Text style={styles.resultTitle}>{r.planta.nombre_comun}</Text>
                  <Text style={styles.scientific}>{r.planta.nombre_cientifico}</Text>
                  <View style={styles.metaRow}>
                    <View style={styles.metaBadge}>
                      <Text style={styles.metaText}>{r.planta.categoria_tradicional}</Text>
                    </View>
                  </View>
                  <Text style={styles.razon}>{r.razon}</Text>
                  <View style={styles.divider} />
                  <Text style={styles.label}>Usos principales</Text>
                  <Text style={styles.body}>{r.planta.usos_principales}</Text>
                  <Text style={[styles.label, { marginTop: 10 }]}>PreparaciÃ³n sugerida</Text>
                  <Text style={styles.body}>{r.planta.preparacion_sugerida}</Text>
                </View>
              ))
            : null}

          <View style={styles.previewControls}>
            <Pressable onPress={handleRetake} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Repetir</Text>
            </Pressable>
            <Pressable onPress={handleAnalyze} style={[styles.primaryBtn, isAnalyzing && styles.btnDisabled]} disabled={isAnalyzing}>
              <Text style={styles.primaryBtnText}>{isAnalyzing ? `${Math.round(scanProgress)}%â€¦` : results ? 'Re-analizar' : 'Analizar planta'}</Text>
            </Pressable>
          </View>

          {results ? (
            <Pressable onPress={handleRetake} style={styles.ghostBtn}>
              <Text style={styles.ghostBtnText}>Escanear otra planta</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </View>
    );
  }

  // Estado cÃ¡mara â€” con animaciÃ³n circular suave + overlay scanner guÃ­a
  return (
    <ThemedView style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} animateShutter={true} />

      {/* Overlay guÃ­a tipo scanner imagen */}
      <View style={styles.cameraScannerOverlay} pointerEvents="none">
        <View style={[styles.corner, styles.cornerTL, { borderColor: 'rgba(255,255,255,0.9)' }]} />
        <View style={[styles.corner, styles.cornerTR, { borderColor: 'rgba(255,255,255,0.9)' }]} />
        <View style={[styles.corner, styles.cornerBL, { borderColor: 'rgba(255,255,255,0.9)' }]} />
        <View style={[styles.corner, styles.cornerBR, { borderColor: 'rgba(255,255,255,0.9)' }]} />
        <View style={[styles.dot, { backgroundColor: 'rgba(255,255,255,0.95)' }]} />
        <View style={[styles.dot, { top: '42%', right: '24%', backgroundColor: 'rgba(255,255,255,0.9)' }]} />
      </View>

      <Animated.View entering={FadeInDown.duration(640).springify().damping(18)} style={styles.topOverlay} pointerEvents="none">
        <Text style={styles.topLabel}>EscÃ¡ner Ancestral</Text>
        <Text style={styles.topText}>Apunta a una planta de tu BD ({PLANTAS_COUNT}) â€” auto identifica</Text>
      </Animated.View>

      <Animated.View entering={FadeInUp.delay(180).duration(620).springify().damping(18)} style={styles.controls}>
        <Pressable onPress={handlePickFromGallery} style={styles.sideBtn} accessibilityLabel="Abrir galerÃ­a">
          <Text style={styles.sideBtnText}>GalerÃ­a</Text>
        </Pressable>

        <Animated.View style={pulseStyle}>
          <Pressable
            onPress={handleTakePicture}
            style={[styles.shutter, isCapturing && styles.shutterDisabled]}
            disabled={isCapturing}
            accessibilityLabel="Tomar foto">
            {isCapturing ? <ActivityIndicator color="#fff" /> : <View style={styles.shutterInner} />}
          </Pressable>
        </Animated.View>

        <Pressable onPress={toggleFacing} style={styles.sideBtn} accessibilityLabel="Cambiar cÃ¡mara">
          <Text style={styles.sideBtnText}>Girar</Text>
        </Pressable>
      </Animated.View>

      {error ? (
        <Animated.View entering={FadeIn.duration(420)} style={styles.errorBoxFloating}>
          <Text style={styles.errorText}>{error}</Text>
        </Animated.View>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  permissionTitle: { fontSize: 22, fontWeight: '800', color: C.ink, textAlign: 'center' },
  permissionHint: { fontSize: 13, color: C.textLight, textAlign: 'center', lineHeight: 18, paddingHorizontal: 16 },
  camera: { flex: 1 },
  cameraScannerOverlay: {
    position: 'absolute',
    top: '22%',
    left: '12%',
    right: '12%',
    bottom: '26%',
    borderWidth: 0,
  },
  topOverlay: {
    position: 'absolute',
    top: 48,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(14,31,16,0.88)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(157,201,160,0.18)',
    gap: 2,
  },
  topLabel: { color: C.mist, fontSize: 7.5, letterSpacing: 1.8, textTransform: 'uppercase', fontWeight: '700' },
  topText: { color: C.white, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingBottom: 36,
    paddingTop: 16,
    backgroundColor: 'rgba(14,31,16,0.92)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(157,201,160,0.12)',
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: C.mist,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  shutterDisabled: { opacity: 0.5 },
  shutterInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.mist, borderWidth: 1, borderColor: 'rgba(14,31,16,0.12)' },
  sideBtn: {
    minWidth: 64,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
  },
  sideBtnText: { color: C.forest, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 },
  // Preview
  previewRoot: { flex: 1, backgroundColor: C.cream },
  previewScroll: { padding: 16, gap: 14, paddingBottom: 32 },
  previewImageWrap: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
    backgroundColor: C.white,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    position: 'relative',
  },
  previewImage: { width: '100%', height: 320, backgroundColor: '#111' },
  scannerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(14,31,16,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerTitle: {
    position: 'absolute',
    top: 14,
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowRadius: 6,
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: 'rgba(255,255,255,0.95)',
  },
  cornerTL: { top: 46, left: 18, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 8 },
  cornerTR: { top: 46, right: 18, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 8 },
  cornerBL: { bottom: 72, left: 18, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 72, right: 18, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 8 },
  dot: { position: 'absolute', width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.95)', top: '30%', left: '26%' },
  dotSmall: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.85)' },
  scanLine: {
    position: 'absolute',
    left: 22,
    right: 22,
    height: 2,
    backgroundColor: 'rgba(212,237,204,0.95)',
    shadowColor: '#9dc9a0',
    shadowOpacity: 0.9,
    shadowRadius: 6,
  },
  progressWrap: {
    position: 'absolute',
    bottom: 14,
    left: 18,
    right: 18,
    alignItems: 'center',
    gap: 4,
  },
  progressPercent: { color: '#fff', fontSize: 18, fontWeight: '800', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },
  progressLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 10, textAlign: 'center', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 4 },
  progressTrack: { width: '100%', height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)', overflow: 'hidden', marginTop: 4 },
  progressFill: { height: '100%', backgroundColor: '#2e6b38', borderRadius: 3 },
  previewControls: { flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 4 },
  analyzingBox: {
    alignItems: 'center',
    gap: 6,
    padding: 14,
    backgroundColor: C.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
  },
  analyzingText: { color: C.ink, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  analyzingSub: { color: C.textLight, fontSize: 11, textAlign: 'center' },
  hint: { color: C.textLight, textAlign: 'center', paddingHorizontal: 8, fontSize: 12, lineHeight: 16 },
  primaryBtn: {
    backgroundColor: C.forest,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(157,201,160,0.18)',
    flex: 1,
  },
  primaryBtnText: { color: C.white, fontWeight: '700', fontSize: 12, letterSpacing: 0.4 },
  btnDisabled: { opacity: 0.6 },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.12)',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: C.white,
  },
  secondaryBtnText: { color: C.forest, fontWeight: '700', fontSize: 12 },
  ghostBtn: {
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  ghostBtnText: { color: C.forest, fontWeight: '700', fontSize: 11, letterSpacing: 0.4 },
  errorBox: { backgroundColor: '#fef2f2', borderColor: '#fecaca', borderWidth: 1, padding: 12, borderRadius: 12 },
  errorBoxFloating: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    right: 16,
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  errorText: { color: '#991b1b', fontSize: 12, lineHeight: 16, fontWeight: '500' },
  resultCard: {
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
    borderRadius: 16,
    padding: 16,
    gap: 0,
    backgroundColor: C.white,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  resultCardEmpty: {
    borderWidth: 1,
    borderColor: 'rgba(184,146,42,0.22)',
    backgroundColor: C.parchment,
    borderRadius: 16,
    padding: 18,
    gap: 8,
    alignItems: 'center',
  },
  emptyIcon: { fontSize: 28, textAlign: 'center' },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: C.ink, textAlign: 'center' },
  emptyHint: { fontSize: 12, color: C.textLight, textAlign: 'center', lineHeight: 16, paddingHorizontal: 8 },
  resultHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  badge: {
    backgroundColor: C.forest,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.mist, opacity: 0.9 },
  badgeText: { color: C.mist, fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  resultTitle: { color: C.ink, fontSize: 18, fontWeight: '800', lineHeight: 20 },
  scientific: { color: C.textLight, fontStyle: 'italic', fontSize: 12, marginTop: 2 },
  metaRow: { flexDirection: 'row', marginTop: 8, marginBottom: 2 },
  metaBadge: {
    backgroundColor: C.foam,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  metaText: { color: C.forest, fontSize: 9, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
  razon: { color: C.text, fontSize: 12.5, lineHeight: 17, marginTop: 8, backgroundColor: 'rgba(212,237,204,0.35)', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(46,107,56,0.06)' },
  divider: { height: 1, backgroundColor: 'rgba(46,107,56,0.08)', marginVertical: 12 },
  label: { color: C.sage, fontSize: 7.5, letterSpacing: 1.6, textTransform: 'uppercase', fontWeight: '700' },
  body: { color: C.text, fontSize: 13.5, lineHeight: 19, marginTop: 4 },
});
