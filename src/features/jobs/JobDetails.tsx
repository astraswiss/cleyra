import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { DetailRow } from '@/components/DetailRow';
import { FormError } from '@/components/FormError';
import { GroupNote } from '@/components/GroupNote';
import { ListGroup } from '@/components/ListGroup';
import { ListRow } from '@/components/ListRow';
import { Section } from '@/components/Section';
import { contactLine } from '@/features/clients/draft';
import type { Job } from '@/features/jobs/api';
import { formatAddress } from '@/lib/address';
import { formatDate, formatTime, weekdayKey } from '@/lib/dates';
import { ValidationError } from '@/lib/errors';
import { openInMaps } from '@/lib/maps';
import { useAsyncAction } from '@/lib/useAsyncAction';

// Everything about one job. The address opens in the maps app.
export function JobDetails({ job }: { job: Job }) {
  const { t } = useTranslation();
  const address = formatAddress(job.client);
  const maps = useAsyncAction(
    useCallback(async () => {
      await openInMaps(address).catch(() => {
        throw new ValidationError('validation.mapsFailed');
      });
    }, [address]),
  );
  const contact = contactLine(job.client);
  const duration = job.duration_minutes;
  const durationText = duration
    ? [
        duration >= 60 ? t('jobs.hours', { value: Math.floor(duration / 60) }) : null,
        duration % 60 ? t('jobs.minutes', { value: duration % 60 }) : null,
      ]
        .filter(Boolean)
        .join(' ')
    : '–';

  return (
    <>
      <AppText variant="heading">{job.client.display_name}</AppText>
      {contact ? <AppText muted>{contact}</AppText> : null}
      <ListGroup>
        {address ? (
          <ListRow icon="map-pin" title={address} subtitle={t('jobs.openMaps')} onPress={() => maps.run()} />
        ) : null}
        <DetailRow
          icon="calendar"
          label={t('jobs.date')}
          value={`${t(`calendar.weekdays.${weekdayKey(job.date)}`)}, ${formatDate(job.date)}`}
        />
        <DetailRow
          icon="clock"
          label={t('jobs.time')}
          value={job.start_time ? formatTime(job.start_time) : t('jobs.noTime')}
        />
        <DetailRow icon="watch" label={t('jobs.durationLabel')} value={durationText} />
      </ListGroup>
      {address ? null : <AppText muted>{t('jobs.noAddress')}</AppText>}
      <FormError messageKey={maps.error} />
      {job.notes ? (
        <Section title={t('jobs.notes')}>
          <GroupNote text={job.notes} />
        </Section>
      ) : null}
    </>
  );
}
