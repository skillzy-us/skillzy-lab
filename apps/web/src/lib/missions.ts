export type Animal = {
  id: string;
  name: string;
  emoji: string;
  facts: string[];
};

// Simulated AI output — canned, not a real model call. Stands in for what
// services/ai-wrapper will eventually return (already filtered, already logged).
export const ANIMALS: Animal[] = [
  {
    id: "dolphin",
    name: "dolphin",
    emoji: "🐬",
    facts: [
      "Dolphins give each other names! Each one makes its own special clicking sound, called a signature whistle.",
      "Dolphins sleep with one eye open — half their brain rests while the other half stays awake to watch for danger.",
      "A dolphin can hold its breath for up to 10 minutes before coming up for air.",
    ],
  },
  {
    id: "fox",
    name: "fox",
    emoji: "🦊",
    facts: [
      "A fox's tail (called a 'brush') helps it balance and even wraps around its body like a blanket in winter.",
      "Foxes can hear a watch ticking from 40 yards away — their hearing is incredible.",
      "Foxes make over 40 different sounds to talk to each other, including a scream that sounds almost human!",
    ],
  },
  {
    id: "octopus",
    name: "octopus",
    emoji: "🐙",
    facts: [
      "An octopus has three hearts and blue blood!",
      "Octopuses can change both their color AND their skin texture to hide from predators.",
      "Each octopus arm can taste what it touches — and can even act a little on its own.",
    ],
  },
  {
    id: "elephant",
    name: "elephant",
    emoji: "🐘",
    facts: [
      "Elephants can recognize themselves in a mirror — a sign of real self-awareness.",
      "An elephant's trunk has no bones and over 40,000 muscles — human bodies only have about 600 in total!",
      "Elephants can 'hear' with their feet by feeling vibrations traveling through the ground.",
    ],
  },
  {
    id: "penguin",
    name: "penguin",
    emoji: "🐧",
    facts: [
      "Emperor penguin dads babysit the egg for two whole months without eating, balancing it on their feet to keep it warm.",
      "Penguins propose with pebbles — some species give a smooth stone to a mate as a sign of affection.",
      "A group of penguins in the water is called a 'raft,' and on land it's called a 'waddle.'",
    ],
  },
  {
    id: "tiger",
    name: "tiger",
    emoji: "🐯",
    facts: [
      "No two tigers have the same stripe pattern — it's like a fingerprint, and it's even on their skin, not just their fur!",
      "A tiger's roar can be heard from up to 2 miles away.",
      "Tigers are excellent swimmers and often cool off in rivers and lakes, unlike most cats.",
    ],
  },
];

export const REFLECTION_OPTIONS = [
  "To learn something new about an animal I like",
  "To get ideas for what to put on my page",
  "Just to see what the AI would say",
];
