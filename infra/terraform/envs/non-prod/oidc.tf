module "github_oidc_deploy" {
  source = "../../modules/github-oidc"

  role_name = "github-actions-deploy-nonprod"

  # Allows PR runs (terraform plan) and pushes to main (deploy to staging).
  # GitHub's actual `sub` claim includes immutable org/repo IDs
  # (repo:org@orgId/repo@repoId:...), not just names — confirmed by decoding
  # a real token in CI. org id 306907018 = skillzy-us, repo id 1306100467 =
  # skillzy-lab. Using the ID-qualified form since it's what GitHub actually
  # sends and is more stable across any future rename/transfer anyway.
  trust_subjects = [
    "repo:skillzy-us@306907018/skillzy-lab@1306100467:ref:refs/heads/main",
    "repo:skillzy-us@306907018/skillzy-lab@1306100467:pull_request",
  ]

  # Step 2 of 2 of scoping down from AdministratorAccess (see
  # deploy-role-policy.tf for the actual permission boundary). Step 1
  # attached the scoped policy alongside AdministratorAccess; verified via
  # `aws iam simulate-custom-policy` against the scoped policy document in
  # isolation (not against the live role, which would always show
  # "allowed" via AdministratorAccess regardless of the scoped policy's
  # actual content) that it alone permits everything the current stack
  # needs: S3 state, DynamoDB, Cognito, Lambda, API Gateway v2, Secrets
  # Manager, SSM, CloudWatch, and IAM role management + PassRole scoped to
  # the two ai-wrapper roles. This apply's only change is removing the
  # AdministratorAccess entry — a single isolated detach, with nothing else
  # in this apply to race against it.
  policy_arns = {
    "scoped" = aws_iam_policy.deploy_scoped.arn
  }
}

output "deploy_role_arn" {
  value = module.github_oidc_deploy.role_arn
}
