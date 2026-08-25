export type Animal = {
  id: string;
  name: string;
  emoji: string;
};

// Picker choices for the Track 1 Guided Mission — the actual facts now come
// from a real services/ai-wrapper call (see GuidedMission.tsx), not from
// canned data here.
export const ANIMALS: Animal[] = [
  { id: "dolphin", name: "dolphin", emoji: "🐬" },
  { id: "fox", name: "fox", emoji: "🦊" },
  { id: "octopus", name: "octopus", emoji: "🐙" },
  { id: "elephant", name: "elephant", emoji: "🐘" },
  { id: "penguin", name: "penguin", emoji: "🐧" },
  { id: "tiger", name: "tiger", emoji: "🐯" },
];

export const REFLECTION_OPTIONS = [
  "To learn something new about an animal I like",
  "To get ideas for what to put on my page",
  "Just to see what the AI would say",
];
