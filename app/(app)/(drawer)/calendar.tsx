import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FloatingAction } from '@/components/FloatingAction';
import { FormError } from '@/components/FormError';
import { GroupNote } from '@/components/GroupNote';
import { LoadingView } from '@/components/LoadingView';
import { MenuButton } from '@/components/MenuButton';
import { MonthGrid } from '@/components/MonthGrid';
import { RoundButton } from '@/components/RoundButton';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { TopBar } from '@/components/TopBar';
import { useCompanyId } from '@/features/auth/AuthProvider';
import { useCalendar } from '@/features/calendar/useCalendar';
import { JobList } from '@/features/jobs/JobList';
import { formatDate, weekdayKey } from '@/lib/dates';
import { spacing } from '@/theme';

// Month calendar: days with jobs have a grey circle; the jobs of the chosen day are listed below.
export default function CalendarScreen() {
  const { t } = useTranslation();
  const { date, setDate, month, showMonth, today, marked, jobs, error, loading, reload } =
    useCalendar(useCompanyId());
  const dayJobs = jobs?.filter((job) => job.date === date);

  const header = (
    <TopBar
      title={t('nav.calendar')}
      sides="text"
      left={<MenuButton />}
      right={
        <RoundButton label={t('home.today')} disabled={date === today} onPress={() => setDate(today)}>
          <AppText variant="caption" style={styles.today}>
            {t('home.today')}
          </AppText>
        </RoundButton>
      }
    />
  );
  const footer = (
    <FloatingAction
      label={t('home.newJob')}
      onPress={() => router.push({ pathname: '/jobs/new', params: { date } })}
    />
  );

  return (
    <Screen header={header} footer={footer}>
      <MonthGrid
        month={month}
        onMonthChange={showMonth}
        selected={date}
        onSelect={setDate}
        marked={marked}
      />
      <Section title={`${t(`calendar.weekdays.${weekdayKey(date)}`)}, ${formatDate(date)}`}>
        {error ? (
          <>
            <FormError messageKey={error} />
            <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
          </>
        ) : null}
        {!jobs && loading ? <LoadingView /> : null}
        {dayJobs?.length === 0 ? <GroupNote muted text={t('calendar.noJobsDay')} /> : null}
        {dayJobs ? <JobList jobs={dayJobs} /> : null}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  today: { fontWeight: '600', paddingHorizontal: spacing.sm },
});
