import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AskBar } from '@/components/AskBar';
import { AvatarButton } from '@/components/AvatarButton';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormError } from '@/components/FormError';
import { LoadingView } from '@/components/LoadingView';
import { MenuButton } from '@/components/MenuButton';
import { Screen } from '@/components/Screen';
import { useCompanyId, useSignedIn } from '@/features/auth/AuthProvider';
import { DayCard } from '@/features/home/DayCard';
import { Greeting } from '@/features/home/Greeting';
import { useHomeData } from '@/features/home/useHomeData';

// Chat-style home: greeting, today and tomorrow as "messages", assistant bar at the bottom.
export default function HomeScreen() {
  const { t } = useTranslation();
  const { profile } = useSignedIn();
  const { data, error, loading, reload } = useHomeData(useCompanyId());

  const header = (
    <View style={styles.header}>
      <View>
        <MenuButton />
      </View>
      <AvatarButton
        name={profile?.full_name}
        label={t('nav.settings')}
        onPress={() => router.navigate('/settings')}
      />
    </View>
  );
  const footer = (
    <>
      <Button label={t('home.newJob')} onPress={() => router.push('/jobs/new')} />
      <AskBar />
    </>
  );

  return (
    <Screen header={header} footer={footer}>
      <Greeting fullName={profile?.full_name} />
      {error ? (
        <>
          <FormError messageKey={error} />
          <Button label={t('common.retry')} variant="secondary" onPress={reload} busy={loading} />
        </>
      ) : null}
      {!data && loading ? <LoadingView /> : null}
      {data && !data.hasClients ? (
        <Card title={t('home.firstClientTitle')} text={t('home.firstClientText')}>
          <Button
            label={t('home.goToClients')}
            variant="secondary"
            onPress={() => router.navigate('/clients')}
          />
        </Card>
      ) : null}
      {data ? (
        <>
          <DayCard {...data.today} title={t('home.today')} emptyText={t('home.noJobsToday')} />
          <DayCard {...data.tomorrow} title={t('home.tomorrow')} emptyText={t('home.noJobsTomorrow')} />
        </>
      ) : null}
      <Button
        label={t('home.openCalendar')}
        variant="secondary"
        onPress={() => router.navigate('/calendar')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
