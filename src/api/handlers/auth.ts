// Accounts for a Next app: the browser talks to this app's own route handlers (app/api/auth), which talk to Supabase and
// keep the session in cookies. The browser gets the user, never a token.
import type { Session } from '@contexts';

export type Credentials = { email: string; password: string };
export type AccountForCreateDto = Credentials & { displayName: string };

/** POSTs JSON to this app; a failure throws `{ status, message }`, as the Vite app's httpClient does. */
async function post(path: string, body: unknown): Promise<Response> {
  const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { message?: string };
    throw { status: response.status, message: data.message };
  }
  return response;
}

type Answer = { user: Session['user'] | null };
const toSession = ({ user }: Answer): Session | null => user && { token: '', user };
const lang = () => document.documentElement.lang;

export const authApi = {
  async signIn(credentials: Credentials): Promise<Session> {
    const { user } = (await (await post('/api/auth/login', credentials)).json()) as Pick<Session, 'user'>;
    return { token: '', user };
  },
  /** Null when the address has to be confirmed first: Supabase has sent the email. */
  async signUp(account: AccountForCreateDto): Promise<Session | null> {
    return toSession((await (await post('/api/auth/sign-up', { ...account, lang: lang() })).json()) as Answer);
  },
  async requestPasswordReset(email: string): Promise<void> {
    await post('/api/auth/forgot-password', { email, lang: lang() });
  },
  /** A new password for whoever followed the link in the reset email. */
  async setPassword(password: string): Promise<Session> {
    const { user } = (await (await post('/api/auth/password', { password })).json()) as Pick<Session, 'user'>;
    return { token: '', user };
  },
};
