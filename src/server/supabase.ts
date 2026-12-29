// Supabase on the server, as the person whose request this is: Row Level Security sees them, so a query can only reach
// what they may. One client per request.
import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

import type { Database } from '@app-types';

import { SESSION_COOKIE_OPTIONS, supabaseEnv } from '@env';

export const createServerSupabase = cache(async () => {
  const store = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient<Database>(url, key, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (changed) => {
        try {
          for (const { name, value, options } of changed) store.set(name, value, options);
        } catch {
          // A Server Component can't set cookies; proxy.ts has already refreshed the session for this request.
        }
      },
    },
  });
});
