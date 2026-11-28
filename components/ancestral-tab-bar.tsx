import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Animated } from 'react-native';
import AnimatedRN, { FadeInUp, ZoomIn } from 'react-native-reanimated';

import { useTabBarVisible } from '@/lib/tabbar-visibility';

type TabBarComponentProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: any }>;
  navigation: { navigate: (name: string) => void };
};

const TOP = 0;
const CIRCLE_R = 23;
const ACCENT = '#ffffff';
const INK = '#0e1f10';
const INACTIVE = 'rgba(255,255,255,0.55)';

export function AncestralTabBar({ state, descriptors, navigation }: TabBarComponentProps) {
  const visible = useTabBarVisible();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const itemW = width / state.routes.length;
  const barH = 58 + insets.bottom;

  const initial = state.index * itemW + itemW / 2;
  const [cxPx, setCxPx] = useState(initial);
  const [scale, setScale] = useState(1);
  const [anim] = useState(() => new Animated.Value(initial));
  const [bounce] = useState(() => new Animated.Value(1));
  const [hopY, setHopY] = useState(0);
  const [hop] = useState(() => new Animated.Value(0));
  const [ring, setRing] = useState(0);
  const [ringAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const target = state.index * itemW + itemW / 2;
    const sub = anim.addListener(({ value }) => setCxPx(value));
    const sub2 = hop.addListener(({ value }) => setHopY(value));
    const sub3 = bounce.addListener(({ value }) => setScale(value));
    const sub4 = ringAnim.addListener(({ value }) => setRing(value));
    Animated.spring(anim, { toValue: target, useNativeDriver: false, damping: 22, stiffness: 110 }).start();
    bounce.setValue(0.85);
    Animated.spring(bounce, { toValue: 1, useNativeDriver: false, damping: 16, stiffness: 140 }).start();
    hop.setValue(7);
    Animated.spring(hop, { toValue: 0, useNativeDriver: false, damping: 14, stiffness: 120 }).start();
    ringAnim.setValue(1);
    Animated.timing(ringAnim, { toValue: 0, duration: 800, useNativeDriver: false }).start();
    return () => {
      anim.removeListener(sub);
      hop.removeListener(sub2);
      bounce.removeListener(sub3);
      ringAnim.removeListener(sub4);
    };
  }, [state.index, itemW, anim, bounce, hop, ringAnim]);

  if (!visible) return null;

  const activeRoute = state.routes[state.index];
  const activeOptions = activeRoute ? descriptors[activeRoute.key]?.options : undefined;

  return (
    <AnimatedRN.View entering={FadeInUp.duration(420).springify().damping(18).stiffness(120)} style={[styles.wrap, { height: barH }]}>
      {/* aro expansivo al cambiar de pestaña */}
      <View
        style={[
          styles.ring,
          {
            transform: [{ translateX: cxPx - CIRCLE_R }, { translateY: hopY }, { scale: 1 + (1 - ring) * 0.7 }],
            opacity: ring * 0.5,
          },
        ]}
        pointerEvents="none"
      />

      {/* círculo blanco flotante con el icono activo */}
      <View style={[styles.circle, { transform: [{ translateX: cxPx - CIRCLE_R }, { translateY: hopY }, { scale }] }]} pointerEvents="none">
        <AnimatedRN.View key={state.index} entering={ZoomIn.duration(320).springify().damping(16).stiffness(140)}>
          {activeOptions?.tabBarIcon?.({ color: INK, focused: true })}
        </AnimatedRN.View>
      </View>

      <View style={[styles.row, { height: 58 }]}>
        {state.routes.map((route, i) => {
          const { options } = descriptors[route.key];
          const focused = state.index === i;
          const label = options.title ?? route.name;
          return (
            <Pressable
              key={route.key}
              style={({ pressed }) => [styles.item, { width: itemW, transform: [{ scale: pressed ? 0.88 : 1 }], opacity: pressed ? 0.7 : 1 }]}
              onPress={() => {
                Haptics.selectionAsync();
                navigation.navigate(route.name);
              }}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}>
              {focused ? (
                <View style={styles.iconSlot} />
              ) : (
                <>
                  <View style={styles.iconSlot}>{options.tabBarIcon?.({ color: INACTIVE, focused: false })}</View>
                  <Text style={[styles.label, { color: INACTIVE }]} numberOfLines={1}>
                    {label}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </AnimatedRN.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: '#1e4025',
    overflow: 'visible',
    borderTopWidth: 1,
    borderTopColor: 'rgba(157,201,160,0.18)',
  },
  ring: {
    position: 'absolute',
    top: 2,
    left: 0,
    width: CIRCLE_R * 2,
    height: CIRCLE_R * 2,
    borderRadius: CIRCLE_R,
    borderWidth: 2,
    borderColor: '#9dc9a0',
    zIndex: 1,
  },
  circle: {
    position: 'absolute',
    top: 2,
    left: 0,
    width: CIRCLE_R * 2,
    height: CIRCLE_R * 2,
    borderRadius: CIRCLE_R,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    borderWidth: 1.5,
    borderColor: 'rgba(46,107,56,0.2)',
    shadowColor: '#0e1f10',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  row: { flexDirection: 'row', marginTop: TOP },
  item: { alignItems: 'center', paddingTop: 14, gap: 4 },
  iconSlot: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 8, letterSpacing: 0.5, fontWeight: '600', textTransform: 'uppercase' },
});
