import { router, type Href } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FormError } from '@/components/FormError';
import { ListGroup } from '@/components/ListGroup';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { useAsyncAction } from '@/lib/useAsyncAction';
import { colors, radius, spacing } from '@/theme';

type AuthFormProps = {
  mode: 'login' | 'register';
  title: string;
  submitLabel: string;
  onSubmit: (email: string, password: string) => Promise<void>;
  notice?: string | null;
  switchText: string;
  switchLabel: string;
  switchHref: Href;
};

// Email + password form shared by the login and register screens.
export function AuthForm({ mode, title, submitLabel, onSubmit, notice, switchText, switchLabel, switchHref }: AuthFormProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = useAsyncAction(useCallback(() => onSubmit(email, password), [onSubmit, email, password]));

  return (
    <Screen narrow>
      <View style={styles.header}>
        <AppText variant="caption" muted style={styles.brand}>
          {t('app.name')}
        </AppText>
        <AppText variant="title">{title}</AppText>
        <AppText muted>{t('app.tagline')}</AppText>
      </View>
      {notice ? <AppText style={styles.notice}>{notice}</AppText> : null}
      <ListGroup>
        <TextField
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label={t('auth.password')}
          hint={mode === 'register' ? t('auth.passwordHint') : undefined}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          textContentType={mode === 'login' ? 'password' : 'newPassword'}
          returnKeyType="go"
          onSubmitEditing={() => submit.run()}
        />
      </ListGroup>
      <FormError messageKey={submit.error} />
      <Button label={submitLabel} onPress={() => submit.run()} busy={submit.busy} />
      <View style={styles.switch}>
        <AppText muted>{switchText}</AppText>
        <Button label={switchLabel} variant="text" onPress={() => router.replace(switchHref)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing.md },
  brand: { fontWeight: '700', color: colors.text, letterSpacing: 0.5 },
  notice: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  switch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' },
});
