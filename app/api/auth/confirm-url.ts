import type { KitLanguage } from '@contexts';

import { clientEnv } from '@env';

/** Where the link in an email leads: app/auth/confirm turns it into a session, then goes on to `path`. */
export const confirmUrl = (lang: KitLanguage, path: string): string =>
  `${clientEnv.NEXT_PUBLIC_SITE_URL}/auth/confirm?next=${encodeURIComponent(`/${lang}${path}`)}`;
