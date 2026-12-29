// Runs before every page: puts the language in the URL, refreshes the session and sends signed-out visitors to sign in.
// Optimistic: the (app) layout and every route handler check the session again.
import { type CookieOptions, createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';

import { SESSION_COOKIE_OPTIONS, supabaseEnv } from '@env';
import { LANG_COOKIE } from '@routes/paths';
import { decideRoute } from '@server/route-decision';

type Cookie = { name: string; value: string; options: CookieOptions };

/** Whether someone is signed in, and the cookies to send on when their session was refreshed or has ended. */
async function readSession(request: NextRequest): Promise<{ hasSession: boolean; changed: Cookie[] }> {
  let changed: Cookie[] = [];
  // Nobody has signed in here: nothing to ask Supabase.
  if (!request.cookies.getAll().some(({ name }) => name.startsWith('sb-'))) return { hasSession: false, changed };
  try {
    const { url, key } = supabaseEnv();
    const supabase = createServerClient(url, key, {
      cookieOptions: SESSION_COOKIE_OPTIONS,
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          changed = cookies;
          // The page rendered for this request reads the new ones too.
          for (const { name, value } of cookies) request.cookies.set(name, value);
        },
      },
    });
    const { data } = await supabase.auth.getClaims();
    return { hasSession: !!data, changed };
  } catch (error) {
    console.error(error);
    return { hasSession: false, changed };
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  const { hasSession, changed } = await readSession(request);
  const decision = decideRoute({
    pathname,
    search,
    langCookie: request.cookies.get(LANG_COOKIE)?.value,
    acceptLanguage: request.headers.get('accept-language') ?? undefined,
    hasSession,
  });

  let response: NextResponse;
  if (decision.redirect) {
    response = NextResponse.redirect(new URL(decision.redirect, request.url));
  } else {
    // Where the page is, for the (app) layout's redirect to sign in; always this proxy's value, never the browser's.
    const headers = new Headers(request.headers);
    headers.set('x-pathname', `${pathname}${search}`);
    response = NextResponse.next({ request: { headers } });
  }
  for (const { name, value, options } of changed) response.cookies.set(name, value, options);
  // A response that carries somebody's session is nobody else's to keep.
  if (changed.length) response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/((?!_next/static|_next/image|favicon|.*\\.(?:png|jpg|webp|svg|woff2|webmanifest)$).*)'] };
