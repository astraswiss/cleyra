import type { Href } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Icon } from '@/components/Icon';
import { RoundButton } from '@/components/RoundButton';
import { goBackOr } from '@/lib/navigation';

// Top-left "back" of detail screens. `fallback` is used if the screen was opened directly (web link).
export function BackButton({ fallback = '/' }: { fallback?: Href }) {
  const { t } = useTranslation();

  return (
    <RoundButton label={t('common.back')} onPress={() => goBackOr(fallback)}>
      <Icon name="chevron-left" size={24} />
    </RoundButton>
  );
}
