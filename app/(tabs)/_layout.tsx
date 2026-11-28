import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { AncestralTabBar } from '@/components/ancestral-tab-bar';

// Paleta Ancestral — tonos verdes (mismo :root del html)
const TAB = {
  bg: '#0e1f10',
  active: '#9dc9a0', // mist
  inactive: 'rgba(255,255,255,0.45)',
};

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <AncestralTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: TAB.active,
        tabBarInactiveTintColor: TAB.inactive,
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="house.fill" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="paperplane.fill" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="bubble.left.and.text.bubble.right.fill" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="juegos"
        options={{
          title: 'Juegos',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="gamecontroller.fill" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="camera"
        options={{
          title: 'Cámara',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="camera.fill" color={String(color)} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={22} name="gearshape.fill" color={String(color)} />
          ),
        }}
      />
    </Tabs>
  );
}
