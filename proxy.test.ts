// @vitest-environment node
import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { proxy } from './proxy';

type Cookies = { setAll: (cookies: { name: string; value: string; options: object }[]) => void };

// Supabase's answer: who the cookies belong to, and the cookies it wants changed.
let claims: object | null;
let refreshed: { name: string; value: string; options: object }[];
vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, { cookies }: { cookies: Cookies }) => ({
    auth: {
      getClaims: async () => {
        if (refreshed.length) cookies.setAll(refreshed);
        return { data: claims && { claims } };
      },
    },
  }),
}));

beforeEach(() => {
  claims = null;
  refreshed = [];
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'http://localhost:54321');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY', 'key');
});

const request = (url: string, headers: Record<string, string> = {}) => new NextRequest(new URL(url, 'http://localhost:3000'), { headers });
const COOKIE = 'sb-local-auth-token=one';

describe('proxy', () => {
  it('redirects a signed-out visitor to sign in, and says where they were going', async () => {
    const location = new URL((await proxy(request('/en/dashboard'))).headers.get('location') ?? '');
    expect(location.pathname + location.search).toBe('/en/login?next=%2Fen%2Fdashboard');
  });

  it('lets a signed-in person through, overwriting any x-pathname the browser sent', async () => {
    claims = { sub: '1' };
    const response = await proxy(request('/en/dashboard?tab=a', { cookie: COOKIE, 'x-pathname': '//evil.com' }));
    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-request-x-pathname')).toBe('/en/dashboard?tab=a');
  });

  it('hands a refreshed session to the page and to the browser, and keeps the answer out of caches', async () => {
    claims = { sub: '1' };
    refreshed = [{ name: 'sb-local-auth-token', value: 'two', options: { path: '/' } }];
    const response = await proxy(request('/en/dashboard', { cookie: COOKIE }));
    expect(response.headers.get('set-cookie')).toContain('sb-local-auth-token=two');
    expect(response.headers.get('x-middleware-request-cookie')).toContain('sb-local-auth-token=two');
    expect(response.headers.get('cache-control')).toContain('no-store');
  });

  it('treats cookies Supabase refuses as signed out, without a redirect loop', async () => {
    const response = await proxy(request('/en/login', { cookie: COOKIE }));
    expect(response.headers.get('location')).toBeNull();
  });
});
