import { Stack } from 'expo-router';

export default function JuegosLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: '#f0f7e6' },
      }}
    />
  );
}
