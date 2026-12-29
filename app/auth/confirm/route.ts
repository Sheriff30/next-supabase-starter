import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

import { safeNext } from '@utils';

import { clientEnv, DEFAULT_LANG } from '@env';
import { createServerSupabase } from '@server/supabase';

/**
 * Where the links in Supabase's emails lead. The link becomes a session, and the person goes on to `next`; a link that
 * has expired or was used already goes to the page that sends a new one.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const next = safeNext(searchParams.get('next'), `/${DEFAULT_LANG}/dashboard`);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const { auth } = await createServerSupabase();

  const go = (path: string) => NextResponse.redirect(new URL(path, clientEnv.NEXT_PUBLIC_SITE_URL));
  if (code && !(await auth.exchangeCodeForSession(code)).error) return go(next);
  if (tokenHash && type && !(await auth.verifyOtp({ type, token_hash: tokenHash })).error) return go(next);
  return go(`/${next.split('/')[1]}/forgot-password?expired=1`);
}
