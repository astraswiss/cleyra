import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/features/auth/AuthProvider';
import { useOnboardingDraft } from '@/features/onboarding/OnboardingDraft';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { spacing } from '@/theme';

export default function DoneScreen() {
  const { t } = useTranslation();
  const { refresh } = useAuth();
  const { draft } = useOnboardingDraft();
  // Reloading the account finds the new membership; AuthGate then opens the home.
  const goHome = useAsyncAction(refresh);

  return (
    <Screen narrow>
      <View style={styles.center}>
        <AppText variant="title" style={styles.text}>{t('onboarding.doneTitle')}</AppText>
        <AppText muted style={styles.text}>{t('onboarding.doneText', { company: draft.companyName.trim() })}</AppText>
      </View>
      <FormError messageKey={goHome.error} />
      <Button label={t('onboarding.goHome')} onPress={goHome.run} busy={goHome.busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', gap: spacing.sm },
  text: { textAlign: 'center' },
});
