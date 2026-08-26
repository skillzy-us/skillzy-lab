// Server-side proxy to the real services/ai-wrapper endpoint. The service
// token lives only in server env vars (AI_WRAPPER_*, not NEXT_PUBLIC_*), so
// it never reaches the browser — GuidedMission.tsx calls this same-origin
// route instead of AWS directly.
//
// Demo-only: child_profile_id/owner_user_id are the fixed fixture profile
// seeded directly into the non-prod app-data table (no login flow exists
// yet). session_id is generated fresh per request since each "Ask the AI"
// click is a standalone interaction, not a multi-turn conversation.
export async function POST(request: Request) {
  let body: { prompt_text?: string; track?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (!body.prompt_text) {
    return Response.json({ error: "prompt_text is required" }, { status: 400 });
  }

  const apiUrl = process.env.AI_WRAPPER_API_URL;
  const serviceToken = process.env.AI_WRAPPER_SERVICE_TOKEN;
  const childProfileId = process.env.AI_WRAPPER_DEMO_CHILD_ID;
  const ownerUserId = process.env.AI_WRAPPER_DEMO_OWNER_ID;

  if (!apiUrl || !serviceToken || !childProfileId || !ownerUserId) {
    return Response.json(
      { error: "ai-wrapper is not configured (missing AI_WRAPPER_* env vars)" },
      { status: 500 }
    );
  }

  const upstream = await fetch(`${apiUrl}/v1/interact`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${serviceToken}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      session_id: crypto.randomUUID(),
      child_profile_id: childProfileId,
      owner_user_id: ownerUserId,
      track: body.track ?? "track_1",
      prompt_text: body.prompt_text,
    }),
  });

  const data = await upstream.json();
  return Response.json(data, { status: upstream.status });
}
