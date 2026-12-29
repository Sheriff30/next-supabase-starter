import { NextResponse } from 'next/server';
import { z } from 'zod';

import { toSession } from '@server/session';
import { createServerSupabase } from '@server/supabase';

import { sameOrigin } from '../same-origin';

const credentials = z.object({ email: z.string().max(254), password: z.string().max(1024) });

/** Sign in: Supabase's session goes into its cookies; the page gets the user. Supabase limits the attempts. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const body = credentials.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ message: 'Enter an email and a password.' }, { status: 400 });

  const { data, error } = await (await createServerSupabase()).auth.signInWithPassword(body.data);
  if (error?.code === 'invalid_credentials') return NextResponse.json({ message: 'The email or password is incorrect.' }, { status: 401 });
  if (error) {
    console.error(error);
    return NextResponse.json({ message: 'Sign-in is unavailable.' }, { status: 502 });
  }
  const { id: sub, email, user_metadata } = data.user;
  return NextResponse.json({ user: toSession({ sub, email, user_metadata }).user });
}
