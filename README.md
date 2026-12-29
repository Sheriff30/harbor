# Harbor

A lifeboat station that runs on gifts: its appeals, its log, and what you gave.

**Live:** https://harbor-beta-peach.vercel.app

## What it does

- Every appeal is a harbour: what has come in is the tide, and it lifts the boat
- Names hoisted in the real international signal flags, Arabic names too
- Gifts once or every month, with what the amount would pay for as you choose it
- A page of your own: monthly gifts to change, pause or stop, totals by year, receipts to print
- The station’s log, drawn over the hours of the day
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- Gifts are never written by the browser: `give()` checks the amount and makes the receipt number, `change_promise()` only touches your own
- `take_due()` collects the monthly gifts every morning (with pg_cron), and nobody pays for months they had paused

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `harbor` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
