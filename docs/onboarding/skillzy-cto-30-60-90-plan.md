# Skillzy — CTO 30/60/90 Day Plan
**Pivot: from live AI/cyber workshops → a self-serve "AI Lab" where kids build safely on their own**

*Assumptions I'm making (correct me and I'll adjust):* you're pre/early-seed, small team (few engineers or none yet), Skillzy today runs live/cohort workshops (ages 7–14) on AI, data, cyber awareness, and communication, and the pivot means turning that curriculum into a **sandboxed, guided product** kids can use with less live facilitation — not just new marketing copy on the same Zoom-based delivery. Moving fast means shipping a narrow, safe MVP in weeks, not a full platform in month three.

---

## Operating principles for the first 90 days

1. **Safety is the product, not a feature.** For a company whose users are minors interacting with generative AI, your differentiation *is* trust — parents, schools, and eventually app-store/COPPA reviewers will judge you on this before they judge your UX. Bake age-gating, content filtering, and data minimization into the architecture from day one; retrofitting it later is expensive and slow.
2. **Ship a thin vertical slice fast, not a wide platform slowly.** One age band, one "build something" project type, one safe AI interaction pattern — working end to end — beats a broad roadmap that's 20% done everywhere.
3. **Instrument everything from day one.** You can't do GTM or product iteration without knowing what kids actually do in the lab.
4. **Get a compliance backstop early.** You are not a lawyer, and this is genuinely a domain where a wrong call is costly (COPPA, state student-privacy laws like SOPIPA, potentially FERPA if you sell into schools). Get a lawyer with kids'-ed or COPPA experience in the loop by day 30, even if just for a paid review — don't let this slide to day 90.

---

## Days 1–30 — Listen, audit, and de-risk

**Goal:** understand what exists, agree on what "the lab" actually is, and remove the landmines before you build on top of them.

### Product
- Sit in on (or watch recordings of) current live workshops end to end. Note exactly which moments are "aha" moments for kids vs. which are logistics/friction (this tells you what to automate first).
- Interview the instructors (Ismail, Ritika, others) — they hold the tacit curriculum knowledge that needs to become product logic.
- Talk to 8–10 parents and, with consent, a handful of kids directly. You're validating: what does "building something on their own" mean to them — a website, a game, an art project, a chatbot?
- Write a one-page **Lab Concept Doc**: age bands, one flagship "build" experience (e.g., "build and publish a small website with AI help" — matches your existing 90-minute workshop hook), and what "safely" concretely means (no open internet chat, no PII collection, moderated outputs, parent visibility).

### Tech
- Audit current stack: website, any workshop tooling, CRM, payment/booking system, data currently stored on kids/parents. Document what's compliant today and what isn't.
- Decide the core architecture bet early: sandboxed AI environment (your own guardrailed wrapper around a model API) vs. building on an existing safe-AI-for-kids platform. Given your differentiation is trust + curriculum, I'd default to a **thin proprietary layer over a foundation model API with your own filtering/logging**, not training anything from scratch.
- Stand up basics: a real staging/production split, a repo, CI, and an incident/logging pipeline — unglamorous, but you cannot safely put a chat/build interface in front of children without logging and abuse-monitoring from day one.
- Draft a content-safety architecture: input filtering, output filtering, model system-prompt constraints, human-review sampling, and a kill switch. This is your single most important technical artifact this month.

### Go-to-market
- Map current funnel (free live workshop → paid classes) and pull conversion numbers. This tells you whether the pivot should sit *alongside* the workshop funnel (lab as homework/practice between sessions) or *replace* it.
- Identify 3–5 design-partner families or a school/homeschool co-op willing to pilot an ugly-but-safe MVP in exchange for free access and feedback.

### Org
- Get legal engaged on COPPA/data-privacy review of the concept doc before any building starts on real user data.
- Decide your build-vs-hire posture for the next 90 days — can you personally ship the MVP, or do you need 1 contractor now?

**End-of-30-days deliverable:** Lab Concept Doc + safety architecture doc + working staging environment with a single, ugly, internally-testable AI interaction (e.g., a kid can prompt an AI to help write website copy, with filtering visibly working).

---

## Days 31–60 — Build the narrow MVP and get it in front of real kids

**Goal:** a working, safe, single-flow lab experience live with your design-partner families.

### Product
- Ship **one flagship build project** end-to-end (e.g., "Build Your First AI-Powered Website"), matching your existing 90-minute workshop hook so you're extending something proven, not inventing demand.
- Build in a lightweight "ethics & safety" checkpoint into the flow itself — e.g., before a kid publishes something, a short prompt-reflection step ("why did you ask the AI this?"). This makes the ethics/cybersecurity learning goal a mechanic, not a separate lesson.
- Parent dashboard v0: what their kid built, time spent, any flagged interactions. Parents are your trust-anchor and often your paying customer — give them visibility from the start.

### Tech
- Finalize the guardrail stack: prompt/response filtering, rate limiting, PII scrubbing, and human-in-the-loop review of a sample of interactions.
- Age-gate and account model: parent-managed accounts, no direct data collection from under-13s beyond what's essential (name/first-name-only, no email required from the child).
- Basic analytics: funnel from signup → first build → completion → return visit.
- Load in your first automated content moderation review — don't rely on the model's own safety layer alone; add your own classifier or rules layer on top, and keep humans reviewing samples.

### Go-to-market
- Run the MVP with your 3–5 design-partner families/co-op. Weekly feedback loop.
- Start building the "trust" GTM narrative in parallel: a short explainer (blog/video) on exactly how safety works — this becomes your differentiator against generic AI chatbots parents are (rightly) wary of.
- Line up 1–2 school or homeschool-network conversations for a fall pilot (schools plan far ahead, so start the relationship now even if the sale is 90+ days out).

### Org
- Lock the COPPA/privacy policy and terms of service with legal counsel before any child outside your design partners touches the product.
- If you haven't hired, bring on your first contractor/engineer focused on the safety/moderation layer — this is the part that shouldn't be a solo bottleneck on you.

**End-of-60-days deliverable:** live MVP with design partners, parent dashboard v0, safety stack reviewed by counsel, first GTM trust-narrative content published.

---

## Days 61–90 — Validate, harden, and set up the next quarter

**Goal:** prove the lab works for a real (small) cohort, tighten the parts that broke, and walk into month 4 with a roadmap and a pitch.

### Product
- Expand from 1 to 2–3 build projects across your age bands, based on what design partners actually engaged with.
- Add a lightweight "share/showcase" moment (kids proudly explaining what they built, matching your existing brand promise) — this is also organic GTM fuel (parents share).
- Formalize the curriculum-to-product mapping so instructors can help scale content without you personally building every module.

### Tech
- Fix whatever broke during the pilot — expect this, budget time for it, don't treat it as a detour.
- Add basic scalability: can the current stack handle 10x the design-partner cohort without you re-architecting? If not, that's your month-4 project, not month-3.
- Formal security review (even a lightweight external pentest/checklist) before any wider public launch — this is a "kids + AI + internet" product, so this isn't optional polish.

### Go-to-market
- Package pilot results (engagement, parent testimonials, safety record) into a launch/investor narrative.
- Decide and prep the wider launch motion: direct-to-parent (ads, current workshop funnel), or school/co-op partnerships, or both — pick a primary channel to focus month 4 on rather than spreading thin.
- If fundraising: this is your "we shipped, it's safe, parents and kids love it" proof point.

### Org
- Write the 90-day retro: what took longer than expected (safety work almost always does), what the real month-4 hiring need is (usually: one more engineer + either a curriculum/content person or a moderation/trust-safety person).
- Set month 4–6 roadmap: broaden age bands, add project types, deepen school GTM, or formalize a trust & safety function — pick based on what the pilot actually showed you.

**End-of-90-days deliverable:** validated MVP with a real (if small) usage record, security review complete, GTM narrative and channel decided, month-4 roadmap and hiring plan.

---

## School GTM track (runs in parallel to the above, not instead of it)

Modeled on how typing tools (Typing.com, TypingClub) grew inside districts, adjusted for the fact that a generative-AI product faces much heavier data/compliance review than a typing tutor ever did.

**Why now:** state K-12 AI policy is moving fast and creating real deadlines and new buyers — e.g., Ohio requires every public/community/STEM school to have a board-approved AI policy by July 1, 2026; Alabama now requires an AI-inclusive computer science course for graduation; Maryland's law creates a district-level "AI coordinator" role and supports certification of compliant AI tools; Idaho and South Carolina now require formal vendor-review protocols before districts can buy AI tools. Position Skillzy as "helps you meet your new state AI-policy requirement," not just "teaches kids to prompt."

**What's different from the typing-tool playbook:** typing tools could grow through pure teacher self-serve because they touch almost no PII and send nothing to a third party. Your product routes a child's prompts through a generative AI API — that alone puts you in a slower compliance-review lane, and several states are now writing that review into law explicitly. Get the compliance paperwork ready *before* leaning on bottom-up virality, or a teacher's enthusiasm dies in an IT review.

**Days 1–60 (parallel track, low time cost):**
- Get a signed **Student Data Privacy Consortium National Data Privacy Agreement (NDPA)** in place — most districts recognize this template; having it ready before a teacher even asks removes your single biggest AI-specific friction point.
- Draft a one-pager for **district AI coordinators / instructional technology directors** (a newly-created buyer persona in several states) framed around policy compliance, not curriculum features.
- Start slow-moving relationship-building with 1–2 district AI coordinators or instructional tech directors now, even though the sale won't close for months.

**Days 60–90:**
- Free teacher-tier pilot in your design-partner district, ideally with Clever/ClassLink/Google Classroom SSO so a teacher can onboard a whole class without an IT ticket.
- Use pilot usage/safety logs to build the admin dashboard that becomes your paid-tier upsell — the same data that proves safety also proves ROI to a principal.

**Month 4+:**
- Formal district pitch using pilot results + compliance readiness (NDPA, vendor-review answers) as the wedge.
- License model: free/basic self-serve tier, paid "school edition" per-student annual license with a minimum seat count (mirroring TypingClub's model), where the upgrade trigger is the admin/compliance reporting layer, not new content.
- Low-cost virality lever: a district-wide "AI Build Challenge" / showcase (mirrors Typing.com's district keyboarding competitions) — cheap to run, generates parent-visible proof, and feeds your consumer GTM funnel too.

## The few things I'd protect no matter what gets cut for speed

- The safety/content-filtering architecture (days 1–30) — never skip or rush this to hit a date.
- Legal review of data handling before any real child's data touches the system.
- A parent-visible dashboard — trust is your product, and parents can't trust what they can't see.

## What I'd deliberately *not* do in the first 90 days

- Don't build a broad curriculum platform across many age bands/projects before one flow is proven.
- Don't chase school district sales cycles as your primary near-term GTM motion (they're valuable but slow) — use them as a parallel track, not the main one.
- Don't outsource the safety architecture decision to a vendor without understanding it deeply yourself — as CTO, this is the one piece of the stack you should be able to explain line-by-line to a worried parent or a regulator.
