# Content Safety Architecture Spec

**Status:** covers the five Phase 0 sub-decisions in [`mvp-tasks.md`](./mvp-tasks.md) — input
filtering, output filtering, system-prompt constraints, logging requirements, human-review
sampling rate. Originally due 2026-08-20; most of the technical decisions were made and
**built and verified live** during the 2026-08-24 session before this doc caught up to them.
This doc is the write-up of those decisions plus the two still genuinely open (retention window,
review sampling rate).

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

**Known gap — rate limiting.** `trust-safety-and-compliance.md`'s Layer 1 calls for per-session/
per-child rate limiting; this is **not implemented**. The only rate limit today is API Gateway's
global throttle (`throttling_burst_limit = 20`, `throttling_rate_limit = 10` — solo-builder-scale
defaults, not tuned to real traffic, and not scoped per child). A child hammering the endpoint
today is only stopped by that shared global ceiling, not anything specific to them. Tracked as an
open Phase 0 item in `mvp-tasks.md`.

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

**Open — no review-queue consumer exists.** The `flagged-index` GSI is real and queryable, but
there is no UI, script, or process that actually reads it yet — reviewing today means a manual
DynamoDB console query. Fine at zero real users; needs to exist before `mvp-tasks.md`'s Phase 1
"Internal E2E test with design-partner family" milestone, since that's the first point a flagged
interaction could plausibly happen to a real (if design-partner) kid.

## 5. Human-review sampling rate

**Currently implemented:** 100% of guardrail-flagged interactions land in the review queue
(`review_status: "pending"`, queryable via `flagged-index`) — matches
`trust-safety-and-compliance.md`'s non-negotiable principle: *"anything a classifier flags gets
reviewed 100% of the time — never just sampled."*

**Not implemented:** any sampling of `allowed`/`cleared` interactions. Today, a normal, guardrail-
passed interaction is logged but never queued for human review at all — there's no code path that
marks a random subset of clean traffic for review. This matters independent of the guardrail
working correctly: it's the only way to catch a guardrail *false negative* (something genuinely
unsafe that the guardrail scored as "allowed") and the only ongoing signal for whether the system
prompt and guardrail thresholds are actually producing good, on-brand output — not just "not
unsafe" output.

**Proposed rates** (needs Olivia's sign-off — this is a product/ops-capacity call, not a purely
technical one):

| Track | Risk profile | Proposed sample of `cleared` interactions |
|---|---|---|
| Track 1 (Guided Missions) | Fully scripted, curated-input, tightly system-prompted — lowest risk | 5% random sample |
| Future, more open-ended tracks | Freer input, less scoped — higher risk | Start at 100% until the guardrail/system-prompt combo is proven in production, then dial down |

This mirrors `trust-safety-and-compliance.md`'s stated principle ("sampling scales with track,
scripted tracks get lighter sampling") with an actual number attached for the one track that
exists. 5% is a starting point sized for a small design-partner cohort, not a traffic model — revisit
once real usage volume exists.

**Not yet built:** the sampling mechanism itself. Would need `logInteraction()` to compute a random
sample decision (e.g. a config-driven `sample_rate` per track, `Math.random() < rate`) and set
`review_status: "pending"` on the sampled subset the same way flagged items are — plus the queue
consumer from item 4 above to actually act on it.

---

## Summary — what's decided vs. still open

| Sub-decision | Status |
|---|---|
| Input filtering | **Decided & built.** Curated-input UI (Track 1) + Bedrock Guardrail (input) + auth/kill-switch gate. Per-child rate limiting still open. |
| Output filtering | **Decided & built.** Bedrock Guardrail (output) + trace-based classification (never trusts model refusal) + kid-friendly decline messaging. |
| System-prompt constraints | **Decided & built.** Tight single-purpose prompt, generalized 2026-08-26 to cover any mission topic (was animal-specific and stale against the multi-mission schema). |
| Logging requirements | **Decided & built, two gaps.** Full-detail DynamoDB log + flagged GSI + CloudWatch alarms exist. Retention window is a placeholder number, and flagged items aren't protected from expiring before review. No review-queue consumer exists yet. |
| Human-review sampling rate | **Partially decided.** 100% of flagged = decided and built. Sampling of clean traffic has a proposed rate (5% for Track 1) but is not yet built, and needs explicit sign-off since it's a product/ops call. |
