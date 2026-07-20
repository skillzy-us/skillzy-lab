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

  # Broad for now — this is the only deploy target and nothing here is
  # user-facing yet. Scope down to per-service policies once real
  # infrastructure (network, data store, ai-wrapper compute) exists and
  # the actual permission surface is known.
  policy_arns = ["arn:aws:iam::aws:policy/AdministratorAccess"]
}

output "deploy_role_arn" {
  value = module.github_oidc_deploy.role_arn
}
