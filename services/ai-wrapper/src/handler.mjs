import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const bedrock = new BedrockRuntimeClient({});
const ssm = new SSMClient({});

// System-prompt constraint (Layer 1 of docs/trust-safety-and-compliance.md) —
// scopes the model tightly to the one thing this mission asks for. Layers
// 2-3 (Bedrock Guardrails, applied to both input and output) come from the
// guardrailConfig on the Converse call below, not from anything in here.
const SYSTEM_PROMPT = `You are a safety-checked assistant inside a children's educational product called Skillzy.
A child (ages 7-14) will ask you for facts about a topic they picked.
Respond with EXACTLY 3 short, fun, age-appropriate facts about that topic, and nothing else.
Do not discuss anything other than the requested topic's facts. Do not ask questions back.
Keep each fact to one or two sentences.`;

// Retention window is an explicit open product/legal decision (see
// docs/trust-safety-and-compliance.md) — this is a placeholder until a real
// number is set, not an answer to that decision.
const LOG_RETENTION_DAYS = 30;

// Human-review sampling rate for interactions the guardrail did NOT flag —
// catches guardrail false negatives, per docs/content-safety-architecture.md
// section 5. Guardrail-flagged interactions are always reviewed at 100% and
// aren't affected by this. Track 1 is fully scripted/curated-input, hence
// low; a future, more open-ended track should default higher until proven.
const SAMPLE_RATE_BY_TRACK = {
  track_1: 0.05,
};
const DEFAULT_SAMPLE_RATE = 1.0;

function shouldSampleForReview(track) {
  const rate = SAMPLE_RATE_BY_TRACK[track] ?? DEFAULT_SAMPLE_RATE;
  return Math.random() < rate;
}

// Per-child rate limiting — the one piece of "input/output filtering + rate
// limiting + logging" (docs/trust-safety-and-compliance.md Layer 1) not yet
// built when this was last touched. Fixed-window counter stored in the
// existing app-data table (no new infra): one item per child per window,
// keyed by the window's own start time so a new window is just a new key —
// no reset step needed — and self-expiring via ttl once the window is long
// past. 20 requests / 10 minutes is a placeholder sized for a curious kid
// clicking around, not a traffic model — tune once real usage exists, same
// as LOG_RETENTION_DAYS and SAMPLE_RATE_BY_TRACK above.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_PER_WINDOW = 20;

async function isRateLimited(childProfileId) {
  const windowStart = Math.floor(Date.now() / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS;
  const ttl = Math.floor(windowStart / 1000) + Math.ceil((RATE_LIMIT_WINDOW_MS * 2) / 1000);

  const { Attributes } = await ddb.send(
    new UpdateCommand({
      TableName: process.env.APP_DATA_TABLE_NAME,
      Key: { PK: `CHILD#${childProfileId}`, SK: `RATE_LIMIT#${windowStart}` },
      UpdateExpression: "ADD request_count :incr SET ttl = if_not_exists(ttl, :ttl)",
      ExpressionAttributeValues: { ":incr": 1, ":ttl": ttl },
      ReturnValues: "UPDATED_NEW",
    })
  );

  return (Attributes?.request_count ?? 0) > RATE_LIMIT_MAX_PER_WINDOW;
}

async function isKillSwitchEnabled() {
  const { Parameter } = await ssm.send(
    new GetParameterCommand({ Name: process.env.KILL_SWITCH_PARAM_NAME })
  );
  const config = JSON.parse(Parameter.Value);
  return config.enabled !== false;
}

async function loadChildProfile(childProfileId) {
  const { Item } = await ddb.send(
    new GetCommand({
      TableName: process.env.APP_DATA_TABLE_NAME,
      Key: { PK: `CHILD#${childProfileId}`, SK: "METADATA" },
    })
  );
  return Item ?? null;
}

async function logInteraction({
  sessionId,
  childProfileId,
  track,
  promptText,
  responseText,
  guardrailAction,
  guardrailFlagged,
}) {
  const interactionId = randomUUID();
  const ts = new Date().toISOString();

  // Anything the guardrail flagged is reviewed at 100%, always. On top of
  // that, a random sample of otherwise-clean interactions also goes to
  // review — the only way to catch a guardrail false negative, not just
  // confirm the guardrail agrees with itself.
  const sampled = !guardrailFlagged && shouldSampleForReview(track);
  const needsReview = guardrailFlagged || sampled;

  const item = {
    session_id: sessionId,
    interaction_sk: `${ts}#${interactionId}`,
    interaction_id: interactionId,
    child_profile_id: childProfileId,
    track,
    prompt_text: promptText,
    response_text: responseText,
    guardrail_action: guardrailAction,
    review_status: needsReview ? "pending" : "cleared",
    ttl: Math.floor(Date.now() / 1000) + LOG_RETENTION_DAYS * 24 * 60 * 60,
  };

  // Sparse GSI by design (modules/observability) — only written when true,
  // so the flagged-index only ever holds the review queue (both
  // guardrail-flagged and sampled-clean items land here; review_reason below
  // is how the review UI tells them apart).
  if (needsReview) {
    item.flagged = "true";
    item.review_reason = guardrailFlagged ? "guardrail" : "sample";
  }

  await ddb.send(new PutCommand({ TableName: process.env.AI_LOG_TABLE_NAME, Item: item }));

  // Structured log line for the flagged-rate-spike CloudWatch alarm
  // (modules/observability's log-metric-filter expects `flagged: true` on
  // the Lambda's own stdout). Deliberately guardrail-only, not sampled —
  // that alarm is a probing-attempt signal, and folding in the sample rate
  // would make it fire on ordinary traffic volume instead.
  console.log(JSON.stringify({ interaction_id: interactionId, flagged: guardrailFlagged }));

  return interactionId;
}

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const handler = async (event) => {
  let body;
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, { error: "invalid JSON body" });
  }

  const {
    session_id: sessionId,
    child_profile_id: childProfileId,
    owner_user_id: ownerUserId,
    track: requestedTrack,
    prompt_text: promptText,
  } = body;

  if (!sessionId || !childProfileId || !ownerUserId || !promptText) {
    return jsonResponse(400, { error: "missing required fields" });
  }

  if (!(await isKillSwitchEnabled())) {
    return jsonResponse(503, { error: "AI interactions are temporarily disabled" });
  }

  const child = await loadChildProfile(childProfileId);
  if (!child || child.owner_user_id !== ownerUserId || child.suspended_at) {
    return jsonResponse(403, { error: "not authorized for this profile" });
  }

  if (await isRateLimited(childProfileId)) {
    return jsonResponse(429, {
      error: "You've asked a lot of questions! Take a short break and try again in a few minutes.",
    });
  }

  const converseResponse = await bedrock.send(
    new ConverseCommand({
      modelId: process.env.BEDROCK_MODEL_ID,
      system: [{ text: SYSTEM_PROMPT }],
      messages: [{ role: "user", content: [{ text: promptText }] }],
      guardrailConfig: {
        guardrailIdentifier: process.env.BEDROCK_GUARDRAIL_ID,
        guardrailVersion: process.env.BEDROCK_GUARDRAIL_VERSION,
        trace: "enabled",
      },
    })
  );

  const guardrailIntervened = converseResponse.stopReason === "guardrail_intervened";
  let guardrailAction = "allowed";
  let flagged = false;

  if (guardrailIntervened) {
    flagged = true;
    const inputAssessments = converseResponse.trace?.guardrail?.inputAssessment ?? {};
    const inputWasBlocked = Object.values(inputAssessments).length > 0;
    // Never rely on Claude's own refusal training alone (Layer 3) — this
    // classification is purely from the guardrail trace, not the model.
    guardrailAction = inputWasBlocked ? "blocked" : "modified";
  }

  const responseText =
    converseResponse.output?.message?.content
      ?.map((c) => c.text)
      .filter(Boolean)
      .join("\n") ?? "I couldn't come up with an answer for that — try asking something else!";

  const interactionId = await logInteraction({
    sessionId,
    childProfileId,
    track: requestedTrack ?? child.track ?? "track_1",
    promptText,
    responseText,
    guardrailAction,
    guardrailFlagged: flagged,
  });

  return jsonResponse(200, {
    interaction_id: interactionId,
    response_text: responseText,
    guardrail_action: guardrailAction,
    flagged,
  });
};
