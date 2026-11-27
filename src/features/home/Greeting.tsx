import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { dayPeriod, zurichHour } from '@/lib/dates';

// "Buonasera, Mergim" / "Guten Abend, Mergim", based on the time in Switzerland.
export function Greeting({ fullName }: { fullName: string | null | undefined }) {
  const { t } = useTranslation();
  const greeting = t(`home.greeting.${dayPeriod(zurichHour())}`);
  const firstName = fullName?.trim().split(/\s+/)[0];

  return (
    <AppText variant="title">
      {firstName ? t('home.greetingWithName', { greeting, name: firstName }) : greeting}
    </AppText>
  );
}
