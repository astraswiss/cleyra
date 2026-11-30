import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AddressFields } from '@/components/AddressFields';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { ListGroup } from '@/components/ListGroup';
import { Section } from '@/components/Section';
import { TextField } from '@/components/TextField';
import { useAuth, useSignedIn } from '@/features/auth/AuthProvider';
import { updateCompany } from '@/features/company/api';
import { updateProfile } from '@/features/profile/api';
import { toDraft, toValues, type SettingsDraft } from '@/features/settings/draft';
import { useAsyncAction } from '@/lib/useAsyncAction';

type SettingsFormProps = {
  companyId: string;
  initial: SettingsDraft;
};

// Company name and address, and the owner's name, saved together.
export function SettingsForm({ companyId, initial }: SettingsFormProps) {
  const { t } = useTranslation();
  const { userId } = useSignedIn();
  const { refresh } = useAuth();
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(false);
  const update = (changes: Partial<SettingsDraft>) => {
    setSaved(false);
    setDraft((current) => ({ ...current, ...changes }));
  };

  const save = useAsyncAction(
    useCallback(async () => {
      setSaved(false);
      const { company, fullName } = toValues(draft);
      await updateCompany(companyId, company);
      await updateProfile(userId, { full_name: fullName });
      setDraft(toDraft(company, fullName)); // show the cleaned values
      setSaved(true);
      // Updates the greeting in the background; the data is saved even if this reload fails.
      refresh().catch(() => {});
    }, [draft, companyId, userId, refresh]),
  );

  return (
    <>
      <Section title={t('settings.company')}>
        <ListGroup>
          <TextField
            label={t('onboarding.companyName')}
            value={draft.name}
            onChangeText={(name) => update({ name })}
            maxLength={200}
          />
          <AddressFields value={draft} onChange={update} />
        </ListGroup>
      </Section>
      <Section title={t('settings.profile')}>
        <ListGroup>
          <TextField
            label={t('onboarding.nameLabel')}
            value={draft.fullName}
            onChangeText={(fullName) => update({ fullName })}
            autoComplete="name"
            autoCapitalize="words"
            maxLength={200}
          />
        </ListGroup>
      </Section>
      <FormError messageKey={save.error} />
      {saved ? (
        <AppText accessibilityRole="alert" variant="caption" muted>
          {t('settings.saved')}
        </AppText>
      ) : null}
      <Button label={t('common.save')} onPress={() => save.run()} busy={save.busy} />
    </>
  );
}
