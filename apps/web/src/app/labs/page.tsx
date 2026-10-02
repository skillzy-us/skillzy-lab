import Link from "next/link";
import { MISSIONS, missionTotalXp } from "@/lib/missions";

export default function LabsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-fuchsia-50 via-white to-white px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-block text-sm font-medium text-zinc-400 hover:text-zinc-600"
        >
          ← Dashboard
        </Link>
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-100 px-3 py-1 text-sm font-semibold text-fuchsia-700">
            🌱 Track 1 · Guided Missions
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-zinc-900">
            Choose a Guided Mission
          </h1>
          <p className="mt-2 text-zinc-600">
            Every mission works the same way: pick a topic, ask the AI, then publish what you made.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MISSIONS.map((mission) => (
            <Link
              key={mission.id}
              href={`/labs/guided-missions/${mission.id}`}
              className="flex flex-col items-center gap-2 rounded-2xl border-2 border-zinc-100 bg-white p-6 text-center shadow-sm transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-50"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-bold text-zinc-600">
                {mission.difficultyEmoji} {mission.difficultyLabel}
              </span>
              <span className="text-4xl">{mission.emoji}</span>
              <span className="font-bold text-zinc-900">{mission.title}</span>
              <span className="text-xs text-zinc-500">{mission.tagline}</span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">
                ⚡ {missionTotalXp(mission)} XP
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
