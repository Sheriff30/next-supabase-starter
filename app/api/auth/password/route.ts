import { NextResponse } from 'next/server';
import { z } from 'zod';

import { getServerSession } from '@server/session';
import { createServerSupabase } from '@server/supabase';

import { sameOrigin } from '../same-origin';

const body = z.object({ password: z.string().min(8).max(1024) });

/** Sets a new password for whoever is signed in: with the link in the reset email, that is its owner. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ message: 'Use at least 8 characters.' }, { status: 400 });
  const session = await getServerSession();
  if (!session) return NextResponse.json({ message: 'Ask for a new link.' }, { status: 401 });
  const { error } = await (await createServerSupabase()).auth.updateUser(input.data);
  if (error) {
    console.error(error);
    return NextResponse.json({ message: 'The password could not be saved.' }, { status: 502 });
  }
  return NextResponse.json({ user: session.user });
}
