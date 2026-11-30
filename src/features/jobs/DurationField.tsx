import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { Chips } from '@/components/Chips';
import { TextField } from '@/components/TextField';
import { durationToText, parseDuration } from '@/lib/time';

const quickChoices = [60, 90, 120, 180, 240]; // minutes

// Duration in hours: type it ("2.5", "1:30") or tap a quick choice.
export function DurationField({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const { t } = useTranslation();

  return (
    <View>
      <TextField
        label={t('jobs.duration')}
        placeholder={t('jobs.durationPlaceholder')}
        value={value}
        onChangeText={onChange}
        keyboardType={'decimal-pad'}
        maxLength={5}
      />
      <Chips
        options={quickChoices.map((minutes) => ({
          value: minutes,
          label: t('jobs.hours', { value: durationToText(minutes) }),
        }))}
        selected={parseDuration(value) ?? null}
        onSelect={(minutes) => onChange(durationToText(minutes))}
      />
    </View>
  );
}
