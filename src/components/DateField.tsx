import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Chips } from '@/components/Chips';
import { MonthGrid } from '@/components/MonthGrid';
import { SelectField } from '@/components/SelectField';
import { Sheet } from '@/components/Sheet';
import { addDays, formatDate, startOfMonth, weekdayKey, zurichDate } from '@/lib/dates';

type DateFieldProps = {
  label: string;
  value: string;
  onChange: (date: string) => void;
};

// Shows a date ("Ven 27.11.2026") and opens a calendar to change it.
export function DateField({ label, value, onChange }: DateFieldProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => startOfMonth(value));
  const today = zurichDate();
  const choose = (date: string) => {
    onChange(date);
    setOpen(false);
  };
  // The calendar always opens on the month of the current value.
  const show = () => {
    setMonth(startOfMonth(value));
    setOpen(true);
  };

  return (
    <>
      <SelectField
        label={label}
        value={`${t(`calendar.weekdaysShort.${weekdayKey(value)}`)} ${formatDate(value)}`}
        onPress={show}
      />
      <Sheet visible={open} title={label} onClose={() => setOpen(false)}>
        <Chips
          options={[
            { value: today, label: t('home.today') },
            { value: addDays(today, 1), label: t('home.tomorrow') },
          ]}
          selected={value}
          onSelect={choose}
        />
        <MonthGrid month={month} onMonthChange={setMonth} selected={value} onSelect={choose} />
      </Sheet>
    </>
  );
}
