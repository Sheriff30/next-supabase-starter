import type { Metadata } from 'next';

import { isLang } from '@env';
import SignUpPage from '@pages/auth/SignUpPage';
import { getT } from '@server/i18n';
import { pageMetadata } from '@server/seo';

import { AuthFrame } from '../auth-frame';
import { type AuthPageProps, readAuthPage } from '../auth-page';

export async function generateMetadata({ params }: Pick<AuthPageProps, 'params'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = await getT(lang, 'auth');
  return pageMetadata({ lang, path: '/sign-up', title: t('signup.title'), description: t('signup.subtitle') });
}

export default async function Page(props: AuthPageProps) {
  const { redirectTo } = await readAuthPage(props);
  return (
    <AuthFrame redirectTo={redirectTo}>
      <SignUpPage />
    </AuthFrame>
  );
}
