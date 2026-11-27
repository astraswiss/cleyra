import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { signUp } from '@/features/auth/api';
import { AuthForm } from '@/features/auth/AuthForm';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const [needsConfirmation, setNeedsConfirmation] = useState(false);

  // With a session the AuthGate moves the user to onboarding automatically.
  const register = useCallback(async (email: string, password: string) => {
    const result = await signUp(email, password);
    setNeedsConfirmation(result.needsConfirmation);
  }, []);

  return (
    <AuthForm
      mode="register"
      title={t('auth.registerTitle')}
      submitLabel={t('auth.registerButton')}
      onSubmit={register}
      notice={needsConfirmation ? t('auth.checkEmail') : null}
      switchText={t('auth.haveAccount')}
      switchLabel={t('auth.toLogin')}
      switchHref="/login"
    />
  );
}
