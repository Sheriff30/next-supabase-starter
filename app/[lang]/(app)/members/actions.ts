'use server';

import { z } from 'zod';

import { DEFAULT_LANG, isLang } from '@env';
import { type InviteResult, inviteSchema } from '@pages/members/inviteSchema';
import { getT } from '@server/i18n';
import { addMember } from '@server/members';
import { getServerSession } from '@server/session';

/**
 * Invite a member: the form's own schema checks the input again here (a browser can send anything), the session is
 * checked here too (an action is a public endpoint), and what the database refuses comes back as a field error.
 */
export async function inviteMember(lang: string, input: unknown): Promise<InviteResult> {
  const t = await getT(isLang(lang) ? lang : DEFAULT_LANG, 'members');
  const session = await getServerSession();
  if (!session) return { ok: false, formError: t('invite.signedOut') };

  const parsed = inviteSchema(t).safeParse(input);
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { ok: false, fieldErrors: Object.fromEntries(Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]])) };
  }

  try {
    const member = await addMember(parsed.data);
    if (member === 'taken') return { ok: false, fieldErrors: { email: t('invite.errors.taken') } };
    return { ok: true, member };
  } catch (error) {
    console.error(error);
    return { ok: false, formError: t('invite.failed') };
  }
}
