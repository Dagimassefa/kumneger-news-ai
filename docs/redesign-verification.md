# Redesign verification report

The local frontend was run against `https://kumneger-api.onrender.com`. An existing administrator account was used for protected screens. Verification was read-only: no article, source, advertisement, account, payment, or subscription records were changed.

## Responsive and visual checks

Playwright checked 17 live public and authenticated routes at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels (136 route/width combinations), with no document-level horizontal overflow. A follow-up checked nine modified and missing-data routes at the same widths (72 combinations), again with no document-level overflow. Tables can scroll within their own containers. Screenshots and raw results are in `reports/redesign/`; `matrix-*` files are viewport captures. The missing-membership and missing-billing checks do not substitute for valid-record checks.

## Accessibility and interactions

Axe-core checks for WCAG 2.0/2.1 A and AA tags reported zero automated violations for 15 main routes at 390 and 1440 pixels after fixes. Follow-up scans covered article and payment return details and the modified source, review, taxonomy and billing screens. Automated scans do not establish WCAG 2.2 compliance or replace manual assistive-technology testing. The local Ethiopic font was verified to load for Ethiopic text.

Playwright verified public mobile navigation and Escape dismissal, article pagination, search empty state, article field labels, oversize image rejection, the unsaved new-draft warning, advertisement field labels and the publication confirmation disclosure. No confirmation submit button was activated. Results are recorded in `interaction-results.json`.

## Build and test results

The web and API production builds, workspace type checks, and seven existing API tests passed. With the frontend pointed at an unavailable API, Playwright verified that the homepage and subscription page show unavailable states, invented prices and checkout controls are absent, and a payment return without a reference reports the missing reference. The existing web lint script opens an interactive setup prompt because ESLint is not configured; it is not an unattended check.

## Limits

- The deployed advertisement API is not available yet. The form, confirmation and public placement were styled, but real ad CRUD, scheduling and delivery remain unverified.
- Live writes, checkout/payment, valid subscriber membership, editorial roles other than the supplied administrator, and all asynchronous error states remain untested. Tests deliberately did not alter production data.
- Screenshots and automated scans do not verify every visual state, keyboard path, performance metric or screen reader. An earlier hydration warning was not reproduced in the final automated matrix; continue to monitor it.
