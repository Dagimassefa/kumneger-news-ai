# Phase 4 Metering and Paywall

Phase 4 now includes the first metering and reader-access implementation.

## Backend coverage

- Public reader feed endpoint under `/api/reader/feed`
- Public story access endpoint under `/api/reader/articles/:slug`
- Monthly metering based on `FREE_ARTICLE_QUOTA`
- Anonymous reader tracking via a stable browser reader key
- Access decisions for:
  - free article
  - metered article within quota
  - previously read article
  - subscriber-only article
  - quota exhausted
- Persistence of prior reads in the `article_reads` table

## Frontend coverage

- `/stories` to browse published stories
- `/stories/[slug]` to open a reader-facing article page
- Browser reader identity cookie for anonymous tracking
- Soft paywall card with quota usage messaging
- Full-content or preview-content rendering based on access decision

## Current assumptions

- Subscriber-only stories are blocked for now because subscription logic is not implemented yet
- Metering is tracked per browser cookie rather than a full reader account
- First access to a metered published story records the read automatically

## Next recommended follow-up

- Add true reader accounts and connect the meter to authenticated readers
- Connect subscriptions so subscriber-only and quota-exhausted readers can unlock stories
- Add article detail links from editorial preview or homepage surfaces
