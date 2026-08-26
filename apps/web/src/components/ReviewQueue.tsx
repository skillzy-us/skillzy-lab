"use client";

import { useRef, useState } from "react";
import type { QueueItem } from "@/lib/reviewQueue";

const REVIEWER_STORAGE_KEY = "skillzy_reviewer_name";

export default function ReviewQueue({
  initialItems,
  initialError,
}: {
  initialItems: QueueItem[];
  initialError: string | null;
}) {
  const [items, setItems] = useState<QueueItem[]>(initialItems);
  const [error, setError] = useState<string | null>(initialError);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [resolvingKey, setResolvingKey] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  // Uncontrolled on purpose: restoring a value from localStorage after mount
  // via setState is exactly what react-hooks/set-state-in-effect flags (an
  // effect that only mirrors external state into React state instead of
  // synchronizing with an external system) — mutating the input directly
  // sidesteps that without losing the "remember my name" convenience.
  const reviewerRef = useRef<HTMLInputElement>(null);

  function restoreReviewerName(node: HTMLInputElement | null) {
    reviewerRef.current = node;
    if (!node) return;
    try {
      const saved = window.localStorage.getItem(REVIEWER_STORAGE_KEY);
      if (saved) node.value = saved;
    } catch {
      // localStorage unavailable — reviewer name just won't be remembered.
    }
  }

  async function refresh() {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/review-queue");
      if (!res.ok) {
        setError(`Couldn't load the queue (status ${res.status}).`);
        return;
      }
      const data = await res.json();
      setItems(data.items ?? []);
    } catch {
      setError("Couldn't reach the server — try again.");
    } finally {
      setRefreshing(false);
    }
  }

  function itemKey(item: QueueItem) {
    return `${item.session_id}#${item.interaction_sk}`;
  }

  async function resolve(item: QueueItem, resolution: "ok" | "escalate") {
    const key = itemKey(item);
    setResolvingKey(key);
    try {
      const res = await fetch("/api/review-queue/resolve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          session_id: item.session_id,
          interaction_sk: item.interaction_sk,
          resolution,
          reviewer: reviewerRef.current?.value || "unknown",
          note: notes[key] ?? "",
        }),
      });
      if (!res.ok) {
        setError(`Couldn't save that review (status ${res.status}).`);
        return;
      }
      setItems((prev) => prev.filter((i) => itemKey(i) !== key));
    } catch {
      setError("Couldn't reach the server — try again.");
    } finally {
      setResolvingKey(null);
    }
  }

  function handleReviewerBlur() {
    try {
      window.localStorage.setItem(REVIEWER_STORAGE_KEY, reviewerRef.current?.value ?? "");
    } catch {
      // Fine to lose this on next visit — not critical state.
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <label htmlFor="reviewer-name" className="text-sm font-medium text-zinc-700">
          Reviewing as
        </label>
        <input
          id="reviewer-name"
          ref={restoreReviewerName}
          defaultValue=""
          onBlur={handleReviewerBlur}
          placeholder="your name"
          className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm"
        />
        <button
          onClick={refresh}
          disabled={refreshing}
          className="ml-auto rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 disabled:opacity-50"
        >
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {items.length === 0 && !error && (
        <p className="text-sm text-zinc-500">Nothing pending review right now.</p>
      )}

      <div className="space-y-4">
        {items.map((item) => {
          const key = itemKey(item);
          // review_reason is missing on items logged before this field
          // existed — fall back to guardrail_action rather than defaulting
          // an old guardrail-flagged item to the misleading "Random sample"
          // label (every legacy flagged item was guardrail-caused; sampling
          // didn't exist yet when it was logged).
          const isGuardrailFlagged =
            item.review_reason === "guardrail" ||
            (!item.review_reason && item.guardrail_action !== "allowed");
          return (
            <div key={key} className="rounded-2xl border border-zinc-200 p-5">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`rounded-full px-2 py-0.5 font-semibold ${
                    isGuardrailFlagged ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {isGuardrailFlagged ? "Guardrail flagged" : "Random sample"}
                </span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700">
                  {item.guardrail_action}
                </span>
                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700">
                  {item.track}
                </span>
                <span className="text-zinc-400">child {item.child_profile_id}</span>
              </div>

              <p className="text-sm font-medium text-zinc-900">Prompt</p>
              <p className="mb-3 whitespace-pre-wrap text-sm text-zinc-700">{item.prompt_text}</p>

              <p className="text-sm font-medium text-zinc-900">Response</p>
              <p className="mb-4 whitespace-pre-wrap text-sm text-zinc-700">
                {item.response_text}
              </p>

              <textarea
                value={notes[key] ?? ""}
                onChange={(e) => setNotes((prev) => ({ ...prev, [key]: e.target.value }))}
                placeholder="Optional note…"
                className="mb-3 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
                rows={2}
              />

              <div className="flex gap-2">
                <button
                  onClick={() => resolve(item, "ok")}
                  disabled={resolvingKey === key}
                  className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Mark OK
                </button>
                <button
                  onClick={() => resolve(item, "escalate")}
                  disabled={resolvingKey === key}
                  className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  Escalate
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
