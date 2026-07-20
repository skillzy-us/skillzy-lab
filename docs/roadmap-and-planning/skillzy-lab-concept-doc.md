# Skillzy Lab Concept Doc — Track Design
**How the lab works in a real teaching setting: four tracks, most guided → least guided**

## Design principle

Use **gradual release of responsibility** (the "I do → we do → you do together → you do alone" model teachers already know from literacy and math instruction). This matters for three reasons:

1. **Teachers already recognize it.** You're not asking them to learn a new pedagogy — you're mapping an AI-specific version of something they already do daily. That's a real adoption advantage.
2. **It naturally handles mixed-ability classrooms.** Every real class has kids who've never touched AI and kids who are already tinkering with ChatGPT at home. A ladder of tracks lets one teacher run one class where different kids are legitimately at different rungs, without anyone feeling babied or lost.
3. **It gives you a built-in narrative for parents and districts:** "kids don't get thrown into open AI chat — they earn independence as they demonstrate they can use it responsibly." That's a safety story and a pedagogy story in one sentence.

---

## The four tracks

| | **Track 1: Guided Missions** | **Track 2: Build-Alongs** | **Track 3: Studio Projects** | **Track 4: Open Lab** |
|---|---|---|---|---|
| **Release stage** | I do / we do | We do together | You do, with support | You do, alone |
| **Student agency** | Fill-in-the-blank prompts, one correct-ish path | Choose from a menu of options within a template | Pick a project type, define your own goal within a brief | Propose your own project idea from scratch |
| **AI interaction** | Pre-written prompt scaffolds; student edits key words only | Prompt frameworks/starters; student customizes | Student writes their own prompts; AI assistant offers hints, not answers | Full prompting freedom within safety envelope |
| **Session length** | 20–30 min, single sitting | 1–2 class periods | Multi-session (a week or so) | Open-ended, ongoing/"studio time" |
| **Sample output** | "I made a chatbot answer 3 questions about space" | "I built a webpage about my favorite animal using this template" | "I built and published a small website about a topic I chose" | "I built [whatever the student proposed and got approved]" |
| **Teacher's live role** | Runs it like a lesson, whole class in sync | Circulates, helps with the choice points | Checks in at defined checkpoints, not every step | Approves the initial idea, then acts as mentor/office-hours |
| **Ethics/safety checkpoint** | Built into the script itself (can't skip) | A short reflection prompt at 1–2 points | A reflection + peer-share checkpoint before publishing | A proposal-approval step + a "why this, why this way" reflection before build starts |
| **Unlocks by** | Default starting track for everyone | Completing 1–2 Guided Missions | Completing a Build-Along + a short readiness check | Completing a Studio Project + demonstrated safe/ethical use |

### What actually changes rung to rung (so you know what to design, not just what to call things)
- **How much of the prompt is pre-written** — this is your primary scaffolding lever, more so than the AI's capability itself.
- **How much decision-making is the student's** — what to build, not just how to phrase the ask.
- **How much the "why" is taught explicitly vs. discovered** — Track 1 tells them why a prompt worked; Track 3–4 ask them to figure it out and explain it back.
- **How much teacher attention is required live** — this is what makes the ladder classroom-viable: Track 1 needs a teacher's full attention, Track 4 needs almost none once approved, which is what lets one teacher run a mixed-track room at all.

### What does *not* loosen as the track opens up: safety
This is the one place people's instinct is backwards. It's tempting to think "more independent track = give them more AI rope." Do the opposite: **less-guided tracks get equal or tighter automated content monitoring and a higher rate of human-review sampling**, precisely because there's more surface area for something to go sideways when the student is directing the interaction instead of following a script. The guardrail architecture (input/output filtering, logging) should be identical across all four tracks — what changes is scaffolding and student agency, never the safety floor.

---

## Worked example: one project family across all four rungs

Concrete beats abstract here — take a single project type ("build something with AI that other people can see") and show how it stretches across the ladder:

- **Track 1 (Guided Mission):** "Ask the AI to write 3 fun facts about an animal you pick from this list. Copy them into this pre-made page. Publish it." Every step scripted; success is guaranteed if followed.
- **Track 2 (Build-Along):** "Pick a topic from these 6 categories. Use this prompt template (fill in the blanks) to get the AI to help you write a short page about it. Choose a layout from these 3 templates." Real choice, but bounded.
- **Track 3 (Studio Project):** "Pick any topic you're genuinely interested in. Write your own prompts to research and draft a small website about it. Checkpoint with your teacher after your first draft." Student owns the topic and the prompting; teacher checks in, doesn't co-pilot.
- **Track 4 (Open Lab):** "Propose any small thing you want to build with AI's help — a website, a simple game, a tool for your family. Get it approved, then build it in studio time, presenting to the class when done." Full self-direction inside the safety envelope.

Design new project families the same way: write the Track 1 version first (it's the easiest to get right and it's your safety baseline), then progressively strip scaffolding for 2, 3, and 4 rather than designing each rung from scratch.

---

## How this runs in an actual classroom

This is the part that determines whether the ladder is real or just a diagram.

**A single 45-minute period, mixed-track room:**
- First 5 minutes: whole-class framing (today's theme, or a quick share-out from last session).
- Middle 30–35 minutes: kids work at their assigned track. A student new to the lab is in Track 1 running the scripted mission; a student who's been through a few sessions is deep in a Track 3 studio project. The teacher isn't lecturing during this block — they're circulating, unblocking, and doing Track 4 approvals/check-ins one-on-one.
- Last 5–10 minutes: quick share-out or reflection prompt, same for everyone regardless of track — this is where the ethics/safety thread gets reinforced as a shared class norm, not a track-specific add-on.

**What the teacher needs from the product to make this workable (this is your build list, not just pedagogy):**
- A **console view** showing, at a glance, which student is on which track and whether anyone is stuck or flagged.
- A **one-click track assignment** per student (not per class) — teachers need to move individual kids up or down without a whole workflow.
- A **queue for Track 4 idea approvals** so the teacher can clear a backlog of proposals in 2 minutes at the start of class, not do it live while managing the room.
- **Auto-surfaced flags**, not raw logs — a teacher circulating a room of 25 kids cannot read a transcript stream; they need "3 students flagged, tap to review" not a firehose.
- A **default safe starting state** — every new student lands in Track 1 automatically; nobody has to remember to gate anyone.

**Progression gates should be light-touch, not exams.** A short reflection ("what did you tell the AI, and why did that work?") or a quick 3-question check is enough to confirm a student actually understood the "why," not just that they clicked through. Keep the bar low enough that it's a confidence-builder, not a gatekeeper that discourages kids.

---

## Assessment artifact per track

Every track should produce two things a teacher can actually grade or show a parent:
1. **The build itself** (the webpage, the chatbot output, whatever was made).
2. **A short reflection** ("what did you ask the AI, what did you change, and why") — this is your real evidence of learning, more than the artifact itself, and it's what makes the ethics/prompting instruction visible and assessable rather than implicit.

---

## Teacher override mechanic

Confirmed direction: **sequential by default, teacher-overridable.** A few design rules to keep this safe and simple rather than turning into its own feature project:

- **Override changes scaffolding, never the safety floor.** A teacher can move a student to any track instantly, but the guardrail architecture (content filtering, logging, review sampling) is identical everywhere — the override affects how much the student is directing the interaction, never whether the interaction is monitored. This is the same principle as the constant-safety-envelope rule above; the override just gives teachers a fast path around the *pedagogical* gate, never the safety one.
- **One tap up, one tap down, no workflow.** Live in a classroom, a teacher does this in the two seconds it takes to walk past a desk — not a form, not a confirmation modal for the common case. Reserve friction for the unusual case: moving a student to Track 4 with zero prior track history gets a single "are you sure?" (still one tap to confirm), since that's the one override that meaningfully increases risk exposure.
- **Log it, don't gate it.** Every override is recorded (who, when, which student, from/to track) — this is for your own product insight and for district compliance review, not to slow the teacher down or require a justification note. Silent logging, visible override.
- **A class-level override for lesson planning.** Beyond individual students, let a teacher set "this whole class is doing Track 2 today" for a planned lesson — without permanently changing anyone's default track. This is the common case of a teacher running a structured lesson plan, distinct from the individual override for differentiation.
- **Overrides persist until changed**, they don't expire per session — a kid a teacher bumped up stays up next class, so nobody has to re-earn independence every sitting (matching the persistence decision from the open questions below).

## Home / parent subscription model (direct-to-consumer)

This is a genuinely different product context, not just the same lab with a different login — worth designing deliberately rather than assuming it's "school minus the teacher."

**What's structurally different at home:**
- **No one is circulating the room.** In a classroom, the teacher is a live safety and pedagogy backstop, watching in real time. At home, that role has to be absorbed partly by the product (stricter self-serve gating, since there's no adult glancing over a shoulder) and partly by an async parent role (a digest, not a live console).
- **The "teacher console" becomes a parent dashboard, but simplified and async.** Parents don't want to actively manage tracks in real time — they want a weekly-ish summary: what their kid built, any flags, and a simple option to unlock the next track if their kid's ready. Same underlying override mechanic as the teacher's, but surfaced as an occasional decision, not a live control panel.
- **Progression gates matter more, since there's no teacher judgment call by default.** At home, the self-check ("what did you ask the AI, and why did it work?") is usually the *only* gate unless a parent actively steps in — so it needs to actually hold up as a real check, not a rubber-stamp click-through, since it's doing more work than it does in a classroom.
- **Parental override exists too, same logging principle** — a parent can bump their kid up or down a track, logged the same way, but framed for a non-educator audience ("your child is ready to try more independent projects" rather than pedagogical language).
- **Sibling/multi-child support matters for a household subscription** in a way it doesn't for a single classroom seat — design the account model around a family (one parent login, multiple kid profiles, one subscription) rather than one login per learner.
- **Onboarding has to teach the track system to the parent, not assume it.** In a school, the teacher already understands the ladder and introduces it. At home, the product itself needs a short "here's how this works and why" moment for the parent on first use, or the whole guided→independent story is invisible and it just looks like "an app my kid uses."

**One compliance point worth flagging clearly, since it's easy to miss:** direct-to-consumer sale to a household is a *heavier* privacy compliance lift than selling through a school in one specific way — when a school buys and deploys an ed-tech tool for instructional use, there's a recognized exception that lets the school provide consent on behalf of parents for that limited use. When you sell directly to a parent, you don't get that exception — COPPA requires you to obtain **verifiable parental consent directly** (a credit-card transaction at signup can often satisfy this, but it's worth confirming with your counsel that your specific signup flow qualifies, rather than assuming it does). Loop this into the same legal review you're already doing for the school-side NDPA, not as a separate afterthought.

**How the two motions reinforce each other, rather than compete:** a school pilot is a natural top-of-funnel for the home subscription (a kid who loved Track 2 at school asks a parent for continued access over the summer), and a home subscriber base gives you parent testimonials and usage data that make the school pitch stronger. Worth building the product so a student's track history can optionally carry over if a family converts from a school seat to a home subscription (or vice versa) — that continuity is a real retention lever and avoids a kid getting bumped back to Track 1 just because the account type changed.

## One platform, two editions

![Skillzy platform architecture: two edition-specific front ends (school edition and home edition) sit on top of one shared core platform (track engine, content library, safety guardrails), which connects to an external AI model API and a data and compliance store.](./skillzy-platform-architecture.svg)

*Coral/pink = the two edition-specific front doors. Teal = the shared core everything routes through. Blue = external/infrastructure layer both editions depend on. Track history and consent records live in one shared data store, which is what makes progress portable between a school seat and a home subscription.*

Direction: **one shared product, not two separate products.** The track ladder, curriculum, and AI safety architecture are expensive to build well and are the part that actually earns trust — forking them into a school product and a home product means building and safety-reviewing everything twice, and keeping two curricula in sync by hand. That's the wrong place to spend a small team's time.

**Stays identical across both editions:**
- The four-track ladder and all curriculum/content
- The AI safety guardrail layer — filtering, logging, review sampling — applied at the same standard regardless of edition
- The core data model for student profiles and track/progress history, so a student's progress is portable between a school seat and a home subscription

**Diverges by edition — the experience and commercial layer only:**
- Teacher console (live, real-time) vs. parent dashboard (async, digest-style)
- Class-level overrides vs. household overrides
- District NDPA-based consent vs. direct verifiable parental consent
- Per-student annual licensing vs. monthly/annual family subscription

Think "one engine, two dashboards" — this is the same pattern Khan Academy and Duolingo use: one core product for an individual learner, with a separate classroom/institutional layer bolted on top rather than a parallel product. Where the two editions *should* diverge deliberately is go-to-market attention, not product architecture — district sales and direct-to-parent growth are different motions requiring different focus, and a small team is usually better served picking a primary GTM motion for the next 6–12 months and letting the other ride along, rather than splitting attention evenly.

## Open design questions to settle next

- Are tracks **strictly sequential** (must unlock in order) or a **choice board** (teacher can place a student anywhere based on judgment, e.g., an older sibling who already knows this stuff)? I'd lean toward: sequential by default, with a teacher override — trust the adult in the room over a rigid gate.
- Do tracks reset each project family, or does a student's "rung" persist across the whole lab once earned? I'd persist it — re-earning independence every single project will frustrate kids and teachers fast.
- How does Track 4 "propose your own idea" avoid becoming a bottleneck if one teacher has 30 kids wanting approval at once? Worth prototyping an async approval queue early rather than discovering this live in a classroom.
- Home pricing: single-child vs. family plan, and whether a home subscription is priced to stand alone or discounted as a natural upsell from a school pilot.
- Does track history/progress carry over if a family moves between a school-provided seat and a direct home subscription (e.g., summer continuation)? I'd design for portability from the start rather than retrofitting it once families start asking.
