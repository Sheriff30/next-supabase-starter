// The signed-in person, on the server. The proxy and the (app) layout send signed-out visitors to sign in; they are not
// authorization: route handlers and server actions call getServerSession() themselves, and Row Level Security has the
// last word.
import 'server-only';

import { cache } from 'react';
import { redirect } from 'next/navigation';

import type { KitLanguage, Session } from '@contexts';

import { createServerSupabase } from './supabase';

type Claims = { sub: string; email?: string; user_metadata?: { display_name?: unknown } };

/** The kit's session from Supabase's verified claims: the user only. Tokens stay in Supabase's own cookies. */
export const toSession = ({ sub, email = '', user_metadata }: Claims): Session => ({
  token: '',
  user: { userId: sub, email, name: typeof user_metadata?.display_name === 'string' ? user_metadata.display_name : '' },
});

/** This request's session, or null (checked once per request). `getClaims` verifies the token; `getSession` would not. */
export const getServerSession = cache(async (): Promise<Session | null> => {
  const { data } = await (await createServerSupabase()).auth.getClaims();
  return data ? toSession(data.claims as Claims) : null;
});

/** This request's session; without one, to sign in. */
export async function requireSession(lang: KitLanguage): Promise<Session> {
  const session = await getServerSession();
  if (!session) redirect(`/${lang}/login`);
  return session;
}
