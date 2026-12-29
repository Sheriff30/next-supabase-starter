# Next.js + Supabase starter

Read `README.md` for the layout. These are the rules for changing it.

## Before you finish

`npx vp check --fix`, `npx vp test run` and `pnpm build` all pass.

## Server and client

- A page is a Server Component. It checks the session with `requireSession(lang)`, fetches, and hands plain data to a screen in `src/screens`
- `'use client'` goes on the smallest part that needs it
- Anything in `src/server` starts with `import 'server-only'`
- Every server action and route handler checks the session and validates its input itself. Both are public addresses
- Reach Supabase only through `createServerSupabase()`. Verify people with `getServerSession()`, never `auth.getSession()`

## Database

- A new table comes with Row Level Security, narrow grants and policies in the same migration
- Limits a form promises are also `check` constraints
- Regenerate `src/types/database.types.ts` after a migration

## Code

- `type`, not `interface`. No `any`. `import type` for types
- In JSX use `Conditional`, not `&&` or a ternary
- Path aliases and barrels, no `../../`
- Event handlers are named `handle*`
- Colours, text sizes and radii come from the tokens, never raw values. Logical directions only: `ms-`, `pe-`, `start-`
- Every word is in both `src/locales/en` and `src/locales/ar`
- Comments say why, not what

## Kit files

`src/components`, `src/styles`, `src/lib`, `scripts` and `tests` belong to the kit. If one must change, record it: `pnpm kit:accept <file> --reason "why"`
