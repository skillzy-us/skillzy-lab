import { randomUUID } from "node:crypto";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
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
A child (ages 7-14) will ask you for facts about an animal they picked.
Respond with EXACTLY 3 short, fun, age-appropriate facts about that animal, and nothing else.
Do not discuss anything other than the requested animal's facts. Do not ask questions back.
Keep each fact to one or two sentences.`;

// Retention window is an explicit open product/legal decision (see
// docs/trust-safety-and-compliance.md) — this is a placeholder until a real
// number is set, not an answer to that decision.
const LOG_RETENTION_DAYS = 30;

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
  flagged,
}) {
  const interactionId = randomUUID();
  const ts = new Date().toISOString();

  const item = {
    session_id: sessionId,
    interaction_sk: `${ts}#${interactionId}`,
    interaction_id: interactionId,
    child_profile_id: childProfileId,
    track,
    prompt_text: promptText,
    response_text: responseText,
    guardrail_action: guardrailAction,
    review_status: flagged ? "pending" : "cleared",
    ttl: Math.floor(Date.now() / 1000) + LOG_RETENTION_DAYS * 24 * 60 * 60,
  };

  // Sparse GSI by design (modules/observability) — only written when true,
  // so the flagged-index only ever holds the review queue.
  if (flagged) {
    item.flagged = "true";
  }

  await ddb.send(new PutCommand({ TableName: process.env.AI_LOG_TABLE_NAME, Item: item }));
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
    flagged,
  });

  return jsonResponse(200, {
    interaction_id: interactionId,
    response_text: responseText,
    guardrail_action: guardrailAction,
    flagged,
  });
};
