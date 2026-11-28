import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  withRepeat,
  withSpring,
  withTiming,
  withDelay,
  useAnimatedStyle,
  useAnimatedScrollHandler,
  useSharedValue,
  interpolate,
  Extrapolation,
  Easing,
  cancelAnimation,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useVoiceMode } from '@/hooks/use-voice-mode';
import { VoiceBlock, VoiceFab } from '@/components/voice-mode';

import * as SecureStore from 'expo-secure-store';

import { PLANTAS } from '@/lib/plantas';
import { loadNotas, saveNotas, type Nota } from '@/lib/juegos/botiquinStorage';
import { Onboarding } from '@/components/onboarding';
import { setTabBarVisible } from '@/lib/tabbar-visibility';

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
  gold: '#b8922a',
  white: '#ffffff',
  text: '#2a2a2a',
  textLight: '#6b6b6b',
};

const HERO_IMG = 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1200&q=80';

// Galería relacionada al proyecto — fotos reales del Pacífico / plantas / tradición
const GALERIA: { uri: string | number; title: string; desc: string }[] = [
  {
    uri: require('@/assets/home/5FA4FG32CNEPNPOUDCA66U24D4.jpg'),
    title: 'Pacífico vivo',
    desc: 'Biodiversidad infinita de Buenaventura',
  },
  {
    uri: require('@/assets/home/images.jpeg'),
    title: 'Plantas medicinales',
    desc: 'Hojas que guardan sabiduría ancestral',
  },
  {
    uri: require('@/assets/home/images-2.jpeg'),
    title: 'Infusión sanadora',
    desc: 'El ritual de la preparación tradicional',
  },
  {
    uri: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80' as string,
    title: 'Territorio sagrado',
    desc: 'Costa pacífica, raíz de la cultura',
  },
  {
    uri: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=800&q=80',
    title: 'Manos sabedoras',
    desc: 'Transmisión de generación en generación',
  },
  {
    uri: 'https://images.unsplash.com/photo-1459411552884-521ffdd7c59e?w=800&q=80',
    title: 'Hojas y raíces',
    desc: 'Cada planta, una historia curativa',
  },
];

function AnimatedCarouselCard({
  item,
  index,
  scrollX,
  step,
  cardW,
  onPress,
}: {
  item: (typeof GALERIA)[number];
  index: number;
  scrollX: any;
  step: number;
  cardW: number;
  onPress: () => void;
}) {
  const cardAnimated = useAnimatedStyle(() => {
    const center = index * step;
    const distance = Math.abs(scrollX.value - center);
    const active = distance < step * 0.5;
    const scale = interpolate(scrollX.value, [center - step, center, center + step], [0.92, 1, 0.92], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, [center - step, center, center + step], [0.65, 1, 0.65], Extrapolation.CLAMP);
    const rotate = interpolate(scrollX.value, [center - step, center, center + step], [-2, 0, 2], Extrapolation.CLAMP);
    const elevation = active ? 6 : 1;
    return {
      transform: [{ scale }, { rotate: `${rotate}deg` }],
      opacity,
      elevation,
    };
  });
  const imgAnimated = useAnimatedStyle(() => {
    const center = index * step;
    const parallax = interpolate(scrollX.value, [center - step, center, center + step], [-12, 0, 12], Extrapolation.CLAMP);
    const scale = interpolate(scrollX.value, [center - step, center, center + step], [1.08, 1.12, 1.08], Extrapolation.CLAMP);
    return { transform: [{ translateX: parallax }, { scale }] };
  });
  const captionAnimated = useAnimatedStyle(() => {
    const center = index * step;
    const opacity = interpolate(scrollX.value, [center - step * 0.7, center, center + step * 0.7], [0, 1, 0], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, [center - step, center, center + step], [8, 0, 8], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });
  return (
    <Animated.View style={[{ width: cardW }, styles.carouselCard, cardAnimated]}>
              <Pressable onPress={onPress} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={`Foto ${index + 1}: ${item.title}. ${item.desc}`}>
        <Animated.View style={[StyleSheet.absoluteFill, imgAnimated]}>
          <Image source={typeof item.uri === 'number' ? item.uri : { uri: item.uri }} style={styles.carouselImg} contentFit="cover" transition={600} />
        </Animated.View>
        <View style={styles.carouselGradient} />
        <Animated.View style={[styles.carouselCaption, captionAnimated]}>
          <Text style={styles.carouselTitle}>{item.title}</Text>
          <Text style={styles.carouselDesc}>{item.desc}</Text>
        </Animated.View>
        <View style={styles.carouselBadge}>
          <Text style={styles.carouselBadgeText}>
            {index + 1} / {GALERIA.length}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function AnimatedDot({ index, scrollX, step, onPress }: { index: number; scrollX: any; step: number; onPress: () => void }) {
  const dotAnimated = useAnimatedStyle(() => {
    const center = index * step;
    const width = interpolate(scrollX.value, [center - step, center, center + step], [6, 22, 6], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, [center - step, center, center + step], [0.35, 1, 0.35], Extrapolation.CLAMP);
    return { width, opacity };
  });
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Ir a foto ${index + 1}`}>
      <Animated.View style={[styles.carouselDot, dotAnimated, styles.carouselDotAnimated]} />
    </Pressable>
  );
}

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const isSmall = width < 360;
  const isWide = width > 768;
  const isTablet = width >= 600 && width < 1024;
  const [splash, setSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedGal, setSelectedGal] = useState<(typeof GALERIA)[number] | null>(null);
  const [notas, setNotas] = useState<Nota[]>([]);
  const [notaText, setNotaText] = useState('');
  const { voiceMode, speakingKey, speak, toggleVoiceMode } = useVoiceMode();

  // Splash — solo logo medianamente grande + formas ovaladas animadas en fondo verde
  const logoScale = useSharedValue(0.92);
  const ringScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0);
  const ring2Scale = useSharedValue(1);
  const ring2Opacity = useSharedValue(0);
  const ring3Scale = useSharedValue(1);
  const ring3Opacity = useSharedValue(0);
  const splashOpacity = useSharedValue(1);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 18, stiffness: 95 });
    ringOpacity.value = withTiming(0.32, { duration: 700, easing: Easing.out(Easing.quad) });
    ring2Opacity.value = withTiming(0.18, { duration: 900, easing: Easing.out(Easing.quad) });
    ring3Opacity.value = withTiming(0.12, { duration: 1100, easing: Easing.out(Easing.quad) });
    const t1 = setTimeout(() => {
      ringScale.value = withRepeat(withTiming(1.14, { duration: 2600, easing: Easing.inOut(Easing.ease) }), -1, true);
      ringOpacity.value = withRepeat(withTiming(0.12, { duration: 2600, easing: Easing.inOut(Easing.ease) }), -1, true);
      ring2Scale.value = withRepeat(withTiming(1.22, { duration: 2800, easing: Easing.inOut(Easing.ease) }), -1, true);
      ring2Opacity.value = withRepeat(withTiming(0.08, { duration: 2800, easing: Easing.inOut(Easing.ease) }), -1, true);
      ring3Scale.value = withRepeat(withTiming(1.3, { duration: 3200, easing: Easing.inOut(Easing.ease) }), -1, true);
      ring3Opacity.value = withRepeat(withTiming(0.06, { duration: 3200, easing: Easing.inOut(Easing.ease) }), -1, true);
    }, 200);
    const t2 = setTimeout(() => {
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(ring2Scale);
      cancelAnimation(ring2Opacity);
      cancelAnimation(ring3Scale);
      cancelAnimation(ring3Opacity);
      logoScale.value = withTiming(1.06, { duration: 480, easing: Easing.out(Easing.cubic) });
      ringScale.value = withTiming(1.28, { duration: 480, easing: Easing.out(Easing.cubic) });
      ring2Scale.value = withTiming(1.34, { duration: 480, easing: Easing.out(Easing.cubic) });
      ring3Scale.value = withTiming(1.42, { duration: 480, easing: Easing.out(Easing.cubic) });
      ringOpacity.value = withTiming(0, { duration: 320 });
      ring2Opacity.value = withTiming(0, { duration: 320 });
      ring3Opacity.value = withTiming(0, { duration: 320 });
      splashOpacity.value = withTiming(0, { duration: 620, easing: Easing.inOut(Easing.cubic) });
    }, 2600);
    const t3 = setTimeout(async () => {
      setSplash(false);
      try {
        const seen = await SecureStore.getItemAsync('ancestral_onboarding_v1');
        if (!seen) setShowOnboarding(true);
      } catch {
        setShowOnboarding(true);
      }
    }, 3250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      cancelAnimation(ringScale);
      cancelAnimation(ringOpacity);
      cancelAnimation(ring2Scale);
      cancelAnimation(ring2Opacity);
      cancelAnimation(ring3Scale);
      cancelAnimation(ring3Opacity);
      cancelAnimation(logoScale as any);
    };
  }, []);

  // Oculta la barra de pestañas mientras corre el splash o el tutorial
  useEffect(() => {
    setTabBarVisible(!splash && !showOnboarding);
  }, [splash, showOnboarding]);

  const logoAnimated = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));
  const ringAnimated = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
    opacity: ringOpacity.value,
  }));
  const ring2Animated = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));
  const ring3Animated = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }],
    opacity: ring3Opacity.value,
  }));
  const splashAnimated = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
  }));

  // Notas / recordatorios (persistidos) - reemplaza sección Plantas
  useEffect(() => {
    loadNotas().then(setNotas);
  }, []);

  const handleAddNota = async () => {
    if (!notaText.trim()) return;
    const nova: Nota = { id: Date.now().toString(), text: notaText.trim(), createdAt: Date.now() };
    const next = [nova, ...notas];
    setNotas(next);
    setNotaText('');
    await saveNotas(next);
    Haptics.selectionAsync();
  };
  const handleDeleteNota = async (id: string) => {
    const next = notas.filter((n) => n.id !== id);
    setNotas(next);
    await saveNotas(next);
    Haptics.selectionAsync();
  };

  // Carrusel galería — versión mejorada: scroll continuo interpolado + auto-play con pausa + parallax
  const carouselRef = useRef<ScrollView>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const cardW = isWide ? 340 : Math.min(320, width - 32);
  const cardGap = 12;
  const step = cardW + cardGap;
  const scrollX = useSharedValue(0);
  const isAutoPaused = useRef(false);
  const pauseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollX.value = e.contentOffset.x;
    },
  });

  const updateIdxJS = (idx: number) => setCarouselIdx(idx);

  function onCarouselScroll(e: any) {
    const x = e.nativeEvent.contentOffset.x;
    const idx = Math.round(x / step);
    if (idx !== carouselIdx && idx >= 0 && idx < GALERIA.length) {
      setCarouselIdx(idx);
      Haptics.selectionAsync();
    }
  }

  function pauseAutoPlay() {
    isAutoPaused.current = true;
    if (pauseTimer.current) clearTimeout(pauseTimer.current);
    pauseTimer.current = setTimeout(() => {
      isAutoPaused.current = false;
    }, 5000);
  }

  function goCarousel(idx: number) {
    const clamped = ((idx % GALERIA.length) + GALERIA.length) % GALERIA.length;
    setCarouselIdx(clamped);
    carouselRef.current?.scrollTo({ x: clamped * step, animated: true });
    // sincroniza shared value para que las interpolaciones no salten
    scrollX.value = withTiming(clamped * step, { duration: 420, easing: Easing.out(Easing.cubic) });
    Haptics.selectionAsync();
    pauseAutoPlay();
  }

  useEffect(() => {
    const id = setInterval(() => {
      if (isAutoPaused.current) return;
      const next = (carouselIdx + 1) % GALERIA.length;
      carouselRef.current?.scrollTo({ x: next * step, animated: true });
      scrollX.value = withTiming(next * step, { duration: 520, easing: Easing.out(Easing.cubic) });
      setCarouselIdx(next);
    }, 3200);
    return () => clearInterval(id);
  }, [carouselIdx, step]);

  useEffect(() => {
    return () => {
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
    };
  }, []);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false} contentContainerStyle={styles.scrollContent}>
        {/* HERO — responsive alto */}
        <View style={[styles.hero, { minHeight: isSmall ? 480 : isWide ? Math.min(620, height * 0.72) : 540, height: isSmall ? 520 : isWide ? Math.min(620, height * 0.72) : 560 }]}>
          <Image source={{ uri: HERO_IMG }} style={StyleSheet.absoluteFill} contentFit="cover" transition={600} />
          <View style={styles.heroOverlay} />
          <SafeAreaView style={styles.heroSafe} edges={['top']}>
            <View style={styles.heroCenter}>
              <View style={styles.eyebrowRow}>
                <View style={styles.eyebrowLine} />
                <Text style={styles.heroEyebrow}>Buenaventura · Valle del Cauca</Text>
                <View style={styles.eyebrowLine} />
              </View>
              <VoiceBlock id="hero-title" text="La medicina que brinda el Pacífico colombiano. Plantas medicinales del Pacífico colombiano, transmitidas de generación en generación con sabiduría ancestral." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
                <Text style={[styles.heroTitle, isWide && styles.heroTitleWide, isSmall && styles.heroTitleSmall]}>
                  La medicina que{'\n'}brinda el <Text style={styles.heroEm}>Pacífico colombiano</Text>
                </Text>
                <Text style={styles.heroSubtitle}>Plantas medicinales del Pacífico colombiano, transmitidas de generación en generación con sabiduría ancestral.</Text>
              </VoiceBlock>
              <View style={styles.heroDivider}>
                <View style={styles.heroLine} />
                <View style={styles.heroDot} />
                <View style={styles.heroLine} />
              </View>
              <Animated.View entering={FadeInUp.delay(520).duration(720).springify().damping(18).stiffness(90)} style={styles.heroCtaRow}>
                <Link href="/(tabs)/explore" asChild>
                  <Pressable style={styles.btnPrimary} accessibilityRole="button" accessibilityLabel="Explorar plantas" accessibilityHint="Abre la sección de plantas medicinales">
                    <Text style={styles.btnPrimaryText}>Explorar plantas</Text>
                  </Pressable>
                </Link>
                <Link href="/(tabs)/camera" asChild>
                  <Pressable style={styles.btnGhost} accessibilityRole="button" accessibilityLabel="Escanear" accessibilityHint="Abre la cámara para identificar plantas">
                    <Text style={styles.btnGhostText}>Escanear</Text>
                  </Pressable>
                </Link>
              </Animated.View>
            </View>
          </SafeAreaView>
        </View>

        {/* STATS — responsive: 2x2 en pantallas chicas */}
        <Animated.View entering={FadeInUp.delay(620).duration(680).springify().damping(18)} style={styles.statsRibbon}>
          <View style={[styles.statsInner, isWide && styles.statsInnerWide, isSmall && { flexWrap: 'wrap' }]}>
            {[
              { n: String(PLANTAS.length), l: 'Plantas medicinales' },
              { n: '100+', l: 'Años de tradición' },
              { n: '∞', l: 'Sabiduría ancestral' },
              { n: '1', l: 'Región del Pacífico' },
            ].map((s, i, arr) => (
              <Animated.View
                key={s.l}
                entering={ZoomIn.delay(650 + i * 70).duration(520).springify().damping(18)}
                style={[
                  styles.statItem,
                  isSmall ? { flexBasis: '50%', borderRightWidth: i % 2 === 0 ? 1 : 0, borderBottomWidth: i < 2 ? 1 : 0, borderBottomColor: 'rgba(157,201,160,0.12)' } : i !== arr.length - 1 && styles.statBorder,
                ]}>
                <Text style={[styles.statNum, isSmall && { fontSize: 20 }]}>{s.n}</Text>
                <Text style={[styles.statLabel, isSmall && { fontSize: 7 }]}>{s.l}</Text>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* ABOUT */}
        <Animated.View entering={FadeInUp.delay(140).duration(680).springify().damping(18)} style={styles.sectionCream}>
          <View style={styles.containerNarrow}>
            <Text style={styles.sectionLabel}>— Nuestra esencia —</Text>
            <View style={styles.ornament}>
              <View style={styles.ornamentLine} />
              <Text style={styles.ornamentIcon}>🌿</Text>
              <View style={styles.ornamentLine} />
            </View>
            <VoiceBlock id="about" text="En Buenaventura, la medicina ancestral se transmite de generación en generación. La naturaleza del Pacífico colombiano guarda secretos curativos que los sabedores y curanderos han preservado durante siglos. Este espacio te invita a descubrir las plantas medicinales que guardan la sabiduría del Pacífico." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={styles.sectionHeading}>
                ¿Qué es <Text style={styles.em}>Ancestral</Text>?
              </Text>
              <Text style={styles.aboutP}>
                En Buenaventura, la medicina ancestral se transmite de generación en generación. La naturaleza del Pacífico colombiano guarda secretos curativos que los sabedores y
                curanderos han preservado durante siglos.
              </Text>
              <Text style={styles.aboutP}>
                Este espacio te invita a descubrir las plantas medicinales que guardan la sabiduría del Pacífico — cada hoja, una historia; cada raíz, un remedio; cada infusión, un
                acto de conexión con la tierra.
              </Text>
            </VoiceBlock>
          </View>
        </Animated.View>

        {/* NOTAS / RECORDATORIOS — reemplaza Plantas (ya están en Explorar) */}
        <Animated.View entering={FadeInUp.delay(180).duration(680).springify().damping(18)} style={styles.notasSection}>
          <View style={styles.containerNarrow}>
            <Text style={styles.sectionLabel}>— Tu espacio personal —</Text>
            <VoiceBlock id="notas-head" text="Notas y Recordatorios. Guarda lo importante que aprendas: dosis, consejos de la abuela o recetas que no quieres olvidar." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={styles.sectionHeading}>
                Notas y <Text style={styles.em}>Recordatorios</Text>
              </Text>
              <Text style={styles.sectionDesc}>Guarda lo importante que aprendas: dosis, consejos de la abuela o recetas que no quieres olvidar</Text>
            </VoiceBlock>
          </View>

          <View style={[styles.notasComposer, isWide && styles.notasComposerWide]}>
                <TextInput
              value={notaText}
              onChangeText={setNotaText}
              placeholder="Escribe una nota importante..."
              placeholderTextColor={C.textLight}
              style={styles.notaInput}
              multiline
              maxLength={280}
              accessibilityLabel="Escribe una nota importante"
            />
            <Pressable onPress={handleAddNota} style={[styles.notaAddBtn, !notaText.trim() && styles.notaAddBtnDisabled]} disabled={!notaText.trim()} accessibilityRole="button" accessibilityLabel="Guardar nota">
              <Text style={styles.notaAddText}>Guardar nota</Text>
            </Pressable>
            <Text style={styles.notaHint}>{notaText.length}/280 · Se guarda en tu dispositivo</Text>
          </View>

          <View style={[styles.notasList, isWide && styles.notasListWide]}>
            {notas.length === 0 ? (
              <View style={styles.notasEmpty}>
                <Text style={styles.notasEmptyEmoji}>📝</Text>
                <Text style={styles.notasEmptyTitle}>Aún no tienes notas</Text>
                <Text style={styles.notasEmptyDesc}>Ejemplo: “Infusión de hierbabuena 3 hojas por taza para cólicos” o “Recordar llevar linterna al monte”.</Text>
                <Link href="/(tabs)/explore" asChild>
                    <Pressable style={styles.notasEmptyCta} accessibilityRole="button" accessibilityLabel="Ver plantas en Explorar">
                      <Text style={styles.notasEmptyCtaText}>Ver plantas en Explorar →</Text>
                    </Pressable>
                </Link>
              </View>
            ) : (
              notas.map((n) => (
                <View key={n.id} style={styles.notaCard}>
                  <Text style={styles.notaText}>{n.text}</Text>
                  <View style={styles.notaFooter}>
                    <Text style={styles.notaDate}>{new Date(n.createdAt).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}</Text>
                    <Pressable onPress={() => handleDeleteNota(n.id)} style={styles.notaDeleteBtn} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Eliminar nota: ${n.text}`}>
                      <Text style={styles.notaDeleteText}>Eliminar</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        </Animated.View>

        {/* FOTOS — carrusel animado con fotos relacionadas al proyecto */}
        <Animated.View entering={FadeInUp.delay(150).duration(660).springify().damping(18)} style={styles.fotosSection}>
          <View style={styles.containerNarrow}>
            <Text style={styles.sectionLabel}>— Memoria viva —</Text>
            <VoiceBlock id="galeria-head" text="Galería Ancestral. Selva, plantas y tradición del Pacífico. Desliza o espera el carrusel." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={styles.sectionHeading}>
                Galería <Text style={styles.em}>Ancestral</Text>
              </Text>
              <Text style={styles.sectionDesc}>Selva, plantas y tradición del Pacífico — desliza o espera el carrusel 🌿</Text>
            </VoiceBlock>
          </View>

          <Animated.ScrollView
            ref={carouselRef as any}
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={step}
            decelerationRate="fast"
            bounces={false}
            contentContainerStyle={[styles.carouselContent, { paddingHorizontal: (width - cardW) / 2 }]}
            onScroll={scrollHandler}
            onMomentumScrollEnd={onCarouselScroll}
            onScrollBeginDrag={() => pauseAutoPlay()}
            scrollEventThrottle={16}>
            {GALERIA.map((item, i) => (
              <AnimatedCarouselCard
                key={i}
                item={item}
                index={i}
                scrollX={scrollX}
                step={step}
                cardW={cardW}
                onPress={() => (voiceMode ? speak(`gal-${i}`, `${item.title}. ${item.desc}`) : setSelectedGal(item))}
              />
            ))}
          </Animated.ScrollView>

          {/* Dots + flechas — dots ahora animados con interpolate */}
          <View style={styles.carouselControls}>
            <Pressable onPress={() => goCarousel(carouselIdx - 1)} style={styles.carouselArrow} hitSlop={10} accessibilityRole="button" accessibilityLabel="Foto anterior">
              <Text style={styles.carouselArrowText}>‹</Text>
            </Pressable>
            <View style={styles.carouselDots}>
              {GALERIA.map((_, i) => (
                <AnimatedDot key={i} index={i} scrollX={scrollX} step={step} onPress={() => goCarousel(i)} />
              ))}
            </View>
            <Pressable onPress={() => goCarousel(carouselIdx + 1)} style={styles.carouselArrow} hitSlop={10} accessibilityRole="button" accessibilityLabel="Foto siguiente">
              <Text style={styles.carouselArrowText}>›</Text>
            </Pressable>
          </View>

          <Text style={styles.fotosHint}>
            Fotos ilustrativas del proyecto · Cuando me envíes las tuyas las reemplazo en <Text style={{ fontWeight: '700' }}>GALERIA</Text> o en <Text style={{ fontWeight: '700' }}>assets/home/</Text>
          </Text>
        </Animated.View>

        {/* VIDEO */}
        <Animated.View entering={FadeInUp.delay(160).duration(660).springify().damping(18)} style={styles.videoSection}>
          <View style={styles.containerNarrow}>
            <Text style={[styles.sectionLabel, { color: C.mist }]}>— Tradición viva —</Text>
            <VoiceBlock id="video-head" text="Sabiduría Ancestral en Video. Tradiciones curativas del Pacífico colombiano." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={[styles.sectionHeading, { color: C.white }]}>
                Sabiduría <Text style={{ color: C.mist, fontStyle: 'italic' }}>Ancestral</Text> en Video
              </Text>
              <Text style={[styles.sectionDesc, { color: 'rgba(255,255,255,0.55)' }]}>Tradiciones curativas del Pacífico colombiano</Text>
            </VoiceBlock>
          </View>
          <View style={[styles.videoContainer, isWide && styles.videoContainerWide]}>
            <Image source={{ uri: 'https://img.youtube.com/vi/9WVyVHy37tg/hqdefault.jpg' }} style={styles.videoThumb} contentFit="cover" />
            <View style={styles.videoOverlay}>
              <Link href="https://www.youtube.com/watch?v=9WVyVHy37tg" asChild>
                <Pressable style={styles.playBtn} accessibilityRole="button" accessibilityLabel="Ver video sobre tradiciones curativas">
                  <Text style={styles.playText}>▶  Ver video</Text>
                </Pressable>
              </Link>
              <Text style={styles.videoCaption}>youtube.com/watch?v=9WVyVHy37tg</Text>
            </View>
          </View>
        </Animated.View>

        {/* INFUSIONES */}
        <Animated.View entering={FadeInUp.delay(140).duration(660).springify().damping(18)} style={styles.infusiones}>
          <View style={styles.containerNarrow}>
            <Text style={styles.sectionLabel}>— Guía práctica —</Text>
            <VoiceBlock id="infusiones-head" text="Cómo Preparar tus Infusiones. La sabiduría de nuestros mayores en cuatro pasos." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={styles.sectionHeading}>
                Cómo Preparar tus <Text style={styles.em}>Infusiones</Text>
              </Text>
              <Text style={styles.sectionDesc}>La sabiduría de nuestros mayores en cuatro pasos</Text>
            </VoiceBlock>
          </View>
          <View style={[styles.stepsGrid, isWide && styles.stepsGridWide, isSmall && { paddingHorizontal: 12 }]}>
            {[
              { n: 1, t: 'Selección', e: '🌿', d: 'Elige hojas frescas o secas según la dolencia. Lava bien con agua limpia.' },
              { n: 2, t: 'Hervir el agua', e: '🔥', d: 'Calienta agua pura hasta ebullición. Extrae los compuestos activos.' },
              { n: 3, t: 'Infusionar', e: '🍃', d: 'Añade hojas fuera del fuego, tapa y reposa 8–12 min.' },
              { n: 4, t: 'Colar y disfrutar', e: '☕', d: 'Cuela y toma tibia. Miel o panela realzan el sabor.' },
            ].map((s) => (
              <Pressable key={s.n} style={[styles.step, isWide ? styles.stepWide : isSmall ? { flexBasis: '100%' } : null]} onPress={() => speak(`step-${s.n}`, `Paso ${s.n}: ${s.t}. ${s.d}`)} disabled={!voiceMode} accessibilityRole="button" accessibilityLabel={`Paso ${s.n}: ${s.t}. ${s.d}`}>
                <View style={styles.stepTop}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{s.n}</Text>
                  </View>
                  <Text style={styles.stepEmoji}>{s.e}</Text>
                </View>
                <Text style={styles.stepTitle}>{s.t}</Text>
                <Text style={styles.stepDesc}>{s.d}</Text>
                <View style={styles.stepAccent} />
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {/* TERRITORIO */}
        <Animated.View entering={FadeInUp.delay(120).duration(660).springify().damping(18)} style={styles.territorio}>
          <View style={styles.containerNarrow}>
            <Text style={styles.sectionLabel}>— Raíces —</Text>
            <VoiceBlock id="territorio-head" text="Territorio Sagrado." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <Text style={styles.sectionHeading}>
                Territorio <Text style={styles.em}>Sagrado</Text>
              </Text>
            </VoiceBlock>
            <VoiceBlock id="territorio-body" text="Buenaventura, en el Pacífico colombiano, es uno de los ecosistemas de mayor biodiversidad del planeta. Su naturaleza alberga manglares y bosques húmedos con miles de especies vegetales, muchas utilizadas por comunidades afrodescendientes e indígenas con fines medicinales desde tiempos inmemoriales." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
              <View style={styles.territorioCard}>
              <Text style={styles.territorioIcon}>🌊</Text>
              <Text style={styles.territorioP}>
                Buenaventura, en el Pacífico colombiano, es uno de los ecosistemas de mayor biodiversidad del planeta. Su naturaleza alberga manglares y bosques húmedos con miles de especies vegetales,
                muchas utilizadas por comunidades afrodescendientes e indígenas con fines medicinales desde tiempos inmemoriales.
              </Text>
              <View style={styles.tags}>
                {['Naturaleza del Pacífico', 'Pacífico colombiano', 'Biodiversidad', 'Medicina tradicional'].map((t) => (
                  <View key={t} style={styles.tag}>
                    <Text style={styles.tagText}>{t}</Text>
                  </View>
                ))}
              </View>
              </View>
            </VoiceBlock>
          </View>
        </Animated.View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <View style={styles.footerMark}>
            <Image source={require('@/assets/images/logo-ancestral-circle-512.png')} style={styles.footerLogo} contentFit="cover" />
          </View>
          <Text style={styles.footerWord}>ANCESTRAL</Text>
          <Text style={styles.footerTagline}>Pacífico Colombiano · Buenaventura</Text>
          <Text style={styles.footerCopy}>Proyecto cultural y educativo — Buenaventura, Colombia</Text>
        </View>
      </ScrollView>

      {/* MODAL — imagen ampliada de galería */}
      <Modal visible={!!selectedGal} transparent animationType="fade" onRequestClose={() => setSelectedGal(null)}>
        <Pressable style={styles.galBackdrop} onPress={() => setSelectedGal(null)} accessibilityLabel="Cerrar imagen">
          <View style={styles.galBox}>
            {selectedGal && <Image source={typeof selectedGal.uri === 'number' ? selectedGal.uri : { uri: selectedGal.uri }} style={styles.galImg} contentFit="cover" transition={600} />}
            {selectedGal && (
              <View style={styles.galCaption}>
                <Text style={styles.galTitle}>{selectedGal.title}</Text>
                <Text style={styles.galDesc}>{selectedGal.desc}</Text>
              </View>
            )}
            <Pressable style={styles.galClose} onPress={() => setSelectedGal(null)} accessibilityRole="button" accessibilityLabel="Cerrar">
              <Text style={styles.galCloseText}>✕</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      <VoiceFab voiceMode={voiceMode} onToggle={toggleVoiceMode} />

      {showOnboarding && !splash && (
        <Onboarding
          onDone={async () => {
            setShowOnboarding(false);
            try {
              await SecureStore.setItemAsync('ancestral_onboarding_v1', '1');
            } catch {}
          }}
        />
      )}

      {/* SPLASH — solo logo centrado + óvalos animados */}
      {splash && (
        <Animated.View style={[styles.splash, splashAnimated]} pointerEvents="auto">
          <View style={styles.splashBgGlow} />
          <View style={styles.splashLogoWrap}>
            <Animated.View style={[styles.splashRing, ringAnimated]} />
            <Animated.View style={[styles.splashRing2, ring2Animated]} />
            <Animated.View style={[styles.splashRing3, ring3Animated]} />
            <Animated.View style={[styles.logoCircleWrap, logoAnimated]}>
              <Image source={require('@/assets/images/logo-ancestral-circle-512.png')} style={styles.logoCircleImg} contentFit="contain" transition={200} />
            </Animated.View>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.cream },
  scrollContent: { paddingBottom: 0 },
  containerNarrow: { maxWidth: 720, alignSelf: 'center', width: '100%', paddingHorizontal: 24, alignItems: 'center' },
  // HERO
  hero: { backgroundColor: C.ink, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,31,16,0.72)' },
  heroSafe: { width: '100%', alignItems: 'center' },
  heroCenter: { alignItems: 'center', paddingHorizontal: 24, maxWidth: 640, width: '100%', marginTop: 24 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  eyebrowLine: { width: 28, height: 1, backgroundColor: 'rgba(157,201,160,0.5)' },
  heroEyebrow: { fontSize: 9, letterSpacing: 3.5, color: C.mist, textTransform: 'uppercase', fontWeight: '300', textAlign: 'center' },
  heroTitle: { fontSize: 38, color: C.white, textAlign: 'center', lineHeight: 38, fontWeight: '300' },
  heroTitleWide: { fontSize: 52, lineHeight: 52 },
  heroTitleSmall: { fontSize: 32, lineHeight: 32 },
  heroEm: { fontStyle: 'italic', color: C.foam },
  heroSubtitle: { color: 'rgba(255,255,255,0.68)', textAlign: 'center', marginTop: 12, lineHeight: 20, fontSize: 12.5, maxWidth: 480 },
  heroDivider: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 18 },
  heroLine: { width: 32, height: 1, backgroundColor: 'rgba(157,201,160,0.4)' },
  heroDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: C.mist },
  heroCtaRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
  btnPrimary: { backgroundColor: C.forest, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 6, borderWidth: 1, borderColor: 'rgba(93,168,100,0.3)' },
  btnPrimaryText: { color: C.white, fontSize: 10, letterSpacing: 2, fontWeight: '700', textTransform: 'uppercase' },
  btnGhost: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', paddingHorizontal: 20, paddingVertical: 11, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.06)' },
  btnGhostText: { color: C.white, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '500' },
  heroHint: { position: 'absolute', bottom: 14, alignItems: 'center', gap: 5 },
  heroHintText: { color: 'rgba(255,255,255,0.38)', fontSize: 7.5, letterSpacing: 4, textTransform: 'uppercase' },
  scrollMouse: { width: 16, height: 24, borderWidth: 1.2, borderColor: 'rgba(255,255,255,0.22)', borderRadius: 8, alignItems: 'center', paddingTop: 3 },
  scrollWheel: { width: 2.5, height: 5, borderRadius: 2, backgroundColor: C.mist },
  // STATS
  statsRibbon: { backgroundColor: C.deep, borderTopWidth: 1, borderTopColor: 'rgba(157,201,160,0.1)', borderBottomWidth: 1, borderBottomColor: 'rgba(157,201,160,0.1)' },
  statsInner: { flexDirection: 'row', maxWidth: 900, alignSelf: 'center', width: '100%' },
  statsInnerWide: { paddingHorizontal: 24 },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  statBorder: { borderRightWidth: 1, borderRightColor: 'rgba(157,201,160,0.12)' },
  statNum: { fontSize: 24, color: C.mist, fontWeight: '700', lineHeight: 24 },
  statLabel: { fontSize: 7.5, letterSpacing: 1.2, textTransform: 'uppercase', color: 'rgba(255,255,255,0.42)', marginTop: 4, textAlign: 'center' },
  // SECTIONS
  sectionCream: { paddingVertical: 40, backgroundColor: C.cream },
  sectionLabel: { fontSize: 9, letterSpacing: 3.5, textTransform: 'uppercase', color: C.sage, textAlign: 'center' },
  sectionHeading: { fontSize: 26, color: C.ink, textAlign: 'center', marginTop: 6, fontWeight: '400', lineHeight: 30 },
  em: { fontStyle: 'italic', color: C.moss },
  sectionDesc: { textAlign: 'center', color: C.textLight, fontSize: 12, marginTop: 8, lineHeight: 18, paddingHorizontal: 8 },
  ornament: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 },
  ornamentLine: { width: 44, height: 1, backgroundColor: C.foam },
  ornamentIcon: { fontSize: 14 },
  aboutP: { fontSize: 14.5, color: C.text, lineHeight: 22, textAlign: 'center', marginTop: 10 },
  // NOTAS — reemplaza Plantas (ya están en Explorar)
  notasSection: { paddingTop: 32, paddingBottom: 20, backgroundColor: '#f4f0e6' },
  notasComposer: { marginTop: 16, marginHorizontal: 16, backgroundColor: C.white, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)', gap: 8 },
  notasComposerWide: { marginHorizontal: 32 },
  notaInput: { minHeight: 72, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)', borderRadius: 12, padding: 12, backgroundColor: C.cream, textAlignVertical: 'top', color: C.ink, fontSize: 13 },
  notaAddBtn: { backgroundColor: C.forest, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  notaAddBtnDisabled: { opacity: 0.45 },
  notaAddText: { color: C.white, fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
  notaHint: { color: C.textLight, fontSize: 10, textAlign: 'center' },
  notasList: { marginTop: 14, paddingHorizontal: 16, gap: 10 },
  notasListWide: { paddingHorizontal: 32 },
  notasEmpty: { backgroundColor: C.white, borderRadius: 16, padding: 18, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)' },
  notasEmptyEmoji: { fontSize: 28 },
  notasEmptyTitle: { fontSize: 14, fontWeight: '800', color: C.ink },
  notasEmptyDesc: { fontSize: 12, color: C.textLight, textAlign: 'center', lineHeight: 16 },
  notasEmptyCta: { marginTop: 6, backgroundColor: C.foam, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)' },
  notasEmptyCtaText: { color: C.forest, fontWeight: '700', fontSize: 11 },
  notaCard: { backgroundColor: C.white, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)', gap: 8 },
  notaText: { color: C.ink, fontSize: 13, lineHeight: 17 },
  notaFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notaDate: { color: C.textLight, fontSize: 10 },
  notaDeleteBtn: { backgroundColor: '#fef2f2', borderWidth: 1, borderColor: '#fecaca', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  notaDeleteText: { color: '#991b1b', fontWeight: '700', fontSize: 11 },
  // FOTOS — placeholder debajo de recordatorios
  fotosSection: { paddingVertical: 36, backgroundColor: C.cream, alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(30,64,37,0.06)' },
  fotosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18, paddingHorizontal: 16, maxWidth: 1200, alignSelf: 'center', width: '100%' },
  fotosGridWide: { paddingHorizontal: 32 },
  fotoCard: { flexBasis: '48%', flexGrow: 1, backgroundColor: C.white, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  fotoCardWide: { flexBasis: '31%' },
  fotoPlaceholder: { height: 148, backgroundColor: '#eef5ee', alignItems: 'center', justifyContent: 'center', gap: 4, borderBottomWidth: 1, borderBottomColor: 'rgba(30,64,37,0.06)', borderStyle: 'dashed' },
  fotoPlaceholderIcon: { fontSize: 26 },
  fotoPlaceholderText: { fontSize: 12, fontWeight: '800', color: C.ink },
  fotoPlaceholderSub: { fontSize: 10, color: C.textLight },
  fotoImg: { width: '100%', height: 148, backgroundColor: C.foam },
  fotoCaption: { padding: 10, gap: 2 },
  fotoCaptionTitle: { fontSize: 12, fontWeight: '700', color: C.ink },
  fotoCaptionDesc: { fontSize: 11, color: C.textLight, lineHeight: 14 },
  fotosHint: { marginTop: 14, color: C.textLight, fontSize: 11, textAlign: 'center', paddingHorizontal: 20, lineHeight: 15 },
  // Carrusel mejorado
  carouselContent: { gap: 12, paddingVertical: 18 },
  carouselCard: { height: 228, borderRadius: 18, overflow: 'hidden', backgroundColor: C.ink, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  carouselCardActive: { borderColor: 'rgba(46,107,56,0.18)' },
  carouselImg: { width: '100%', height: '100%' },
  carouselGradient: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,31,16,0.22)' },
  carouselCaption: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 12, gap: 2, backgroundColor: 'rgba(14,31,16,0.55)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  carouselTitle: { color: C.white, fontSize: 13, fontWeight: '800', lineHeight: 14 },
  carouselDesc: { color: 'rgba(255,255,255,0.82)', fontSize: 11, lineHeight: 13 },
  carouselBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(14,31,16,0.72)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  carouselBadgeText: { color: C.mist, fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  carouselControls: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 6 },
  carouselArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.white, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  carouselArrowText: { color: C.forest, fontSize: 18, fontWeight: '700', marginTop: -1 },
  carouselDots: { flexDirection: 'row', gap: 6, alignItems: 'center', paddingHorizontal: 4 },
  carouselDot: { height: 6, borderRadius: 3, backgroundColor: 'rgba(30,64,37,0.18)' },
  carouselDotAnimated: { backgroundColor: C.forest },
  carouselDotActive: { width: 18, backgroundColor: C.forest },
  // VIDEO
  videoSection: { backgroundColor: C.ink, paddingVertical: 40, alignItems: 'center' },
  videoContainer: { width: '92%', maxWidth: 720, height: 190, borderRadius: 16, overflow: 'hidden', marginTop: 18, backgroundColor: '#000', borderWidth: 1, borderColor: 'rgba(157,201,160,0.2)' },
  videoContainerWide: { height: 360 },
  videoThumb: { width: '100%', height: '100%' },
  videoOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.38)', alignItems: 'center', justifyContent: 'center', gap: 8 },
  playBtn: { backgroundColor: C.forest, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  playText: { color: C.white, fontSize: 10, letterSpacing: 1, fontWeight: '700' },
  videoCaption: { color: 'rgba(255,255,255,0.5)', fontSize: 9 },
  // INFUSIONES
  infusiones: { paddingVertical: 36, backgroundColor: '#eaf4e5', alignItems: 'center' },
  stepsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18, paddingHorizontal: 16, maxWidth: 1200, alignSelf: 'center', width: '100%' },
  stepsGridWide: { paddingHorizontal: 32 },
  step: { flexBasis: '48%', flexGrow: 1, backgroundColor: C.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  stepWide: { flexBasis: '23%' },
  stepTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  stepNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { color: C.mist, fontWeight: '800', fontSize: 12 },
  stepEmoji: { fontSize: 14 },
  stepTitle: { fontSize: 12.5, fontWeight: '700', color: C.ink, marginBottom: 4 },
  stepDesc: { fontSize: 11, color: C.textLight, lineHeight: 15 },
  stepAccent: { height: 3, backgroundColor: C.mist, borderRadius: 2, marginTop: 10, opacity: 0.5 },
  // TERRITORIO
  territorio: { paddingVertical: 36, backgroundColor: C.parchment, alignItems: 'center' },
  territorioCard: { backgroundColor: C.white, borderRadius: 16, padding: 20, marginTop: 14, width: '100%', borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10 },
  territorioIcon: { fontSize: 32, textAlign: 'center', marginBottom: 6 },
  territorioP: { fontSize: 12.5, color: C.text, lineHeight: 19, textAlign: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 12 },
  tag: { backgroundColor: C.foam, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(30,64,37,0.06)' },
  tagText: { color: C.forest, fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', fontWeight: '600' },
  // FOOTER
  footer: { backgroundColor: C.ink, paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center' },
  footerMark: { width: 72, height: 72, borderRadius: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent', marginBottom: 8, overflow: 'hidden' },
  footerLogo: { width: 72, height: 72, borderRadius: 0 },
  footerWord: { color: C.mist, fontSize: 16, letterSpacing: 6, fontWeight: '700' },
  footerTagline: { color: 'rgba(255,255,255,0.28)', fontSize: 7.5, letterSpacing: 3, textTransform: 'uppercase', marginTop: 2 },
  footerDivider: { width: 1, height: 28, backgroundColor: 'rgba(157,201,160,0.18)', marginVertical: 12 },
  footerLinks: { flexDirection: 'row', gap: 14, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 10 },
  footerLink: { color: 'rgba(255,255,255,0.42)', fontSize: 7.5, letterSpacing: 1.8, textTransform: 'uppercase', fontWeight: '500' },
  footerCopy: { color: 'rgba(255,255,255,0.3)', fontSize: 9, textAlign: 'center', marginTop: 2 },
  // SPLASH — solo logo + óvalos animados en fondo verde
  splash: { ...StyleSheet.absoluteFill, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', zIndex: 10, overflow: 'hidden' },
  splashBgGlow: { ...StyleSheet.absoluteFill, backgroundColor: 'transparent', opacity: 1 },
  splashInner: { alignItems: 'center', justifyContent: 'center' },
  splashLogoWrap: { width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  splashRing: {
    position: 'absolute',
    width: 260,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.2,
    borderColor: 'rgba(157,201,160,0.32)',
    backgroundColor: 'rgba(157,201,160,0.06)',
    top: 10,
    alignSelf: 'center',
  },
  splashRing2: {
    position: 'absolute',
    width: 320,
    height: 210,
    borderRadius: 105,
    borderWidth: 1,
    borderColor: 'rgba(157,201,160,0.22)',
    backgroundColor: 'rgba(157,201,160,0.04)',
    top: -5,
    alignSelf: 'center',
  },
  splashRing3: {
    position: 'absolute',
    width: 380,
    height: 244,
    borderRadius: 122,
    borderWidth: 1,
    borderColor: 'rgba(157,201,160,0.14)',
    backgroundColor: 'transparent',
    top: -22,
    alignSelf: 'center',
  },
  galBackdrop: { flex: 1, backgroundColor: 'rgba(14,31,16,0.92)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  galBox: { width: '100%', maxWidth: 560, borderRadius: 18, overflow: 'hidden', backgroundColor: C.ink, borderWidth: 1, borderColor: 'rgba(157,201,160,0.2)' },
  galImg: { width: '100%', height: 360, backgroundColor: C.ink },
  galCaption: { padding: 16 },
  galTitle: { color: C.white, fontSize: 18, fontWeight: '800' },
  galDesc: { color: C.mist, fontSize: 12.5, marginTop: 4, lineHeight: 18 },
  galClose: { position: 'absolute', top: 12, right: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  galCloseText: { color: C.white, fontSize: 13, fontWeight: '700' },
  logoCircleWrap: { width: 176, height: 176, borderRadius: 0, overflow: 'visible', backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  logoCircleImg: { width: 176, height: 176, borderRadius: 0 },
  // MODAL
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(14,31,16,0.62)', justifyContent: 'center', padding: 16 },
  modalBox: { backgroundColor: C.cream, borderRadius: 18, overflow: 'hidden', maxHeight: '84%', maxWidth: 520, alignSelf: 'center', width: '100%', borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  modalHero: { height: 160, backgroundColor: C.forest, justifyContent: 'flex-end' },
  modalHeroBg: { backgroundColor: C.forest },
  modalHeroInitialWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  modalHeroInitial: { color: 'rgba(212,237,204,0.22)', fontSize: 72, fontWeight: '800' },
  modalHeroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,31,16,0.28)' },
  modalHeroContent: { padding: 14 },
  modalBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginBottom: 6 },
  modalBadgeText: { color: C.foam, fontSize: 7.5, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600' },
  modalTitle: { color: C.white, fontSize: 20, fontWeight: '800', lineHeight: 22 },
  modalSci: { color: 'rgba(255,255,255,0.65)', fontStyle: 'italic', fontSize: 11, marginTop: 2 },
  modalClose: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: C.white, fontSize: 12, fontWeight: '700' },
  modalGalleryWrap: { marginHorizontal: -14, marginTop: 4, marginBottom: 6 },
  modalGallery: { gap: 8, paddingHorizontal: 14, paddingVertical: 2 },
  modalGalleryImg: { width: 140, height: 110, borderRadius: 10, backgroundColor: C.foam, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  modalSingleImgWrap: { marginHorizontal: -14, marginTop: 4, marginBottom: 6, paddingHorizontal: 14 },
  modalSingleImg: { width: '100%', height: 190, borderRadius: 10, backgroundColor: C.foam, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  modalBody: { paddingHorizontal: 14, paddingTop: 12 },
  modalProp: { gap: 3, paddingVertical: 5 },
  modalLabel: { fontSize: 7.5, letterSpacing: 1.8, textTransform: 'uppercase', color: C.sage, fontWeight: '700' },
  modalValue: { fontSize: 12.5, color: C.text, lineHeight: 17 },
  modalDivider: { height: 1, backgroundColor: 'rgba(46,107,56,0.07)', marginVertical: 4 },
  modalActions: { flexDirection: 'row', gap: 8, marginTop: 12, marginBottom: 4 },
  modalPrimary: { flex: 1, backgroundColor: C.forest, paddingVertical: 11, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalPrimaryText: { color: C.white, fontWeight: '700', fontSize: 10.5, letterSpacing: 0.8 },
  modalGhost: { flex: 1, borderWidth: 1, borderColor: 'rgba(46,107,56,0.18)', paddingVertical: 11, borderRadius: 10, alignItems: 'center', backgroundColor: C.white },
  modalGhostText: { color: C.forest, fontWeight: '700', fontSize: 10.5 },
});
