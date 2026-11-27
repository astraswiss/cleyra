import { Stack } from 'expo-router';

import { AuthGate } from '@/features/auth/AuthGate';

// The drawer holds the main sections. Detail screens (steps 6-7) go next to it
// in this Stack, so they get "back" navigation.
export default function AppLayout() {
  return (
    <AuthGate area="app">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(drawer)" />
      </Stack>
    </AuthGate>
  );
}
