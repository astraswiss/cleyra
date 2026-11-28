import '@/lib/i18n';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';

import { AuthProvider } from '@/features/auth/AuthProvider';
import { colors } from '@/theme';

export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';

// Who may see which group (auth / onboarding / app) is decided by AuthGate
// inside each group's _layout.tsx.
export default function RootLayout() {
  const { t } = useTranslation();

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          title: t('app.name'),
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
    </AuthProvider>
  );
}
