# Phase 3 Auth

Phase 3 now includes the first editorial authentication and authorization layer.

## Backend coverage

- JWT-based editorial login under `/api/auth/login`
- Editorial writer registration under `/api/auth/register`
- First-admin bootstrap under `/api/auth/bootstrap-admin`
- Authenticated profile lookup under `/api/auth/me`
- Password hashing using Node `crypto.scrypt`
- Editorial user entity with role, active state, and last login time
- CMS protection with JWT auth guard and role guard

## CMS role enforcement

Current role protections:

- Writers, editors, managing editors, and admins can read CMS data
- Writers and above can create, edit, and submit articles for review
- Editors and above can schedule and unpublish
- Managing editors and admins can publish
- Managing editors and admins can create categories and tags

## Frontend coverage

- `/editorial/login` for editorial sign-in
- Protected `/editorial/*` routes via middleware
- Server-side session validation before rendering editorial pages
- Authenticated CMS fetches using the stored editorial token
- Sign-out action from the editorial shell

## Setup notes

- Set `JWT_SECRET` in `.env`
- Set `EDITORIAL_BOOTSTRAP_KEY` in `.env`
- For early development, `DB_SYNCHRONIZE=true` will allow TypeORM to create the auth and CMS tables automatically
- For Aiven SSL, set `DB_CA_PATH` if you need to provide the CA certificate explicitly
