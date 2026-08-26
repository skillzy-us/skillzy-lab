"use client";

import { useState } from "react";

export default function ReviewLogin() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/review-login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        setError("Incorrect code.");
        return;
      }
      window.location.reload();
    } catch {
      setError("Couldn't reach the server — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm rounded-2xl border border-zinc-200 p-6">
      <label htmlFor="review-code" className="block text-sm font-medium text-zinc-700">
        Access code
      </label>
      <input
        id="review-code"
        type="password"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
        autoFocus
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={submitting || !code}
        className="mt-4 w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
      >
        {submitting ? "Checking…" : "Enter"}
      </button>
    </form>
  );
}
