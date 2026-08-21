# Build Your First App — Learning Path Spec (v0)

> **Status (2026-08-18): deferred, not MVP.** Olivia made an explicit call to keep the MVP lab
> experience away from direct code-writing — kids prompt/direct an AI rather than typing Python in
> an editor. This path's core artifact (a text code editor + console) conflicts with that
> direction, so it's off the MVP build list. The pedagogical scaffolding below (PRIMM, gradual
> release, wide walls, AI4K12 threading) is still sound and worth reusing if/when a no-code
> visual-builder or block-based version of this path is designed later — see
> `docs/curriculum/skillzy-lab-mvp-research.md` for the research behind the pivot and what to
> build instead (the Track 1 Guided Mission format, already in `docs/mvp-tasks.md`). Do not pick
> this up as the next lab-engine build without an explicit decision to revisit scope.
>
> **Resolved (2026-08-18):** whether this path is later redesigned as no-code/block-based or left
> parked indefinitely is explicitly a post-MVP planning decision, not something to resolve now.
> No action needed here until that planning session happens — this is not an open question to keep
> carrying forward in session logs.

_Skillzy's first learning path. Kids write real Python in the code-editor lab and climb
from "hello" to an AI-powered app they design themselves._

**Audience:** ages 10–14, depth-gated (one path serves the whole band — see _Depth-gating_).
**Format:** the three-pane interactive lab from `brand-assets/lab-view.pdf` — task panel + step
checklist + Chip on the left, code editor + console in the middle, live preview on the right.
**Length:** 14 labs, 4–6 tasks each (~45–60 min/lab), plus 3 integrative checkpoint projects.
**Primary tracks:** this path lives mostly on **Track 1 → Track 2** of the ladder (Guided
Missions → Build-Alongs); the capstone opens the door to **Track 3** (Studio Projects).

---

## 1. Why it's built this way (design principles)

The lab layout you designed happens to be an almost perfect vehicle for **PRIMM**, an
evidence-based way to teach programming that delays "write from a blank page." Every lab runs the
same loop, which also maps cleanly onto your Track ladder and the gradual-release model already in
the concept doc:

| PRIMM stage | What the kid does in the lab | Ladder analogy |
|---|---|---|
| **Predict** | Reads the starter code and guesses what Run will do (answers in a step). | I do |
| **Run** | Hits **Run**, sees output in the console / live preview, compares to the guess. | I do |
| **Investigate** | Traces specific lines via checklist questions; asks Chip for hints. | We do |
| **Modify** | Changes the code in graduated steps (value tweak → add a branch → add a feature). | We do → you do |
| **Make** | Builds a personal variant using the same concepts — mostly empty editor. | You do |

Supporting principles:

- **Use → Modify → Create** (Lee et al., 2011): every lab hands the kid a _working_ program to
  run first, then modify, then make their own — rising agency, never a blank page cold-start.
- **Low floor, high ceiling, wide walls** (Papert; Resnick): easy to start, room to go deep, and
  — critically — each project's "Make" step must allow _many different_ end-products. Resnick's
  own red flag: **if all the kids' projects look the same, the design failed.** Every "Make" and
  capstone below gives topic/theme choice, not one prescribed output.
- **AI4K12 Five Big Ideas** threaded throughout (Perception, Representation & Reasoning, Learning,
  Natural Interaction, Societal Impact). AI literacy is _not_ bolted on at the end — Societal
  Impact especially recurs as short reflections from Lab 4 onward, with a dedicated AI cluster at
  Labs 11–14.
- **Reflection = the real assessment.** Per the concept doc, every lab produces two gradeable
  artifacts: **the build** (the thing they made) and **a short reflection** ("what did you tell
  the code to do, what did you change, and why"). The reflection is where prompting/ethics
  learning becomes visible.

Pitfalls this design actively avoids: cognitive overload (one new concept per lab, starter code
always short and runnable), death-by-fill-in-the-blank (every lab _ends_ in a genuine Make — Modify
is only the ramp), and the block→text cliff (early labs keep visible output and analogize Python to
the blocks kids already know: `def` = "your own block", `for` = "repeat").

---

## 2. How a lab maps to the lab-view layout (so it's buildable)

Each lab in this spec is written to drop straight into the `lab-view.pdf` UI:

- **Top bar:** breadcrumb `BUILD YOUR FIRST APP · LAB N — <title>`, a `Task k / total` counter,
  running **XP**, and the **Run** button.
- **Left task panel:** the current task's **title**, 1–3 sentences of **instructions**, the
  **Steps** checklist (each step auto-checks when its condition is met), a **"Stuck? Get a hint"**
  button (graduated: nudge → stronger nudge → solution), and a **Chip** tip.
- **Center:** the **code editor** with the lab's file **tabs** and a **console** below (Run
  output / errors).
- **Right:** the **live preview** appropriate to the lab (printed output, a drawing canvas, or —
  for the chatbot/API/ML labs — a chat window).
- **End of lab:** a short **reflection** ("Chip's Question Time") that must be answered before the
  lab is marked complete; then a **publish/keep** moment for the artifact.

**Per-lab template** (what every lab entry provides): learning objective · concepts (new +
reinforced) · files · keepable artifact · the 4–6 tasks in PRIMM order · AI4K12/ethics checkpoint ·
XP. Depth-gate tasks (extra challenge for the 12–14 end) are marked **↑ Trailblazer stretch**.

---

## 3. Depth-gating: one path, two finish lines

The same path serves 10–14 by gating on _depth_, not different content:

- **Inventors (≈10–12) — core:** Labs **1–9** (through functions) + Checkpoint Projects A & B.
  Finishing earns the **"App Builder" certificate**. Every lab has an optional _Trailblazer
  stretch_ task these kids can skip.
- **Trailblazers (≈12–14) — depth:** continue **Labs 10–14** (dictionaries → guided API → intro
  ML → capstone). Finishing earns the **"AI App Builder" certificate**. These kids are expected to
  do the stretch tasks throughout.

A kid who starts at 10 and comes back a year later resumes at Lab 10 rather than repeating — which
is exactly the "progress is tied to the student, not the account" portability the MVP data model is
being built for.

---

## 4. The full path map

Legend: **New** = concept introduced · **Artifact** = the keepable "Make" (wide walls — sample
outputs shown, kids pick their own) · **Checkpoint** = AI4K12 Big Idea + ethics reflection.

| Lab | Title | New concept | Keepable artifact (examples) | Checkpoint | XP |
|----|-------|-------------|------------------------------|-----------|----|
| 1 | Hello, You | `print`, strings, running code | About-Me card / ASCII banner | — | 100 |
| 2 | Remember My Name | variables, `input` | Mad-Libs / name greeter | — | 100 |
| 3 | Do the Math | numbers, arithmetic, f-strings | Allowance / tip / score calculator | — | 120 |
| **✦ Project A** | **Personal Profile app** | _combines L1–3_ | A little profile that greets the user and does a calculation | — | 200 |
| 4 | Make It Decide | conditionals (`if/elif/else`) | Choose-your-adventure branch / grade checker | **Big Idea 2 — Reasoning:** how does a computer _decide_? Can a rule be unfair? | 150 |
| 5 | True or False | booleans, compound conditions | Quiz with pass/fail + input checking | — | 150 |
| 6 | Again and Again | `while` loops | Number-guessing game | — | 160 |
| 7 | Loop the Loop | `for` loops, `range` | Countdown / times-table / turtle pattern (visual) | — | 160 |
| 8 | Make a List | lists (index, append, iterate) | To-do list / high-score board / playlist | — | 180 |
| **✦ Project B** | **Mini game or tracker** | _combines L4–8_ | A small game or tracker using loops + lists + decisions | — | 250 |
| 9 | Your Own Blocks | functions (params + return) | Refactor an earlier app into a reusable "toolbox" | **Big Idea 1 — Perception (taster):** a function maps input→output like a model maps input→prediction. Optional Teachable Machine side-quest. | 200 |
| — | _End of Inventors core → **App Builder** certificate_ | | | | |
| 10 | Look It Up | dictionaries | Contact book / word-counter / emoji translator | — | 200 |
| 11 | **Make a Chatbot That Tells Jokes** ⭐ | functions + conditionals + dicts + keyword matching | A rule-based joke bot with its own name, mood & topics | **Big Idea 4 — Natural Interaction:** why rule-based bots break. **Big Idea 5:** should a bot say it's a bot? | 250 |
| 12 | Phone a Friend | guided API call, JSON basics | Weather app / live joke API / word lookup | **Big Idea 3 — Learning:** where does the data come from? | 280 |
| 13 | Teach a Machine | intro ML with a pre-trained / Teachable Machine model | Image or text classifier mini-app | **Big Idea 3 + 5:** training data & **bias** — "garbage in, garbage out" | 300 |
| 14 | **Capstone: Build Your Own App** | free choice, integrates everything | Student-designed app they propose, build & present | **Big Idea 5:** who could this help or harm? (opens into Track 3 Studio) | 500 |
| — | _End of Trailblazer depth → **AI App Builder** certificate_ | | | | |

⭐ = flagship lab fully specified in §6.

**Project cadence** follows the pattern proven by Code.org / Khan / Tynker: a keepable artifact
_every_ lab, plus a larger integrative project every ~4 labs (after conditionals, after
functions/lists, and the capstone). Kids are never more than one lab away from making something
they keep.

> **Note on lab numbering.** The prototype's dashboard currently shows "Lab 4 — Make a chatbot
> that tells jokes" as placeholder mock data. In this real progression the chatbot lands at **Lab
> 11**, _after_ kids have functions (L9) and dictionaries (L10) — which is what lets it be a
> genuine build instead of pure fill-in-the-blank. If you want an early chatbot _hook_, keep a
> heavily-scaffolded "meet a bot" Track-1 taster near the front, but the skill-building version is
> Lab 11. (I'd suggest updating the mock's `CONTINUE_LAB` to reference Lab 11, or an earlier lab,
> so the prototype and curriculum agree.)

---

## 5. The lab template in one glance

Every lab is authored as: **Predict/Run** (1 task) → **Investigate** (1 task) → **Modify**
(2–3 graduated tasks) → **Make** (1 task) → **Reflection**. Each task carries: instruction · steps
(with auto-check conditions) · starter→solution code · three graduated hints · a Chip tip · XP ·
live-preview behavior. The flagship below shows this in full.

---

## 6. ⭐ Flagship lab — Lab 11: "Make a Chatbot That Tells Jokes"

**Objective:** combine functions, conditionals, dictionaries and simple keyword-matching to build
an interactive rule-based chatbot with personality — and understand how it differs from a real AI
chatbot.
**Prerequisites:** L4/L5 conditionals · L9 functions · L10 dictionaries.
**Concepts:** _new_ — keyword detection (`in`, `.lower()`), wiring pieces into an interactive loop;
_reinforced_ — functions with return, `if/elif/else`, dict lookup, `random.choice`, f-strings.
**Files (tabs):** `chatbot.py` (they edit) · `jokes.py` (provided library they can extend).
**Live preview:** a chat window — kid types, the bot replies via `reply()`; **Run** (re)starts the bot.
**Tasks:** 6 (matches the `Task 3 / 6` counter in the mock). **Total XP:** 250.

### Provided file — `jokes.py`
```python
# jokes.py — a little library of jokes, sorted by topic.
# You can add your own topics and jokes down at the bottom!
JOKES = {
    "animal": [
        "Why don't cats play poker in the jungle? Too many cheetahs!",
        "What do you call a sleeping dinosaur? A dino-snore!",
    ],
    "food": [
        "Why did the banana go to the doctor? It wasn't peeling well!",
        "What do you call cheese that isn't yours? Nacho cheese!",
    ],
    "space": [
        "How does the moon cut its hair? Eclipse it!",
        "Why did the sun go to school? To get a little brighter!",
    ],
}
```

### Starter — `chatbot.py` (Task 1 state)
```python
# chatbot.py — your very own joke bot!
from jokes import JOKES
import random

name = "JokeBot"
mood = "cheerful"

def reply(message):
    return f"Hi! I'm {name}."

# The lab runs reply() for you every time you send a message in the preview.
```

---

#### Task 1 — Meet your bot  · _Predict → Run_ · 20 XP
**Instruction:** Before you change anything, read the `reply()` function. What will the bot say
when you type **hello**? Make your guess, then hit **Run** and send it a message.
**Steps:**
1. Write your prediction in the box.
2. Hit **Run** and send "hello" in the chat preview.

_Concept:_ reading a function; Run. _No code change yet._
**Hints:** (1) "Look only at what `reply()` returns." (2) "`reply()` ignores your message right now
— it always returns the same line." (3) "It'll say `Hi! I'm JokeBot.` no matter what you type."
**Chip:** "Real coders read before they write. You just traced your first function 🔍"

#### Task 2 — Name it, give it a mood  · _Modify: change a value_ · 25 XP
**Instruction:** Right now the bot is "JokeBot" and "cheerful." Change `name` and `mood` to make
the bot **yours**, then Run and say hello again.
**Steps:**
1. Change `name` to anything you like.
2. Change `mood` to a feeling (silly, grumpy, sleepy…).
3. Run and greet your bot.

_Concept:_ variables hold string values. _Auto-check:_ `name`/`mood` differ from defaults.
**Hints:** (1) "`name` and `mood` are lines 5–6." (2) "Keep the quotes — they're strings." (3)
`name = "Pickle"` / `mood = "silly"`
**Chip:** "A name and a mood already make it feel alive, huh?"

#### Task 3 — Give your chatbot a personality  · _Modify: use the variable_ · 35 XP
_(This is the task shown in your lab-view mock.)_
**Instruction:** Your bot _has_ a mood but doesn't use it yet. Make the greeting show its mood,
like: `Hi! I'm Pickle and I'm feeling silly. Ask me for a joke!`
**Steps:**
1. Edit the `return` line to include `{mood}`.
2. Add "Ask me for a joke!" to the greeting.
3. Run and greet your bot.

_Concept:_ f-strings mixing multiple variables.
**Solution:**
```python
def reply(message):
    return f"Hi! I'm {name} and I'm feeling {mood}. Ask me for a joke!"
```
**Hints:** (1) "Stay in the f-string — add `{mood}` inside the quotes." (2) "You can use both
`{name}` and `{mood}` in the same line." (3) show the solution line.
**Chip:** "That f-string is doing real work now — mixing your words with the bot's variables."

#### Task 4 — Tell a joke  · _Modify: add a branch + dict lookup_ · 45 XP
**Instruction:** The funny part! When someone types **joke**, the bot should grab a random joke
from the `JOKES` library. Add an `if` at the top of `reply()`.
**Steps:**
1. As the first line inside `reply()`, add `if "joke" in message.lower():`
2. Return a random joke from a category, e.g. `random.choice(JOKES["animal"])`.
3. Run and ask for a joke.

_Concept:_ conditionals, `in`, `.lower()`, dict access, `random.choice`.
**Solution:**
```python
def reply(message):
    if "joke" in message.lower():
        return random.choice(JOKES["animal"])
    return f"Hi! I'm {name} and I'm feeling {mood}. Ask me for a joke!"
```
**Hints:** (1) "`.lower()` means 'Joke', 'JOKE' and 'joke' all count." (2)
"`random.choice(JOKES['animal'])` picks one animal joke." (3) show the solution.
**Chip:** "Whoa — your bot can *decide* now. That `if` is its first real thought 🧠"

#### Task 5 — Let them pick a topic  · _Modify → toward Make: loop the dict keys_ · 55 XP
**Instruction:** Every joke is an animal joke right now. Make the bot notice the **topic**. If the
message mentions `space` or `food`, tell a joke from _that_ category. If they just say "joke,"
pick any topic.
**Steps:**
1. Lowercase the message once into a variable `text`.
2. Loop over `JOKES` and, if a topic word is in `text`, return a joke from it.
3. Add a fallback: if they said "joke" with no topic, pick a random category.
4. Run and try "tell me a space joke."

_Concept:_ iterating dict keys, keyword matching, fallback logic.
**Solution (one good approach):**
```python
def reply(message):
    text = message.lower()
    for topic in JOKES:
        if topic in text:
            return random.choice(JOKES[topic])
    if "joke" in text:
        any_topic = random.choice(list(JOKES))
        return random.choice(JOKES[any_topic])
    return f"Hi! I'm {name} and I'm feeling {mood}. Ask me for a joke!"
```
**Hints:** (1) "You can loop the topics: `for topic in JOKES:`" (2) "Check `if topic in text:`
inside the loop." (3) show the solution.
**↑ Trailblazer stretch:** if no topic matches, have the bot _suggest_ the topics it knows
(`", ".join(JOKES)`) instead of the default greeting.
**Chip:** "You just taught your bot to listen for keywords — that's a baby version of how real
chatbots find meaning in a sentence."

#### Task 6 — Make it yours  · _Make_ · 70 XP
**Instruction:** Your bot works — now make it **yours**. Add your **own** joke topic to `jokes.py`,
and give the bot **one new thing** it can respond to (a compliment, a "bye," a fun fact — your
call). Then publish it.
**Steps:**
1. In `jokes.py`, add a new topic with at least 2 jokes.
2. In `reply()`, add one new response to a message you choose.
3. Run, test your new stuff, and **Publish**.

_Concept:_ full ownership; extend both files (wide walls — every kid's bot ends up different).
**Hints:** (1) "Copy the shape of an existing topic in `jokes.py`." (2) "Add another `if` branch in
`reply()` for your new message." (3) a small worked example of one new branch.
**↑ Trailblazer stretch:** give the bot a short memory — greet by the user's name if they said
"my name is ___" earlier in the chat.
**Chip:** "This is the real deal — you're not filling in blanks anymore, you're building. Every bot
in this class will be a little different, and that's the whole point 🚀"

---

### Chip's Question Time — reflection (required before the lab completes)
Short, low-stakes, and where the AI-literacy learning lands (AI4K12 Big Ideas 4 & 5):

1. **Trace it:** "Your bot finds jokes by looking for keywords. Write a message that would _trick_
   it or make it answer weirdly. Why does that happen?" _(open text)_
2. **Compare to real AI:** "A real AI chatbot doesn't use a joke list you wrote — it learned from
   huge amounts of text on the internet. Name one way that could go wrong." _(open text)_
3. **Ethics:** "Should a chatbot always tell you it's a bot, not a person?" _(pick: Always / Only
   if asked / Doesn't matter — plus one sentence why)_

**Assessment artifacts (per concept doc):** (a) the published bot, (b) these three answers. The
reflection — not the code — is the real evidence the kid understood the "why."

---

## 7. Open questions / suggested next steps

- **Reconcile the mock:** update the prototype's `CONTINUE_LAB` so the dashboard's chatbot lab
  matches Lab 11 (or points at an earlier, appropriate lab), so curriculum and prototype agree.
- **Data model:** a lab needs a small content schema (lab → ordered tasks → {instruction, steps
  with check-conditions, starter files, solution, hints[3], chip tip, xp}). Worth defining now so
  Labs 1–14 are just content, not custom code each time. (Ties to MVP "Build Track engine v0.")
- **Which lab to build first in the product?** Lab 11 is the icon, but Lab 1–3 prove the on-ramp
  and are cheaper to build. Suggest building **Lab 1** first (simplest engine exercise) and
  **Lab 11** second (exercises tabs, multiple files, chat preview — the full layout).
- **Safety note:** Labs 1–11 use only canned/offline content, so no live model call is involved —
  they can ship behind the guardrail wrapper trivially. Labs 12–13 (API / ML) are the first to
  touch external services and should route through `services/ai-wrapper` with the usual
  filtering/logging.
- **Certificates:** wire the two finish lines (App Builder @ L9, AI App Builder @ L14) to the
  dashboard's badge/certificate system.

---

## Sources (research grounding)

- AI4K12 — Five Big Ideas in AI (AAAI + CSTA): https://ai4k12.org/ · poster: https://ai4k12.org/wp-content/uploads/2021/01/AI4K12_Five_Big_Ideas_Poster-1.pdf
- Raspberry Pi Foundation — AI4K12 big ideas overview: https://www.raspberrypi.org/blog/ai-education-ai4k12-big-ideas-ai-thinking/
- PRIMM (Sue Sentance, King's College London): https://suesentance.net/primm-project/ · https://www.raspberrypi.org/blog/primm-talk-in-programming-lessons-research-seminar/
- Use-Modify-Create (Lee et al., 2011): https://par.nsf.gov/servlets/purl/10200190
- Resnick — Designing for Wide Walls: https://mres.medium.com/designing-for-wide-walls-323bdb4e7277
- Gradual Release of Responsibility (Pearson & Gallagher): https://en.wikipedia.org/wiki/Gradual_release_of_responsibility
- Code.org CS Fundamentals: https://code.org/educate/csf · CSTA K-12 Standards: https://csteachers.org/k12standards/
- Tynker Python 101: https://www.tynker.com/k8-school/coding-curriculum/python-1/1-the-basics
- Block-to-text transition (systematic review): https://www.sciencedirect.com/science/article/pii/S2590118425000280
