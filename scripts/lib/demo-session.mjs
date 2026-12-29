// scripts/lib/demo-session.mjs — the account the audit and the budget gate sign in with, to see the pages behind
// sign-in: a user of your own Supabase project, named in GATE_EMAIL and GATE_PASSWORD.
export const SESSION_KEY = 'session';

export const DEMO_CREDENTIALS = { email: process.env.GATE_EMAIL ?? '', password: process.env.GATE_PASSWORD ?? '' };

export const DEMO_SESSION = {
  token: 'demo-token',
  user: { userId: 'demo', name: 'Demo User', email: DEMO_CREDENTIALS.email, picture: '' },
};

/**
 * Signs a Playwright context in as the demo user before the app reads its session: in localStorage (a Vite app), or
 * through the app's own sign-in endpoint (a Next app: its server sets the session cookie, kept by the context).
 */
export const seedDemoSession = async (context, { via = 'storage', url } = {}) => {
  if (via === 'api') {
    if (!url) throw new Error('seedDemoSession: signing in through the API needs the app url');
    const response = await context.request.post(`${url}/api/auth/login`, {
      data: DEMO_CREDENTIALS,
      headers: { Origin: url, 'Content-Type': 'application/json' },
    });
    if (!response.ok()) throw new Error(`Signing in as GATE_EMAIL failed: HTTP ${response.status()}`);
    return;
  }
  if (via !== 'storage') throw new Error(`--seed must be storage or api, not "${via}"`);
  await context.addInitScript(([key, session]) => localStorage.setItem(key, JSON.stringify(session)), [SESSION_KEY, DEMO_SESSION]);
};
