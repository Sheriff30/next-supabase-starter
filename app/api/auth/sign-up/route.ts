import { NextResponse } from 'next/server';
import { z } from 'zod';

import { DEFAULT_LANG, isLang } from '@env';
import { toSession } from '@server/session';
import { createServerSupabase } from '@server/supabase';

import { confirmUrl } from '../confirm-url';
import { sameOrigin } from '../same-origin';

const account = z.object({
  displayName: z.string().trim().min(1).max(60),
  email: z.email().max(254),
  password: z.string().min(8).max(1024),
  lang: z.string().optional(),
});

/** Creates an account. With email confirmation on there is no user yet: Supabase has sent the link. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const body = account.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ message: 'Enter a name, an email and a password.' }, { status: 400 });

  const { displayName, email, password, lang } = body.data;
  const { data, error } = await (
    await createServerSupabase()
  ).auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName }, emailRedirectTo: confirmUrl(isLang(lang) ? lang : DEFAULT_LANG, '/dashboard') },
  });
  if (error?.code === 'weak_password') return NextResponse.json({ message: 'weak_password' }, { status: 422 });
  if (error) {
    console.error(error);
    return NextResponse.json({ message: 'The account could not be created.' }, { status: 502 });
  }
  if (!data.session) return NextResponse.json({ user: null });
  const { id: sub, email: address, user_metadata } = data.session.user;
  return NextResponse.json({ user: toSession({ sub, email: address, user_metadata }).user });
}
