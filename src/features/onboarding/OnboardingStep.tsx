import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { Screen } from '@/components/Screen';
import { StepProgress } from '@/components/StepProgress';
import type { MessageKey } from '@/lib/errors';
import { spacing } from '@/theme';

export const onboardingSteps = 3;

type OnboardingStepProps = {
  step: number;
  title: string;
  subtitle?: string;
  children: ReactNode;
  nextLabel?: string;
  onNext: () => void;
  busy?: boolean;
  error?: MessageKey | null;
};

// Shared layout of the onboarding questions: progress, one question, "Next" at the bottom.
export function OnboardingStep({ step, title, subtitle, children, nextLabel, onNext, busy, error }: OnboardingStepProps) {
  const { t } = useTranslation();

  return (
    <Screen>
      {router.canGoBack() ? (
        <View style={styles.back}>
          <Button label={t('common.back')} variant="text" onPress={() => router.back()} disabled={busy} />
        </View>
      ) : null}
      <StepProgress current={step} total={onboardingSteps} />
      <View style={styles.question}>
        <AppText variant="title">{title}</AppText>
        {subtitle ? <AppText muted>{subtitle}</AppText> : null}
      </View>
      {children}
      <View style={styles.footer}>
        <FormError messageKey={error ?? null} />
        <Button label={nextLabel ?? t('common.next')} onPress={onNext} busy={busy} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', marginLeft: -spacing.sm },
  question: { gap: spacing.sm, marginTop: spacing.md },
  footer: { marginTop: 'auto', paddingTop: spacing.lg, gap: spacing.sm },
});
