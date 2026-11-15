# CfA Sandbox and deployment

## Current free hosting configuration

Deployed endpoints:

- Reader site: https://kumneger-media.vercel.app
- Editorial login: https://kumneger-media.vercel.app/editorial/login
- API health: https://kumneger-api.onrender.com/api/health
- Render service: `srv-dbsodkon74is73af3bv0`

The initial editorial administrator's credentials are saved locally in ignored
`.env.admin.local`. Database credentials are in ignored `.env.production.local`;
the Sandbox key is in ignored `.env.sandbox.local`. Never commit these files.
Production runtime secrets are configured on Render. No Sandbox or database keys
are configured on Vercel. Chapa payments still require production credentials and
callback configuration before accepting payments.

The selected deployment uses a free Render API, a Vercel frontend, and a
MySQL-compatible TiDB Cloud Starter database. `render.yaml` now selects `free`
and does not attach a disk. Images up to 4 MB are stored in the `uploads` database
table and served from `/api/uploads/:id`, so restarts do not delete new uploads.
Existing file-based uploads must be transferred separately if retaining old data.
Run `docs/migrations/2026-11-15-database-uploads.sql` on existing schemas.

Set `INGESTION_SCHEDULER_ENABLED=false` and a random `INGESTION_CRON_SECRET` on
Render. `.github/workflows/daily-ingestion.yml` starts daily scraping around
06:17 Africa/Nairobi (03:17 UTC; GitHub may delay scheduled jobs). Set the same
secret as the repository Actions secret `INGESTION_CRON_SECRET` and set repository
variable `INGESTION_API_URL` to the API's public origin.

The workflow wakes the API, starts a protected scraping run, and polls every
20 seconds until completion, failure, or a 40-minute monitoring limit. It detects
service restarts and reports incomplete runs; it does not automatically retry
paid AI requests. Duplicated article URLs are skipped on the next run. Manual
scraping still works while the editorial progress screen polls the service.
Use only one API instance. Progress and locks remain in memory.

Render free services sleep after inactivity and can restart; the first request
after sleep can take about a minute. GitHub Actions minutes (for private repos),
Render's shared free hours/bandwidth, TiDB's free quota, and the Sandbox allowance
still apply. This is a demo setup with these service limits, not an uptime guarantee.
The paid Render disk instructions later in this document describe the earlier
alternative; the current free configuration does not use that disk.

The API now defaults to `AI_PROVIDER=cfa`. Translation and evidence comparison use
`bedrock-amazon-nova-lite-v1-0`; embeddings use `bedrock-amazon-titan-embed-text-v2-0`.
These model IDs were verified against the team's authenticated `/v1/models` endpoint.
Change them with `CFA_CHAT_MODEL` and `CFA_EMBEDDING_MODEL` on the API server.
Local models remain available with `AI_PROVIDER=local` and `TRANSLATION_PROVIDER=nllb`.

## Local setup

The ignored root `.env.sandbox.local` contains the supplied Sandbox key and overrides
the root `.env` for the API. Production uses the host's environment variables.
Never put the key into frontend variables, source code, build arguments, or commits.

```sh
pnpm install
pnpm --filter @kumneger/api build
pnpm --filter @kumneger/api test
node apps/api/test/cfa-live.cjs
pnpm dev
```

The live check makes three small paid Sandbox requests. The unit tests are offline.
Requests time out after 60 seconds, cap text inputs and output tokens, and are not
automatically retried. The Sandbox's USD 10 per 30 days limit is provider-managed;
this application does not implement a dollar budget ledger. Scheduled ingestion
and manual scrapes both consume that allowance.

Translation or embedding failures stop processing that item before saving it, so
the next scrape can retry it. Evidence comparison failures leave the CMS draft
unpublished and mark the item failed in the scrape status; an editor must review it.
The app does not silently substitute local AI or fabricate supporting evidence.
Scores remain an editorial heuristic, not calibrated probabilities of truth.

## Database preparation

Back up the existing database and run `docs/migrations/2026-11-15-cfa-embeddings.sql`
once before deploying with `DB_SYNCHRONIZE=false`. Do not rerun it if
`DB_SYNCHRONIZE=true` has already created the column during local startup.
For a new empty database, initialize the entity schema once in a controlled setup
with `DB_SYNCHRONIZE=true`, then return it to `false` for normal production use.

Existing LaBSE vectors remain stored and are excluded from Titan comparisons.
New articles build the Sandbox evidence corpus over time; previously scraped URLs
are not automatically re-embedded. Early results may therefore have insufficient
evidence and go to editorial review.

## Render API

1. Push the source and the pnpm lockfile to your repository. The lockfile must be
   tracked for the frozen install; it is intentionally no longer ignored.
2. Create a Render Blueprint using the root `render.yaml`.
3. Supply `CFA_API_KEY`, the existing MySQL `DB_*` settings, and `CORS_ORIGIN`
   (the exact public frontend origin, without a trailing slash).
4. If your database requires a custom CA, upload it as a Render secret file and
   set `DB_CA_PATH` to its absolute path. Keep certificate verification enabled.
5. Deploy and verify `https://YOUR-API.onrender.com/api/health`.

The Blueprint selects a paid Starter service and a persistent 1 GB disk for image
uploads. Review Render's displayed cost before creating it. The API must remain a
running service for the daily in-process scheduler and manual background scrapes.
Use one API instance: scrape locks and progress are currently held in memory.

If using Chapa, also set `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`,
`CHAPA_CALLBACK_URL`, `CHAPA_RETURN_URL`, and `CHAPA_WEBHOOK_URL` to the deployed
URLs, then update the Chapa dashboard. Retrieve the generated
`EDITORIAL_BOOTSTRAP_KEY` from Render to create the initial administrator.

## Vercel frontend

The frontend is pinned to Next.js 15.5.29 and React 19.0.6 for the deployment
security checks. Fonts are bundled locally with their OFL licenses, so production
builds do not need to contact Google Fonts. `apps/web/vercel.json` configures the
framework and a filtered workspace install; `.vercelignore` excludes local secrets
and runtime files from CLI uploads.

Import the same repository as a Next.js project with Root Directory `apps/web`.
Enable inclusion of source files outside the root directory for the workspace.
Use `pnpm install --frozen-lockfile` for installation and `pnpm build` to build.
Set these frontend environment variables for Production and any desired Previews:

```env
API_URL=https://YOUR-API.onrender.com
NEXT_PUBLIC_API_URL=https://YOUR-API.onrender.com
NEXT_PUBLIC_SITE_URL=https://YOUR-FRONTEND.vercel.app
```

Deploy, set Render's `CORS_ORIGIN` to the final frontend origin, and verify login,
an editorial scrape, article reading and image uploads. Set no Sandbox key on Vercel.
Alternatively, host the frontend as another Render Node service using a root build
command `corepack enable && pnpm install --frozen-lockfile && pnpm --filter @kumneger/web build`
and start command `pnpm --filter @kumneger/web start`, with the same frontend variables.

## Knowledge bases

This change uses Sandbox model inference only. The existing scraped news corpus
continues to provide evidence. Private KB upload and EPD shared KB search are not
implemented: the supplied Google Doc returned HTTP 401, so its KB API contract
could not be verified. No documents are uploaded to either knowledge base.

References: [Render Node deployment](https://render.com/docs/deploy-node-express-app),
[Vercel monorepos](https://vercel.com/docs/monorepos).
