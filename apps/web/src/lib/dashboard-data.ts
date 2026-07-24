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

export const CONTINUE_LAB = {
  pathLabel: "Build Your First App",
  title: "Lab 4 — Make a chatbot that tells jokes",
  description:
    "Teach an AI to understand a prompt and respond. You're halfway through — pick up where you left off.",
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

export type LeaderboardEntry = {
  rank: number;
  name: string;
  initial: string;
  xp: number;
  isYou?: boolean;
  color: string;
};

export const CLASS_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, name: "Aria", initial: "A", xp: 3120, color: "bg-orange-400" },
  { rank: 2, name: "Maya (you)", initial: "M", xp: 2340, isYou: true, color: "bg-fuchsia-500" },
  { rank: 3, name: "Kai", initial: "K", xp: 2010, color: "bg-emerald-400" },
  { rank: 4, name: "Leo", initial: "L", xp: 1760, color: "bg-blue-400" },
  { rank: 5, name: "Sana", initial: "S", xp: 1540, color: "bg-amber-400" },
];

export type LearningPath = {
  id: string;
  track: "Explorer" | "Inventor";
  title: string;
  meta: string;
  emoji: string;
};

export const LEARNING_PATHS: LearningPath[] = [
  { id: "game-maker", track: "Explorer", title: "Game Maker Studio", meta: "7 labs · ~3 hrs", emoji: "🎮" },
  { id: "how-ai-thinks", track: "Inventor", title: "How AI Thinks", meta: "10 labs · ~4 hrs", emoji: "🧠" },
  { id: "first-app", track: "Explorer", title: "Build Your First App", meta: "8 labs · ~3 hrs", emoji: "⌨️" },
];

export type FeaturedLab = {
  id: string;
  track: "Explorer" | "Inventor";
  title: string;
  description: string;
  xpReward: number;
  emoji: string;
};

export const FEATURED_LABS: FeaturedLab[] = [
  { id: "joke-chatbot", track: "Explorer", title: "Build a joke chatbot", description: "Prompts, responses, personality", xpReward: 150, emoji: "💬" },
  { id: "spot-deepfake", track: "Inventor", title: "Spot the deepfake", description: "Learn how AI images are made", xpReward: 180, emoji: "🔎" },
  { id: "image-classifier", track: "Explorer", title: "Train an image classifier", description: "Teach AI to tell cats from dogs", xpReward: 120, emoji: "🐱" },
  { id: "maze-game", track: "Inventor", title: "Make a maze game", description: "Loops, logic, and levels", xpReward: 200, emoji: "🕹️" },
];

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", emoji: "◇" },
  { id: "learning-paths", label: "Learning paths", emoji: "⌂" },
  { id: "labs", label: "Labs", emoji: "▢" },
  { id: "my-projects", label: "My projects", emoji: "▣" },
  { id: "leaderboard", label: "Leaderboard", emoji: "△" },
  { id: "certificates", label: "Certificates", emoji: "✦" },
];

export const TRACK_STYLES: Record<LearningPath["track"], string> = {
  Explorer: "bg-emerald-400/10 text-emerald-400",
  Inventor: "bg-sky-400/10 text-sky-400",
};
