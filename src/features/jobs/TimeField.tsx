import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { Chips } from '@/components/Chips';
import { TextField } from '@/components/TextField';
import { parseTime } from '@/lib/time';

const quickChoices = ['07:00', '13:00', '18:00']; // morning, afternoon, evening

// Start time: type it ("830") or tap a quick choice. May be left empty.
export function TimeField({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const { t } = useTranslation();

  return (
    <View>
      <TextField
        label={t('jobs.startTime')}
        placeholder={t('jobs.timePlaceholder')}
        value={value}
        onChangeText={onChange}
        // "830" becomes "08:30" when leaving the field.
        onBlur={() => onChange(parseTime(value) ?? value)}
        keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'numeric'}
        maxLength={5}
      />
      <Chips
        options={quickChoices.map((time) => ({ value: time, label: time }))}
        selected={parseTime(value) ?? null}
        onSelect={onChange}
      />
    </View>
  );
}
