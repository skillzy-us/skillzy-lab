import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const RESOLUTIONS = new Set(["ok", "escalate"]);

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

// GET /v1/review-queue?status=pending|all (default pending) — queries the
// sparse flagged-index GSI (modules/observability), which holds every
// interaction that needed review: guardrail-flagged (100%) and
// sampled-clean (per handler.mjs's SAMPLE_RATE_BY_TRACK). Newest first.
async function listQueue(event) {
  const status = event.queryStringParameters?.status === "all" ? "all" : "pending";

  const { Items } = await ddb.send(
    new QueryCommand({
      TableName: process.env.AI_LOG_TABLE_NAME,
      IndexName: "flagged-index",
      KeyConditionExpression: "flagged = :flagged",
      ExpressionAttributeValues: { ":flagged": "true" },
      ScanIndexForward: false,
      Limit: 100,
    })
  );

  const items = (Items ?? []).filter((item) =>
    status === "all" ? true : item.review_status === "pending"
  );

  return jsonResponse(200, { items });
}

// POST /v1/review-queue/resolve — body carries the item's real primary key
// (session_id + interaction_sk, both already present on every item the list
// endpoint returns) rather than interaction_id, since interaction_id isn't
// indexed and isn't enough on its own to address a DynamoDB UpdateItem.
async function resolveItem(event) {
  let body;
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return jsonResponse(400, { error: "invalid JSON body" });
  }

  const { session_id: sessionId, interaction_sk: interactionSk, resolution, reviewer, note } = body;

  if (!sessionId || !interactionSk || !RESOLUTIONS.has(resolution)) {
    return jsonResponse(400, {
      error: "session_id, interaction_sk, and resolution ('ok' | 'escalate') are required",
    });
  }

  await ddb.send(
    new UpdateCommand({
      TableName: process.env.AI_LOG_TABLE_NAME,
      Key: { session_id: sessionId, interaction_sk: interactionSk },
      UpdateExpression:
        "SET review_status = :status, reviewed_by = :reviewer, reviewed_at = :now, reviewer_note = :note",
      ExpressionAttributeValues: {
        ":status": resolution === "escalate" ? "escalated" : "reviewed",
        ":reviewer": reviewer ?? "unknown",
        ":now": new Date().toISOString(),
        ":note": note ?? "",
      },
      ConditionExpression: "attribute_exists(session_id)",
    })
  );

  return jsonResponse(200, { ok: true });
}

export const handler = async (event) => {
  const method = event.requestContext?.http?.method;
  const path = event.rawPath ?? "";

  if (method === "GET" && path.endsWith("/review-queue")) {
    return listQueue(event);
  }
  if (method === "POST" && path.endsWith("/review-queue/resolve")) {
    return resolveItem(event);
  }
  return jsonResponse(404, { error: "not found" });
};
