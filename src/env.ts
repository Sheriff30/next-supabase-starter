// What the browser may know: the languages in the URL and the public settings (NEXT_PUBLIC_*, inlined at build).
import { z } from 'zod';

import type { KitLanguage } from '@contexts';

import { DEFAULT_LANGUAGE, type LanguageDirection, LANGUAGES } from '@constants';

export const LANGS: readonly KitLanguage[] = [LANGUAGES.EN, LANGUAGES.AR];

export const DEFAULT_LANG: KitLanguage = DEFAULT_LANGUAGE;

export const isLang = (value: string | undefined): value is KitLanguage => LANGS.includes(value as KitLanguage);

export const dirOf = (lang: KitLanguage): LanguageDirection => (lang === LANGUAGES.AR ? 'rtl' : 'ltr');

const required = (name: string) => z.string({ error: `${name} is missing. See .env.example.` });

/** Read when first needed, so a page that needs none of it (and `next build`) runs without. */
export const supabaseEnv = () =>
  z
    .object({ url: required('NEXT_PUBLIC_SUPABASE_URL').url(), key: required('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY').min(1) })
    .parse({ url: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined, key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || undefined });

export const clientEnv = z
  .object({ NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000') })
  .parse({ NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined });

/**
 * The session's cookies stay out of JavaScript's reach: the browser never talks to Supabase itself. An app that needs
 * Realtime in the browser turns `httpOnly` off here and adds `createBrowserClient` from `@supabase/ssr`.
 */
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  secure: clientEnv.NEXT_PUBLIC_SITE_URL.startsWith('https:'),
} as const;
