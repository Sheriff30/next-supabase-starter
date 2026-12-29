'use client';

import { useState } from 'react';

import { useForm } from 'react-hook-form';

import { Alert, Button } from '@components/ui';

import { FormContainer, FormInput } from '@components/forms';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { type AccountForCreateDto, authApi } from '@api/handlers/auth';
import { FULL_ROUTES_PATH } from '@routes';

import { emailRules } from './fields';
import { useNextParam } from './useNextParam';

const MIN_PASSWORD = 8;
const MAX_NAME = 60;

/** Creates an account. With email confirmation on, it says where the link went; otherwise it signs straight in. */
function SignUpPage() {
  const { signIn } = useAuth();
  const { t } = useAppTranslation('auth');
  const search = useNextParam();

  const form = useForm<AccountForCreateDto>({ defaultValues: { displayName: '', email: '', password: '' } });

  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async ({ displayName, email, password }: AccountForCreateDto) => {
    setFailure(null);
    try {
      const session = await authApi.signUp({ displayName: displayName.trim(), email: email.trim(), password });
      if (session) await signIn(session);
      else setSentTo(email.trim());
    } catch (error) {
      setFailure((error as { status?: number } | null)?.status === 422 ? t('signup.weak') : t('signup.failed'));
    }
  };

  return (
    <section aria-labelledby="signup-title" className="flex w-full max-w-sm flex-col gap-6">
      <header className="flex flex-col gap-1 text-center">
        <h1 id="signup-title" className="text-fg text-xl font-semibold">
          {t('signup.title')}
        </h1>
        <p className="text-fg-muted text-sm">{t('signup.subtitle')}</p>
      </header>

      <Conditional.If condition={!!failure}>
        <Alert tone="danger">
          <Alert.Description>{failure}</Alert.Description>
        </Alert>
      </Conditional.If>

      <Conditional>
        <Conditional.If condition={!!sentTo}>
          <Alert tone="success">
            <Alert.Description>{t('signup.confirm', { email: sentTo })}</Alert.Description>
          </Alert>
        </Conditional.If>
        <Conditional.Else>
          <FormContainer formContext={form} noValidate className="flex flex-col gap-4" onSuccess={handleSubmit}>
            <FormInput<AccountForCreateDto>
              name="displayName"
              label={t('signup.name')}
              placeholder={t('signup.namePlaceholder')}
              autoComplete="name"
              maxLength={MAX_NAME}
              required
              rules={{ validate: (value) => !!value.trim() || t('signup.nameRequired') }}
            />
            <FormInput<AccountForCreateDto>
              name="email"
              label={t('login.email')}
              type="email"
              autoComplete="email"
              dir="ltr"
              required
              rules={emailRules(t('login.emailInvalid'))}
            />
            <FormInput<AccountForCreateDto>
              name="password"
              label={t('signup.password')}
              placeholder={t('signup.passwordHint')}
              type="password"
              autoComplete="new-password"
              dir="ltr"
              required
              rules={{ minLength: { value: MIN_PASSWORD, message: t('signup.passwordShort') }, required: t('signup.passwordShort') }}
            />
            <Button type="submit" loading={form.formState.isSubmitting}>
              {t('signup.submit')}
            </Button>
          </FormContainer>
        </Conditional.Else>
      </Conditional>

      <p className="text-fg-muted text-center text-sm">
        {t('signup.haveAccount')}{' '}
        <KitLink
          href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${search}`}
          className="focus-ring text-fg rounded-sm font-medium underline underline-offset-4"
        >
          {t('signup.signIn')}
        </KitLink>
      </p>
    </section>
  );
}

export default SignUpPage;
