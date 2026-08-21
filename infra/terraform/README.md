# infra/terraform

AWS infrastructure as code, mirrored across two AWS accounts (`skillzy-nonprod`, `skillzy-prod`) under AWS Organizations.

```
envs/non-prod/   staging environment — its own tfstate
envs/prod/       production environment — its own tfstate
modules/
  github-oidc/     GitHub Actions OIDC provider + deploy role
  data-store/      core app-data DynamoDB table (users, child profiles, sessions, consent)
  auth/            Cognito user pool for parent/teacher/admin roles (no child credentials)
  observability/   AI-interaction-logs DynamoDB table + ai-wrapper log group/alarms
  ai-wrapper/      Lambda skeleton + API Gateway HTTP API + kill switch, fronting Bedrock
```

No network module — everything here is DynamoDB/Lambda/API Gateway/Cognito, all public HTTPS AWS
APIs, so nothing in this stack needs a VPC.

## Status

Phase 0 infra is fully applied to **non-prod**: all five modules above are live, the
`github-actions-deploy-nonprod` role runs on a scoped policy (not `AdministratorAccess`), and
`services/ai-wrapper`'s deployable shell (stub handler + authorizer) is reachable end to end
through the API Gateway endpoint. **prod** has the same five modules written and plan-clean against
the real prod account, but not yet applied — prod applies are `workflow_dispatch`-gated in CI, so
this is a deliberate manual step, not an oversight.

To work in an env locally:
```
cd envs/non-prod   # or envs/prod
AWS_PROFILE=skillzy-nonprod terraform plan   # match profile to env
```

**Still to do:**
- Apply the current module set to **prod** (manual `workflow_dispatch` in CI)
- Scope prod's deploy role down from `AdministratorAccess` the same way non-prod's was (see
  `envs/non-prod/deploy-role-policy.tf` for the pattern — attach-alongside-then-remove, verified via
  `aws iam simulate-custom-policy` before removing the broad policy)
- `services/ai-wrapper`'s real handler logic (Bedrock Guardrails call, input/output filtering, rate
  limiting, kill-switch check, interaction logging) — the infra contract is in place, the guardrail
  logic itself is a follow-on application-code effort, per `services/ai-wrapper/README.md`

See [`docs/phase-0-setup-log.md`](../../docs/phase-0-setup-log.md) for the full account/bootstrap
history and [`docs/trust-safety-and-compliance.md`](../../docs/trust-safety-and-compliance.md) for
the guardrail architecture this infra exists to support.
