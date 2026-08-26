# Guided Mission Ladder — Research + 5-Mission Design (Track 1)

**For:** Skillzy AI Lab — Track 1 (Guided Missions), the MVP lab experience.
**Date:** 2026-08-26.
**Status:** design proposal, not yet built. Two missions exist today
(`apps/web/src/lib/missions.ts`: `animal-facts`, `space-facts`) — same difficulty tier, different
topic packs. This doc proposes 5 *tiers* of difficulty, keeps the two existing missions as Tier 1,
and specs 4 new tiers plus the small schema additions each one needs.

---

## 1. What the research says about how kids best learn tech

This builds on research already in the repo (`docs/curriculum/skillzy-lab-mvp-research.md`,
`docs/curriculum/build-your-first-app.md`) rather than repeating it: gradual release of
responsibility, PRIMM, Use-Modify-Create, Resnick's "wide walls," AI4K12's Five Big Ideas, and the
finding that gamification lifts motivation but not perceived competence unless XP is tied to real
checkpoints. New for this pass:

**Game-based, age-scaffolded, computational-thinking-first approaches outperform syntax-first
ones for this age band.** A 2025 scoping review of how young children are taught to code found the
consistently effective ingredients are game-based learning, graphical/low-floor tools, hands-on
manipulation, and — critically — matching instructional complexity to developmental stage rather
than running one curriculum for every age. It also flags computational thinking (breaking a
problem down, spotting a pattern, deciding what matters) as the thing worth prioritizing over
memorizing exact syntax. For Skillzy this validates the existing no-code, prompt-only decision, and
argues that as missions get harder, the *thinking* should get harder (specificity, comparison,
verification) before the *interface* does.

**Feedback that explains rather than just marks right/wrong is what actually moves learning,
and it's what makes mistakes safe to make.** Recent research on feedback processes in educational
psychology and on AI-driven feedback specifically ties effectiveness to whether feedback tells the
learner *why* something worked or didn't, not just whether it did — and connects that framing
directly to growth-mindset outcomes (a wrong answer becomes information, not a verdict). This is
the direct research basis for building a self-check/explain step into the harder missions below,
instead of a pass/fail gate.

**Mastery-based progression works when "mastery" is allowed to be earned back, not lost.** The
growth-mindset and mastery-learning literature converges on the same point IXL's own product
research makes explicitly (see §2): a system where a mistake permanently drags a score down teaches
kids to avoid risk, not to try again. A system where the score can always be climbed back up
teaches kids that struggle is part of getting somewhere the score can recover.

## 2. What we're borrowing from HTB and IXL — and what we're deliberately not

| Mechanic | HTB / IXL does this | Skillzy borrows it as... | What we're *not* borrowing, and why |
|---|---|---|---|
| **Structure** | HTB: standalone **Modules** chained into a **Path**, sequential, each with a difficulty label (Fundamental → Easy → Medium...). | 5 missions = 5 tiers in one **Guided Mission path**, each with a kid-facing difficulty badge (🟢🟢🟡🟠🔴, §4). Multiple topic-pack missions can sit at the same tier (like `animal-facts`/`space-facts` today) — free repetition, no new engineering. | HTB's **Cube currency gate** (pay/earn Cubes to unlock a module). Skillzy already made this call in the concept doc: progression gates are "light-touch, not exams," and Track 1 is meant to be free and default-safe. Unlock stays completion + reflection, not a currency. |
| **Hints** | HTB: graduated hints, then an optional full solution reveal (opt-in, off by default). | 3 graduated hints per mission (existing pattern, kept exactly), weakest → strongest. | The full-solution reveal. There's no "solution" to reveal in a prompt-scaffold mission — the closest analog (the revise-loop in Tier 3+, below) is a *retry*, not an answer key. |
| **Guided-then-independent within a topic** | HTB: first box in a path is a full guided walkthrough; later ones expect independent problem-solving. | Tier 1–2 stay fully guided (edit a couple of preset words). Tier 3+ introduce a self-check-and-revise loop the student drives themselves — first taste of "did *my* prompt work, and what would I change" without a teacher/AI telling them. | Full independent prompting (free text). Track 1's whole design principle is a curated, safe path — free text is explicitly Track 3/4 territory per the concept doc. |
| **Score model** | IXL: **SmartScore** — correct answers raise it, wrong answers lower it but never punitively, explanations accompany mistakes, and a **Challenge Zone** (90+) gets stricter before hitting Mastery (100). | A per-mission **Prompt Score** with the same three-band shape — Proficient / Sharp / Mastered (§4) — computed from genuine signals (did they change the defaults, did they use the revise loop, does the reflection show real understanding), always re-climbable, never a hard fail. | Numeric percentage scoring shown as a grade. Skillzy's own research doc already flagged gamification's failure mode (attention shifts to the reward, not the work) — so the score stays a private growth signal a parent/teacher can see, not a leaderboard or something the kid can "lose." |

## 3. The 5-mission ladder — overview

Sequential unlock: Mission *N* unlocks after Mission *N–1*'s reflection is submitted (matches the
existing "sequential by default," no exam, per the concept doc). Each tier can carry more than one
topic-pack mission (like today's animal/space pair) purely for practice variety — that's a content
change, not new engineering, once the tier's schema exists.

| Tier | Mission | Difficulty badge | New skill vs. prior tier | New schema needed? |
|---|---|---|---|---|
| 1 | **Fact Finder** *(exists: `animal-facts`, `space-facts`)* | 🟢 Cadet | Topic + 2 descriptors (count, tone) | — none, already built |
| 2 | **How-To Helper** | 🟢 Ranger | Prompting for *audience* and *format*, not just topic/tone | — none, reuses existing `blank` segments |
| 3 | **Compare & Check** | 🟡 Pilot | Structured comparison prompts + a self-check/revise loop (first "was my prompt actually good?" moment) | + `selfCheck` step, + `allowRevise` re-ask |
| 4 | **Myth Buster** | 🟠 Navigator | AI-literacy checkpoint threaded into the task itself: is the AI's answer actually right, and how would you check? | reuses `selfCheck` from Tier 3 |
| 5 | **Design Your Own File** | 🔴 Commander (capstone) | Recombines every prior skill + a real output decision (page layout) + wide, categorized topic picker | + `layoutOptions` / `pageLayout()` |

Two schema additions cover all four new tiers — see §5 for the exact shape.

---

## 4. Per-mission design

Each mission below is written in the existing `Mission` shape (`apps/web/src/lib/missions.ts`) so
it's closer to content-ready than concept-ready. Hints follow the existing 3-graduated-hint
convention. Reflection keeps the existing choice/text pattern; new fields are called out inline.

### Tier 1 — Fact Finder 🟢 *(already built — kept as the template, not re-speccing)*

Topic → 2 blanks (`count`, `tone`) → one AI call → publish. This is `animal-facts` /
`space-facts` today. **Only change proposed:** add 1–2 more topic-pack siblings at this tier for
practice variety (e.g. "Weird Weather Facts," "Ocean Facts") — pure content, matches the existing
pattern exactly, zero engineering.

### Tier 2 — How-To Helper 🟢 Ranger

**Objective:** learn that a good prompt specifies *who it's for* and *how it should look*, not just
the topic — the first real step past "ask a question" into "direct an AI."

- **Picker:** a thing to learn how to do — `draw a cat`, `fold a paper airplane`, `do a
  cartwheel`, `make a friendship bracelet`, `care for a houseplant`, `do a simple magic trick`.
- **Prompt:** `Explain how to {topic} in [3 / 5 / 7] steps, written for [a total beginner / someone
  who's tried it once before / my little sibling], and make it [clear and simple / encouraging /
  step-by-step with emojis].`
- **Hints:** (1) "Tap the number — more steps means more detail, not just a longer list." (2)
  "The 'written for' word changes *how* the AI explains it, not just what it says — try switching
  it." (3) "Stuck? Try 5 steps, for a total beginner, step-by-step with emojis."
- **Reflection:** same 3-question shape as Tier 1, with the "why" and "change" option sets
  updated to reference audience/format choices instead of just tone.
- **Safety checkpoint:** unchanged — same guardrail badge, same standard.
- **Prompt Score:** Proficient = published. Sharp = changed audience *and* step count from
  defaults. Mastered = the open-text reflection names *why* the audience choice mattered (not just
  restates it).

### Tier 3 — Compare & Check 🟡 Pilot

**Objective:** first mission where the student evaluates the AI's answer against what they asked
for, and can act on that — the "did my prompt actually work?" moment the research in §1 argues is
where explanatory feedback earns its keep.

- **Picker:** pre-paired comparisons, so no multi-picker UI is needed — each option *is* a pair:
  `Dolphin vs. Shark`, `Mars vs. Venus`, `Soccer vs. Basketball`, `Cars vs. Trains`, `Volcano vs.
  Earthquake`.
- **Prompt:** `Compare a {topic} and tell me [3 / 5] ways they're [similar / different /
  surprisingly alike].`
- **Self-check (new step, before publish):** two quick checks — *"Did the AI actually compare
  both things, or mostly just describe one?"* (yes/no) and *"Anything you'd ask differently to get
  a sharper comparison?"* (short open text). Either answer can trigger an **"Ask Again"** button
  that re-runs the same AI call with a changed blank — no new AI-call type, just permission to
  re-ask before publishing.
- **Hints:** (1) "Try 'surprisingly alike' — it usually gets more specific answers than
  'different.'" (2) "If the answer feels one-sided, that's real information — try asking again with
  a different angle." (3) "Stuck? Try 5 ways a Mars and Venus are surprisingly alike, then read
  it before deciding whether to ask again."
- **Reflection:** existing 3-question shape, plus the self-check answers above are themselves
  logged as reflection-equivalent evidence (per the concept doc: the reflection *is* the
  assessment).
- **Prompt Score:** Proficient = published. Sharp = completed the self-check honestly. Mastered =
  either used "Ask Again" meaningfully, or explained in the open text why the first answer was
  already good enough.

### Tier 4 — Myth Buster 🟠 Navigator

**Objective:** thread AI-literacy directly into the task, not just the reflection afterward — is
the AI's answer actually right, and how would a kid check? This is the first mission where the
*content* is explicitly about AI's fallibility (AI4K12 Big Idea 3: Learning — where did this answer
come from — and Big Idea 5: Societal Impact).

- **Picker:** topics known for common myths — `sharks`, `the Moon landing`, `lightning`, `the five
  senses`, `ancient Egypt`.
- **Prompt:** `Tell me a common myth about {topic}, and then tell me what's actually true, in a
  [clear / surprising / mind-blowing] way, with [1 / 2 / 3] myth-and-fact pairs.`
- **Literacy checkpoint (reuses the Tier 3 `selfCheck` step, new content):** *"The AI just told
  you something is a myth and something else is true. How sure are you the AI itself got this
  right?"* (Very / Somewhat / Not sure) + *"What's one way you could actually check?"* (open text,
  minimum length — must name a real method, e.g. "ask a grown-up," "look it up," "check a trusted
  site," not just "I don't know"). This checkpoint is separate from, and in addition to, the
  existing content-safety guardrail badge — one checks whether the platform blocked something
  unsafe, this checks whether the *kid* is thinking critically about a plausible-sounding answer.
- **Hints:** (1) "Try 2 pairs first — one myth-and-fact is a good warm-up, three can get long."
  (2) "'Surprising' tends to surface the myths people actually believe, not obscure trivia." (3)
  "Stuck? Try 2 mind-blowing myth-and-fact pairs about lightning."
- **Prompt Score:** Proficient = published. Sharp = answered the confidence check honestly (not
  just "Very" by default). Mastered = named a concrete, real checking method.

### Tier 5 — Design Your Own File 🔴 Commander *(capstone)*

**Objective:** recombine every skill on the ladder — specificity (T1), audience/format (T2),
self-check-and-revise (T3), critical-checking (T4) — and add one genuinely new decision: the
student designs the *output*, not just the input. First taste of Resnick's "wide walls": every
finished page should look different.

- **Picker:** wide, categorized, still fully curated — 4 categories (Animals, Space, How-To,
  History & Myths) × 5–6 preset options each, ~20+ total. First mission where "pick anything from
  this menu" starts to feel like real choice rather than 6 fixed options.
- **Prompt:** the fullest sentence on the ladder, recombining every blank type — count, tone,
  audience, format — e.g. `Tell me [3/5] [fun/surprising] facts about {topic}, written for [a
  beginner/a friend who already knows a bit], as a [numbered list/short story].`
- **Self-check + revise:** same mechanic as Tier 3, now optional-but-encouraged rather than
  required — the student decides for themselves whether to use it, which is itself a mastery
  signal.
- **Confidence checkpoint:** generalized version of Tier 4's — *"How sure are you this is totally
  accurate? What's one way to check?"* — now applies to whatever topic they picked, not just myths.
- **New final step — choose a layout:** 2–3 page templates (`Fact Card`, `List with pictures`,
  `Story-style page`) before publish. First real output decision on the ladder.
- **Hints:** (1) "Try combining an audience *and* a format you haven't used before — that's where
  the interesting pages come from." (2) "If the self-check makes you want to change something,
  that's the point of this tier — use Ask Again." (3) "Stuck? Pick any topic, 5 surprising facts,
  for a friend who already knows a bit, as a short story, then try the Story-style layout."
- **Capstone credential:** completing Tier 5 earns a **"Prompt Pilot"** badge/certificate — the
  Track 1 equivalent of the "App Builder" certificate in `build-your-first-app.md`. Framed as a
  light, non-gating signal to a parent/teacher that a student may be ready for Track 2, not a hard
  unlock requirement (Track 2 readiness stays a separate decision, per the concept doc).
- **Prompt Score:** full three-band rubric applies — Mastered requires the revise loop used
  meaningfully *or* explicitly justified, a real checking method named, and a reflection that names
  something they'd do differently next time.

---

## 5. Schema additions needed (for whoever builds this)

Two additive changes to `apps/web/src/lib/missions.ts`, both backward-compatible with the existing
`animal-facts`/`space-facts` missions (which simply wouldn't set the new optional fields):

1. **`selfCheck?: ReflectionQuestion[]` + `allowRevise?: boolean`** — an optional step rendered
   between the AI response and publish. Reuses the existing `ReflectionQuestion` type as-is (no new
   type needed). When `allowRevise` is true, GuidedMission.tsx needs an "Ask Again" affordance that
   re-runs `buildPromptText`/the AI call with updated blank values before proceeding to publish.
   Powers Tiers 3, 4, and (optionally) 5.
2. **`layoutOptions?: PickerOption[]` + `pageLayout?: (layout: PickerOption) => ...`** — mirrors
   the existing `pageTitle` pattern exactly, just for a second picker shown right before publish.
   Powers Tier 5 only.

Everything else — wider `pickerOptions` arrays, additional `blank` segments, new hint/reflection
copy — is pure content within the existing schema, same as adding `space-facts` was.

## 6. Sources

New for this pass:
- [Innovative approaches in teaching coding skills to young children: a scoping review (Educational Technology Quarterly)](https://acnsci.org/journal/index.php/etq/article/view/916)
- [Advancing feedback research in educational psychology: Insights into feedback processes and determinants of effectiveness (ScienceDirect)](https://www.sciencedirect.com/science/article/pii/S0361476X25000554)
- [The role of AI-driven feedback in fostering growth mindset and engagement: A self-determination theory perspective (ScienceDirect)](https://www.sciencedirect.com/science/article/abs/pii/S0023969025000992)
- [How the Dynamic Nature of IXL's SmartScore Supports Student Learning (IXL research PDF)](https://www.ixl.com/materials/us/research/How_IXLs_SmartScore_Supports_Student_Learning.pdf)
- [IXL SmartScore: The key to mastery-based learning (IXL blog)](https://blog.ixl.com/2020/11/11/ixl-smartscore-the-key-to-mastery-based-learning/)
- [Academy Modules & Paths (HTB Help Center)](https://help.hackthebox.com/en/articles/12741910-academy-modules-paths)
- [Cracking into Hack the Box — Skill Path (HTB Academy)](https://academy.hackthebox.com/path/preview/cracking-into-hack-the-box)

Carried forward from `docs/curriculum/skillzy-lab-mvp-research.md` and
`docs/curriculum/build-your-first-app.md` (gradual release, PRIMM, Use-Modify-Create, wide walls,
AI4K12, gamification meta-analysis, prompt-engineering-as-literacy framework) — not re-cited in
full here to avoid duplication.
