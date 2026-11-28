import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';

import { PLANTAS, type Planta } from '@/lib/plantas';
import { getPlantaAllImages, getPlantaMainImage } from '@/lib/plantas/images';
import { useVoiceMode } from '@/hooks/use-voice-mode';
import { VoiceBlock, VoiceFab } from '@/components/voice-mode';

const C = {
  ink: '#0e1f10',
  forest: '#1e4025',
  sage: '#5a9e62',
  mist: '#9dc9a0',
  foam: '#d4edcc',
  cream: '#f8f4ec',
  parchment: '#f2ead8',
  white: '#ffffff',
  text: '#2a2a2a',
  textLight: '#6b6b6b',
};

function badgeFor(p: Planta): string {
  const c = p.categoria_tradicional.toLowerCase();
  if (c.includes('fresca')) return 'Fresca';
  if (c.includes('caliente') || c.includes('cálida') || c.includes('fuerte')) return 'Caliente';
  if (c.includes('amarga')) return 'Amarga';
  if (c.includes('astringente')) return 'Astringente';
  if (c.includes('aromática')) return 'Aromática';
  return p.categoria_tradicional;
}

const FILTERS = [
  { id: 'all', label: 'Todas' },
  { id: 'fresca', label: 'Fresca' },
  { id: 'caliente', label: 'Caliente' },
  { id: 'amarga', label: 'Amarga' },
  { id: 'digestivo', label: 'Digestivo' },
  { id: 'respiratorio', label: 'Respiratorio' },
] as const;

function matchesFilter(p: Planta, f: string): boolean {
  if (f === 'all') return true;
  const hay = (s: string) => p.texto_busqueda.toLowerCase().includes(s);
  if (f === 'fresca') return p.categoria_tradicional.toLowerCase().includes('fresca');
  if (f === 'caliente')
    return (
      p.categoria_tradicional.toLowerCase().includes('caliente') ||
      p.categoria_tradicional.toLowerCase().includes('cálida') ||
      p.categoria_tradicional.toLowerCase().includes('fuerte')
    );
  if (f === 'amarga') return p.categoria_tradicional.toLowerCase().includes('amarga');
  if (f === 'digestivo') return hay('digestiv') || hay('estómago') || hay('cólico') || hay('gases');
  if (f === 'respiratorio') return hay('respirat') || hay('tos') || hay('bronqu') || hay('gripe');
  return true;
}

export default function ExploreScreen() {
  const { width } = useWindowDimensions();
  const isSmall = width < 360;
  const isWide = width > 768;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Planta | null>(null);
  const { voiceMode, speakingKey, speak, toggleVoiceMode } = useVoiceMode();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLANTAS.filter((p) => {
      const okFilter = matchesFilter(p, filter);
      const okQuery = !q || p.texto_busqueda.toLowerCase().includes(q) || p.nombre_comun.toLowerCase().includes(q) || p.nombre_cientifico.toLowerCase().includes(q);
      return okFilter && okQuery;
    });
  }, [query, filter]);

  const cardWidth = isSmall ? width - 32 : isWide ? (Math.min(width, 1200) - 64 - 24) / 3 : (width - 32 - 12) / 2;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* HEADER — entrada circular suave */}
        <Animated.View entering={FadeInDown.duration(640).springify().damping(20).stiffness(90)} style={styles.header}>
          <VoiceBlock id="explore-head" text={`Explora tus Plantas. Busca por nombre, síntoma o categoría. Toda tu base de datos de ${PLANTAS.length} especies del Pacífico.`} voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
            <Text style={styles.overline}>Explorador Ancestral</Text>
            <Text style={styles.title}>
              Explora tus <Text style={styles.titleEm}>Plantas</Text>
            </Text>
            <Text style={styles.subtitle}>Busca por nombre, síntoma o categoría — toda tu BD de {PLANTAS.length} especies del Pacífico</Text>
          </VoiceBlock>

          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar: fiebre, Matarratón, digestivo…"
                placeholderTextColor="rgba(42,42,42,0.4)"
                style={styles.searchInput}
                returnKeyType="search"
                clearButtonMode="while-editing"
                accessibilityLabel="Buscar plantas por nombre, síntoma o categoría"
              />
              {query.length > 0 && (
                <Pressable onPress={() => setQuery('')} style={styles.clearBtn} accessibilityRole="button" accessibilityLabel="Limpiar búsqueda">
                  <Text style={styles.clearText}>✕</Text>
                </Pressable>
              )}
            </View>
            <Link href="/(tabs)/camera" asChild>
              <Pressable style={styles.scanBtn} accessibilityRole="button" accessibilityLabel="Escanear planta con cámara">
                <Text style={styles.scanText}>📷 Escanear</Text>
              </Pressable>
            </Link>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {FILTERS.map((f) => (
              <Pressable
                key={f.id}
                onPress={() => (voiceMode ? speak(`filter-${f.id}`, `Filtro ${f.label}`) : setFilter(f.id))}
                style={[styles.filterTab, filter === f.id && styles.filterTabActive, voiceMode && speakingKey === `filter-${f.id}` && { borderColor: '#b8922a' }]}
                accessibilityRole="button"
                accessibilityLabel={`Filtro ${f.label}`}
                accessibilityState={{ selected: filter === f.id }}>
                <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>{f.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        {/* COUNT */}
        <VoiceBlock id="explore-count" text={`${visible.length} de ${PLANTAS.length} plantas${query ? `, para ${query}` : ''}`} voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
          <Animated.Text entering={FadeIn.delay(220).duration(420)} style={styles.count}>
            {visible.length === PLANTAS.length ? `${visible.length} plantas` : `${visible.length} de ${PLANTAS.length} plantas`}
             {query ? ` · para "${query}"` : ''}
           </Animated.Text>
        </VoiceBlock>

        {/* GRID — entrada escalonada circular */}
        <View style={[styles.grid, { paddingHorizontal: isWide ? 32 : 16, maxWidth: 1200, alignSelf: 'center', width: '100%' }]}>
           {visible.map((p, idx) => (
             <Animated.View key={p.id} entering={FadeInUp.delay(110 + idx * 60).duration(580).springify().damping(18).stiffness(90)} style={{ width: cardWidth }}>
                <Pressable
                  onPress={() =>
                    voiceMode
                      ? speak(`planta-${p.id}`, `${p.nombre_comun}. ${p.nombre_cientifico}. Categoría: ${p.categoria_tradicional}. Usos principales: ${p.usos_principales}. Preparación sugerida: ${p.preparacion_sugerida}`)
                      : setSelected(p)
                  }
                  style={[styles.card, voiceMode && speakingKey === `planta-${p.id}` && { borderColor: '#b8922a', borderWidth: 2 }]}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.nombre_comun}, ${p.nombre_cientifico}. ${p.usos_principales}`}
                  accessibilityHint={voiceMode ? 'Toca para escuchar la información' : 'Toca para ver el detalle'}>
              <View style={styles.cardImgWrap}>
                {(() => {
                  const src = getPlantaMainImage(p);
                  return src ? (
                    <Image source={src} style={styles.cardImg} contentFit="cover" transition={300} />
                  ) : (
                    <View style={[styles.cardImg, { alignItems: 'center', justifyContent: 'center', backgroundColor: C.foam }]}>
                      <Text style={styles.cardInitial}>{p.nombre_comun.charAt(0).toUpperCase()}</Text>
                    </View>
                  );
                })()}
                <View style={styles.cardTint} />
                <View style={styles.cardBadge}>
                  <Text style={styles.cardBadgeText}>{badgeFor(p)}</Text>
                </View>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {p.nombre_comun}
                </Text>
                <Text style={styles.cardSci} numberOfLines={1}>
                  {p.nombre_cientifico}
                </Text>
                <Text style={styles.cardUsos} numberOfLines={2}>
                  {p.usos_principales}
                </Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.cardFooterLabel}>Ver detalle</Text>
                <View style={styles.cardArrow}>
                  <Text style={styles.cardArrowText}>→</Text>
                </View>
              </View>
              </Pressable>
             </Animated.View>
           ))}
         </View>

          {visible.length === 0 && (
              <Animated.View entering={ZoomIn.delay(200).springify()} style={styles.empty}>
                <Text style={styles.emptyIcon}>🌿</Text>
                <VoiceBlock id="empty" text="Sin resultados. Prueba con otro término o filtro. Puedes buscar por síntoma, nombre común o científico." voiceMode={voiceMode} speakingKey={speakingKey} onSpeak={speak}>
                  <Text style={styles.emptyTitle}>Sin resultados</Text>
                  <Text style={styles.emptyDesc}>Prueba con otro término o filtro. Puedes buscar por síntoma (fiebre, tos), nombre común o científico.</Text>
                </VoiceBlock>
                <Pressable
                  onPress={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                  style={styles.emptyBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Limpiar búsqueda y filtros">
                  <Text style={styles.emptyBtnText}>Limpiar búsqueda</Text>
                </Pressable>
              </Animated.View>
          )}

         <View style={{ height: 24 }} />
       </ScrollView>

      <VoiceFab voiceMode={voiceMode} onToggle={toggleVoiceMode} />

      {/* MODAL */}
      <Modal visible={!!selected} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelected(null)} accessibilityLabel="Cerrar">
          <Pressable style={styles.modalBox} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHero}>
              {selected && getPlantaMainImage(selected) ? (
                <Image source={getPlantaMainImage(selected)!} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
              ) : (
                <View style={[StyleSheet.absoluteFill, styles.modalHeroBg]} />
              )}
              {selected && !getPlantaMainImage(selected) ? (
                <View style={styles.modalHeroInitialWrap}>
                  <Text style={styles.modalHeroInitial}>{selected?.nombre_comun.charAt(0).toUpperCase()}</Text>
                </View>
              ) : null}
              <View style={styles.modalHeroOverlay} />
              <View style={styles.modalHeroContent}>
                <View style={styles.modalBadge}>
                  <Text style={styles.modalBadgeText}>{selected ? badgeFor(selected) : ''}</Text>
                </View>
                <Text style={styles.modalTitle}>{selected?.nombre_comun}</Text>
                <Text style={styles.modalSci}>{selected?.nombre_cientifico}</Text>
              </View>
              <Pressable onPress={() => setSelected(null)} style={styles.modalClose} hitSlop={8} accessibilityRole="button" accessibilityLabel="Cerrar detalle">
                <Text style={styles.modalCloseText}>✕</Text>
              </Pressable>
            </View>
            <ScrollView style={styles.modalBody} contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>
              {selected && getPlantaAllImages(selected).length > 1 ? (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modalGallery} style={styles.modalGalleryWrap}>
                  {getPlantaAllImages(selected).map((src, i) => (
                    <Image key={i} source={src} style={styles.modalGalleryImg} contentFit="cover" transition={200} />
                  ))}
                </ScrollView>
              ) : null}
              {selected && getPlantaAllImages(selected).length === 1 ? (
                <View style={styles.modalSingleImgWrap}>
                  <Image source={getPlantaAllImages(selected)[0]} style={styles.modalSingleImg} contentFit="cover" transition={200} />
                </View>
              ) : null}
              {selected && (
                <Pressable
                  style={styles.modalGhost}
                  onPress={() =>
                    speak(
                      'modal-planta',
                      `${selected.nombre_comun}. ${selected.nombre_cientifico}. Categoría tradicional: ${selected.categoria_tradicional}. Usos principales: ${selected.usos_principales}. Preparación sugerida: ${selected.preparacion_sugerida}`,
                      true,
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel="Leer información de la planta en voz alta">
                  <Text style={styles.modalGhostText}>🔊 Leer información</Text>
                </Pressable>
              )}
              <View style={styles.modalProp}>
                <Text style={styles.modalLabel}>Categoría tradicional</Text>
                <Text style={styles.modalValue}>{selected?.categoria_tradicional}</Text>
              </View>
              <View style={styles.modalDivider} />
              <View style={styles.modalProp}>
                <Text style={styles.modalLabel}>Usos principales</Text>
                <Text style={styles.modalValue}>{selected?.usos_principales}</Text>
              </View>
              <View style={styles.modalDivider} />
              <View style={styles.modalProp}>
                <Text style={styles.modalLabel}>Preparación sugerida</Text>
                <Text style={styles.modalValue}>{selected?.preparacion_sugerida}</Text>
              </View>
              <View style={styles.modalActions}>
                <Link href="/(tabs)/camera" asChild>
                  <Pressable style={styles.modalPrimary} onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel="Escanear con cámara">
                    <Text style={styles.modalPrimaryText}>Escanear con cámara</Text>
                  </Pressable>
                </Link>
                <Pressable style={styles.modalGhost} onPress={() => setSelected(null)} accessibilityRole="button" accessibilityLabel="Cerrar">
                  <Text style={styles.modalGhostText}>Cerrar</Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.cream },
  scroll: { paddingBottom: 8 },
  header: { backgroundColor: C.ink, paddingTop: 48, paddingBottom: 16, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(157,201,160,0.1)' },
  overline: { color: C.mist, fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', textAlign: 'center' },
  title: { color: C.white, fontSize: 28, fontWeight: '400', textAlign: 'center', marginTop: 6, lineHeight: 30 },
  titleEm: { fontStyle: 'italic', color: C.mist },
  subtitle: { color: 'rgba(255,255,255,0.55)', fontSize: 12, textAlign: 'center', marginTop: 6, lineHeight: 16, paddingHorizontal: 12 },
  searchRow: { flexDirection: 'row', gap: 8, marginTop: 16, alignItems: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.08)',
    gap: 8,
  },
  searchIcon: { color: C.forest, fontSize: 14, fontWeight: '700' },
  searchInput: { flex: 1, color: C.text, fontSize: 13, paddingVertical: 0 },
  clearBtn: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(30,64,37,0.08)', alignItems: 'center', justifyContent: 'center' },
  clearText: { color: C.textLight, fontSize: 10, fontWeight: '700' },
  scanBtn: { backgroundColor: C.forest, paddingHorizontal: 14, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(157,201,160,0.2)' },
  scanText: { color: C.white, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  filterRow: { gap: 8, paddingTop: 12, paddingBottom: 2 },
  filterTab: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)' },
  filterTabActive: { backgroundColor: C.mist, borderColor: C.mist },
  filterText: { fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  filterTextActive: { color: C.ink },
  count: { textAlign: 'center', color: C.textLight, fontSize: 10, marginTop: 10, letterSpacing: 0.4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 12, justifyContent: 'flex-start' },
  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(30,64,37,0.07)',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardImgWrap: { height: 112, backgroundColor: C.foam, overflow: 'hidden' },
  cardImg: { width: '100%', height: '100%' },
  cardTint: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,31,16,0.16)' },
  cardBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(14,31,16,0.82)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  cardBadgeText: { color: C.mist, fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', fontWeight: '600' },
  cardInitialBadge: { position: 'absolute', top: 8, right: 8, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  cardInitial: { color: C.forest, fontWeight: '800', fontSize: 12 },
  cardBody: { paddingHorizontal: 10, paddingTop: 8, paddingBottom: 6, minHeight: 68 },
  cardTitle: { fontSize: 12, fontWeight: '700', color: C.ink, lineHeight: 14 },
  cardSci: { fontSize: 9, color: C.textLight, fontStyle: 'italic', marginTop: 2 },
  cardUsos: { fontSize: 10, color: C.textLight, lineHeight: 12, marginTop: 4 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 7, borderTopWidth: 1, borderTopColor: 'rgba(46,107,56,0.06)', backgroundColor: 'rgba(248,244,236,0.5)' },
  cardFooterLabel: { fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', color: C.sage, fontWeight: '600' },
  cardArrow: { width: 18, height: 18, borderRadius: 9, backgroundColor: C.forest, alignItems: 'center', justifyContent: 'center' },
  cardArrowText: { color: C.white, fontSize: 9, fontWeight: '700' },
  empty: { alignItems: 'center', paddingHorizontal: 32, paddingTop: 36, gap: 8 },
  emptyIcon: { fontSize: 32 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.ink },
  emptyDesc: { fontSize: 12, color: C.textLight, textAlign: 'center', lineHeight: 16 },
  emptyBtn: { marginTop: 8, backgroundColor: C.white, borderWidth: 1, borderColor: 'rgba(30,64,37,0.12)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  emptyBtnText: { color: C.forest, fontWeight: '700', fontSize: 11 },
  modalGalleryWrap: { marginHorizontal: -14, marginTop: 4, marginBottom: 6 },
  modalGallery: { gap: 8, paddingHorizontal: 14, paddingVertical: 2 },
  modalGalleryImg: { width: 140, height: 110, borderRadius: 10, backgroundColor: C.foam, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  modalSingleImgWrap: { marginHorizontal: -14, marginTop: 4, marginBottom: 6, paddingHorizontal: 14 },
  modalSingleImg: { width: '100%', height: 190, borderRadius: 10, backgroundColor: C.foam, borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  // MODAL same as home
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(14,31,16,0.62)', justifyContent: 'center', padding: 16 },
  modalBox: { backgroundColor: C.cream, borderRadius: 18, overflow: 'hidden', maxHeight: '84%', maxWidth: 520, alignSelf: 'center', width: '100%', borderWidth: 1, borderColor: 'rgba(30,64,37,0.08)' },
  modalHero: { height: 150, backgroundColor: C.forest, justifyContent: 'flex-end' },
  modalHeroBg: { backgroundColor: C.forest },
  modalHeroInitialWrap: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  modalHeroInitial: { color: 'rgba(212,237,204,0.22)', fontSize: 64, fontWeight: '800' },
  modalHeroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(14,31,16,0.28)' },
  modalHeroContent: { padding: 14 },
  modalBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginBottom: 6 },
  modalBadgeText: { color: C.foam, fontSize: 7.5, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600' },
  modalTitle: { color: C.white, fontSize: 19, fontWeight: '800', lineHeight: 21 },
  modalSci: { color: 'rgba(255,255,255,0.65)', fontStyle: 'italic', fontSize: 11, marginTop: 2 },
  modalClose: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  modalCloseText: { color: C.white, fontSize: 12, fontWeight: '700' },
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
