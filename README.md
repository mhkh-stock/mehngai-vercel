# My Mehngai Index — Vercel + Neon

Original frontend in `public/` (index/admin/app.js/admin.js/
basket-math.js/csv-parse.js/styles.css exactly as the Netlify package,
plus `favicon.svg`, `update.js`, `version.json`) + one Vercel Function
(`api/index.mjs`, reached via the `/api/(.*)` rewrite in `vercel.json` —
a plain `api/[...path]` catch-all only matches a single segment on
Vercel, so multi-segment routes like `/api/admin/spi-week` would 404 at
the edge) + Neon Postgres. `/health` rewrites to `/api/health`, `/admin`
to `admin.html`, `/favicon.ico` to `favicon.svg`; unknown paths fall
back to `index.html` (SPA fallback, excluding `api/` and `health`).
Region `sin1`, function `maxDuration` 60.

Personal baskets stay in browser localStorage — never sent to the server.

## Environment variables (names only — values set in Vercel, never in code/chat)

| Name | Who sets it | Notes |
|---|---|---|
| `DATABASE_URL` | Vercel/Neon integration | Pooled Neon URL. `POSTGRES_URL` / `POSTGRES_PRISMA_URL` / `NEON_DATABASE_URL` are also accepted. |
| `ADMIN_CODE` | **Hashir only** | ≥16 chars. Unset/short = admin routes 503 (fail-closed), public site keeps working. No default code. |
| `THROTTLE_SALT` | Optional | IP-hash salt for admin throttling; defaults derived from `ADMIN_CODE`. |

Check state without secrets: `GET /health` →
`{"ok":true,"latest_week_ended":"2026-10-29","combined_spi":373.51,
"source":"PBS SPI, week ended 29-10-2026","freshness":{...},
"admin_configured":...}`.

## Database

Schema + seed are ensured automatically on first DB use per cold start
(idempotent DDL/seed in `lib/schema-sql.mjs`, generated from
`db/migrations/` by `scripts/gen-schema-sql.mjs`, advisory-locked,
seed-once `_schema_seed` marker, `weeks` sentinel table). No manual
migration step; `scripts/migrate.mjs` remains a manual repair path
(`DATABASE_URL=... node scripts/migrate.mjs`). After any migration
change, regenerate: `node scripts/gen-schema-sql.mjs`.

Seed is exactly the package design seed: **verified PBS SPI rows, week
ended 2026-10-29** — 10 weeks, 5 quintiles, 51 items, 153 item prices.
It is already stale at deploy time; the site says so itself via the
computed freshness banner until the admin posts a new week. Nothing is
invented or relabelled. **No database file exists in this tree** — the
build fails if one appears.

## Honesty rules baked in (never regress)

- **Computed source label:** "PBS SPI, week ended DD-MM-YYYY" is derived
  from the latest week row on every response — never hardcoded.
- **Freshness honesty:** age/stale computed per response; the homepage
  shows a visible banner when data is >10 days old ("This data is N
  days old…").
- **Update flow:** admin posts a week at `/admin`; re-posting replaces,
  never duplicates; a skipped week returns a gap warning; blank changes
  stay NULL (unknown), never 0.00%.
- **Fail-closed admin:** `ADMIN_CODE` unset or <16 chars → admin 503,
  public site keeps working. Safe to deploy before the code is set.
- **DB-backed admin throttling:** 10 failures/15 min per IP-hash,
  100/15 min global; only a salted HMAC IP hash stored, pruned after
  24h. Timing-safe comparison, security headers, 413 on oversize bodies.

## Local test

```
npm install
npm test        # handler flows + real migration/store + auto-migrate on pg-mem
npm run build   # files/syntax/Vercel config/secret/DB-file verification
```

## Deploy (Vercel + Neon)

1. Create the Neon database (Vercel dashboard → Storage → Neon, or
   neon.tech) and connect it to the Vercel project so `DATABASE_URL`
   (pooled) is injected. No manual migration: schema + seed apply
   automatically on first request.
2. Hashir sets `ADMIN_CODE` (his own long random code, 16+ chars) in
   Vercel → Project → Settings → Environment Variables. Optionally
   `THROTTLE_SALT`.
3. Import the repo in Vercel (framework preset: Other; root directory =
   this folder). Build command `npm run build` runs automatically;
   `public/` is served statically, `api/index.mjs` as the Function.
4. Verify after deploy: `/` stale banner visible (seed week is old) +
   basket works; `/health` `latest_week_ended` 2026-10-29,
   `freshness.is_stale` true; `/api/spi` 51 items, source "PBS SPI,
   week ended 29-10-2026"; `/admin` wrong code 403 (or 503 if
   `ADMIN_CODE` unset).
5. Weekly PBS updates go through the admin page (a function call), not
   a redeploy — that is the point of the database.

## Updates

This app checks for updates automatically: `public/update.js` compares
its `APP_VERSION` against `public/version.json` on load and every 30
minutes, and shows an "Update now" banner when a newer version is live.
A small version chip in the bottom-right corner also lets users check
manually.

On every push, bump the version in all three places so they stay in
sync:

1. `public/version.json` — `version` (and `buildDate` / `notes`)
2. `public/update.js` — `APP_VERSION`
3. `package.json` — `version`

Pushing to GitHub (`main`) auto-deploys on Vercel; once the deploy is
live, users on the old version get the update banner and can update in
one tap.
