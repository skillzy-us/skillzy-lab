export const STUDENT = {
  name: "Maya",
  fullName: "Maya J.",
  initial: "M",
  level: 6,
  levelTitle: "Inventor",
  nextLevelTitle: "Trailblazer",
  xp: 2340,
  xpToNextLevel: 660,
  streakDays: 12,
  badgeCount: 5,
  labsDone: 18,
};

// Mock data for the "continue" hero card. Points at the actual MVP lab format
// (the Track 1 Guided Mission — prompt-driven, no code editor) rather than the
// Python code-editor "Build Your First App" path, which is deferred/not MVP
// as of 2026-08-18 (see docs/curriculum/build-your-first-app.md). Wiring this
// card to actually launch /prototypes/track-1-guided-mission is still open —
// see the 2026-08-15 session log.
export const CONTINUE_LAB = {
  pathLabel: "Guided Missions",
  title: "Mission: Build an animal fact page",
  description:
    "Ask the AI for 3 facts about an animal you pick, then publish your own fact page.",
  progressPercent: 55,
};

export const DAILY_CHALLENGE = {
  title: "Daily challenge",
  description: "Fix the AI's broken answer in under 5 minutes.",
  xpReward: 80,
};

export const NEXT_BADGE = {
  name: "App Builder",
  hint: "Finish 2 more labs to earn it",
};

export type StatCard = {
  id: string;
  label: string;
  value: string;
  emoji: string;
  color: string;
};

export const STAT_CARDS: StatCard[] = [
  { id: "xp", emoji: "⚡", value: STUDENT.xp.toLocaleString(), label: "Total XP", color: "oklch(85% 0.15 60)" },
  { id: "labs-done", emoji: "🧪", value: String(STUDENT.labsDone), label: "Labs done", color: "oklch(80% 0.13 145)" },
  { id: "streak", emoji: "🔥", value: String(STUDENT.streakDays), label: "Day streak", color: "oklch(80% 0.14 40)" },
  { id: "badges", emoji: "🏅", value: String(STUDENT.badgeCount), label: "Badges", color: "oklch(82% 0.13 340)" },
];

export type LeaderboardEntry = {
  rank: number;
  name: string;
  initial: string;
  xp: number;
  isYou?: boolean;
  tint: string;
  rankColor: string;
};

export const CLASS_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Aria", initial: "A", xp: 3120, tint: "oklch(80% 0.13 60)", rankColor: "oklch(85% 0.15 60)" },
  { rank: 2, name: "Maya (you)", initial: "M", xp: 2340, isYou: true, tint: "oklch(78% 0.14 340)", rankColor: "oklch(80% 0.02 275)" },
  { rank: 3, name: "Kai", initial: "K", xp: 2010, tint: "oklch(80% 0.13 145)", rankColor: "oklch(80% 0.02 275)" },
  { rank: 4, name: "Leo", initial: "L", xp: 1760, tint: "oklch(80% 0.13 250)", rankColor: "oklch(70% 0.02 275)" },
  { rank: 5, name: "Sana", initial: "S", xp: 1540, tint: "oklch(80% 0.13 40)", rankColor: "oklch(70% 0.02 275)" },
];

export type LearningPath = {
  id: string;
  track: "Explorer" | "Inventor";
  title: string;
  meta: string;
  emoji: string;
  accent: string;
  tint: string;
  progressPercent: number;
};

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "first-app",
    track: "Explorer",
    title: "Build Your First App",
    meta: "8 labs · ~3 hrs",
    emoji: "📱",
    accent: "oklch(78% 0.14 340)",
    tint: "oklch(40% 0.1 340)",
    progressPercent: 55,
  },
  {
    id: "how-ai-thinks",
    track: "Inventor",
    title: "How AI Thinks",
    meta: "10 labs · ~4 hrs",
    emoji: "🧠",
    accent: "oklch(78% 0.13 250)",
    tint: "oklch(40% 0.09 250)",
    progressPercent: 30,
  },
  {
    id: "game-maker",
    track: "Explorer",
    title: "Game Maker Studio",
    meta: "7 labs · ~3 hrs",
    emoji: "🎮",
    accent: "oklch(80% 0.13 145)",
    tint: "oklch(40% 0.09 145)",
    progressPercent: 80,
  },
];

export type FeaturedLab = {
  id: string;
  track: "Explorer" | "Inventor";
  title: string;
  description: string;
  xpReward: number;
  emoji: string;
  accent: string;
  tint: string;
  state: string;
};

export const FEATURED_LABS: FeaturedLab[] = [
  {
    id: "image-classifier",
    track: "Explorer",
    title: "Train an image classifier",
    description: "Teach AI to tell cats from dogs",
    xpReward: 120,
    emoji: "🖼",
    accent: "oklch(80% 0.13 145)",
    tint: "oklch(35% 0.08 145)",
    state: "▶",
  },
  {
    id: "joke-chatbot",
    track: "Explorer",
    title: "Build a joke chatbot",
    description: "Prompts, responses, personality",
    xpReward: 150,
    emoji: "💬",
    accent: "oklch(82% 0.13 340)",
    tint: "oklch(35% 0.08 340)",
    state: "◐",
  },
  {
    id: "maze-game",
    track: "Inventor",
    title: "Make a maze game",
    description: "Loops, logic, and levels",
    xpReward: 200,
    emoji: "🎮",
    accent: "oklch(80% 0.13 250)",
    tint: "oklch(35% 0.08 250)",
    state: "🔒",
  },
  {
    id: "spot-deepfake",
    track: "Inventor",
    title: "Spot the deepfake",
    description: "Learn how AI images are made",
    xpReward: 180,
    emoji: "🔍",
    accent: "oklch(82% 0.14 40)",
    tint: "oklch(35% 0.09 40)",
    state: "🔒",
  },
];

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", emoji: "◇" },
  { id: "learning-paths", label: "Learning paths", emoji: "⋔" },
  { id: "labs", label: "Labs", emoji: "⌘" },
  { id: "my-projects", label: "My projects", emoji: "❏" },
  { id: "leaderboard", label: "Leaderboard", emoji: "△" },
  { id: "certificates", label: "Certificates", emoji: "✦" },
];
