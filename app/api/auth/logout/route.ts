import { NextResponse } from 'next/server';

import { createServerSupabase } from '@server/supabase';

import { sameOrigin } from '../same-origin';

/** Sign out on this device: Supabase ends the session and its cookies go. */
export async function POST(request: Request): Promise<NextResponse> {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  const { error } = await (await createServerSupabase()).auth.signOut({ scope: 'local' });
  if (error) console.warn('Ending the session at Supabase failed', error);
  return new NextResponse(null, { status: 204 });
}
