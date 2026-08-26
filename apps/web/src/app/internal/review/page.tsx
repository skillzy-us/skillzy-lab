import { cookies } from "next/headers";
import { REVIEW_SESSION_COOKIE, isReviewCodeValid } from "@/lib/reviewAuth";
import { fetchReviewQueue } from "@/lib/reviewQueue";
import ReviewLogin from "@/components/ReviewLogin";
import ReviewQueue from "@/components/ReviewQueue";

// Internal-only page, not linked from the kid-facing dashboard. Gated by a
// shared-secret cookie (lib/reviewAuth.ts) — see that file's comment for why
// this isn't real per-user auth yet.
export default async function ReviewPage() {
  const cookieStore = await cookies();
  const authorized = isReviewCodeValid(cookieStore.get(REVIEW_SESSION_COOKIE)?.value);

  // Fetched here (Server Component), not in a client-side effect, so the
  // page loads with real data on first paint and ReviewQueue never needs an
  // effect-triggered fetch for its initial render.
  const initialQueue = authorized ? await fetchReviewQueue("pending") : null;

  return (
    <div className="mx-auto min-h-full max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-zinc-900">AI Interaction Review Queue</h1>
      <p className="mt-1 text-sm text-zinc-600">
        Guardrail-flagged interactions (100%) and a random sample of clean ones. See{" "}
        <code className="rounded bg-zinc-100 px-1 py-0.5">docs/content-safety-architecture.md</code>.
      </p>
      <div className="mt-8">
        {!authorized && <ReviewLogin />}
        {authorized && initialQueue && (
          <ReviewQueue
            initialItems={initialQueue.ok ? initialQueue.items : []}
            initialError={initialQueue.ok ? null : initialQueue.error}
          />
        )}
      </div>
    </div>
  );
}
