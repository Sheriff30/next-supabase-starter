// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { POST as forgotPassword } from './forgot-password/route';
import { POST as login } from './login/route';
import { POST as setPassword } from './password/route';
import { POST as signUp } from './sign-up/route';

const USER = { id: '7', email: 'lina@example.com', user_metadata: { display_name: 'Lina Haddad' } };
const LINA = { email: 'lina@example.com', password: 'long-enough' };

const auth = {
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  getClaims: vi.fn(),
};
vi.mock('@server/supabase', () => ({ createServerSupabase: async () => ({ auth }) }));

beforeEach(() => {
  vi.resetAllMocks();
  auth.signInWithPassword.mockResolvedValue({ data: { user: USER, session: { access_token: 'secret-token' } }, error: null });
  auth.resetPasswordForEmail.mockResolvedValue({ error: { message: 'no such user' } });
  auth.getClaims.mockResolvedValue({ data: null });
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

const post = (path: string, body: unknown, { origin = 'http://localhost', type = 'application/json' } = {}) =>
  new Request(`http://localhost${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': type, Origin: origin } });

describe('sign-in route handlers', () => {
  it('gives the browser the user, never a token', async () => {
    const response = await login(post('/api/auth/login', LINA));
    const text = await response.text();
    expect(JSON.parse(text)).toEqual({ user: { userId: '7', email: 'lina@example.com', name: 'Lina Haddad' } });
    expect(text).not.toContain('secret-token');
  });

  it('answers a wrong password with a fixed message', async () => {
    auth.signInWithPassword.mockResolvedValue({ data: {}, error: { code: 'invalid_credentials', message: 'Invalid login credentials' } });
    const response = await login(post('/api/auth/login', LINA));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ message: 'The email or password is incorrect.' });
  });

  it('refuses another site, a form post or a bad body before asking Supabase', async () => {
    expect((await login(post('/api/auth/login', LINA, { origin: 'https://evil.example' }))).status).toBe(403);
    expect((await login(post('/api/auth/login', LINA, { type: 'text/plain' }))).status).toBe(403);
    expect((await login(post('/api/auth/login', { email: 1 }))).status).toBe(400);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it('compares the origin with the host the browser addressed, behind a proxy too', async () => {
    const forwarded = (origin: string) =>
      new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(LINA),
        headers: { 'Content-Type': 'application/json', Origin: origin, Host: 'internal:3000', 'X-Forwarded-Host': 'app.example.com' },
      });
    expect((await login(forwarded('https://app.example.com'))).status).toBe(200);
    expect((await login(forwarded('https://evil.example'))).status).toBe(403);
  });

  it('says there is no user yet while an email waits to be confirmed', async () => {
    auth.signUp.mockResolvedValue({ data: { session: null, user: USER }, error: null });
    const response = await signUp(post('/api/auth/sign-up', { ...LINA, displayName: 'Lina', lang: 'ar' }));
    expect(await response.json()).toEqual({ user: null });
    const [{ options }] = auth.signUp.mock.calls[0] as [{ options: { emailRedirectTo: string } }];
    expect(options.emailRedirectTo).toBe('http://localhost:3000/auth/confirm?next=%2Far%2Fdashboard');
  });

  it('answers a reset request the same way whether or not the email has an account', async () => {
    expect((await forgotPassword(post('/api/auth/forgot-password', { email: 'nobody@example.com' }))).status).toBe(204);
  });

  it('sets a password only for someone signed in', async () => {
    expect((await setPassword(post('/api/auth/password', { password: 'long-enough' }))).status).toBe(401);
    expect(auth.updateUser).not.toHaveBeenCalled();
  });
});
