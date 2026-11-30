import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { addMonths, formatDate, monthKeys, monthWeeks, weekdayKeys, zurichDate } from '@/lib/dates';
import { colors, radius, spacing } from '@/theme';

type MonthGridProps = {
  /** First day of the month shown. */
  month: string;
  onMonthChange: (month: string) => void;
  selected: string;
  onSelect: (date: string) => void;
  /** Days with a grey background (calendar: days with jobs). */
  marked?: Set<string>;
};

// A month calendar to pick a date. Works the same on phone and web.
export function MonthGrid({ month, onMonthChange, selected, onSelect, marked }: MonthGridProps) {
  const { t } = useTranslation();
  const today = zurichDate();
  const monthName = t(`calendar.months.${monthKeys[Number(month.slice(5, 7)) - 1]}`);

  const arrow = (icon: 'chevron-left' | 'chevron-right', label: string, step: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => onMonthChange(addMonths(month, step))}
      style={styles.arrow}
    >
      <Icon name={icon} />
    </Pressable>
  );

  return (
    <View style={styles.box}>
      <View style={styles.header}>
        {arrow('chevron-left', t('calendar.previousMonth'), -1)}
        <AppText style={styles.month}>{`${monthName} ${month.slice(0, 4)}`}</AppText>
        {arrow('chevron-right', t('calendar.nextMonth'), 1)}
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
          {week.map((date, column) => {
            if (!date) return <View key={`empty-${column}`} style={styles.day} />;
            const active = date === selected;
            const busy = marked?.has(date);
            return (
              <Pressable
                key={date}
                accessibilityRole="button"
                accessibilityLabel={busy ? `${formatDate(date)}, ${t('calendar.hasJobs')}` : formatDate(date)}
                accessibilityState={{ selected: active }}
                aria-selected={active} // web ignores accessibilityState
                onPress={() => onSelect(date)}
                style={styles.day}
              >
                <View
                  style={[
                    styles.circle,
                    busy && styles.busy,
                    date === today && styles.today,
                    active && styles.selected,
                  ]}
                >
                  <AppText style={[busy && styles.busyText, active && styles.selectedText]}>
                    {Number(date.slice(8))}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  month: { fontWeight: '600' },
  week: { flexDirection: 'row', marginTop: spacing.sm },
  weekday: { flex: 1, textAlign: 'center' },
  day: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  busy: { backgroundColor: colors.surfaceActive }, // day with jobs
  busyText: { fontWeight: '700' },
  today: { borderColor: colors.accent },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  selectedText: { color: colors.onAccent, fontWeight: '700' },
});
