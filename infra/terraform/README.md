# infra/terraform

AWS infrastructure as code, mirrored across two AWS accounts (`skillzy-nonprod`, `skillzy-prod`) under AWS Organizations.

```
envs/non-prod/   staging environment — its own tfstate
envs/prod/       production environment — its own tfstate
modules/         shared modules (network, ai-wrapper compute, data store, auth) used by both envs
```

## Not yet bootstrapped

Nothing here has been applied yet. Before the first `terraform init`:

1. Create the AWS Organization: management account + `skillzy-nonprod` + `skillzy-prod` member accounts, IAM Identity Center + MFA.
2. Create the S3 bucket + DynamoDB lock table for Terraform remote state, per environment/account.
3. Set up the GitHub OIDC provider + per-environment deploy roles (these end up defined in Terraform too, but need a bootstrap path since Terraform's own deploy role can't create itself).

See the plan in `docs/` for the full account/infra design.
