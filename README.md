# Kumneger Media Reader Platform

Monorepo scaffold for the Kumneger Media MVP:

- `apps/web`: Next.js reader-facing frontend and future CMS shell
- `apps/api`: NestJS REST API for auth, subscriptions, metering, CMS, and analytics

## Quick start

1. Copy `.env.example` to `.env` and fill in the Aiven MySQL values from your console.
2. Install dependencies:
   - `pnpm install`
3. Start the apps:
   - `pnpm dev`

Web will run on `http://localhost:3200`.
API health endpoint will run on `http://localhost:4000/api/health`.
The editorial UI reads live CMS data through `API_URL` or `NEXT_PUBLIC_API_URL`.
Reader metering uses `FREE_ARTICLE_QUOTA` and a browser-level reader key cookie for anonymous access tracking.

## Editorial auth bootstrap

Set these values in `.env` before starting the API:

```env
JWT_SECRET=replace-with-a-long-random-secret
EDITORIAL_BOOTSTRAP_KEY=replace-with-a-bootstrap-key
DB_SYNCHRONIZE=true
```

Create the first admin account with:

```bash
curl -X POST http://localhost:4000/api/auth/bootstrap-admin ^
  -H "Content-Type: application/json" ^
  -d "{\"displayName\":\"Admin User\",\"email\":\"admin@kumnegermedia.com\",\"password\":\"ChangeMe123!\",\"bootstrapKey\":\"YOUR_BOOTSTRAP_KEY\"}"
```

Then sign in at `http://localhost:3200/editorial/login`.

## Database notes

For Aiven MySQL, use the host, port, database, username, and password from the Aiven service page. Keep `DB_SSL=true` for the managed instance.
If Aiven provides a CA certificate, save it locally and set `DB_CA_PATH` to that file path.

If you want a local fallback instead, run:

```bash
docker compose up -d mysql
```

Then update `.env` to:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=kumneger_media
DB_USER=kumneger
DB_PASSWORD=kumneger
DB_SSL=false
```

## Reader metering

Phase 4 adds public reader endpoints:

- `GET /api/reader/feed`
- `GET /api/reader/articles/:slug?readerKey=...`

The web app now exposes:

- `http://localhost:3200/stories`
- `http://localhost:3200/stories/[slug]`

Metering behavior:

- free articles always open
- metered articles consume from the monthly free quota
- previously opened metered articles remain accessible
- subscriber-only articles trigger the soft paywall immediately

## Billing and Chapa

Phase 5 adds:

- `GET /api/billing/plans`
- `POST /api/billing/checkout`
- `GET /api/billing/chapa/callback`
- `POST /api/billing/chapa/webhook`
- `GET /api/billing/transactions/:txRef`

Reader payment pages:

- `http://localhost:3200/subscribe`
- `http://localhost:3200/subscribe/return`

Use the official Chapa endpoints configured through:

```env
CHAPA_SECRET_KEY=replace-me
CHAPA_WEBHOOK_SECRET=replace-me
CHAPA_PUBLIC_KEY=replace-me-if-needed
CHAPA_BASE_URL=https://api.chapa.co
CHAPA_CALLBACK_URL=http://localhost:4000/api/billing/chapa/callback
CHAPA_RETURN_URL=http://localhost:3200/subscribe/return
CHAPA_WEBHOOK_URL=http://localhost:4000/api/billing/chapa/webhook
```

Chapa dashboard setup:

1. Set your callback URL to `CHAPA_CALLBACK_URL`.
2. Set your return URL to `CHAPA_RETURN_URL`.
3. Add a webhook in the Chapa dashboard using `CHAPA_WEBHOOK_URL`.
4. Paste the same webhook secret hash from the dashboard into `CHAPA_WEBHOOK_SECRET`.
