import { useTranslation } from 'react-i18next';

import { signIn } from '@/features/auth/api';
import { AuthForm } from '@/features/auth/AuthForm';

export default function LoginScreen() {
  const { t } = useTranslation();

  return (
    <AuthForm
      mode="login"
      title={t('auth.loginTitle')}
      submitLabel={t('auth.loginButton')}
      onSubmit={signIn}
      switchText={t('auth.noAccount')}
      switchLabel={t('auth.toRegister')}
      switchHref="/register"
    />
  );
}
