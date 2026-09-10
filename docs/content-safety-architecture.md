# Content Safety Architecture Spec

**Status:** covers the five Phase 0 sub-decisions in [`mvp-tasks.md`](./mvp-tasks.md) — input
filtering, output filtering, system-prompt constraints, logging requirements, human-review
sampling rate. Originally due 2026-08-20; most of the technical decisions were made and
**built and verified live** during the 2026-08-24 session before this doc caught up to them.
All five sub-decisions are now made; the one open item is the log retention window (section 4),
which needs a real number, possibly with counsel. Human-review sampling (section 5) and its
`/internal/review` tool were built and deployed to non-prod 2026-08-26, then verified live against
real data — including a resolve round-trip (Mark OK, item dropped off the queue) and one real
mislabeling bug found and fixed on the spot (a pre-existing flagged item with no `review_reason`
was shown as "Random sample" instead of "Guardrail flagged"). Per-child rate limiting (section 1),
the last gap this doc originally flagged, was also fixed 2026-08-26.

**Companion doc:** [`trust-safety-and-compliance.md`](./trust-safety-and-compliance.md) covers
the *why* — COPPA framing, the five-layer defense-in-depth principle, legal open items. This doc
is the concrete *what*: the actual filter configs, prompts, schemas, and numbers, cross-referenced
to the code and Terraform that implement them.

**Scope:** as built, this covers Track 1 (Guided Missions) only — the only track that exists.
Every decision below should be revisited, not assumed to generalize, when Track 2+ (more
open-ended, higher-risk input) gets built.

---

## 1. Input filtering approach

Three layers, applied in order, before a prompt reaches the model:

1. **Curated input, not free text (Track 1 specific).** A kid never types an arbitrary prompt.
   `apps/web/src/lib/missions.ts`'s `PromptSegment` schema renders a fixed sentence template with
   a handful of tappable "blanks" (e.g. `Tell me [3] [fun] facts about a [fox]`) — each blank
   cycles through a short curated `options` list. The `prompt_text` sent to `/api/interact` is
   always one of a small, enumerable set of safe sentences per mission. This is the strongest
   layer precisely because it's not a filter — there's no unsafe input to catch. **It only holds
   for Track 1's format**; any future track with an open text box needs the layers below to do
   the real work, since this one won't exist there.
2. **Bedrock Guardrail, input side** (`infra/terraform/modules/ai-wrapper/main.tf`,
   `aws_bedrock_guardrail.ai_wrapper`): content filters (`SEXUAL`, `VIOLENCE`, `HATE`, `INSULTS`,
   `MISCONDUCT`, `PROMPT_ATTACK`) at `input_strength = "HIGH"` — the most aggressive Bedrock
   setting, blocking low-severity content too, not just high. A `self_harm` denied-topic policy
   (not a native content-filter category in Bedrock) covers self-harm/suicide content on input. PII
   entities (`EMAIL`, `PHONE`, `NAME`, `ADDRESS`) are anonymized on input; `US_SOCIAL_SECURITY_NUMBER`
   is blocked outright. Applied via `guardrailConfig` on the Converse call itself
   (`services/ai-wrapper/src/handler.mjs`), not a separate `ApplyGuardrail` call.
3. **Auth/authorization gate**, ahead of any model call: the handler verifies the requesting
   `child_profile_id` belongs to the claimed `owner_user_id` and isn't suspended
   (`child.suspended_at`), and checks a kill switch (SSM parameter, `ai-wrapper/kill-switch`) that
   can disable all AI interactions instantly with no deploy. Both are input-side gates in the
   sense that a bad request never reaches Bedrock at all.

**Fixed 2026-08-26 — per-child rate limiting.** `trust-safety-and-compliance.md`'s Layer 1 calls
for per-session/per-child rate limiting; API Gateway's global throttle
(`throttling_burst_limit = 20`, `throttling_rate_limit = 10`) was the only limit that existed
before today, and it isn't scoped per child — a global ceiling shared by every kid using the
product at once. `handler.mjs`'s `isRateLimited()` adds a real per-child limit: a fixed-window
counter (20 requests / 10 minutes) in the existing app-data table, keyed by
`CHILD#{id}` / `RATE_LIMIT#{windowStart}` so a new window is just a new key — no reset step, and
each window self-expires via `ttl` once it's long past. No new infra: reuses the `UpdateItem`
permission the handler's IAM role already had on that table. Returns 429 with a kid-friendly
message before the Bedrock call happens, so a rate-limited request never costs a model invocation.
20/10min is a placeholder, same as the log retention window and sample rate elsewhere in this
doc — sized for a curious kid clicking around, not a traffic model.

## 2. Output filtering approach

1. **Bedrock Guardrail, output side** — the same `aws_bedrock_guardrail.ai_wrapper` resource
   applies content filters at `output_strength = "HIGH"` (all categories except `PROMPT_ATTACK`,
   which Bedrock doesn't apply to output) and anonymizes/blocks the same PII entity types in the
   model's response, not just the prompt. One guardrail resource, applied both directions via the
   same Converse call — not two separate configs to keep in sync.
2. **Classification never trusts the model's own words.** `handler.mjs` reads
   `converseResponse.stopReason === "guardrail_intervened"` and the guardrail trace
   (`trace.guardrail.inputAssessment`) to decide `guardrail_action` (`allowed` / `blocked` /
   `modified`) — never Claude's own refusal phrasing. This matches
   `trust-safety-and-compliance.md`'s explicit principle: refusal training is "a good first line,
   not a sufficient one."
3. **System-prompt scoping** (below) is itself a soft output constraint — asking for exactly 3
   short facts about one topic makes off-topic or long-form unsafe output structurally less likely
   even before the guardrail sees it.
4. **UI-side display**: `GuidedMission.tsx` shows the guardrail's own kid-friendly decline message
   (`blocked_outputs_messaging`: *"I can't help with that one — try asking something else!"*) rather
   than any raw model or error output when `guardrail_action !== "allowed"`.

**Verified both directions live** (2026-08-24 session): a normal prompt returns a real
Bedrock-generated response with `guardrail_action: "allowed"`; a self-harm-adjacent prompt gets
`guardrail_action: "blocked"` and lands in the flagged-review queue.

## 3. System-prompt constraints on the model

Current system prompt (`services/ai-wrapper/src/handler.mjs`, `SYSTEM_PROMPT`):

```
You are a safety-checked assistant inside a children's educational product called Skillzy.
A child (ages 7-14) will ask you for facts about a topic they picked.
Respond with EXACTLY 3 short, fun, age-appropriate facts about that topic, and nothing else.
Do not discuss anything other than the requested topic's facts. Do not ask questions back.
Keep each fact to one or two sentences.
```

Design principles: state the product context and age band explicitly; give an exact, checkable
output contract (3 facts, short, on-topic) rather than a vague "be helpful and safe"; explicitly
forbid the model from steering the conversation (no follow-up questions) since that's a common way
an open-ended chat drifts off the safe, scripted path.

**Gap found while writing this spec, fixed 2026-08-26:** the prompt was hardcoded to "an animal" —
it predated `missions.ts`'s same-day generalization to a multi-mission schema (`animal-facts` and
`space-facts`, with more tiers proposed in `guided-missions-ladder.md`). Generalized the wording to
"a topic"/"that topic" so one system prompt correctly covers every mission rather than being
animal-specific. Chose the wording fix over making the prompt mission-driven data (each `Mission`
carrying its own constraint string) — simpler, and sufficient while every mission is the same
"3 short facts" shape; revisit if a future mission tier needs a genuinely different output
contract (e.g. `guided-missions-ladder.md`'s self-check/revise tiers).

## 4. Logging requirements

Every AI interaction is logged before the response is returned — no sampling at the point of
writing (`logInteraction()` in `handler.mjs`), full detail:

**Table:** `skillzy-{env}-ai-interaction-logs` (DynamoDB, `infra/terraform/modules/observability/main.tf`)
- Key: `session_id` (hash) + `interaction_sk` = `"<ISO8601 timestamp>#<interaction_id>"` (range) —
  sortable by time within a session.
- Attributes: `child_profile_id`, `track`, `prompt_text`, `response_text`, `guardrail_action`,
  `review_status` (`"pending"` if flagged, else `"cleared"`), `flagged` (sparse — only written
  `"true"` when true, so the GSI only ever holds the review queue), `ttl`.
- `flagged-index` GSI (hash `flagged`, range `interaction_sk`) — the queryable review queue: "give
  me everything with `review_status: pending`."
- `child_profile_id-index` GSI — "show me everything this kid did," for incident review or a
  suspend decision.
- Point-in-time recovery and encryption at rest both on.

**Operational logging (separate from the compliance record above):** CloudWatch log group for the
handler Lambda (90-day retention, pre-created so it's controlled from day one rather than
defaulting to never-expire), a metric filter counting `flagged: true` log lines, and a CloudWatch
alarm (`flagged_rate_spike`) if more than 5 flagged interactions land in 5 minutes — signal that
the review queue may be getting overwhelmed or something is actively being probed. No
`alarm_actions` wired yet (no alerting destination decided — Slack/email/PagerDuty is a product
decision, not one to invent here).

**Open — retention window.** `LOG_RETENTION_DAYS = 30` in `handler.mjs` is an explicit
placeholder, called out in its own comment as *"not an answer to [the retention] decision."*
Recommendation to bring to Olivia/counsel: 30 days is reasonable for `cleared` interactions as a
default, but a `flagged` interaction (pending or completed human review) probably needs to survive
independently of that 30-day clock — right now the `ttl` is computed identically regardless of
`flagged` status, so a flagged interaction could expire out of DynamoDB before anyone reviews it if
the review backlog ever exceeds 30 days. Fix once a real number is confirmed: compute
`ttl = interaction_time + max(retention_days, flagged_hold_days)`, per the TODO already left in
`modules/observability/main.tf`.

**Fixed 2026-08-26 — review-queue consumer.** `services/ai-wrapper/src/review.mjs` (a new Lambda,
`skillzy-{env}-ai-wrapper-review`) queries `flagged-index` and lets a reviewer mark an item
`reviewed` or `escalated` with a note. `apps/web`'s `/internal/review` page is the UI — see section
5 below. Deployed to non-prod and verified live: listed a real flagged item, resolved it, confirmed
it dropped off the queue.

## 5. Human-review sampling rate

**Decided and built 2026-08-26** (approved by Olivia): 100% of guardrail-flagged interactions,
plus a 5% random sample of clean (`allowed`) Track 1 traffic, land in the review queue. Matches
`trust-safety-and-compliance.md`'s principle ("sampling scales with track, scripted tracks get
lighter sampling") with an actual number attached for the one track that exists. Sampling clean
traffic matters independent of whether the guardrail is working correctly — it's the only way to
catch a guardrail *false negative* (something genuinely unsafe scored "allowed") and the only
ongoing signal for whether the system prompt and guardrail thresholds produce good, on-brand
output, not just "not unsafe" output.

`SAMPLE_RATE_BY_TRACK` in `services/ai-wrapper/src/handler.mjs`: `track_1: 0.05`, everything else
defaults to `1.0` (100%) until a track's guardrail/system-prompt combo is proven in production. 5%
is a starting point sized for a small design-partner cohort, not a traffic model — revisit once
real usage volume exists.

**Review tool, built same day:** `apps/web`'s `/internal/review` page lists the queue (newest
first, `review_status: pending`) and lets a reviewer mark each item `Mark OK` or `Escalate` with an
optional note — backed by the new `review.mjs` Lambda (section 4). Gated by a shared-secret cookie
(`REVIEW_ACCESS_CODE` env var, `apps/web/src/lib/reviewAuth.ts`) rather than real per-user auth —
`apps/web` has no Cognito wiring at all yet, and a full login flow was disproportionate scope for
"just Olivia reviewing, for now." Revisit if/when more reviewers need their own accounts.

**Deployed and verified live in non-prod 2026-08-26.** Logged into `/internal/review`, saw a real
guardrail-flagged interaction from the review queue, resolved it (`Mark OK`), confirmed it dropped
off the list. Also caught and fixed one real bug in the process: an item logged before
`review_reason` existed had no such field, and the label defaulted it to "Random sample" instead of
"Guardrail flagged" — fixed by falling back to `guardrail_action` when `review_reason` is absent
([PR #18](https://github.com/skillzy-us/skillzy-lab/pull/18)).

---

## Summary — what's decided vs. still open

| Sub-decision | Status |
|---|---|
| Input filtering | **Decided & built.** Curated-input UI (Track 1) + Bedrock Guardrail (input) + auth/kill-switch gate + per-child rate limiting (added 2026-08-26). |
| Output filtering | **Decided & built.** Bedrock Guardrail (output) + trace-based classification (never trusts model refusal) + kid-friendly decline messaging. |
| System-prompt constraints | **Decided & built.** Tight single-purpose prompt, generalized 2026-08-26 to cover any mission topic (was animal-specific and stale against the multi-mission schema). |
| Logging requirements | **Decided & built, one gap.** Full-detail DynamoDB log + flagged GSI + CloudWatch alarms exist, plus a review-queue consumer (`review.mjs` + `/internal/review`) as of 2026-08-26. Retention window is still a placeholder number, and flagged items aren't protected from expiring before review. |
| Human-review sampling rate | **Decided, built & deployed 2026-08-26.** 100% of flagged + 5% of clean Track 1 traffic, both reviewable and resolvable via `/internal/review` — verified live against real non-prod data. |
