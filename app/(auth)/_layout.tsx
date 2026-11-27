import { Stack } from 'expo-router';

import { AuthGate } from '@/features/auth/AuthGate';

export default function AuthLayout() {
  return (
    <AuthGate area="auth">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack>
    </AuthGate>
  );
}
