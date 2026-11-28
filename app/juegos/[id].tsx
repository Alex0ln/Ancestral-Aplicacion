import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View, ScrollView, useWindowDimensions } from 'react-native';
import { useEffect, useState } from 'react';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  withSpring,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getLevelById, getWorldByLevelId } from '@/lib/juegos/data';
import { loadProgress, saveProgress } from '@/lib/juegos/storage';
import {
  GAME_PALETTE as C,
  PERSONAJE_EMOJI,
  PLANTA_EMOJI,
  OBJETOS_EMOJI,
  CARTEL_TEXTO,
  SHEETS,
  EXPLORADOR_GRID,
  GUIA_GRID,
  EXPLORADOR_SPRITES,
  GUIA_SPRITES,
} from '@/lib/juegos/assets';
import { Sprite } from '@/lib/juegos/Sprite';
import { getPlantaById } from '@/lib/plantas';
import { getPlantaMainImage } from '@/lib/plantas/images';
import { Image } from 'expo-image';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const level = getLevelById(id as string);
  const world = getWorldByLevelId(id as string);
  const question = level?.questions[0];

  const { width } = useWindowDimensions();
  const isSmall = width < 360;
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const shake = useSharedValue(0);
  const scale = useSharedValue(1);
  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }, { scale: scale.value }],
  }));

  useEffect(() => {
    if (!level) router.replace('/(tabs)/juegos' as any);
  }, [level, router]);

  if (!level || !question || !world) return null;

  const correctId = question.options.find((o) => o.correct)?.id;
  const planta = question.plantaId ? getPlantaById(question.plantaId) : null;
  const plantaImg = planta ? getPlantaMainImage(planta) : null;

  const handleSelect = (optId: string) => {
    if (showResult) return;
    setSelected(optId);
    const ok = optId === correctId;
    setIsCorrect(ok);
    setShowResult(true);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // eslint-disable-next-line react-hooks/immutability
      scale.value = withSequence(withSpring(1.08), withSpring(1));
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      // eslint-disable-next-line react-hooks/immutability
      shake.value = withSequence(
        withTiming(-6, { duration: 60 }),
        withTiming(6, { duration: 60 }),
        withTiming(-6, { duration: 60 }),
        withTiming(0, { duration: 60 })
      );
    }
  };

  const handleContinue = async () => {
    if (isCorrect) {
      const p = await loadProgress();
      if (!p.completed.includes(level.id)) {
        p.completed.push(level.id);
        p.stars[level.id] = 3;
        await saveProgress(p);
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      router.back();
    } else {
      setSelected(null);
      setShowResult(false);
      setIsCorrect(false);
    }
  };

  // expresión del explorador según estado -> mapea a sprite
  const exprSprite = !showResult ? EXPLORADOR_SPRITES.pensando : isCorrect ? EXPLORADOR_SPRITES.celebrando : EXPLORADOR_SPRITES.sembrando;
  const exprEmoji = !showResult ? '🤔' : isCorrect ? '😄' : '😮';

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.safeTop}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>
          <View style={styles.topCenter}>
            <Text style={styles.worldLabel}>
              {world.emoji} {world.name}
            </Text>
            <Text style={styles.levelLabel}>{level.title}</Text>
          </View>
          <View style={styles.topIcons}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                if (planta) router.push(`/(tabs)/explore` as any);
              }}
              style={[styles.iconCircle, { backgroundColor: C.teal }]}>
              <Text style={styles.iconText}>{OBJETOS_EMOJI.libro}</Text>
            </Pressable>
            <Pressable onPress={() => { Haptics.selectionAsync(); router.back(); }} style={[styles.iconCircle, { backgroundColor: C.orange }]}>
              <Text style={styles.iconText}>⏸</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.progressDots}>
          <View style={[styles.dot, showResult ? (isCorrect ? styles.dotDone : styles.dotError) : styles.dotActive]} />
          <View style={[styles.dot, styles.dotIdle]} />
          <View style={[styles.dot, styles.dotIdle]} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={[styles.scroll, isSmall && { paddingHorizontal: 12 }]} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Personajes + cartel — sprites reales */}
        <Animated.View entering={ZoomIn.duration(500).springify().damping(14)} style={[styles.heroRow, isSmall && { gap: 8 }]}>
          <View style={styles.heroAvatarWrap}>
            <View style={[styles.heroCircle, { backgroundColor: level.color, borderColor: level.accent, overflow: 'hidden' }]}>
              <Sprite sheet={SHEETS.explorador} col={exprSprite.col} row={exprSprite.row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={64} />
              {plantaImg ? <Image source={plantaImg} style={styles.heroPlantaThumb} contentFit="cover" /> : null}
            </View>
            <View style={styles.exprBadge}><Text style={{ fontSize: 12 }}>{exprEmoji}</Text></View>
            <View style={styles.tucanBadge}><Text style={{ fontSize: 14 }}>{PERSONAJE_EMOJI.tucan}</Text></View>
          </View>
          <View style={styles.bubble}>
            <Text style={styles.bubbleTitle}>Explorador: ¡Ayúdame!</Text>
            <Text style={styles.bubbleText}>{level.subtitle} · {question.text.slice(0, 48)}…</Text>
            <View style={styles.bubbleObjRow}>
              <View style={styles.bubbleObj}><Sprite sheet={SHEETS.explorador} col={EXPLORADOR_SPRITES.hoja.col} row={EXPLORADOR_SPRITES.hoja.row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={26} style={{ borderRadius: 13 }} /></View>
              <View style={styles.bubbleObj}><Sprite sheet={SHEETS.guia} col={GUIA_SPRITES.canasta.col} row={GUIA_SPRITES.canasta.row} cols={GUIA_GRID.cols} rows={GUIA_GRID.rows} size={26} style={{ borderRadius: 13 }} /></View>
              <View style={styles.bubbleObj}><Sprite sheet={SHEETS.explorador} col={EXPLORADOR_SPRITES.binoculares.col} row={EXPLORADOR_SPRITES.binoculares.row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={26} style={{ borderRadius: 13 }} /></View>
            </View>
          </View>
        </Animated.View>

        {/* Señalización guía local + compañero con sprites */}
        <Animated.View entering={FadeIn.delay(120).duration(400)} style={[styles.guidesRow, isSmall && { flexWrap: 'wrap', gap: 6 }]}>
          <View style={styles.guideMini}>
            <Sprite sheet={SHEETS.guia} col={GUIA_SPRITES.canasta.col} row={GUIA_SPRITES.canasta.row} cols={GUIA_GRID.cols} rows={GUIA_GRID.rows} size={36} style={{ borderRadius: 8 }} />
            <Text style={styles.guideMiniText}>Guía local</Text>
            <Text style={styles.guideMiniSub}>te da la pista</Text>
          </View>
          <View style={styles.guideMini}>
            <Sprite sheet={SHEETS.explorador} col={EXPLORADOR_SPRITES.mapa.col} row={EXPLORADOR_SPRITES.mapa.row} cols={EXPLORADOR_GRID.cols} rows={EXPLORADOR_GRID.rows} size={36} style={{ borderRadius: 8 }} />
            <Text style={styles.guideMiniText}>Compañero</Text>
            <Text style={styles.guideMiniSub}>señala</Text>
          </View>
          <View style={[styles.guideMini, { backgroundColor: '#FFF7ED', borderColor: '#FECACA' }]}>
            <Text style={{ fontSize: 18 }}>{PERSONAJE_EMOJI.cangrejo}</Text>
            <Text style={styles.guideMiniText}>Cangrejo</Text>
            <Text style={styles.guideMiniSub}>¡obstáculo!</Text>
          </View>
        </Animated.View>

        {/* Cartel madera */}
        <Animated.View entering={FadeInDown.delay(180).duration(400)} style={styles.cartel}>
          <View style={styles.cartelLeaf}><Text style={{ fontSize: 10 }}>🌿</Text></View>
          <Text style={styles.cartelText}>{CARTEL_TEXTO}</Text>
          <Text style={styles.cartelFlower}>🌺</Text>
          <View style={styles.cartelLeafR}><Text style={{ fontSize: 10 }}>🍃</Text></View>
        </Animated.View>

        {/* Pregunta — card blanca Imagen 1 */}
        <Animated.View entering={FadeInUp.delay(150).duration(500)} style={[styles.questionCard, animatedCardStyle]}>
          <View style={styles.qHeader}>
            <View style={styles.qIcon}><Text style={{ fontSize: 14 }}>{PLANTA_EMOJI[question.plantaId || ''] || '🌿'}</Text></View>
            <Text style={styles.qLabel}>Pregunta · {world.name}</Text>
            {plantaImg ? <Image source={plantaImg} style={styles.qPlantImg} contentFit="cover" /> : <Text style={styles.qPlantFallback}>{level.emoji}</Text>}
          </View>
          <Text style={[styles.qText, isSmall && { fontSize: 14, lineHeight: 18 }]}>{question.text}</Text>
          <Text style={styles.qHint}>Toca la respuesta correcta — usa tus herramientas</Text>
        </Animated.View>

        {/* Opciones */}
        <View style={[styles.options, isSmall && { gap: 8 }]}>
          {question.options.map((opt, idx) => {
            const isSelected = selected === opt.id;
            const showCorrect = showResult && opt.correct;
            const showWrong = showResult && isSelected && !opt.correct;
            return (
              <Animated.View key={opt.id} entering={FadeInDown.delay(200 + idx * 80).duration(450).springify()}>
                <Pressable
                  onPress={() => handleSelect(opt.id)}
                  disabled={showResult}
                  style={[
                    styles.opt,
                    isSelected && !showResult && styles.optSelected,
                    showCorrect && styles.optCorrect,
                    showWrong && styles.optWrong,
                  ]}>
                  <View
                    style={[
                      styles.optCircle,
                      isSelected && !showResult && { backgroundColor: C.ink, borderColor: C.ink },
                      showCorrect && { backgroundColor: C.teal, borderColor: C.teal },
                      showWrong && { backgroundColor: '#EF4444', borderColor: '#EF4444' },
                    ]}>
                    <Text style={[styles.optLetter, (isSelected || showCorrect || showWrong) && { color: '#fff' }]}>{opt.id.toUpperCase()}</Text>
                  </View>
                  <Text
                    style={[
                      styles.optLabel,
                      isSelected && !showResult && { color: C.ink, fontWeight: '800' },
                      showCorrect && { color: '#0E4A2E', fontWeight: '800' },
                      showWrong && { color: '#7F1D1D', fontWeight: '800' },
                    ]}>
                    {opt.label}
                  </Text>
                  {/* señalización Imagen 2 */}
                  {showCorrect && <View style={[styles.signal, { backgroundColor: C.teal }]}><Text style={styles.signalText}>✓</Text></View>}
                  {showWrong && <View style={[styles.signal, { backgroundColor: '#EF4444' }]}><Text style={styles.signalText}>!</Text></View>}
                  {!showResult && isSelected && <View style={[styles.signal, { backgroundColor: C.yellow }]}><Text style={[styles.signalText, { color: C.ink }]}>•</Text></View>}
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        {/* Señalización objetiva */}
        <View style={styles.signalRow}>
          <View style={styles.signalChip}><View style={[styles.signalDot, { backgroundColor: C.teal }]}><Text style={{ fontSize: 8, color: '#fff' }}>✓</Text></View><Text style={styles.signalChipText}>Correcto</Text></View>
          <View style={styles.signalChip}><View style={[styles.signalDot, { backgroundColor: C.yellow }]}><Text style={{ fontSize: 8, color: C.ink }}>!</Text></View><Text style={styles.signalChipText}>Intenta</Text></View>
          <View style={styles.signalChip}><View style={[styles.signalDot, { backgroundColor: '#EF4444' }]}><Text style={{ fontSize: 8, color: '#fff' }}>•</Text></View><Text style={styles.signalChipText}>Pista</Text></View>
          <View style={styles.woodArrow}><Text style={{ fontSize: 10 }}>➡️</Text><Text style={styles.woodArrowText}>Siguiente</Text></View>
        </View>

        {/* Explicación */}
        {showResult && (
          <Animated.View entering={FadeInUp.duration(400).springify()} style={[styles.explain, isCorrect ? styles.explainOk : styles.explainBad]}>
            <Text style={styles.explainEmoji}>{isCorrect ? '🎉' : '💡'}</Text>
            <Text style={styles.explainTitle}>{isCorrect ? '¡Excelente, explorador!' : 'Casi — el cangrejo te bloqueó'}</Text>
            <Text style={styles.explainText}>{question.explanation}</Text>
            {planta && (
              <View style={styles.explainPlanta}>
                {plantaImg ? <Image source={plantaImg} style={styles.explainImg} contentFit="cover" /> : <Text style={{ fontSize: 22 }}>{PLANTA_EMOJI[planta.id] || '🌿'}</Text>}
                <View style={{ flex: 1 }}>
                  <Text style={styles.explainPlantaName}>{planta.nombre_comun}</Text>
                  <Text style={styles.explainPlantaSci}>{planta.nombre_cientifico}</Text>
                </View>
              </View>
            )}
            {isCorrect && (
              <View style={styles.rewardRow}>
                <View style={styles.rewardIcons}>
                  <Text style={{ fontSize: 14 }}>{OBJETOS_EMOJI.canasta}</Text>
                  <Text style={{ fontSize: 14 }}>{OBJETOS_EMOJI.libro}</Text>
                  <Text style={{ fontSize: 14 }}>{OBJETOS_EMOJI.frasco}</Text>
                </View>
                <Text style={styles.rewardText}>Recompensa: {level.reward} + 3 ⭐</Text>
              </View>
            )}
          </Animated.View>
        )}

        {showResult && (
          <Animated.View entering={FadeInUp.delay(150).duration(400)} style={{ marginTop: 16 }}>
            <Pressable onPress={handleContinue} style={[styles.cta, isCorrect ? styles.ctaOk : styles.ctaRetry]}>
              <Text style={[styles.ctaText, !isCorrect && { color: C.ink }]}>{isCorrect ? 'Continuar aventura →' : 'Intentar de nuevo ↻'}</Text>
            </Pressable>
            {!isCorrect && (
              <Pressable onPress={() => router.back()} style={styles.linkGhost}>
                <Text style={styles.linkGhostText}>Volver al mapa</Text>
              </Pressable>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {isCorrect && showResult && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {['🎉', '⭐', '🌿', '✨', '🍃'].map((e, i) => (
            <Animated.Text key={i} entering={FadeIn.delay(280 + i * 70).duration(500)} style={[styles.confetti, { left: `${12 + i * 18}%`, top: 110 + (i % 2) * 40 }]}>
              {e}
            </Animated.Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.mintBg },
  safeTop: { paddingHorizontal: 16, paddingBottom: 8, backgroundColor: C.mintBg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 22, fontWeight: '700', color: C.ink, marginTop: -2 },
  topCenter: { alignItems: 'center', flex: 1 },
  worldLabel: { fontSize: 9, letterSpacing: 0.8, fontWeight: '800', color: C.sage, textTransform: 'uppercase' },
  levelLabel: { fontSize: 13, fontWeight: '900', color: C.ink, marginTop: 1, textAlign: 'center' },
  topIcons: { flexDirection: 'row', gap: 6 },
  iconCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  iconText: { fontSize: 14, color: '#fff' },
  progressDots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 10 },
  dot: { width: 22, height: 6, borderRadius: 6 },
  dotActive: { backgroundColor: C.teal },
  dotDone: { backgroundColor: C.teal },
  dotError: { backgroundColor: '#FCA5A5' },
  dotIdle: { backgroundColor: '#D1D5DB', opacity: 0.5 },
  scroll: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 10 },
  heroRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  heroAvatarWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  heroCircle: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, overflow: 'hidden', backgroundColor: '#fff' },
  heroEmoji: { fontSize: 28 },
  heroPlantaThumb: { ...StyleSheet.absoluteFill as any, opacity: 0.18 },
  exprBadge: { position: 'absolute', top: -4, right: -2, backgroundColor: '#fff', borderRadius: 10, padding: 3, borderWidth: 1, borderColor: C.border },
  tucanBadge: { position: 'absolute', bottom: -6, right: -6, backgroundColor: '#fff', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: C.border },
  bubble: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: C.border, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8 },
  bubbleTitle: { fontSize: 12, fontWeight: '800', color: C.ink },
  bubbleText: { fontSize: 11, color: C.textLight, marginTop: 2, lineHeight: 14 },
  bubbleObjRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  bubbleObj: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.mintBg, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  guidesRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  guideMini: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 8, alignItems: 'center', borderWidth: 1, borderColor: C.border, gap: 2 },
  guideMiniText: { fontSize: 10, fontWeight: '800', color: C.ink, textAlign: 'center' },
  guideMiniSub: { fontSize: 9, color: C.textLight, textAlign: 'center' },
  cartel: {
    marginTop: 12,
    backgroundColor: C.parchment,
    borderWidth: 1.5,
    borderColor: '#D9C7A5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  cartelLeaf: { marginRight: 2 },
  cartelLeafR: { marginLeft: 2 },
  cartelText: { fontSize: 10, fontWeight: '800', color: C.ink, letterSpacing: 0.2 },
  cartelFlower: { fontSize: 14 },
  questionCard: {
    marginTop: 14,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  qHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  qIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.mintBg, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  qLabel: { flex: 1, fontSize: 9, letterSpacing: 1, fontWeight: '800', color: C.sage, textTransform: 'uppercase' },
  qPlantImg: { width: 36, height: 36, borderRadius: 8, borderWidth: 1, borderColor: C.border, backgroundColor: C.foam },
  qPlantFallback: { fontSize: 22 },
  qText: { fontSize: 16, fontWeight: '800', color: C.ink, lineHeight: 22 },
  qHint: { fontSize: 11, color: C.textLight, marginTop: 6, fontStyle: 'italic' },
  options: { marginTop: 14, gap: 10 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: C.border },
  optSelected: { borderColor: C.ink, backgroundColor: '#F8FAF5' },
  optCorrect: { borderColor: C.teal, backgroundColor: '#E6F5ED' },
  optWrong: { borderColor: '#EF4444', backgroundColor: '#FEF2F2' },
  optCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  optLetter: { fontSize: 13, fontWeight: '900', color: '#374151' },
  optLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1F2937' },
  signal: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  signalText: { color: '#fff', fontSize: 11, fontWeight: '900' },
  signalRow: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' },
  signalChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  signalDot: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  signalChipText: { fontSize: 10, fontWeight: '700', color: C.ink },
  woodArrow: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#8B5A2B', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: '#6B4423', marginLeft: 'auto' },
  woodArrowText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  explain: { marginTop: 14, borderRadius: 16, padding: 14, borderWidth: 1 },
  explainOk: { backgroundColor: '#E6F5ED', borderColor: '#A8E6D2' },
  explainBad: { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' },
  explainEmoji: { fontSize: 20 },
  explainTitle: { fontSize: 13, fontWeight: '900', color: C.ink, marginTop: 4 },
  explainText: { fontSize: 12.5, color: C.text, lineHeight: 17, marginTop: 4 },
  explainPlanta: { flexDirection: 'row', gap: 10, marginTop: 10, backgroundColor: '#fff', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  explainImg: { width: 44, height: 44, borderRadius: 8, backgroundColor: C.foam, borderWidth: 1, borderColor: C.border },
  explainPlantaName: { fontSize: 12, fontWeight: '800', color: C.ink },
  explainPlantaSci: { fontSize: 10, fontStyle: 'italic', color: C.textLight },
  rewardRow: { marginTop: 10, backgroundColor: '#fff', borderRadius: 10, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: C.border, gap: 6 },
  rewardIcons: { flexDirection: 'row', gap: 8 },
  rewardText: { fontSize: 12, fontWeight: '800', color: C.forest },
  cta: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1 },
  ctaOk: { backgroundColor: C.ink, borderColor: C.ink },
  ctaRetry: { backgroundColor: '#fff', borderColor: C.border },
  ctaText: { color: '#fff', fontWeight: '900', fontSize: 13 },
  linkGhost: { alignItems: 'center', marginTop: 10, padding: 8 },
  linkGhostText: { color: C.textLight, fontWeight: '600', fontSize: 12 },
  confetti: { position: 'absolute', fontSize: 22 },
});
