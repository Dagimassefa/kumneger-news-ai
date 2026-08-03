# Phase 7 Analytics

Phase 7 now includes the first internal analytics dashboard and KPI aggregation layer.

## Backend coverage

- `GET /api/analytics/dashboard`
- `POST /api/analytics/recommendations/events`
- Aggregated KPIs for:
  - free-to-paid conversion
  - subscriber churn
  - recommendation CTR
  - top-performing content
  - revenue snapshot
  - reliability summary

## Instrumentation

- Recommendation impressions are recorded when `/api/reader/home` serves recommendation sections
- Recommendation clicks can now be recorded through the analytics events endpoint

## Frontend coverage

- `/editorial/analytics` internal dashboard
- Analytics navigation entry in the editorial shell

## Current limitations

- Conversion is currently approximated as successful payments versus distinct monthly readers
- Churn is based on locally recorded subscription states, not a full dunning lifecycle yet
- Reliability is an internal snapshot, not full synthetic uptime monitoring
