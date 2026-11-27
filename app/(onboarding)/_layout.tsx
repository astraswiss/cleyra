import { Stack } from 'expo-router';

import { AuthGate } from '@/features/auth/AuthGate';
import { OnboardingDraftProvider } from '@/features/onboarding/OnboardingDraft';

export default function OnboardingLayout() {
  return (
    <AuthGate area="onboarding">
      <OnboardingDraftProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="name" />
          <Stack.Screen name="company" />
          <Stack.Screen name="language" />
          <Stack.Screen name="done" options={{ gestureEnabled: false }} />
        </Stack>
      </OnboardingDraftProvider>
    </AuthGate>
  );
}
