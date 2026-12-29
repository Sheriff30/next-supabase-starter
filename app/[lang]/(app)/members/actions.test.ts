// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { Session } from '@contexts';

import { LOCALES } from '@locales';

import { inviteMember } from './actions';

const SESSION: Session = { token: '', user: { userId: '7', name: 'Lina Haddad', email: 'lina@example.com' } };
const RANA = { name: ' Rana Aziz ', email: 'rana@example.com', role: 'admin' };

let session: Session | null;
vi.mock('@server/session', () => ({ getServerSession: async () => session }));
const addMember = vi.hoisted(() => vi.fn());
vi.mock('@server/members', () => ({ addMember }));

type Copy = { invite: { errors: Record<string, string>; signedOut: string; failed: string } };
const ar = LOCALES.AR.members as unknown as Copy;
const en = LOCALES.EN.members as unknown as Copy;

beforeEach(() => {
  session = SESSION;
  addMember.mockReset();
  addMember.mockImplementation(async (member: object) => ({ ...member, id: '1', joinedAt: '2026-01-01' }));
});

describe('inviteMember', () => {
  it('validates on the server with the form’s schema, in the visitor’s language', async () => {
    expect(await inviteMember('ar', { name: '', email: 'nope', role: 'member' })).toEqual({
      ok: false,
      fieldErrors: { name: ar.invite.errors.name, email: ar.invite.errors.email },
    });
    expect(addMember).not.toHaveBeenCalled();
  });

  it('tells a signed-out visitor to sign in again, and writes nothing', async () => {
    session = null;
    expect(await inviteMember('en', RANA)).toEqual({ ok: false, formError: en.invite.signedOut });
    expect(addMember).not.toHaveBeenCalled();
  });

  it('puts an email that is already on the list under the email field', async () => {
    addMember.mockResolvedValue('taken');
    expect(await inviteMember('en', RANA)).toEqual({ ok: false, fieldErrors: { email: en.invite.errors.taken } });
  });

  it('says it didn’t go through when the database fails, and keeps the reason to the server’s log', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    addMember.mockRejectedValue(new Error('connection refused'));
    expect(await inviteMember('en', RANA)).toEqual({ ok: false, formError: en.invite.failed });
    expect(log).toHaveBeenCalled();
  });

  it('adds the member', async () => {
    expect(await inviteMember('en', RANA)).toMatchObject({ ok: true, member: { name: 'Rana Aziz', role: 'admin' } });
  });
});
