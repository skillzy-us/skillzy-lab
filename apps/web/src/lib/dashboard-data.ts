import { MISSIONS, missionTotalXp } from "@/lib/missions";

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

// Points at the real MVP lab format (the Track 1 Guided Mission —
// prompt-driven, no code editor) rather than the Python code-editor "Build
// Your First App" path, which is deferred/not MVP as of 2026-08-18 (see
// docs/curriculum/build-your-first-app.md). Title/description come from the
// real mission content in lib/missions.ts; progressPercent is still a
// placeholder — there's no persisted per-child progress yet (needs the
// Phase 2 household account model).
const firstMission = MISSIONS[0];
export const CONTINUE_LAB = {
  pathLabel: "Guided Missions",
  title: `Mission: ${firstMission.title}`,
  description: firstMission.tagline,
  progressPercent: 55,
  href: `/labs/guided-missions/${firstMission.id}`,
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
  track: "Guided Mission";
  title: string;
  description: string;
  xpReward: number;
  emoji: string;
  accent: string;
  tint: string;
  state: string;
  href: string;
};

const FEATURED_LAB_COLORS = [
  { accent: "oklch(80% 0.13 145)", tint: "oklch(35% 0.08 145)" },
  { accent: "oklch(82% 0.13 340)", tint: "oklch(35% 0.08 340)" },
  { accent: "oklch(80% 0.13 250)", tint: "oklch(35% 0.08 250)" },
];

// Driven by the real mission content in lib/missions.ts. A teaser of 3 —
// full list of all 5 (and growing) lives at /labs, linked via "Browse all
// labs" below.
export const FEATURED_LABS: FeaturedLab[] = MISSIONS.slice(0, 3).map((mission, i) => ({
  id: mission.id,
  track: "Guided Mission",
  title: mission.title,
  description: mission.tagline,
  xpReward: missionTotalXp(mission),
  emoji: mission.emoji,
  accent: FEATURED_LAB_COLORS[i % FEATURED_LAB_COLORS.length].accent,
  tint: FEATURED_LAB_COLORS[i % FEATURED_LAB_COLORS.length].tint,
  state: "▶",
  href: `/labs/guided-missions/${mission.id}`,
}));

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", emoji: "◇", href: "/" },
  { id: "learning-paths", label: "Learning paths", emoji: "⋔", href: "#" },
  { id: "labs", label: "Labs", emoji: "⌘", href: "/labs" },
  { id: "my-projects", label: "My projects", emoji: "❏", href: "#" },
  { id: "leaderboard", label: "Leaderboard", emoji: "△", href: "#" },
  { id: "certificates", label: "Certificates", emoji: "✦", href: "#" },
];
