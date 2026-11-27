import { Stack } from 'expo-router';

import { AuthGate } from '@/features/auth/AuthGate';

// The drawer navigation replaces this Stack in step 4.
export default function AppLayout() {
  return (
    <AuthGate area="app">
      <Stack screenOptions={{ headerShown: false }} />
    </AuthGate>
  );
}
