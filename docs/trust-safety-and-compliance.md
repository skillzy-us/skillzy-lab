# Trust, Safety & Compliance — Working Doc

**Not legal advice.** This is the technical/architectural side of compliance — what to build and why. The privacy policy, terms of service, actual consent mechanism, and NDPA/contract terms (if the school channel reopens later) need review by a COPPA/ed-tech lawyer before real children's data touches the product. That lawyer has not been engaged yet as of this doc — see the [30/60/90 plan](./onboarding/skillzy-cto-30-60-90-plan.md), which already called this out as a day-30 priority. Get it moving in parallel with infra, not after.

## Current go-to-market scope (as of this doc)

Selling to **after-school programs and parents directly** — not (for now) public school districts. This matters for compliance framing:

- **No public-school FERPA/NDPA track right now.** The Student Data Privacy Consortium NDPA work in the original roadmap is relevant if/when public district sales resume, but isn't the near-term compliance driver.
- **After-school programs are usually not FERPA-covered entities.** FERPA binds "educational agencies or institutions" receiving federal funding — most after-school programs (community orgs, private enrichment providers, YMCA-type orgs) aren't that, even when they operate on school grounds. Don't assume an after-school program's enrollment paperwork can substitute for COPPA parental consent the way a FERPA-covered school's authorization sometimes can for in-classroom tools — that consent-substitution exception is narrow and school-specific. **Confirm this with counsel before designing around it, but the safer default assumption is: no substitution.**
- **Practical effect: COPPA applies the same way across both channels.** Whether a parent signs up directly or an after-school program enrolls a child, the individual **parent** is very likely still the one who needs to give verifiable parental consent, per child. An after-school program buying seats is a billing/procurement relationship layered on top of the same consent flow — not a separate consent regime.
- **Product implication:** the after-school program channel probably needs an "enroll → invite parent → parent completes consent + account" flow (program pays/administers seats, but each parent still individually consents), rather than the program's own paperwork covering consent on the parent's behalf. This is a real product-flow design point, not just a policy footnote — flag it for the roadmap once we're back in product planning.

## 1. Model provider: Amazon Bedrock + Claude

**Decision: use Bedrock, not Anthropic's API directly**, given the AWS-centric infra already built.

Why this is a compliance choice, not just a convenience one:
- One vendor contract (AWS's existing Customer Agreement) instead of a second, separate DPA with Anthropic — fewer sub-processor relationships to disclose and get reviewed.
- Bedrock's standard position is that inputs/outputs aren't used to train underlying foundation models and aren't shared with the model provider for the provider's own purposes. **Get AWS's current exact commitment in writing from your account team before launch** — don't treat this summary as the binding text.
- IAM-based access (reuses the OIDC/role setup already built) instead of a separate API key to manage and rotate.
- One logging/audit trail (CloudTrail/CloudWatch) instead of a second provider dashboard to correlate against the human-review-sampling requirement below.

**Still to verify (not something this doc can certify):**
- Written confirmation from AWS that this specific use case — a children's education product where Skillzy is the COPPA "operator" and AWS/Bedrock is a data processor — is acceptable under the standard agreement.
- Keep the actual model call behind `services/ai-wrapper`'s internal interface so switching models/providers later is a config change, not a rebuild.

## 2. COPPA — the primary compliance framework here

Since the product is squarely directed at kids 7–14, COPPA applies to essentially the whole build, across both the direct-to-parent and after-school-program channels (see scope note above).

**Core obligations:**
- A lawyer-drafted privacy policy stating exactly what's collected and why.
- **Verifiable parental consent (VPC) before any personal info collection.** Since signup is paid-only, the payment transaction at signup is one of the FTC-accepted VPC methods — this is the easy path already available. **Counsel must confirm the specific checkout flow actually functions as consent** (the parent needs to see and acknowledge what they're consenting to *at* that step, not just incidentally enter a card number).
- Parent ability to review, export, and delete the child's data, and revoke consent at any time — this is the parent dashboard's actual job, not a nice-to-have.
- Data minimization: first-name-only, no child email, no persistent ad-tracking identifiers (already the direction in the [lab concept doc](./roadmap-and-planning/skillzy-lab-concept-doc.md)).
- Retention limits with an actual number attached — e.g., raw interaction logs kept N days for safety review, then anonymized or purged. "Log everything for safety" and "minimize retention" are in tension; resolve that tension with a real policy, not silence.

**Build items this implies** (for when we're back in infra/product mode):
- A `consent_records` table: who consented, when, method, and which policy version — already implied by the data model notes in the roadmap, now with a concrete legal reason to exist.
- An automated retention/deletion job, not a manual process.
- A parent-facing data export/delete flow, reachable from the dashboard.
- A sub-processor list kept current (AWS services, Bedrock, any future vendor) for the privacy policy.

## 3. FERPA — parked for now

FERPA binds schools/districts, not vendors directly, and operates through contract terms (like the NDPA) that a FERPA-covered institution requires from vendors it works with. Since the current GTM scope is after-school programs and direct-to-parent — not public school districts — this isn't the active compliance driver. Revisit if/when public-district sales reopen; the original roadmap's NDPA groundwork is still the right starting point at that point.

## 4. Trust & safety architecture — layered defense in `services/ai-wrapper`

Kids will actively try to break this as a feature of being curious, not a bug in the user base — design for that, and never rely on any single layer.

**Layer 1 — before the model sees anything:**
Input classifier blocking self-harm/sexual/violent/hate content and PII requests before they're sent; PII scrubbing on anything typed; rate limiting per session/user.

**Layer 2 — Bedrock Guardrails, tuned conservative:**
Bedrock's native Guardrails (content filters, denied topics, word filters, PII redaction) sit between the wrapper and the model call. Set thresholds to block low-severity content too, not just high, and apply to both input and output.

**Layer 3 — output filtering, same rigor as input:**
Run every model response back through a filter before it reaches the child's screen. Never rely on Claude's own refusal training alone — a good first line, not a sufficient one.

**Layer 4 — logging + human review, sampling scaled to track risk:**
Every interaction logged before any real user touches the product (Phase 0 policy, already in place as a principle). Sampling rate scales with track: light on Track 1 (fully scripted, low risk), heavier on Track 3/4 (open-ended, higher risk) — mirrors the "less-guided tracks get tighter monitoring" principle already in the concept doc. Anything a classifier flags gets reviewed 100% of the time — never just sampled.

**Layer 5 — kill switch and incident response:**
A single config toggle to disable AI interactions instantly, no deploy required. Ability to suspend one specific child's account quickly if they're repeatedly probing for unsafe content. A written incident runbook: what happens, and who gets told — including the parent — if something unsafe actually reaches a child.

## Open items

- [ ] Engage COPPA/ed-tech lawyer (30/60/90 plan day-30 item, not yet done)
- [ ] Confirm with counsel: does an after-school program's enrollment ever substitute for individual parental consent, or is per-parent VPC always required?
- [ ] Get AWS's Bedrock data-use commitment in writing for this use case
- [ ] Design the after-school-program "institution pays, parent consents" account/consent flow
- [ ] Define the actual retention window (a number, not a principle) for interaction logs
- [ ] Decide the human-review sampling rates per track, concretely
