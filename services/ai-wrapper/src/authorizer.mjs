// HTTP API Lambda authorizer (payload format 2.0, simple response). Validates
// the bearer service-token against Secrets Manager. apps/web's hosting
// platform isn't decided yet, so this can't assume it can sign AWS requests
// (SigV4) — a shared bearer token works regardless of where the caller runs.
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";

const client = new SecretsManagerClient({});
let cachedToken;

async function loadExpectedToken() {
  if (cachedToken) return cachedToken;
  const { SecretString } = await client.send(
    new GetSecretValueCommand({ SecretId: process.env.SERVICE_AUTH_SECRET_ARN })
  );
  cachedToken = SecretString;
  return cachedToken;
}

export const handler = async (event) => {
  const authHeader =
    event.headers?.authorization ?? event.headers?.Authorization ?? "";
  const presented = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!presented) {
    return { isAuthorized: false };
  }

  const expected = await loadExpectedToken();
  return { isAuthorized: presented === expected };
};
