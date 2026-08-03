# Phase 5 Billing and Chapa Integration

Phase 5 now includes the first subscription and payment implementation.

## Official Chapa references used

- Initialize transaction: `POST https://api.chapa.co/v1/transaction/initialize`
- Verify transaction: `GET https://api.chapa.co/v1/transaction/verify/<tx_ref>`
- Webhooks: Chapa sends transaction events and recommends verifying the final transaction state server-side before granting value

Sources:

- https://developer.chapa.co/integrations/accept-payments
- https://developer.chapa.co/integrations/verify-payments
- https://developer.chapa.co/integrations/webhooks

## Backend coverage

- Public billing plans endpoint
- Public checkout-session creation endpoint
- Transaction verification endpoint
- Chapa callback endpoint
- Chapa webhook endpoint with signature validation
- Subscription, plan, and payment transaction persistence
- Manual subscription override endpoint for managing editors and admins

## Frontend coverage

- `/subscribe` plans and checkout form
- `/subscribe/return` post-payment status page
- Paywall CTA now routes into the subscription flow

## Required environment variables

- `CHAPA_SECRET_KEY`
- `CHAPA_WEBHOOK_SECRET`
- `CHAPA_BASE_URL`
- `CHAPA_CALLBACK_URL`
- `CHAPA_RETURN_URL`

## Important implementation note

This version activates subscriptions after successful Chapa verification, but it does not yet connect those active subscriptions back into the paywall unlock path. That is the next logical follow-up after payment plumbing.
