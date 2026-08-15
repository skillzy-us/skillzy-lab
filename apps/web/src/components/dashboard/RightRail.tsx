import {
  CLASS_LEADERBOARD,
  DAILY_CHALLENGE,
  NEXT_BADGE,
  STUDENT,
} from "@/lib/dashboard-data";

function LevelProgress() {
  const total = STUDENT.xp + STUDENT.xpToNextLevel;
  const percent = Math.round((STUDENT.xp / total) * 100);
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <div className="font-heading text-base font-extrabold text-lab-ink">
          Level {STUDENT.level} · {STUDENT.levelTitle}
        </div>
        <div className="font-lab-mono text-xs text-[oklch(78%_0.13_145)]">
          {STUDENT.xp.toLocaleString()} XP
        </div>
      </div>
      <div className="mb-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[oklch(30%_0.03_275)]">
        <div
          className="h-full rounded-full"
          style={{
            width: `${percent}%`,
            background:
              "linear-gradient(90deg, oklch(78% 0.14 145), oklch(80% 0.13 145))",
          }}
        />
      </div>
      <div className="text-xs text-lab-muted">
        {STUDENT.xpToNextLevel} XP to Level {STUDENT.level + 1} → {STUDENT.nextLevelTitle}
      </div>
    </div>
  );
}

function DailyChallenge() {
  return (
    <div className="rounded-2xl bg-[oklch(29%_0.06_60_/_0.35)] p-4">
      <div className="mb-1 flex items-center gap-1.5 font-heading text-[15px] font-extrabold text-lab-ink">
        ⚡ {DAILY_CHALLENGE.title}
      </div>
      <p className="mb-3 text-[13px] text-lab-muted">
        {DAILY_CHALLENGE.description}{" "}
        <span className="font-semibold text-[oklch(85%_0.15_60)]">
          +{DAILY_CHALLENGE.xpReward} XP
        </span>
      </p>
      <button className="w-full rounded-full bg-[oklch(80%_0.15_60)] py-2.5 font-heading text-sm font-bold text-[oklch(28%_0.08_60)] transition-opacity hover:opacity-90">
        Start challenge
      </button>
    </div>
  );
}

function Leaderboard() {
  return (
    <div>
      <div className="mb-3 font-heading text-base font-extrabold text-lab-ink">
        Class leaderboard
      </div>
      <ul className="flex flex-col gap-2">
        {CLASS_LEADERBOARD.map((entry) => (
          <li
            key={entry.rank}
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2"
            style={{
              background: entry.isYou
                ? "oklch(32% 0.06 340 / 0.4)"
                : entry.rank === 1
                  ? "oklch(29% 0.05 60 / 0.3)"
                  : "transparent",
            }}
          >
            <span
              className="w-[18px] font-lab-mono text-[13px] font-bold"
              style={{ color: entry.rankColor }}
            >
              {entry.rank}
            </span>
            <span
              className="flex h-[30px] w-[30px] items-center justify-center rounded-lg font-heading text-[13px] font-extrabold text-[oklch(25%_0.03_275)]"
              style={{ background: entry.tint }}
            >
              {entry.initial}
            </span>
            <span
              className={`flex-1 text-[13.5px] ${
                entry.isYou ? "font-bold text-pink" : "text-lab-ink"
              }`}
            >
              {entry.name}
            </span>
            <span className="font-lab-mono text-xs text-[oklch(78%_0.13_145)]">
              {entry.xp.toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NextBadgeCard() {
  return (
    <div className="rounded-2xl bg-lab-card-alt p-4 text-center">
      <div className="mb-1.5 text-[30px]">🏅</div>
      <div className="font-heading mb-0.5 text-sm font-extrabold text-lab-ink">
        Next badge: {NEXT_BADGE.name}
      </div>
      <div className="text-xs text-lab-muted">{NEXT_BADGE.hint}</div>
    </div>
  );
}

export default function RightRail() {
  return (
    <aside className="flex w-[290px] shrink-0 flex-col gap-6 bg-lab-panel px-5.5 py-6.5">
      <LevelProgress />
      <DailyChallenge />
      <Leaderboard />
      <NextBadgeCard />
    </aside>
  );
}
