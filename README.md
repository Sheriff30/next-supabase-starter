# Next.js + Supabase starter

A full-stack Next.js app to start from: accounts, a protected area, a server-rendered data table, a form, English and Arabic, light and dark. Everything here is tested and works before you write a line.

The components, design tokens and checks come from the [RSK UI kit](https://github.com/mohammadsafia/rsk). Accounts and data on Supabase are this starter's own.

## Start

```bash
pnpm install
cp .env.example .env.local   # your Supabase URL and publishable key
pnpm dev                     # http://localhost:3000
```

Apply `supabase/migrations` to your Supabase project. Under **Authentication > URL configuration**, add `http://localhost:3000/**` and your site's address to the redirect URLs.

## What is inside

|                   |                                                                              |
| ----------------- | ---------------------------------------------------------------------------- |
| Framework         | Next.js 16 (App Router, React Compiler), React 19, TypeScript strict         |
| Data and accounts | Supabase: Postgres, Row Level Security, Auth                                 |
| Interface         | Tailwind CSS 4, Radix, 78+ components, forms, tables, charts                 |
| Languages         | English and Arabic in the URL (`/en`, `/ar`), right to left, their own fonts |
| Checks            | Vitest, Oxlint, accessibility audit, contrast and code-standard tests        |

## Where things go

```
app/[lang]/(public)   pages for everyone: server-rendered, in the sitemap
app/[lang]/(auth)     sign in, sign up, reset a password
app/[lang]/(app)      pages behind sign-in
app/api, app/auth     route handlers, and where the emails' links lead
src/screens           what a page shows
src/server            server-only: session, Supabase, queries, SEO
src/components        the UI kit
src/locales           every word, in both languages
supabase/migrations   the database
```

## How it is safe

- **Row Level Security is the lock.** Every table has it from the migration that creates it, and every query runs as the signed-in person
- **The browser never gets a token.** The session lives in `httpOnly` cookies. The browser talks to this app, and this app talks to Supabase
- **Checked again where it matters.** `proxy.ts` only guesses. Layouts, route handlers and server actions call `getServerSession()`, which verifies the token
- **One schema for a form.** The browser and the server action check the same Zod schema
- **No secret key anywhere.** The publishable key is made to be public. Never add the `service_role` key

## The example to copy, then delete

`/en/members` shows the whole path once:

1. `app/[lang]/(app)/members/page.tsx` fetches the page of rows the URL asks for, on the server
2. `src/server/members.ts` searches, sorts and pages in Postgres
3. `app/api/members/route.ts` answers the table when it moves on
4. `app/[lang]/(app)/members/actions.ts` is a server action behind a form

To remove it, delete those files with `src/screens/members`, `src/api/handlers/members.ts` and `src/locales/*/members.json`, and its entries in `src/routes/routes.ts` and `src/server/route-decision.ts`.

## Commands

```bash
pnpm dev                      # develop
pnpm build && pnpm start      # production
npx vp check --fix            # format, lint, types
npx vp test run               # tests
pnpm theme:accent "#0f766e"   # your brand colour, checked for contrast
pnpm kit:add                  # ready-made pages and components
```

## Deploy to Vercel

Import the repository and set the three variables of `.env.example`, with `NEXT_PUBLIC_SITE_URL` as the live address. Add that address to Supabase's redirect URLs.
