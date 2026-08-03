# Kumneger Media MVP Build Phases

## Recommended order

### Phase 0: Foundation
Build this first because every later module depends on stable auth, data models, deployment, and editorial workflows.

- Monorepo setup: Next.js frontend, NestJS API, shared env strategy
- Aiven MySQL connection and local Docker fallback
- CI basics: install, lint, build, env validation
- Sentry, structured logging, health checks
- Design system foundation: color, typography, spacing, bilingual-ready layout

### Phase 1: Reader Experience Shell
This gives the product a public face and creates the surfaces later modules plug into.

- Landing page
- Section/homepage layout
- Article detail template
- Search/navigation shell
- i18n architecture for Amharic + English
- Accessibility and mobile-first performance baseline

### Phase 2: Content Platform Core
Build before paywall logic so editors can actually create and classify content.

- Editorial roles and permissions
- Article authoring, draft/review/publish workflow
- Categories, tags, featured placement
- Article free/premium flags
- Basic revision history
- Media upload pipeline

### Phase 3: Accounts, Auth, and Identity
Needed before serious subscription and personalized recommendation work.

- Reader sign-up/login
- Session management
- Account settings
- Reading history consent and deletion controls
- Anonymous reader/device identity for metering

### Phase 4: Metering and Paywall
This is the first revenue-critical layer and should ship immediately after identity and article pricing controls exist.

- Monthly free article quota rules
- Logged-in and anonymous quota tracking
- Previously-read article exemption
- Soft paywall UX and subscription CTAs
- Editorial overrides for free and subscriber-only stories

### Phase 5: Subscriptions and Payments
Ship once the paywall is ready so readers can convert end-to-end.

- Monthly and annual plans
- Chapa checkout integration
- Webhook reconciliation
- Renewal reminders
- Dunning flow
- Manual subscription overrides for support

### Phase 6: Recommendations and Growth
Add once enough content and reader behavior data exists.

- Tag/category affinity model
- Trending and top-story fallback
- Personalized feed slots
- Recommendation click tracking

### Phase 7: Internal Analytics
Revenue and editorial teams need this after the platform is generating meaningful usage.

- Conversion funnel
- Subscriber churn
- Top-performing content
- Recommendation CTR
- Uptime/reliability panel

### Phase 8: Nice-to-have Phase 1 items
- Email digest
- Referral program

## First four delivery milestones

### Milestone A
- Foundation scaffold
- Landing page
- DB connectivity
- CI/build scripts

### Milestone B
- CMS core
- Editorial workflow
- Article listing and publish controls

### Milestone C
- Reader auth
- Metering
- Soft paywall

### Milestone D
- Chapa subscriptions
- Reconciliation
- Account subscription management

## Why this order works

- Editorial content has to exist before paywall and recommendation logic can be meaningfully tested.
- Identity has to exist before fair quota enforcement and reader personalization can work.
- Payments should come after paywall rules, otherwise we risk integrating checkout before conversion paths are defined.
- Analytics becomes more useful after the earlier flows are real and instrumented.
