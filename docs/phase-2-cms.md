# Phase 2 CMS Core

This repo now includes the first implementation pass for the content platform core.

## Backend

Base CMS API endpoints are available under `/api/cms`:

- `GET /api/cms/overview`
- `GET /api/cms/categories`
- `POST /api/cms/categories`
- `GET /api/cms/tags`
- `POST /api/cms/tags`
- `GET /api/cms/articles`
- `POST /api/cms/articles`
- `GET /api/cms/articles/:id`
- `PATCH /api/cms/articles/:id`
- `POST /api/cms/articles/:id/submit-review`
- `POST /api/cms/articles/:id/schedule`
- `POST /api/cms/articles/:id/publish`
- `POST /api/cms/articles/:id/unpublish`

Current CMS domain coverage:

- Article model with headline, summary, content, SEO fields, hero image, and author/reviewer names
- Workflow statuses: draft, in review, scheduled, published, unpublished
- Access controls: metered, free, subscriber only
- Categories and tags with many-to-many relationships
- Featured and pinned flags for homepage and section placement
- Revision capture on create, update, and workflow transitions
- Editorial role capability map for writers, editors, managing editors, and admins

## Frontend

Editorial UI routes:

- `/editorial`
- `/editorial/articles`
- `/editorial/taxonomy`

This is currently a polished management shell with representative data so the team can shape workflows and visual direction while live auth and persistence are still being connected.

## Next recommended Phase 2 follow-up

- Replace demo editorial UI data with real API reads
- Add authentication and role-based guards
- Add a real article editor form and media upload flow
- Add migrations for the CMS tables before first shared environment deploy
