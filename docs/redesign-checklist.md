# Redesign implementation and verification checklist

The Next.js reader portal and editorial workspace share the red/neutral tokens in `apps/web/src/app/globals.css`. The workspace uses scoped compatibility styles while older module markup is migrated. Manrope and Cormorant are local fonts; Noto Sans Ethiopic is loaded on demand for Ethiopic glyphs. Keep semantic colors and visible focus styles when extending the interface.

## Route inventory

| Routes | Implementation and verification |
| --- | --- |
| `/` | Editorial hierarchy, live-feed fallback and deduplication; responsive and automated accessibility checks completed. |
| `/stories`, `/stories/[slug]` | Shared cards, listing and article reading layout; live article and responsive states checked. Rich content formats and paywall variants need additional data-driven testing. |
| `/account/login` | Reader sign-in styling and labels checked; a valid reader account was not available for authentication testing. |
| `/subscribe`, `/subscribe/return` | Live plans only, checkout layout and truthful payment-return states; no real payment was initiated. |
| `/membership/[txRef]` | Membership styling and missing-reference state checked; no valid subscription was available. |
| `/editorial/login`, `/editorial/setup` | Login, setup layout, labels and real admin login checked. Account creation was not performed. |
| `/editorial` | Dashboard and live article counts checked with an administrator. |
| `/editorial/articles`, `/editorial/articles/new`, `/editorial/articles/[id]` | List search and pagination, forms, labels, upload limit and unsaved new-draft warning checked. Creating, editing, scheduling and publishing were not performed on the live service. |
| `/editorial/taxonomy`, `/editorial/ads` | Shared styling and role-sensitive management controls. The ad endpoints are not yet deployed, so live ad CRUD and delivery cannot be tested. |
| `/editorial/sources`, `/editorial/review-queue` | Role-sensitive controls, labels, pagination and confirmation disclosures; destructive actions were not submitted. |
| `/editorial/analytics`, `/editorial/billing`, `/editorial/billing/[id]` | Layout and available data checked; missing billing detail checked. No live billing overrides or lower-role accounts were tested. |
| `/api/uploads` | Existing proxy and upload limit preserved; client-side oversize rejection tested. A real upload was not performed. |

## Remaining work and limits

- [x] Desktop and mobile Playwright matrix and screenshots; see [verification report](redesign-verification.md).
- [x] Automated accessibility scan and focused interaction tests on available states.
- [ ] Manual keyboard and screen-reader audit, all loading/error states, valid subscriber/payment flows and all role-specific accounts.
- [ ] Ad CRUD, scheduling and public delivery after deploying its backend.
- [ ] Assess public search, category routes and language switching against available backend and translation support; no inactive controls were added.
- [ ] Replace transitional newsroom CSS compatibility selectors with explicit reusable components as modules are maintained.
- [ ] Configure an unattended web lint setup: the repository's existing `next lint` command prompts for initial ESLint configuration.
