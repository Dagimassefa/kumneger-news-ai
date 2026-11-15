# CfA Sandbox and deployment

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
