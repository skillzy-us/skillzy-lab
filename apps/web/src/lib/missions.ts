// Track 1 (Guided Missions) content schema.
//
// Per docs/mvp-tasks.md ("Build Track engine v0") and
// docs/curriculum/skillzy-lab-mvp-research.md, a Guided Mission is meant to
// be data, not a hardcoded flow: mission -> a topic picker -> an editable
// prompt scaffold -> one real AI call -> a safety checkpoint (the guardrail
// badge) -> hints -> a reflection gate -> publish. Adding a second mission
// should be a content change here, not new engineering in GuidedMission.tsx.
//
// "Student edits key words only" (per the Track 1 design in
// docs/roadmap-and-planning/skillzy-lab-concept-doc.md) is modeled as
// cyclable preset options on a couple of prompt "blanks", rather than free
// text — keeps every possible prompt on a safe, curated path before it ever
// reaches the guardrail wrapper.

export type PickerOption = {
  id: string;
  label: string;
  emoji: string;
};

/** One piece of the prompt sentence shown (and partly edited) on the "prompt" step. */
export type PromptSegment =
  | { type: "text"; value: string }
  | { type: "topic" }
  | { type: "blank"; id: string; options: string[] };

export type ReflectionQuestion =
  | { id: string; kind: "choice"; prompt: string; options: string[] }
  | {
      id: string;
      kind: "text";
      prompt: string;
      placeholder: string;
      minLength: number;
    };

export type MissionXp = {
  pickTopic: number;
  askAI: number;
  reflection: number;
  publish: number;
};

export type Mission = {
  id: string;
  emoji: string;
  title: string;
  tagline: string;
  /** Kid-facing difficulty badge, per docs/curriculum/guided-missions-ladder.md. */
  difficultyEmoji: string;
  difficultyLabel: string;
  pickerLabel: string;
  pickerHint: string;
  pickerOptions: PickerOption[];
  promptSegments: PromptSegment[];
  /** Graduated hints, weakest -> strongest, revealed one at a time on request. */
  hints: string[];
  pageTitle: (topic: PickerOption) => string;
  /**
   * Optional check-your-work step shown after the AI's response, before
   * reflection. Reuses ReflectionQuestion as-is (see guided-missions-ladder.md
   * §5) — Tier 3+ missions only.
   */
  selfCheck?: ReflectionQuestion[];
  /** When true, the self-check step offers an "Ask Again" that re-runs the same AI call. */
  allowRevise?: boolean;
  reflectionQuestions: ReflectionQuestion[];
  xp: MissionXp;
};

function totalXp(xp: MissionXp): number {
  return xp.pickTopic + xp.askAI + xp.reflection + xp.publish;
}

const ANIMAL_FACTS: Mission = {
  id: "animal-facts",
  emoji: "🐾",
  title: "Build an Animal Facts Page",
  difficultyEmoji: "🟢",
  difficultyLabel: "Cadet",
  tagline:
    "Ask an AI for fun facts about an animal you pick, then publish your very own page!",
  pickerLabel: "Pick an animal from this list",
  pickerHint: "Which one do you want to learn about?",
  pickerOptions: [
    { id: "dolphin", label: "dolphin", emoji: "🐬" },
    { id: "fox", label: "fox", emoji: "🦊" },
    { id: "octopus", label: "octopus", emoji: "🐙" },
    { id: "elephant", label: "elephant", emoji: "🐘" },
    { id: "penguin", label: "penguin", emoji: "🐧" },
    { id: "tiger", label: "tiger", emoji: "🐯" },
  ],
  promptSegments: [
    { type: "text", value: "Tell me " },
    { type: "blank", id: "count", options: ["3", "5"] },
    { type: "text", value: " " },
    { type: "blank", id: "tone", options: ["fun", "silly", "amazing", "weird"] },
    { type: "text", value: " facts about a " },
    { type: "topic" },
  ],
  hints: [
    "Try tapping the number to ask for more or fewer facts.",
    "Tap the describing word — \"weird\" facts hit different than \"fun\" ones!",
    "Not sure what to pick? Try 5 weird facts about the octopus — those are wild.",
  ],
  pageTitle: (topic) => `All About the ${topic.label}`,
  reflectionQuestions: [
    {
      id: "why",
      kind: "choice",
      prompt: "Why did you ask the AI this?",
      options: [
        "To learn something new about an animal I like",
        "To get ideas for what to put on my page",
        "Just to see what the AI would say",
      ],
    },
    {
      id: "change",
      kind: "choice",
      prompt: "What would you change about your prompt next time?",
      options: [
        "Ask for a different number of facts",
        "Ask for a different tone or style",
        "Pick a different animal",
        "Nothing — it was perfect!",
      ],
    },
    {
      id: "open",
      kind: "text",
      prompt: "In your own words: what did you ask the AI, and why did it work?",
      placeholder: "I asked for...",
      minLength: 10,
    },
  ],
  xp: { pickTopic: 20, askAI: 30, reflection: 40, publish: 30 },
};

const SPACE_FACTS: Mission = {
  id: "space-facts",
  emoji: "🚀",
  title: "Build a Space Facts Page",
  difficultyEmoji: "🟢",
  difficultyLabel: "Cadet",
  tagline:
    "Ask an AI for facts about something in space you pick, then publish your very own space file!",
  pickerLabel: "Pick something in space",
  pickerHint: "What do you want your space file to be about?",
  pickerOptions: [
    { id: "sun", label: "Sun", emoji: "☀️" },
    { id: "moon", label: "Moon", emoji: "🌕" },
    { id: "mars", label: "Mars", emoji: "🔴" },
    { id: "saturn", label: "Saturn", emoji: "🪐" },
    { id: "comet", label: "comet", emoji: "☄️" },
    { id: "black-hole", label: "black hole", emoji: "🕳️" },
  ],
  promptSegments: [
    { type: "text", value: "Tell me " },
    { type: "blank", id: "count", options: ["3", "5"] },
    { type: "text", value: " " },
    {
      type: "blank",
      id: "tone",
      options: ["mind-blowing", "fun", "weird", "surprising"],
    },
    { type: "text", value: " facts about the " },
    { type: "topic" },
  ],
  hints: [
    "Try tapping the number to ask for more or fewer facts.",
    "Tap the describing word — \"mind-blowing\" gets very different facts than \"fun\"!",
    "Not sure what to pick? Try 5 mind-blowing facts about a black hole.",
  ],
  pageTitle: (topic) => `Space File: ${topic.label}`,
  reflectionQuestions: [
    {
      id: "why",
      kind: "choice",
      prompt: "Why did you ask the AI this?",
      options: [
        "To learn something new about space",
        "To get ideas for what to put on my page",
        "Just to see what the AI would say",
      ],
    },
    {
      id: "change",
      kind: "choice",
      prompt: "What would you change about your prompt next time?",
      options: [
        "Ask for a different number of facts",
        "Ask for a different tone or style",
        "Pick a different space object",
        "Nothing — it was perfect!",
      ],
    },
    {
      id: "open",
      kind: "text",
      prompt: "In your own words: what did you ask the AI, and why did it work?",
      placeholder: "I asked for...",
      minLength: 10,
    },
  ],
  xp: { pickTopic: 20, askAI: 30, reflection: 40, publish: 30 },
};

// Tier 2 — How-To Helper. See docs/curriculum/guided-missions-ladder.md §4.
const HOW_TO_HELPER: Mission = {
  id: "how-to-helper",
  emoji: "🛠️",
  title: "Build a How-To Guide",
  difficultyEmoji: "🟢",
  difficultyLabel: "Ranger",
  tagline:
    "Ask an AI to explain how to do something, step by step, then publish your own how-to guide!",
  pickerLabel: "Pick something to learn how to do",
  pickerHint: "What do you want an easy guide for?",
  pickerOptions: [
    { id: "draw-a-cat", label: "draw a cat", emoji: "🐱" },
    { id: "fold-a-paper-airplane", label: "fold a paper airplane", emoji: "✈️" },
    { id: "do-a-cartwheel", label: "do a cartwheel", emoji: "🤸" },
    { id: "make-a-friendship-bracelet", label: "make a friendship bracelet", emoji: "📿" },
    { id: "care-for-a-houseplant", label: "care for a houseplant", emoji: "🪴" },
    { id: "do-a-magic-trick", label: "do a simple magic trick", emoji: "🎩" },
  ],
  promptSegments: [
    { type: "text", value: "Explain how to " },
    { type: "topic" },
    { type: "text", value: " in " },
    { type: "blank", id: "steps", options: ["3", "5", "7"] },
    { type: "text", value: " steps, written for " },
    {
      type: "blank",
      id: "audience",
      options: ["a total beginner", "someone who's tried it once before", "my little sibling"],
    },
    { type: "text", value: ", and make it " },
    {
      type: "blank",
      id: "style",
      options: ["clear and simple", "encouraging", "step-by-step with emojis"],
    },
    { type: "text", value: "." },
  ],
  hints: [
    "Tap the number — more steps means more detail, not just a longer list.",
    "The \"written for\" word changes how the AI explains it, not just what it says — try switching it.",
    "Stuck? Try 5 steps, for a total beginner, step-by-step with emojis.",
  ],
  pageTitle: (topic) => `How To: ${topic.label}`,
  reflectionQuestions: [
    {
      id: "why",
      kind: "choice",
      prompt: "Why did you ask the AI this?",
      options: [
        "To learn how to actually do this thing",
        "To get ideas for what to put on my page",
        "Just to see what the AI would say",
      ],
    },
    {
      id: "change",
      kind: "choice",
      prompt: "What would you change about your prompt next time?",
      options: [
        "Ask for a different number of steps",
        "Ask for a different audience",
        "Ask for a different style",
        "Nothing — it was perfect!",
      ],
    },
    {
      id: "open",
      kind: "text",
      prompt: "In your own words: why did the audience you picked matter?",
      placeholder: "I picked that audience because...",
      minLength: 10,
    },
  ],
  xp: { pickTopic: 20, askAI: 30, reflection: 40, publish: 30 },
};

// Tier 3 — Compare & Check. See docs/curriculum/guided-missions-ladder.md §4.
const COMPARE_AND_CHECK: Mission = {
  id: "compare-and-check",
  emoji: "⚖️",
  title: "Compare & Check",
  difficultyEmoji: "🟡",
  difficultyLabel: "Pilot",
  tagline:
    "Ask an AI to compare two things, check whether its answer actually holds up, then publish what you found!",
  pickerLabel: "Pick two things to compare",
  pickerHint: "Which pair do you want to explore?",
  pickerOptions: [
    { id: "dolphin-shark", label: "Dolphin vs. Shark", emoji: "🐬" },
    { id: "mars-venus", label: "Mars vs. Venus", emoji: "🪐" },
    { id: "soccer-basketball", label: "Soccer vs. Basketball", emoji: "⚽" },
    { id: "cars-trains", label: "Cars vs. Trains", emoji: "🚗" },
    { id: "volcano-earthquake", label: "Volcano vs. Earthquake", emoji: "🌋" },
  ],
  promptSegments: [
    { type: "text", value: "Compare " },
    { type: "topic" },
    { type: "text", value: " and tell me " },
    { type: "blank", id: "count", options: ["3", "5"] },
    { type: "text", value: " ways they're " },
    { type: "blank", id: "angle", options: ["similar", "different", "surprisingly alike"] },
    { type: "text", value: "." },
  ],
  hints: [
    "Try \"surprisingly alike\" — it usually gets more specific answers than \"different.\"",
    "If the answer feels one-sided, that's real information — try asking again with a different angle.",
    "Stuck? Try 5 ways Mars and Venus are surprisingly alike, then read it before deciding whether to ask again.",
  ],
  pageTitle: (topic) => `${topic.label}: What We Found`,
  selfCheck: [
    {
      id: "actually-compared",
      kind: "choice",
      prompt: "Did the AI actually compare both things, or mostly just describe one?",
      options: ["It compared both things", "It mostly just described one"],
    },
    {
      id: "ask-differently",
      kind: "text",
      prompt: "Anything you'd ask differently to get a sharper comparison?",
      placeholder: "I might ask for...",
      minLength: 10,
    },
  ],
  allowRevise: true,
  reflectionQuestions: [
    {
      id: "why",
      kind: "choice",
      prompt: "Why did you ask the AI this?",
      options: [
        "To learn how these two things are alike or different",
        "To get ideas for what to put on my page",
        "Just to see what the AI would say",
      ],
    },
    {
      id: "change",
      kind: "choice",
      prompt: "What would you change about your prompt next time?",
      options: [
        "Ask for a different number of comparisons",
        "Ask for a different angle (similar/different/alike)",
        "Pick a different pair",
        "Nothing — it was perfect!",
      ],
    },
    {
      id: "open",
      kind: "text",
      prompt: "In your own words: was the AI's comparison actually fair to both things?",
      placeholder: "I think it was...",
      minLength: 10,
    },
  ],
  xp: { pickTopic: 20, askAI: 30, reflection: 40, publish: 30 },
};

// Tier 4 — Myth Buster. See docs/curriculum/guided-missions-ladder.md §4.
const MYTH_BUSTER: Mission = {
  id: "myth-buster",
  emoji: "🕵️",
  title: "Myth Buster",
  difficultyEmoji: "🟠",
  difficultyLabel: "Navigator",
  tagline:
    "Ask an AI about a common myth, find out what's actually true, then publish your myth-busting page!",
  pickerLabel: "Pick a topic full of myths",
  pickerHint: "What do you want to bust a myth about?",
  pickerOptions: [
    { id: "sharks", label: "sharks", emoji: "🦈" },
    { id: "moon-landing", label: "the Moon landing", emoji: "🌕" },
    { id: "lightning", label: "lightning", emoji: "⚡" },
    { id: "five-senses", label: "the five senses", emoji: "👀" },
    { id: "ancient-egypt", label: "ancient Egypt", emoji: "🏺" },
  ],
  promptSegments: [
    { type: "text", value: "Tell me a common myth about " },
    { type: "topic" },
    { type: "text", value: ", and then tell me what's actually true, in a " },
    { type: "blank", id: "style", options: ["clear", "surprising", "mind-blowing"] },
    { type: "text", value: " way, with " },
    { type: "blank", id: "count", options: ["1", "2", "3"] },
    { type: "text", value: " myth-and-fact pairs." },
  ],
  hints: [
    "Try 2 pairs first — one myth-and-fact is a good warm-up, three can get long.",
    "\"Surprising\" tends to surface the myths people actually believe, not obscure trivia.",
    "Stuck? Try 2 mind-blowing myth-and-fact pairs about lightning.",
  ],
  pageTitle: (topic) => `Myth vs. Fact: ${topic.label}`,
  selfCheck: [
    {
      id: "confidence",
      kind: "choice",
      prompt:
        "The AI just told you something is a myth and something else is true. How sure are you the AI itself got this right?",
      options: ["Very sure", "Somewhat sure", "Not sure"],
    },
    {
      id: "how-to-check",
      kind: "text",
      prompt: "What's one way you could actually check?",
      placeholder: "I could...",
      minLength: 10,
    },
  ],
  reflectionQuestions: [
    {
      id: "why",
      kind: "choice",
      prompt: "Why did you ask the AI this?",
      options: [
        "To find out what's really true",
        "To get ideas for what to put on my page",
        "Just to see what the AI would say",
      ],
    },
    {
      id: "change",
      kind: "choice",
      prompt: "What would you change about your prompt next time?",
      options: [
        "Ask for a different number of myth-and-fact pairs",
        "Ask for a different style",
        "Pick a different topic",
        "Nothing — it was perfect!",
      ],
    },
    {
      id: "open",
      kind: "text",
      prompt: "In your own words: how do you know the AI isn't just making up a new myth?",
      placeholder: "I know because...",
      minLength: 10,
    },
  ],
  xp: { pickTopic: 20, askAI: 30, reflection: 40, publish: 30 },
};

export const MISSIONS: Mission[] = [
  ANIMAL_FACTS,
  SPACE_FACTS,
  HOW_TO_HELPER,
  COMPARE_AND_CHECK,
  MYTH_BUSTER,
];

export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function missionTotalXp(mission: Mission): number {
  return totalXp(mission.xp);
}

export function buildPromptText(
  mission: Mission,
  topic: PickerOption,
  blankValues: Record<string, number>
): string {
  return mission.promptSegments
    .map((segment) => {
      if (segment.type === "text") return segment.value;
      if (segment.type === "topic") return topic.label;
      const index = blankValues[segment.id] ?? 0;
      return segment.options[index % segment.options.length];
    })
    .join("");
}
