import { useRef, useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const C = {
  ink: '#0e1f10',
  deep: '#152918',
  forest: '#1e4025',
  moss: '#2e6b38',
  sage: '#5a9e62',
  mist: '#9dc9a0',
  foam: '#d4edcc',
  cream: '#f8f4ec',
  white: '#ffffff',
};

const STEPS = [
  {
    emoji: '🌿',
    title: 'Explora tus plantas',
    desc: 'En Explorar encontrarás toda la base de plantas medicinales del Pacífico colombiano. Busca por nombre, síntoma o categoría.',
  },
  {
    emoji: '📷',
    title: 'Escanea con la cámara',
    desc: 'Apunta la cámara a una planta y Ancestral te ayudará a identificarla con su nombre, usos y preparación.',
  },
  {
    emoji: '💬',
    title: 'Pregunta al guía ancestral',
    desc: 'En el Chat puedes preguntar por síntomas, remedios tradicionales e infusiones. Recuerda que no reemplaza al médico.',
  },
  {
    emoji: '🔊',
    title: 'Modo voz',
    desc: 'Activa el botón de Voz en cualquier pantalla para que tocar un texto lo lea en voz alta. También tienes juegos y notas personales.',
  },
];

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { width } = Dimensions.get('window');
  const [idx, setIdx] = useState(0);
  const ref = useRef<ScrollView>(null);
  const last = idx === STEPS.length - 1;

  const go = (i: number) => {
    ref.current?.scrollTo({ x: i * width, animated: true });
    setIdx(i);
  };

  return (
    <View style={styles.overlay}>
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setIdx(Math.round(e.nativeEvent.contentOffset.x / width))}>
        {STEPS.map((s) => (
          <View key={s.title} style={[styles.page, { width }]}>
            <Text style={styles.emoji}>{s.emoji}</Text>
            <Text style={styles.title}>{s.title}</Text>
            <Text style={styles.desc}>{s.desc}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View key={i} style={[styles.dot, i === idx && styles.dotActive]} />
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable onPress={onDone} style={styles.skip} accessibilityRole="button" accessibilityLabel="Saltar tutorial">
          <Text style={styles.skipText}>Saltar</Text>
        </Pressable>
        <Pressable
          onPress={() => (last ? onDone() : go(idx + 1))}
          style={styles.next}
          accessibilityRole="button"
          accessibilityLabel={last ? 'Comenzar' : 'Siguiente'}>
          <Text style={styles.nextText}>{last ? 'Comenzar' : 'Siguiente'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: C.ink, zIndex: 20, justifyContent: 'center' },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, gap: 14 },
  emoji: { fontSize: 56 },
  title: { color: C.white, fontSize: 24, fontWeight: '700', textAlign: 'center' },
  desc: { color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 21, textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 24 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(157,201,160,0.3)' },
  dotActive: { backgroundColor: C.mist, width: 22 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 28, marginTop: 32, marginBottom: 40 },
  skip: { padding: 12 },
  skipText: { color: 'rgba(255,255,255,0.5)', fontSize: 13, letterSpacing: 1 },
  next: { backgroundColor: C.forest, paddingHorizontal: 28, paddingVertical: 13, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(157,201,160,0.3)' },
  nextText: { color: C.white, fontSize: 13, fontWeight: '700', letterSpacing: 1 },
});
