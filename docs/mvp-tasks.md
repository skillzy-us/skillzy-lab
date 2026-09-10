# Skillzy MVP — Task Tracker

**Purpose:** The working checklist for the Skillzy MVP build, and the on-disk companion to
the `@mvp` tasks in Todoist (filter: **Skillzy MVP** = `#Skillzy & @mvp`).

**For Claude Code:** Treat this as the running task list for a session. Read it at the start,
work top-down while respecting the phase order (Phase 0 → 1 → 2 → pre-launch → ship), and check
items off (`- [x]`) as they land. When you complete one, add a short note (what/where) and the
date, and mention it in that day's `docs/session-logs/` entry.

**This file is the single source of truth** for the MVP build. The Todoist "Skillzy MVP" filter
is a mirror for at-a-glance planning — keep it roughly in step when convenient, but this file
wins if they ever disagree.

**Target soft-launch:** **2026-09-30** — real families using Track 1 end to end, safely, with
parental consent in place.

**Scope rule:** Only MVP-critical work is on this list. Anything not here (Track 2–4, parent
override, the School Edition, Harden & Scale) is deliberately deferred — see Todoist. Don't pull
deferred work forward without an explicit decision to change scope.

`[P1]` = blocking · `[P2]` = important. Dates are Todoist due dates.

---

## Phase 0 — Foundations
_The safety / infra floor. Must exist before any real user touches the product._

- [ ] `[P2]` **Set up repo, CI/CD, staging/prod split** — due Aug 18
  - Status: substantially done (repo, CI, OIDC, staging/prod per the 7/19 log). The flagged remaining
    cleanup — scoping the deploy roles down from `AdministratorAccess` — is done for **non-prod**
    2026-08-21 (see IAM scoping note under Phase 0 infra items above). Prod's deploy role is still on
    `AdministratorAccess`, pending prod's modules actually being applied first. Leaving open until
    prod is closed out too.
- [x] `[P1]` **Write content safety architecture spec** — due Aug 20 _(hard deadline Aug 20, missed)_
  - The single most important Phase 0 artifact. Covers the five sub-decisions below.
  - Done 2026-08-26: [`docs/content-safety-architecture.md`](./content-safety-architecture.md) —
    most of the underlying decisions were already built during the 2026-08-24 session (real
    Bedrock Guardrail, real handler logic); this doc is the write-up, cross-referenced to the
    actual code/Terraform, plus two real gaps it surfaced and one fixed on the spot (see below).
  - [x] `[P1]` Define input filtering approach — Aug 19
    - Curated-input UI (Track 1's prompt-blank picker) + Bedrock Guardrail (input, `HIGH`
      strength) + auth/kill-switch gate. Per-child rate limiting still open (tracked on the
      AI guardrail wrapper item above).
  - [x] `[P1]` Define output filtering approach — Aug 19
    - Bedrock Guardrail (output, `HIGH` strength) + trace-based classification that never trusts
      the model's own refusal wording.
  - [x] `[P1]` Define system-prompt constraints on the model — Aug 19
    - Done, and fixed a real gap while writing the spec: the system prompt was hardcoded to
      "an animal," stale against `missions.ts`'s multi-mission schema. Generalized to "a topic" in
      `services/ai-wrapper/src/handler.mjs` 2026-08-26 so it correctly covers every mission.
  - [x] `[P1]` Define logging requirements — Aug 19
    - Full-detail DynamoDB log + `flagged-index`/`child_profile_id-index` GSIs + CloudWatch alarms
      documented. One open gap, not yet fixed: the 30-day retention window is still a placeholder
      number (needs a real decision, possibly with counsel) and flagged items aren't protected from
      expiring before a human reviews them if the queue ever backlogs past that window.
  - [x] `[P1]` Define human-review sampling rate — Aug 19
    - Done 2026-08-26, approved by Olivia: 100% of guardrail-flagged interactions + a 5% random
      sample of clean Track 1 traffic (`SAMPLE_RATE_BY_TRACK` in `handler.mjs`). Built alongside a
      review tool: new `services/ai-wrapper/src/review.mjs` Lambda (list + resolve the queue) and
      `apps/web`'s `/internal/review` page (gated by a shared-secret cookie — see
      `content-safety-architecture.md` section 5 for why that's proportionate for now). Merged
      ([PR #17](https://github.com/skillzy-us/skillzy-lab/pull/17)), deployed to non-prod, and
      verified live: reviewed a real flagged interaction end to end (list → resolve → dropped off
      the queue). One display bug found and fixed the same day
      ([PR #18](https://github.com/skillzy-us/skillzy-lab/pull/18)).
- [x] `[P1]` **Build data model v0** (student profile, session logs, track field) — due Aug 20
  - Done 2026-08-21: `infra/terraform/modules/data-store` — single-table DynamoDB design
    (`skillzy-{env}-app-data`) covering users, child profiles, sessions, and consent records, with
    the `track` field kept from the start per the note below. Applied and verified live in non-prod.
- [x] `[P2]` **Build minimal auth/identity model** (student / teacher / parent roles) — due Aug 22
  - Done 2026-08-21: `infra/terraform/modules/auth` — Cognito user pool for parent/teacher/admin
    roles only; children have no independent credential (profile row owned by an adult, per the
    data-minimization notes in `docs/trust-safety-and-compliance.md`). Applied and verified live.
- [x] `[P1]` **Build AI guardrail wrapper service** (`services/ai-wrapper`) — due Aug 27
  - Thin wrapper: input/output filtering + rate limiting + logging. Every track routes through it.
  - **Progress 2026-08-21:** `infra/terraform/modules/ai-wrapper` ships the deployable shell — stub
    Lambda handler + authorizer, API Gateway HTTP API, kill switch, IAM scoped to the real
    data-store/observability resources — applied and verified live in non-prod (401/403/200 all
    confirmed against the real endpoint).
  - **Progress 2026-08-24:** the real guardrail logic is built and verified live — a real Bedrock
    Guardrail (content filters, a self-harm denied-topic policy, PII handling), a real Bedrock
    Converse call with a system-prompt constraint, kill-switch check, and interaction logging.
    Verified both directions against the real endpoint: a normal prompt returns a real
    Bedrock-generated response (`guardrail_action: "allowed"`); an unsafe prompt gets
    `guardrail_action: "blocked"` and lands in the flagged-review queue. Wired into the `apps/web`
    Guided Mission UI end to end (see Phase 1 note below).
  - Done 2026-08-26: per-child rate limiting — the last open piece — is built.
    `handler.mjs`'s `isRateLimited()` is a fixed-window counter in the existing app-data table (no
    new infra): 20 requests / 10 minutes per child, self-expiring via `ttl`, no reset step needed
    since a new window is just a new key. 429s with a kid-friendly message before the Bedrock call
    ever happens. 20/10min is a placeholder like the other untuned numbers in this file — revisit
    once real traffic exists.
- [x] `[P1]` **Build logging & observability pipeline** — due Aug 29
  - Every AI interaction logged before any real user touches the product.
  - Done 2026-08-24: `infra/terraform/modules/observability`'s pipeline (dedicated
    `ai-interaction-logs` table, `flagged-index`/`child_profile_id-index` GSIs, TTL, CloudWatch
    alarms) is now actually logging real interactions from the live `ai-wrapper` handler — confirmed
    both an allowed and a flagged/blocked interaction land correctly, with `review_status: "pending"`
    on the flagged one.

## Phase 1 — MVP Vertical Slice
_One project family, one track (Guided Missions), working end to end._

- [x] `[P1]` **Build Track engine v0 — Track 1 (Guided Missions) only** — due Sep 2
  - Prototype exists (`apps/web`) with a canned flow. This is the real, data-driven engine.
  - **Scope note (2026-08-18):** build this against a reusable mission content schema
    (`mission → ordered steps → {instruction, prompt scaffold, AI-call spec, safety checkpoint,
    hints, reflection}`), not just the one hardcoded flagship mission — so a second Guided Mission
    is a content change, not new engineering. See `docs/curriculum/skillzy-lab-mvp-research.md`.
  - Done 2026-08-26: `apps/web/src/lib/missions.ts` now holds the real
    `mission → topic picker → prompt segments (with cyclable blanks) → hints → reflection
    questions → XP` schema, with two missions (`animal-facts`, `space-facts`) proving a second
    mission is content-only. `GuidedMission.tsx` walks any mission through a `mission-select`
    screen and the full step flow. Verified live in the browser end to end for `animal-facts`
    (mission-select → topic → real `ai-wrapper`/Bedrock call → guardrail badge → reflection →
    publish); `space-facts` has typecheck coverage but not yet a live browser pass — see today's
    session log. PR opened on `fix/wire-resume-lab-button`.
- [x] `[P1]` **Build flagship scripted project flow** (build-a-page with AI) — due Sep 4
  - Prototype UI already covers this flow; wire it to the real `ai-wrapper` instead of canned facts.
  - **2026-08-18 confirmation:** this prompt-driven, no-code flow is the correct MVP lab format —
    explicit decision made to keep the MVP lab experience away from direct code-writing. See the
    deferred note below re: `docs/curriculum/build-your-first-app.md`.
  - Done 2026-08-24: `GuidedMission.tsx` calls the real `ai-wrapper` endpoint through a new
    `apps/web/src/app/api/interact` proxy route (service token stays server-side). Verified live in
    the browser — real AI response, real guardrail badge, through copy/reflection/publish. Still
    not real: "publish" only flips UI state, no actual page persistence (`skillzy.lab/my-page` is a
    static string, not a real route) — that's separate future work, not claimed here.
- [x] `[P2]` **Build minimal student client UI** — due Sep 5
  - Prototype dashboard + mission screens exist; connect dashboard → mission and to live data.
  - Done 2026-09-09: moved the mission route out of `/prototypes/` to the permanent
    `/labs/guided-missions`. Dashboard's "Featured labs" and "Continue lab" hero now pull from
    the real `MISSIONS` content in `lib/missions.ts` (title, tagline, XP) instead of 4 invented
    labs that linked nowhere; both real missions (`animal-facts`, `space-facts`) are live, working
    links. Verified in the browser: dashboard → click a mission card → real mission-select screen,
    clean console, `tsc`/`eslint` clean.
  - Not done (flagged, not faked): XP/streak/leaderboard/badges are still mock — no persisted
    per-child progress exists until the Phase 2 household account model lands. The "Learning
    paths" section (Build Your First App / How AI Thinks / Game Maker Studio) is still decorative
    placeholder content, out of scope here.
- [ ] `[P2]` **Build Guided Mission difficulty ladder — Tiers 2–5**
  - Content + schema design proposal in `docs/curriculum/guided-missions-ladder.md` (2026-08-26):
    Fact Finder → How-To Helper → Compare & Check → Myth Buster → Design Your Own File (capstone).
    Tier 1 (`animal-facts`, `space-facts`) already built. Needs two backward-compatible schema
    additions to `apps/web/src/lib/missions.ts` — `selfCheck`/`allowRevise` (Tiers 3–4) and
    `layoutOptions`/`pageLayout` (Tier 5) — then Tiers 2–5 are content authoring against the
    existing schema.
  - **Not required for the Sep 30 ship gate**, which only needs one Guided Mission end-to-end —
    this is additive content/engagement depth on top of Track engine v0. Timing not yet scheduled.
  - Mirrored in Todoist (`Skillzy MVP` filter) as a parent task with 6 sub-tasks (the 2 schema
    additions + one per content tier).
- [ ] `[P2]` **Internal E2E test with design-partner family (Track 1)** — due Sep 9
  - Phase 1 exit: a real kid completes the mission safely, with logs proving the guardrails worked.

## Phase 2 — Parent & Household
_The legal minimum to let real families in._

- [ ] `[P1]` **Build household account model v0** (parent login + kid profiles) — due Sep 11
- [ ] `[P1]` **Implement age-gating & data minimization** — due Sep 12
- [ ] `[P1]` **Implement verifiable parental consent flow** — due Sep 16
  - Blocking and legal. Confirm the mechanism actually satisfies COPPA **with counsel** before shipping.
- [ ] `[P1]` **Implement COPPA-aligned data handling** (retention, deletion, export, consent records) — due Sep 18
- [ ] `[P2]` **Build parent dashboard v0** (async digest) — due Sep 19

## Pre-launch

- [ ] `[P1]` **Lightweight external security review of the guardrail wrapper** — due Sep 25

## Ship gate

- [ ] `[P1]` **Soft-launch MVP to first real families (external)** — due Sep 30
  - Exit criteria: a real kid completes a Guided Mission, logs prove the guardrails worked, and
    consent + age-gating are enforced. Everything past this is post-MVP.

---

**Deferred (post-MVP), tracked in Todoist — not here:** Track 2, parent override mechanic,
Tracks 3–4, track portability, the School Edition (Phase 4), and Harden & Scale (Phase 5).

**2026-08-18 — Lab Session / "Build Your First App" (Python code-editor path) deferred:** explicit
scope decision to keep the MVP lab experience away from direct code-writing (prompt/AI-directed
building only). The 14-lab Python path in `docs/curriculum/build-your-first-app.md` is marked
deferred there — not on the MVP build list, not tracked in Todoist as `@mvp`. Its pedagogy is
reusable for a future no-code/block-based version if that's ever built. See
`docs/curriculum/skillzy-lab-mvp-research.md` for the research behind this call.

**Source of truth:** this file. The Todoist "Skillzy MVP" filter (`#Skillzy & @mvp`) is a mirror
for at-a-glance planning. Daily notes live in `docs/session-logs/`.
