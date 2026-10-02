import Link from "next/link";
import ChipSprite from "@/components/mascot/ChipSprite";
import { NAV_ITEMS, STUDENT } from "@/lib/dashboard-data";

export default function Sidebar() {
  return (
    <aside className="flex h-full w-60 flex-col gap-1.5 bg-lab-panel px-4 py-6">
      <div className="mb-5 flex items-center gap-2.5 px-2 pb-1">
        <ChipSprite variant="mark" size={34} />
        <div className="leading-tight">
          <div className="font-heading text-[19px] font-extrabold text-lab-ink">
            Skillzy
          </div>
          <div className="font-lab-mono text-[10px] tracking-[0.18em] text-pink uppercase">
            AI Lab
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-bold transition-colors ${
              item.id === "dashboard"
                ? "bg-pink text-[oklch(20%_0.03_340)]"
                : "text-lab-ink hover:bg-lab-card"
            }`}
          >
            <span className="w-5 text-center text-[17px]">{item.emoji}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-2.5 rounded-2xl bg-lab-card-alt p-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink font-heading text-sm font-extrabold text-[oklch(20%_0.03_340)]">
          {STUDENT.initial}
        </span>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-extrabold text-lab-ink">
            {STUDENT.fullName}
          </div>
          <div className="font-lab-mono text-[11px] text-[oklch(78%_0.13_145)]">
            LVL {STUDENT.level} · {STUDENT.levelTitle}
          </div>
        </div>
      </div>
    </aside>
  );
}
