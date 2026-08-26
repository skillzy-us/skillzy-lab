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
  pickerLabel: string;
  pickerHint: string;
  pickerOptions: PickerOption[];
  promptSegments: PromptSegment[];
  /** Graduated hints, weakest -> strongest, revealed one at a time on request. */
  hints: string[];
  pageTitle: (topic: PickerOption) => string;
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

export const MISSIONS: Mission[] = [ANIMAL_FACTS, SPACE_FACTS];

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
