# Skillzy AI Lab

A safe, self-serve AI Lab where kids build things with AI's help — guided by a gradual-release-of-responsibility track system, with safety and parent/teacher visibility built in from the start.

See [`docs/`](./docs) for the product/GTM planning docs (30/60/90 plan, MVP technical roadmap, lab concept doc) that this repo's structure follows.

## Repo layout

```
apps/web/            student app + parent dashboard (later: teacher console)
services/ai-wrapper/ guardrail service — input/output filtering, rate limiting, logging around the model API
packages/shared/      shared types/schemas (track model, student profile, consent records)
infra/terraform/      AWS infra as code, one env per non-prod/prod
.github/workflows/    CI/CD
docs/                 planning docs
brand-assets/         logo/brand
```

## Status

Phase 0 (Foundations) — repo, CI/CD, and infra scaffolding. No application code yet. See [`docs/roadmap-and-planning`](./docs/roadmap-and-planning) for the phase sequencing.
