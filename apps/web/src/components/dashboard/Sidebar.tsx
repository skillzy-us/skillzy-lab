import { NAV_ITEMS, STUDENT } from "@/lib/dashboard-data";

export default function Sidebar() {
  return (
    <aside className="flex h-full w-56 flex-col border-r border-zinc-800 bg-zinc-950 px-4 py-6">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500 text-lg">
          🤖
        </span>
        <div className="leading-tight">
          <div className="font-extrabold text-zinc-50">Skillzy</div>
          <div className="text-[10px] font-semibold tracking-widest text-zinc-500">
            AI LAB
          </div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            href="#"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              item.id === "dashboard"
                ? "bg-fuchsia-500/15 text-fuchsia-400"
                : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            }`}
          >
            <span className="w-4 text-center">{item.emoji}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="flex items-center gap-3 rounded-xl border border-zinc-800 px-3 py-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-fuchsia-500 text-sm font-bold text-white">
          {STUDENT.initial}
        </span>
        <div className="leading-tight">
          <div className="text-sm font-semibold text-zinc-100">
            {STUDENT.fullName}
          </div>
          <div className="text-xs text-zinc-500">
            LVL. {STUDENT.level} · {STUDENT.levelTitle}
          </div>
        </div>
      </div>
    </aside>
  );
}
