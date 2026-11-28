import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const C = {
  deep: '#152918',
  moss: '#2e6b38',
  sage: '#5a9e62',
  mist: '#9dc9a0',
  gold: '#b8922a',
  white: '#ffffff',
};

export function VoiceFab({ voiceMode, onToggle }: { voiceMode: boolean; onToggle: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const slide = useSharedValue(0);
  const pulse = useSharedValue(1);

  useEffect(() => {
    slide.value = withSpring(revealed ? 1 : 0, { damping: 20, stiffness: 110 });
  }, [revealed]);

  useEffect(() => {
    pulse.value = withSequence(withTiming(1.2, { duration: 180 }), withSpring(1, { damping: 14 }));
  }, [voiceMode]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - slide.value) * 150 }, { scale: 0.85 + slide.value * 0.15 }],
    opacity: slide.value,
  }));
  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <>
      {/* Pestaña plegada al borde derecho */}
      {!revealed && (
        <Animated.View style={styles.tab}>
          <Pressable
            onPress={() => setRevealed(true)}
            style={[styles.tabPress, voiceMode && styles.tabPressActive]}
            accessibilityRole="button"
            accessibilityLabel="Mostrar botón de voz"
            hitSlop={10}>
            <Text style={styles.tabGlyph}>{voiceMode ? '🔊' : '👂'}</Text>
          </Pressable>
        </Animated.View>
      )}

      {revealed && (
        <Animated.View style={[styles.fab, voiceMode && styles.fabActive, pillStyle]}>
          <Pressable
            onPress={onToggle}
            style={styles.fabInner}
            accessibilityRole="button"
            accessibilityLabel={voiceMode ? 'Desactivar modo lectura en voz alta' : 'Activar modo lectura en voz alta'}
            accessibilityState={{ selected: voiceMode }}>
            <Animated.Text style={[styles.fabIcon, iconStyle]}>{voiceMode ? '🔊' : '🔇'}</Animated.Text>
            <Text style={styles.fabText}>{voiceMode ? 'Voz ON' : 'Voz OFF'}</Text>
          </Pressable>
          <Pressable
            onPress={() => setRevealed(false)}
            style={styles.fabClose}
            accessibilityRole="button"
            accessibilityLabel="Ocultar botón de voz"
            hitSlop={8}>
            <Text style={styles.fabCloseText}>✕</Text>
          </Pressable>
        </Animated.View>
      )}
    </>
  );
}

export function VoiceBlock({
  id,
  text,
  voiceMode,
  speakingKey,
  onSpeak,
  children,
}: {
  id: string;
  text: string;
  voiceMode: boolean;
  speakingKey: string | null;
  onSpeak: (id: string, text: string, force?: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={() => onSpeak(id, text)}
      disabled={!voiceMode}
      accessibilityRole="button"
      accessibilityLabel={voiceMode ? `Leer: ${text}` : undefined}
      accessibilityHint={voiceMode ? 'Toca dos veces para escuchar este texto' : undefined}
      style={voiceMode ? [styles.block, speakingKey === id && styles.blockActive] : undefined}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    position: 'absolute',
    bottom: 120,
    right: 0,
  },
  tabPress: {
    backgroundColor: C.deep,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: 'rgba(157,201,160,0.35)',
    paddingVertical: 12,
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  tabPressActive: { backgroundColor: C.moss, borderColor: C.mist },
  tabGlyph: { fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: 120,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.deep,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(157,201,160,0.35)',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  fabActive: { backgroundColor: C.moss, borderColor: C.mist },
  fabInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fabIcon: { fontSize: 16 },
  fabText: { color: C.white, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  fabClose: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabCloseText: { color: C.white, fontSize: 10, fontWeight: '700' },
  block: { borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.sage, padding: 2 },
  blockActive: { borderColor: C.gold, backgroundColor: 'rgba(184,146,42,0.08)' },
});
