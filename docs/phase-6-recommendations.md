# Phase 6 Recommendations

Phase 6 now includes a lightweight recommendation engine and reader-facing recommendation surfaces.

## Backend coverage

- `GET /api/reader/home?readerKey=...`
- `GET /api/reader/articles/:slug/recommendations?readerKey=...`
- Tag and category affinity scoring based on recent reading history
- Trending ranking based on current-month read counts
- Editorial fallback when a reader has no history yet
- Related-story recommendations on article pages

## Frontend coverage

- `/stories` now renders:
  - top stories
  - recommended stories
  - trending stories
- `/stories/[slug]` now renders a `Read Next` section

## Recommendation logic

- If the reader has history:
  - recent tags and categories increase relevance scores
  - featured and pinned stories get a small boost
  - unread stories are preferred
- If the reader is new or anonymous with no history:
  - editorial and trending fallback is used

## Next recommended follow-up

- Add explicit recommendation click tracking
- Blend subscriber state into ranking once subscription unlocks are connected
- Introduce section-specific or language-specific recommendation weighting
