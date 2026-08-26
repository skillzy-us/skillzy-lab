import type { NextRequest } from "next/server";
import { REVIEW_SESSION_COOKIE, isReviewCodeValid } from "@/lib/reviewAuth";

export async function POST(request: NextRequest) {
  const sessionCookie = request.cookies.get(REVIEW_SESSION_COOKIE)?.value;
  if (!isReviewCodeValid(sessionCookie)) {
    return Response.json({ error: "not authorized" }, { status: 401 });
  }

  const apiUrl = process.env.AI_WRAPPER_API_URL;
  const serviceToken = process.env.AI_WRAPPER_SERVICE_TOKEN;
  if (!apiUrl || !serviceToken) {
    return Response.json(
      { error: "ai-wrapper is not configured (missing AI_WRAPPER_* env vars)" },
      { status: 500 }
    );
  }

  let body: {
    session_id?: string;
    interaction_sk?: string;
    resolution?: string;
    reviewer?: string;
    note?: string;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (!body.session_id || !body.interaction_sk || !body.resolution) {
    return Response.json(
      { error: "session_id, interaction_sk, and resolution are required" },
      { status: 400 }
    );
  }

  const upstream = await fetch(`${apiUrl}/v1/review-queue/resolve`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${serviceToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await upstream.json();
  return Response.json(data, { status: upstream.status });
}
