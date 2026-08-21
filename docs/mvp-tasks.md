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
  - Status: substantially done (repo, CI, OIDC, staging/prod per the 7/19 log). Confirm remaining cleanup and close.
- [ ] `[P1]` **Write content safety architecture spec** — due Aug 20 _(hard deadline Aug 20)_
  - The single most important Phase 0 artifact. Covers the five sub-decisions below.
  - [ ] `[P1]` Define input filtering approach — Aug 19
  - [ ] `[P1]` Define output filtering approach — Aug 19
  - [ ] `[P1]` Define system-prompt constraints on the model — Aug 19
  - [ ] `[P1]` Define logging requirements — Aug 19
  - [ ] `[P1]` Define human-review sampling rate — Aug 19
- [ ] `[P1]` **Build data model v0** (student profile, session logs, track field) — due Aug 20
  - Keep the `track` field even with one value — avoids a later schema migration.
- [ ] `[P2]` **Build minimal auth/identity model** (student / teacher / parent roles) — due Aug 22
- [ ] `[P1]` **Build AI guardrail wrapper service** (`services/ai-wrapper`) — due Aug 27
  - Thin wrapper: input/output filtering + rate limiting + logging. Every track routes through it.
- [ ] `[P1]` **Build logging & observability pipeline** — due Aug 29
  - Every AI interaction logged before any real user touches the product.

## Phase 1 — MVP Vertical Slice
_One project family, one track (Guided Missions), working end to end._

- [ ] `[P1]` **Build Track engine v0 — Track 1 (Guided Missions) only** — due Sep 2
  - Prototype exists (`apps/web`) with a canned flow. This is the real, data-driven engine.
  - **Scope note (2026-08-18):** build this against a reusable mission content schema
    (`mission → ordered steps → {instruction, prompt scaffold, AI-call spec, safety checkpoint,
    hints, reflection}`), not just the one hardcoded flagship mission — so a second Guided Mission
    is a content change, not new engineering. See `docs/curriculum/skillzy-lab-mvp-research.md`.
- [ ] `[P1]` **Build flagship scripted project flow** (build-a-page with AI) — due Sep 4
  - Prototype UI already covers this flow; wire it to the real `ai-wrapper` instead of canned facts.
  - **2026-08-18 confirmation:** this prompt-driven, no-code flow is the correct MVP lab format —
    explicit decision made to keep the MVP lab experience away from direct code-writing. See the
    deferred note below re: `docs/curriculum/build-your-first-app.md`.
- [ ] `[P2]` **Build minimal student client UI** — due Sep 5
  - Prototype dashboard + mission screens exist; connect dashboard → mission and to live data.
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
