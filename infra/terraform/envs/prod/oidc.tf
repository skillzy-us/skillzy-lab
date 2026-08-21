module "github_oidc_deploy" {
  source = "../../modules/github-oidc"

  role_name = "github-actions-deploy-prod"

  # Only assumable from a job that declares `environment: production` in
  # the workflow. GitHub's actual `sub` claim includes immutable org/repo
  # IDs (repo:org@orgId/repo@repoId:...), confirmed by decoding a real
  # token in CI — org id 306907018 = skillzy-us, repo id 1306100467 =
  # skillzy-lab.
  trust_subjects = [
    "repo:skillzy-us@306907018/skillzy-lab@1306100467:environment:production",
  ]

  # Broad for now, same rationale as non-prod — tighten once the real
  # permission surface is known. Keyed by its own ARN to match the
  # for_each key toset() previously derived for it (see the github-oidc
  # module — policy_arns is now a map, not a list, for stable for_each
  # identity), so this stays a pure no-op until prod scoping is designed.
  policy_arns = {
    "arn:aws:iam::aws:policy/AdministratorAccess" = "arn:aws:iam::aws:policy/AdministratorAccess"
  }
}

output "deploy_role_arn" {
  value = module.github_oidc_deploy.role_arn
}
