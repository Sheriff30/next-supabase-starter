// What both sign-in pages read on the server: the language, and where to go after signing in.
import 'server-only';

import { notFound } from 'next/navigation';

import type { KitLanguage } from '@contexts';

import { isLang } from '@env';
import { stripLang } from '@routes/paths';

import { acceptNext } from './redirect';

export type AuthPageProps = { params: Promise<{ lang: string }>; searchParams: Promise<{ next?: string | string[]; expired?: string }> };

export async function readAuthPage({ params, searchParams }: AuthPageProps): Promise<{ lang: KitLanguage; redirectTo: string }> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { next } = await searchParams;
  return { lang, redirectTo: stripLang(acceptNext(typeof next === 'string' ? next : null, lang)) };
}
