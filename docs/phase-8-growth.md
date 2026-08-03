# Phase 8 Growth Features

Phase 8 now includes the first implementation of both optional growth tracks:

- subscriber email digest preferences
- referral program foundations

## Backend coverage

- `GET /api/growth/subscriptions/:txRef`
- `PATCH /api/growth/subscriptions/:txRef/digest`
- `POST /api/growth/subscriptions/:txRef/referral-code`
- `GET /api/growth/referrals/:code`

### Digest

- Digest opt-in stored per subscription
- Daily or weekly frequency preference
- Preference management keyed by subscription transaction reference

### Referral

- One referral code per active subscription
- Referral click tracking
- Referral conversion attribution on successful paid subscription activation
- Referral credit tracking in ETB

## Frontend coverage

- Referral code entry in checkout
- Member hub at `/membership/[txRef]`
- Digest preference form
- Referral code generation and share summary
- Return page link into member hub after checkout

## Current limitations

- No outbound email sending job exists yet; this phase stores digest preferences and management state
- Referral claims are tracked internally, but there is no payout or wallet redemption flow yet
