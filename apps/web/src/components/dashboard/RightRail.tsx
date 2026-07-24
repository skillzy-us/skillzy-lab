import {
  CLASS_LEADERBOARD,
  DAILY_CHALLENGE,
  NEXT_BADGE,
  STUDENT,
} from "@/lib/dashboard-data";

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      {children}
    </div>
  );
}

function LevelProgress() {
  const total = STUDENT.xp + STUDENT.xpToNextLevel;
  const percent = Math.round((STUDENT.xp / total) * 100);
  return (
    <Card>
      <div className="mb-2 text-sm font-bold text-zinc-100">
        Level {STUDENT.level} · {STUDENT.levelTitle}
      </div>
      <div className="mb-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-emerald-400"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="text-xs text-zinc-500">
        {STUDENT.xpToNextLevel} XP to Level {STUDENT.level + 1} →{" "}
        {STUDENT.nextLevelTitle}
      </div>
    </Card>
  );
}

function DailyChallenge() {
  return (
    <Card>
      <div className="mb-1 flex items-center gap-1.5 text-sm font-bold text-zinc-100">
        ⚡ {DAILY_CHALLENGE.title}
      </div>
      <p className="mb-4 text-sm text-zinc-400">
        {DAILY_CHALLENGE.description}{" "}
        <span className="font-semibold text-amber-400">
          +{DAILY_CHALLENGE.xpReward} XP
        </span>
      </p>
      <button className="w-full rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-600">
        Start challenge
      </button>
    </Card>
  );
}

function Leaderboard() {
  return (
    <Card>
      <div className="mb-3 text-sm font-bold text-zinc-100">
        Class leaderboard
      </div>
      <ul className="flex flex-col gap-2.5">
        {CLASS_LEADERBOARD.map((entry) => (
          <li
            key={entry.rank}
            className={`flex items-center gap-2.5 rounded-lg px-2 py-1 ${
              entry.isYou ? "bg-fuchsia-500/10" : ""
            }`}
          >
            <span className="w-4 text-xs font-semibold text-zinc-500">
              {entry.rank}
            </span>
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${entry.color}`}
            >
              {entry.initial}
            </span>
            <span
              className={`flex-1 text-sm ${
                entry.isYou
                  ? "font-semibold text-fuchsia-400"
                  : "text-zinc-300"
              }`}
            >
              {entry.name}
            </span>
            <span className="text-sm font-semibold text-zinc-400">
              {entry.xp.toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function NextBadgeCard() {
  return (
    <Card>
      <div className="mb-1 flex items-center gap-1.5 text-sm font-bold text-zinc-100">
        🏅 Next badge: {NEXT_BADGE.name}
      </div>
      <p className="text-sm text-zinc-400">{NEXT_BADGE.hint}</p>
    </Card>
  );
}

export default function RightRail() {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-4 border-l border-zinc-800 bg-zinc-950 p-5">
      <LevelProgress />
      <DailyChallenge />
      <Leaderboard />
      <NextBadgeCard />
    </aside>
  );
}
