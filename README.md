
# Kumneger Media Reader Platform

**CfA Sandbox update:** AI now defaults to the hosted CfA gateway. See
[deployment and Sandbox setup](docs/DEPLOYMENT.md) for current model choices,
credentials, the database migration, and Render/Vercel deployment. The local-model
walkthrough below describes the optional `AI_PROVIDER=local` legacy mode.

For a detailed explanation of scraping, translation, excerpt-based summaries, and credibility scoring, see [the pipeline guide](PIPELINE_README.md).

Monorepo scaffold for the Kumneger Media MVP:

- `apps/web`: Next.js reader-facing frontend and editorial CMS shell
- `apps/api`: NestJS REST API for auth, subscriptions, metering, CMS, analytics, and automated news ingestion

## What this is

Kumneger Media is a news platform with two sides:

- **A reader site** (`/stories`) that publishes articles with metered/free/subscriber-only access, personalized
  recommendations, and a per-article credibility badge.
- **An editorial CMS** (`/editorial`) where writers, editors, and admins draft, review, schedule, and publish
  stories by hand — the normal newsroom workflow.

On top of that, the platform can also **pull in stories automatically** from a configurable list of external news
sources, translate them to English, cross-check them against other sources for corroborating evidence, and either
auto-publish them or drop them into a human review queue — see below.

## The AI pipeline, in plain terms

This is the part worth walking through in a demo — three separate AI models run one after another, and all of
them are **free, open-source, and run locally on our own server** (no OpenAI/Google API, no per-request cost, no
data leaving our infrastructure).

1. **Scrape** — the system visits the configured news sites/RSS feeds and grabs the newest headlines it hasn't
   seen before. No AI yet, just fetching.
2. **Translate (AI model #1)** — a lot of sources are in Amharic, French, Spanish, etc. Before anything else
   happens, a translation model (Meta's NLLB-200) converts the text to English.
3. **Understand meaning (AI model #2)** — a second model (LaBSE) reads the translated article and turns its
   _meaning_ into a list of numbers — a "fingerprint" of what the story is actually about, not just its exact
   words. Two articles about the same event end up with similar fingerprints even if they're written completely
   differently or in different languages.
4. **Find corroborating stories** — the system compares that fingerprint against everything it has already
   collected, looking for other outlets that seem to be reporting the same story.
5. **Fact-check the match (AI model #3)** — for each similar story it finds, a third model reads the new article
   and the older one side by side and decides: does the older one _support_ this claim, _contradict_ it, or is it
   unrelated? This is the actual fact-checking step — not just "same topic," but "does this source actually
   agree."
6. **Score credibility** — all those agree/disagree signals combine into one credibility score from 0–100,
   weighted by how trustworthy each corroborating source is (a BBC or Reuters counts more than a random blog).
7. **Decide** — high score + genuinely supported → published automatically, no human involved. Low score,
   contradicted, or not enough evidence → sent to a human editor to review.

**One-line pitch:** _three free, open-source AI models run one after another — translate, understand meaning, then
cross-check for agreement across sources — before a story either publishes itself or gets handed to a human._

## How the automated news pipeline works

This lives in `apps/api/src/ingestion`. It runs once a day on a schedule, or on demand from
**Editorial → Sources → "Scrape now" / "Scrape all now"**.

1. **Fetch** — for each active news source, an adapter pulls the latest items:
    - RSS sources (`rss-source.adapter.ts`) parse the feed directly (title, link, excerpt, and the source's own
      publish date).
    - HTML sources (`html-source.adapter.ts`) scrape a page using CSS selectors you configure per source
      (item/title/link/excerpt/date), since not every outlet has an RSS feed.
    - Up to 15 items per source per run; items already seen (by URL) are skipped.
2. **Translate** — if the source isn't in English, the title and excerpt are translated to English before anything
   else happens (see Models, below).
3. **Draft** — a draft article is created in the CMS, tagged with the original source and URL, and the source's
   original publish date/time is preserved separately from "when it went live on our site."
4. **Fact-check** — the translated claim is compared against other recently ingested articles to see if anyone
   else is reporting the same thing:
    - The claim is turned into a semantic embedding and compared (cosine similarity) against the most recent 500
      ingested articles; the top 5 matches above a similarity threshold become "evidence."
    - Each evidence article is run through an entailment model against the claim to decide if it **supports**,
      **contradicts**, or is **neutral** toward it.
    - Evidence is weighted by how trustworthy its source is (see Trust tiers) and how similar it is to the claim,
      then combined into a **verdict** (`supported` / `refuted` / `mixed` / `insufficient`) and a **0–100
      credibility score**.
5. **Publish or queue** — if the verdict is `supported` and the score clears the configurable auto-publish
   threshold (default 75, adjustable in Editorial → Sources), the article publishes immediately, unattended.
   Otherwise it lands in **Editorial → Review queue** for a human to approve or reject.

Nothing here needs a corroborating story to already exist in a specific format — the pipeline builds its own
evidence corpus over time from everything it has previously ingested, across all languages.

## Trusted sources & trust tiers

Sources are configured in Editorial → Sources (seeded starter list in
`apps/api/src/ingestion/seed/starter-sources.ts` — outlets like BBC Amharic, DW Amharic, VOA Amharic, Washington
Post, ScienceDaily, Fana, Nation Africa, and a few regional/language feeds). Each source has a **trust tier** that
controls how much weight its reporting carries as evidence:

| Tier | Meaning                                        | Weight |
| ---- | ---------------------------------------------- | ------ |
| 1    | Wire service, government, or major broadcaster | 1.0    |
| 2    | General reputable outlet (default)             | 0.7    |
| 3    | Lower-confidence source                        | 0.4    |

A tier-1 source corroborating a claim moves the credibility score much more than a tier-3 source does. Sources can
be added, disabled, or removed at any time from the Sources page; only active sources are scraped.

## Models used (all free, self-hosted — no paid AI API required)

Everything below runs locally via [`@huggingface/transformers`](https://github.com/huggingface/transformers.js)
(the Xenova/transformers.js runtime), so there's no per-request API cost and no data leaves the server:

| Task                                     | Model                                              | Where                                     |
| ---------------------------------------- | -------------------------------------------------- | ----------------------------------------- |
| Translation to English                   | `Xenova/nllb-200-distilled-600M` (Meta's NLLB-200) | `translation/nllb-translation.service.ts` |
| Semantic similarity / evidence retrieval | `Xenova/LaBSE`                                     | `fact-check/embedding.service.ts`         |
| Entailment / contradiction scoring       | `Xenova/nli-deberta-v3-xsmall`                     | `fact-check/nli-verifier.service.ts`      |

These three models are loaded once and cached — the API warms them up automatically on startup so the first real
scrape isn't slowed down waiting for a model to load. A paid Google Translate fallback exists
(`translation/google-translation.service.ts`) and can be switched on with `TRANSLATION_PROVIDER=google` and a
`GOOGLE_TRANSLATE_API_KEY`, but it's off by default in favor of the free local model.

## Manual editorial publishing

Writers, editors, managing editors, and admins can also create and publish articles by hand from
**Editorial → Articles → New article**, completely independent of the scraping pipeline. Manually created drafts
go through the same workflow states (draft → in review → scheduled/published → unpublished), and the exact
date/time a story actually went live is recorded the moment someone hits "Publish" — visible on the article and
in the article list.

For scraped articles, two dates are tracked separately: the source's original publish date/time (when the outlet
first posted it) and this platform's own `publishedAt` (when it went live here, whether that was automatic or by
an editor approving it from the review queue).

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
