import Link from "next/link";
import ChipSprite from "@/components/mascot/ChipSprite";
import {
  CONTINUE_LAB,
  FEATURED_LABS,
  LEARNING_PATHS,
  STAT_CARDS,
  STUDENT,
} from "@/lib/dashboard-data";

function Header() {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-lab-ink">
          Hey {STUDENT.name} 👋 ready to build?
        </h1>
        <p className="text-sm text-lab-muted">
          You&apos;re 2 labs away from unlocking your next badge.
        </p>
      </div>
      <div className="flex items-center gap-3.5">
        <div className="flex items-center gap-1.5 rounded-full bg-[oklch(27%_0.06_60)] px-3.5 py-2 text-sm font-extrabold text-[oklch(85%_0.15_60)]">
          🔥 <span className="font-lab-mono">{STUDENT.streakDays}</span> day streak
        </div>
        <span className="flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-pink font-heading text-sm font-extrabold text-[oklch(20%_0.03_340)]">
          {STUDENT.initial}
        </span>
      </div>
    </div>
  );
}

function ContinueLabHero() {
  return (
    <div
      className="mb-6 flex items-center gap-7 rounded-[22px] p-7"
      style={{
        background:
          "linear-gradient(120deg, oklch(38% 0.13 340), oklch(34% 0.1 300))",
      }}
    >
      <div className="flex-1">
        <div className="mb-2 font-lab-mono text-[11px] tracking-[0.16em] text-[oklch(90%_0.06_340)] uppercase">
          Continue your path · {CONTINUE_LAB.pathLabel}
        </div>
        <h2 className="font-heading mb-1.5 text-2xl font-extrabold text-white">
          {CONTINUE_LAB.title}
        </h2>
        <p className="mb-4 max-w-md text-sm text-[oklch(92%_0.03_340)]">
          {CONTINUE_LAB.description}
        </p>
        <div className="flex items-center gap-4">
          <Link
            href={CONTINUE_LAB.href}
            className="rounded-full px-7 py-3 font-heading text-[15px] font-bold text-[oklch(35%_0.14_340)]"
            style={{
              background: "oklch(96% 0.02 80)",
              boxShadow: "0 5px 0 oklch(80% 0.06 340)",
            }}
          >
            Resume lab →
          </Link>
          <div className="max-w-[220px] flex-1">
            <div className="mb-1 flex justify-between text-xs font-bold text-[oklch(92%_0.03_340)]">
              <span>Progress</span>
              <span className="font-lab-mono">{CONTINUE_LAB.progressPercent}%</span>
            </div>
            <div className="h-[9px] overflow-hidden rounded-full bg-[oklch(28%_0.05_340)]">
              <div
                className="h-full rounded-full bg-[oklch(85%_0.12_145)]"
                style={{ width: `${CONTINUE_LAB.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
      <ChipSprite variant="full" size={120} className="shrink-0" />
    </div>
  );
}

function StatCards() {
  return (
    <div className="mb-7 grid grid-cols-4 gap-4">
      {STAT_CARDS.map((s) => (
        <div key={s.id} className="rounded-2xl bg-lab-card p-4.5">
          <div className="mb-2 text-xl">{s.emoji}</div>
          <div className="font-lab-mono text-xl font-bold" style={{ color: s.color }}>
            {s.value}
          </div>
          <div className="text-[13px] text-lab-muted">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function LearningPaths() {
  return (
    <section className="mb-8">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="font-heading text-xl font-extrabold text-lab-ink">
          Learning paths
        </h3>
        <a href="#" className="text-sm font-bold text-pink">
          See all
        </a>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {LEARNING_PATHS.map((path) => (
          <div
            key={path.id}
            className="cursor-pointer rounded-[18px] bg-lab-card-alt p-5 transition-transform hover:-translate-y-0.5"
            style={{ boxShadow: `0 6px 0 ${path.accent}` }}
          >
            <div className="mb-3.5 flex items-center gap-3">
              <div
                className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl text-2xl"
                style={{ background: path.tint }}
              >
                {path.emoji}
              </div>
              <div
                className="font-lab-mono text-[11px] font-bold tracking-[0.08em] uppercase"
                style={{ color: path.accent }}
              >
                {path.track}
              </div>
            </div>
            <div className="font-heading mb-1 text-[17px] font-bold text-lab-ink">
              {path.title}
            </div>
            <div className="mb-3.5 text-[13px] text-lab-muted">{path.meta}</div>
            <div className="h-[7px] overflow-hidden rounded-full bg-[oklch(33%_0.03_275)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${path.progressPercent}%`, background: path.accent }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturedLabs() {
  return (
    <section>
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="font-heading text-xl font-extrabold text-lab-ink">
          Featured labs
        </h3>
        <Link href="/labs" className="text-sm font-bold text-pink">
          Browse all labs
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {FEATURED_LABS.map((lab) => (
          <Link
            key={lab.id}
            href={lab.href}
            className="flex cursor-pointer items-center gap-4 rounded-[18px] bg-lab-card-alt px-5 py-4.5 transition-transform hover:-translate-y-0.5"
          >
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-[28px]"
              style={{ background: lab.tint }}
            >
              {lab.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-2">
                <span
                  className="rounded-full px-2 py-0.5 font-lab-mono text-[10.5px] font-bold tracking-[0.06em] uppercase"
                  style={{ color: lab.accent, background: lab.tint }}
                >
                  {lab.track}
                </span>
                <span className="font-lab-mono text-[11px] text-[oklch(80%_0.12_60)]">
                  +{lab.xpReward} XP
                </span>
              </div>
              <div className="font-heading mb-0.5 text-base font-bold text-lab-ink">
                {lab.title}
              </div>
              <div className="text-[12.5px] text-lab-muted">{lab.description}</div>
            </div>
            <div className="text-xl" style={{ color: lab.accent }}>
              {lab.state}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function MainContent() {
  return (
    <div className="flex-1 overflow-y-auto px-8 py-6">
      <Header />
      <ContinueLabHero />
      <StatCards />
      <LearningPaths />
      <FeaturedLabs />
    </div>
  );
}
