// Placeholder telemetry sink for Guided Mission events (hints used, time to
// complete a mission, reflection answers) — called from GuidedMission.tsx's
// logMissionEvent() when a kid publishes.
//
// This does NOT persist anywhere durable yet. Real persistence belongs in
// services/ai-wrapper's interaction-log table (same DynamoDB table + GSIs
// the ai-wrapper handler already writes to for prompt/response interactions
// — see services/ai-wrapper/src/handler.mjs), so mission-level events and
// AI-call events live in one reviewable place rather than two. Wiring that
// up is a backend task of its own (new field(s) or a new item shape on that
// table, plus a Lambda + IAM change) — not done here since it needs an
// AWS/Terraform deploy this session can't run. See docs/mvp-tasks.md
// ("Build Track engine v0") and docs/curriculum/skillzy-lab-mvp-research.md
// (event logging list) for what should eventually land here.
//
// For now this just validates the shape and logs it server-side so it's
// visible during `next dev` / staging smoke-testing.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ error: "expected a JSON object" }, { status: 400 });
  }

  console.log("[mission-event]", JSON.stringify(body));

  return Response.json({ ok: true });
}
