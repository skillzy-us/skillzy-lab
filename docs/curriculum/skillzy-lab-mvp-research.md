# Constructing the MVP Lab Experience — Research + Recommendation

**For:** Skillzy AI Lab — the MVP "lab" experience students actually use.
**Date:** 2026-08-18 (updated same day — see status note).

> **Status:** this supersedes the version delivered earlier today. After the first pass (which
> recommended building Lab 1 of the Python code-editor "Lab Session" experience first), Olivia made
> an explicit call: **the MVP lab experience should shy away from direct code-writing.** That rules
> out the code-editor path as a candidate for MVP. This version reflects that decision throughout.

## Where this fits in what's already built

Skillzy already has two lab formats designed, at different levels of build-readiness:

1. **The Track 1 Guided Mission** — a prompt-driven flow (pick a topic → prompt the AI within a
   scaffold → get a filtered/safe response → assemble it into a page → publish → reflect). This is
   already prototyped in `apps/web`, already scoped for the Sep 30 soft launch in
   `docs/mvp-tasks.md`, and involves no code at all — the student's only input is natural language.
2. **The "Build Your First App" path** (`docs/curriculum/build-your-first-app.md`) — a 14-lab
   sequence where students write real Python in a code editor, PRIMM-structured. Well-researched,
   but its core artifact is a text code editor, which is exactly what's now out of scope.

Given the no-code constraint, (1) is the format to build the MVP lab experience around, not (2).
That's not a new build — `mvp-tasks.md` already has this as the Phase 1 flagship flow. What this
document adds is the research basis for treating that as *the* lab pattern (not just one mission),
and what to instrument so it earns the "MVP" label rather than just being a single hardcoded demo.

## What the research says

**Prompt engineering has an emerging curriculum framework of its own, and it's explicitly not
programming-competency-based.** A 2026 K-12 framework for teaching prompt engineering as a literacy
structures it as a skill progressing from elementary through high school, using backward design and
project-based learning, and assesses it with rubrics oriented around critical thinking, iterative
refinement, and ethical awareness — not code correctness. That's directly usable for Skillzy: the
"what did you ask the AI, what did you change, and why" reflection already in the lab concept doc
is exactly this kind of assessment, and it means the reflection step (not the artifact) should stay
the primary place learning is evaluated, same as before, just with no code-quality dimension to
weigh against it.

**"Vibe coding" — describing what you want in natural language and having AI build it — is now a
recognized on-ramp for non-programmers, which validates where Skillzy's ladder already points.**
The Track 3–4 "wide walls" language in the concept doc (open-ended, self-directed builds) is
essentially this pattern already. The research here mostly confirms the existing direction rather
than adding something new: natural-language-directed building is a legitimate, real skill
trajectory, not a "training wheels" stand-in for real coding that needs to be phased out later.

**Block-based/no-code approaches sustain interest better than text-based code for novices, at a
real cost worth naming rather than ignoring.** A direct comparison of block-based and text-based
programming for secondary students found block-based learners reported higher interest and hit less
syntax-related friction, but text-based learners' struggles with debugging were also where more of
the "how does a program actually execute" understanding tends to come from. Applied to Skillzy: the
no-code direction is a real, defensible design choice for engagement and accessibility, but it's
worth being explicit (with Olivia, and eventually with parents/teachers) that this format optimizes
for AI-directed building and evaluation skill over low-level "how computers execute instructions"
understanding. If that gap matters later, it's a deliberately separate track to design, not
something this format will produce as a side effect.

**The general MVP/instructional-design principles from the first pass still apply — they were never
specific to code editors.** Worth restating briefly since they now apply to the Guided Mission
format instead:
- *Narrow over shallow:* build one mission for real (full instrumentation, full safety wiring, real
  reflection gate) rather than three missions half-wired. `mvp-tasks.md`'s single flagship flow is
  already the right shape here.
- *An MVP's job is to generate evidence, not look finished:* the lab needs to log what it needs to
  learn — did the prompt scaffold work, where did kids get stuck, did the safety filter ever
  trigger, did the reflection produce a real signal of understanding — not just ship a clean UI.
- *Gamification (XP, badges) has a specific failure mode:* a meta-analysis of 35 studies found
  gamification boosts intrinsic motivation and relatedness but has almost no effect on perceived
  competence, and can pull attention onto the reward instead of the work. Applies exactly the same
  way to the Guided Mission as it would have to code labs: XP should fire off genuine
  step-completion (the mission's real checkpoints), never as a bare participation reward.

## What this means concretely for the MVP build

**Treat the Guided Mission as a reusable pattern, not a one-off script, from the start.** The
research argues for the same move the curriculum doc already flagged for the code-editor path: a
content schema — `mission → ordered steps → {instruction, prompt scaffold/starter text, AI-call
spec, safety-filter checkpoint, hint/nudge text, reflection prompts}` — so that building a second
Guided Mission later is a content change, not new engineering. `mvp-tasks.md`'s "Build Track engine
v0 — Track 1 only" task is exactly this; worth confirming its scope explicitly includes the schema,
not just the one flagship mission's hardcoded flow.

**Minimum feature set for the MVP lab (Track 1 Guided Mission engine v0):**
- Mission content schema as above, even with just one mission authored against it.
- Real `services/ai-wrapper` call (input/output filtered, logged) replacing the prototype's canned
  facts — this is already `mvp-tasks.md`'s "Build flagship scripted project flow" task.
- A visible, scripted safety-filter beat (already in the prototype) — kept as-is; per the concept
  doc, less-guided tracks get *more* monitoring, never less, but Track 1's filter should stay
  visible to the student as part of the safety story, not hidden.
- Required reflection gate before "complete," captured as real assessment data (per the
  prompt-engineering-literacy framework above, this is the primary evidence of learning).
- Event logging: time-to-completion, whether/how often the safety filter triggered, hint usage if
  any scaffolded hints exist, reflection text captured for later rubric-based review.
- XP tied only to genuine checkpoint completion, not participation.

**Explicitly out of scope for this MVP, same reasoning as before, just re-pointed:** the Python
code-editor Lab Session and the "Build Your First App" path stay deferred (marked as such in
`docs/curriculum/build-your-first-app.md`). If a no-code visual-builder or block-based version of
that path is ever wanted, its PRIMM/gradual-release scaffolding is reusable — but that's a
future, explicitly-scoped decision, not a fallback to reach for by default.

## Sources

New/updated for this pass:
- [Prompt Engineering as a 21st-Century Literacy: A K-12 Curriculum Design and Assessment Framework](https://ai-es.org/index.php/aies/article/view/14)
- [What Is Vibe Coding? How Anyone Can Build Apps With AI (No Code MBA)](https://www.nocode.mba/articles/vibe-coding)
- [Block-based versus text-based programming: a comparison of learners' programming behaviors, computational thinking skills and attitudes toward programming (Springer)](https://link.springer.com/article/10.1007/s11423-023-10328-8)

Carried over from the first pass (still relevant — general MVP/motivation principles, not
code-editor-specific):
- [The Lean edtech startup's service design guide](http://richardfarkas.net/lean-edtech-design/)
- [Rapid Prototyping Instructional Design: Revisiting the ISD Model (ERIC)](https://files.eric.ed.gov/fulltext/ED504673.pdf)
- [Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis (Springer)](https://link.springer.com/article/10.1007/s11423-023-10337-7)

Kept for reference on the deferred code-editor path (not used in this version's recommendation):
- [Cognitive Load Theory in Computing Education Research: A Review (ACM TOCE)](https://dl.acm.org/doi/full/10.1145/3483843)
- [Suggestions for graduated exposure to programming concepts using fading worked examples (ACM)](https://dl.acm.org/doi/abs/10.1145/1288580.1288594)
- [THE PRIMM METHOD FOR TEACHING PROGRAMMING: EXPERIMENTATION AND VALIDATION](https://www.researchgate.net/publication/376098025_THE_PRIMM_METHOD_FOR_TEACHING_PROGRAMMING_EXPERIMENTATION_AND_VALIDATION)

Also builds on sources already cited in `docs/curriculum/build-your-first-app.md` (AI4K12,
Use-Modify-Create, Resnick's wide walls, gradual release of responsibility).
