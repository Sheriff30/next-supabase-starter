'use client';

import { useState } from 'react';

import { useForm } from 'react-hook-form';

import { Alert, Button } from '@components/ui';

import { FormContainer, FormInput } from '@components/forms';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { authApi } from '@api/handlers/auth';
import { FULL_ROUTES_PATH } from '@routes';

type ResetForm = { password: string };

const MIN_PASSWORD = 8;

/** Where the link in the reset email leads, by way of app/auth/confirm. Saving signs in, and the frame goes on to the app. */
function ResetPasswordPage() {
  const { signIn } = useAuth();
  const { t } = useAppTranslation('auth');

  const form = useForm<ResetForm>({ defaultValues: { password: '' } });

  const [failed, setFailed] = useState(false);

  const handleSubmit = async ({ password }: ResetForm) => {
    setFailed(false);
    try {
      await signIn(await authApi.setPassword(password));
    } catch {
      setFailed(true);
    }
  };

  return (
    <section aria-labelledby="reset-title" className="flex w-full max-w-sm flex-col gap-6">
      <h1 id="reset-title" className="text-fg text-center text-xl font-semibold">
        {t('reset.title')}
      </h1>
      <Conditional.If condition={failed}>
        <Alert tone="danger">
          <Alert.Description>{t('reset.failed')}</Alert.Description>
        </Alert>
      </Conditional.If>
      <FormContainer formContext={form} noValidate className="flex flex-col gap-4" onSuccess={handleSubmit}>
        <FormInput<ResetForm>
          name="password"
          label={t('reset.password')}
          placeholder={t('signup.passwordHint')}
          type="password"
          autoComplete="new-password"
          dir="ltr"
          required
          rules={{ minLength: { value: MIN_PASSWORD, message: t('signup.passwordShort') }, required: t('signup.passwordShort') }}
        />
        <Button type="submit" loading={form.formState.isSubmitting}>
          {t('reset.submit')}
        </Button>
      </FormContainer>
      <KitLink
        href={FULL_ROUTES_PATH.AUTH.FORGOT_PASSWORD}
        className="focus-ring text-fg-muted self-center rounded-sm text-sm underline underline-offset-4"
      >
        {t('reset.again')}
      </KitLink>
    </section>
  );
}

export default ResetPasswordPage;
