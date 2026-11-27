import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { addMonths, formatDate, monthKeys, monthWeeks, startOfMonth, weekdayKeys, zurichDate } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme';

type MonthGridProps = {
  selected: string;
  onSelect: (date: string) => void;
};

// A month calendar to pick a date. Works the same on phone and web.
export function MonthGrid({ selected, onSelect }: MonthGridProps) {
  const { t } = useTranslation();
  const [month, setMonth] = useState(() => startOfMonth(selected));
  const today = zurichDate();
  const monthName = t(`calendar.months.${monthKeys[Number(month.slice(5, 7)) - 1]}`);

  const arrow = (symbol: string, label: string, step: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => setMonth(addMonths(month, step))}
      style={styles.arrow}
    >
      <AppText variant="heading">{symbol}</AppText>
    </Pressable>
  );

  return (
    <View>
      <View style={styles.header}>
        {arrow('‹', t('calendar.previousMonth'), -1)}
        <AppText style={styles.month}>{`${monthName} ${month.slice(0, 4)}`}</AppText>
        {arrow('›', t('calendar.nextMonth'), 1)}
      </View>
      <View style={styles.week}>
        {weekdayKeys.map((day) => (
          <AppText key={day} variant="caption" muted style={styles.weekday}>
            {t(`calendar.weekdaysShort.${day}`)}
          </AppText>
        ))}
      </View>
      {monthWeeks(month).map((week, index) => (
        <View key={index} style={styles.week}>
          {week.map((date, column) =>
            date ? (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={formatDate(date)}
                accessibilityState={{ selected: date === selected }}
                onPress={() => onSelect(date)}
                style={[styles.day, date === today && styles.today, date === selected && styles.selected]}
              >
                <AppText style={date === selected && styles.selectedText}>{Number(date.slice(8))}</AppText>
              </Pressable>
            ) : (
              <View key={`empty-${column}`} style={styles.day} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: { fontWeight: '600' },
  week: { flexDirection: 'row', marginTop: spacing.xs },
  weekday: { flex: 1, textAlign: 'center' },
  day: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  today: { borderColor: colors.accent },
  selected: { backgroundColor: colors.accent },
  selectedText: { color: colors.onAccent, fontWeight: '700' },
});
