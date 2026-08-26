export type QueueItem = {
  session_id: string;
  interaction_sk: string;
  interaction_id: string;
  child_profile_id: string;
  track: string;
  prompt_text: string;
  response_text: string;
  guardrail_action: string;
  review_status: string;
  // Absent on items logged before this field existed (2026-08-26) — see
  // ReviewQueue.tsx's fallback for how those legacy items are labeled.
  review_reason?: "guardrail" | "sample";
};

export type ReviewQueueResult =
  | { ok: true; items: QueueItem[] }
  | { ok: false; error: string; status: number };

// Shared by the /api/review-queue route handler (client-triggered refresh)
// and the internal/review Server Component (initial page load) so the
// initial render doesn't need a client-side effect-fetch — see
// ReviewQueue.tsx's comment on why that matters for this Next version's
// react-hooks/set-state-in-effect rule.
export async function fetchReviewQueue(status: "pending" | "all"): Promise<ReviewQueueResult> {
  const apiUrl = process.env.AI_WRAPPER_API_URL;
  const serviceToken = process.env.AI_WRAPPER_SERVICE_TOKEN;
  if (!apiUrl || !serviceToken) {
    return { ok: false, error: "ai-wrapper is not configured (missing AI_WRAPPER_* env vars)", status: 500 };
  }

  const upstream = await fetch(`${apiUrl}/v1/review-queue?status=${status}`, {
    headers: { authorization: `Bearer ${serviceToken}` },
    cache: "no-store",
  });
  const data = await upstream.json();

  if (!upstream.ok) {
    return { ok: false, error: data.error ?? "upstream error", status: upstream.status };
  }
  return { ok: true, items: data.items ?? [] };
}
