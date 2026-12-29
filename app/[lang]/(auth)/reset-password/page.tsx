import type { Metadata } from 'next';

import { isLang } from '@env';
import ResetPasswordPage from '@pages/auth/ResetPasswordPage';
import { getT } from '@server/i18n';
import { pageMetadata } from '@server/seo';

import { AuthFrame } from '../auth-frame';
import { type AuthPageProps, readAuthPage } from '../auth-page';

export async function generateMetadata({ params }: Pick<AuthPageProps, 'params'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = await getT(lang, 'auth');
  return pageMetadata({ lang, path: '/reset-password', title: t('reset.title') });
}

export default async function Page(props: AuthPageProps) {
  const { redirectTo } = await readAuthPage(props);
  return (
    <AuthFrame redirectTo={redirectTo}>
      <ResetPasswordPage />
    </AuthFrame>
  );
}
