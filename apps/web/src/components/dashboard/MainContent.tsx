import {
  CONTINUE_LAB,
  FEATURED_LABS,
  LEARNING_PATHS,
  STUDENT,
  TRACK_STYLES,
} from "@/lib/dashboard-data";

function Greeting() {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-extrabold text-zinc-50">
        Hey {STUDENT.name} 👋 ready to build?
      </h1>
      <p className="text-sm text-zinc-500">
        You&apos;re 2 labs away from unlocking your next badge.
      </p>
    </div>
  );
}

function ContinueLabHero() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-600 via-fuchsia-700 to-purple-800 p-6">
      <div className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-bold text-orange-200">
        🔥 {STUDENT.streakDays} day streak
      </div>
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl">
        🤖
      </div>
      <div className="mb-1 text-xs font-bold tracking-widest text-fuchsia-200">
        CONTINUE YOUR PATH · {CONTINUE_LAB.pathLabel.toUpperCase()}
      </div>
      <h2 className="mb-2 text-xl font-extrabold text-white">
        {CONTINUE_LAB.title}
      </h2>
      <p className="mb-5 max-w-md text-sm text-fuchsia-100">
        {CONTINUE_LAB.description}
      </p>
      <div className="mb-5 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/20">
          <div
            className="h-full rounded-full bg-white"
            style={{ width: `${CONTINUE_LAB.progressPercent}%` }}
          />
        </div>
        <span className="text-xs font-bold text-white">
          {CONTINUE_LAB.progressPercent}%
        </span>
      </div>
      <button className="rounded-full bg-zinc-50 px-6 py-2.5 text-sm font-bold text-fuchsia-700 transition-transform hover:scale-[1.02] active:scale-[0.98]">
        Resume lab ↑
      </button>
    </div>
  );
}

function StatCards() {
  const stats = [
    { label: "Badges", value: STUDENT.badgeCount, emoji: "🏅" },
    { label: "Day streak", value: STUDENT.streakDays, emoji: "🔥" },
    { label: "Labs done", value: STUDENT.labsDone, emoji: "✏️" },
    { label: "Total XP", value: STUDENT.xp.toLocaleString(), emoji: "⚡" },
  ];
  return (
    <div className="mt-4 grid grid-cols-4 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-center"
        >
          <div className="mb-1 text-xl">{s.emoji}</div>
          <div className="text-lg font-extrabold text-zinc-50">{s.value}</div>
          <div className="text-xs text-zinc-500">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function LearningPaths() {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-bold text-zinc-50">Learning paths</h3>
        <a href="#" className="text-sm font-semibold text-fuchsia-400">
          See all
        </a>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {LEARNING_PATHS.map((path) => (
          <div
            key={path.id}
            className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-xl">
              {path.emoji}
            </div>
            <span
              className={`mb-2 inline-block rounded px-2 py-0.5 text-[10px] font-bold tracking-wide ${TRACK_STYLES[path.track]}`}
            >
              {path.track.toUpperCase()}
            </span>
            <div className="mb-1 font-bold text-zinc-100">{path.title}</div>
            <div className="text-xs text-zinc-500">{path.meta}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturedLabs() {
  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-bold text-zinc-50">Featured labs</h3>
        <a href="#" className="text-sm font-semibold text-fuchsia-400">
          Browse all labs
        </a>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {FEATURED_LABS.map((lab) => (
          <div
            key={lab.id}
            className="flex items-start gap-3 rounded-2xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-xl">
              {lab.emoji}
            </div>
            <div>
              <div className="mb-1 flex items-center gap-2">
                <span
                  className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wide ${TRACK_STYLES[lab.track]}`}
                >
                  {lab.track.toUpperCase()}
                </span>
                <span className="text-xs font-bold text-amber-400">
                  +{lab.xpReward} XP
                </span>
              </div>
              <div className="font-bold text-zinc-100">{lab.title}</div>
              <div className="text-xs text-zinc-500">{lab.description}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function MainContent() {
  return (
    <div className="flex-1 overflow-y-auto px-8 py-6">
      <Greeting />
      <ContinueLabHero />
      <StatCards />
      <LearningPaths />
      <FeaturedLabs />
    </div>
  );
}
