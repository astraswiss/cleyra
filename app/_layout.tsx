import '@/lib/i18n';

import { SourceSerif4_400Regular } from '@expo-google-fonts/source-serif-4/400Regular';
import Feather from '@expo/vector-icons/Feather';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';

import { AuthProvider } from '@/features/auth/AuthProvider';
import { colors, serifFont } from '@/theme';

export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';

// Who may see which group (auth / onboarding / app) is decided by AuthGate
// inside each group's _layout.tsx.
export default function RootLayout() {
  const { t } = useTranslation();
  const [fontsLoaded, fontsError] = useFonts({
    [serifFont]: SourceSerif4_400Regular,
    ...Feather.font,
  });
  // A moment of blank screen; if the font cannot load, the system font is used.
  if (!fontsLoaded && !fontsError) return null;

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
