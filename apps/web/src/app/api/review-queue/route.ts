import type { NextRequest } from "next/server";
import { REVIEW_SESSION_COOKIE, isReviewCodeValid } from "@/lib/reviewAuth";
import { fetchReviewQueue } from "@/lib/reviewQueue";

// Client-triggered refresh only (the review page's initial load fetches
// server-side directly via lib/reviewQueue — see that file's comment).
export async function GET(request: NextRequest) {
  const sessionCookie = request.cookies.get(REVIEW_SESSION_COOKIE)?.value;
  if (!isReviewCodeValid(sessionCookie)) {
    return Response.json({ error: "not authorized" }, { status: 401 });
  }

  const status = request.nextUrl.searchParams.get("status") === "all" ? "all" : "pending";
  const result = await fetchReviewQueue(status);

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }
  return Response.json({ items: result.items });
}
