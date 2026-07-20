# infra/terraform

AWS infrastructure as code, mirrored across two AWS accounts (`skillzy-nonprod`, `skillzy-prod`) under AWS Organizations.

```
envs/non-prod/   staging environment — its own tfstate
envs/prod/       production environment — its own tfstate
modules/         shared modules (network, ai-wrapper compute, data store, auth) used by both envs
```

## Status

AWS Organization, accounts, and Terraform remote state are bootstrapped. Each env has its own S3 backend (native S3 locking, no DynamoDB table) and AWS provider config; `terraform init`/`plan` run clean against both real accounts. No actual resources defined yet.

To work in an env locally:
```
cd envs/non-prod   # or envs/prod
AWS_PROFILE=skillzy-nonprod terraform plan   # match profile to env
```

**Still to do:**
- GitHub OIDC provider + per-environment deploy roles, so GitHub Actions can `terraform apply` without static AWS keys (bootstrapped once by hand, since Terraform's own deploy role can't create itself)
- First real modules: networking, then whatever `services/ai-wrapper` and the data store need

See [`docs/phase-0-setup-log.md`](../../docs/phase-0-setup-log.md) for the full account/bootstrap history.
