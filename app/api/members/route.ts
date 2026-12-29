import { NextResponse } from 'next/server';

import { listMembers } from '@server/members';
import { getServerSession } from '@server/session';

/** The members table's data. Row Level Security keeps each person to their own list. */
export async function GET(request: Request): Promise<NextResponse> {
  if (!(await getServerSession())) return NextResponse.json({ message: 'Sign in again.' }, { status: 401 });
  try {
    return NextResponse.json(await listMembers(new URL(request.url).searchParams), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'The members could not be loaded.' }, { status: 502 });
  }
}
