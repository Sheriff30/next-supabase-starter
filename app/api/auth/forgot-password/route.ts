import { NextResponse } from 'next/server';
import { z } from 'zod';

import { DEFAULT_LANG, isLang } from '@env';
import { createServerSupabase } from '@server/supabase';

import { confirmUrl } from '../confirm-url';
import { sameOrigin } from '../same-origin';

const body = z.object({ email: z.string().max(254), lang: z.string().optional() });

/** A reset link by email. Always 204, so the answer never tells whether an email has an account. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: 'Enter an email.' }, { status: 400 });
  const { email, lang } = input.data;
  const { error } = await (
    await createServerSupabase()
  ).auth.resetPasswordForEmail(email, { redirectTo: confirmUrl(isLang(lang) ? lang : DEFAULT_LANG, '/reset-password') });
  if (error) console.warn('Requesting a password reset failed', error);
  return new NextResponse(null, { status: 204 });
}
