module "github_oidc_deploy" {
  source = "../../modules/github-oidc"

  role_name = "github-actions-deploy-nonprod"

  # Allows PR runs (terraform plan) and pushes to main (deploy to staging).
  trust_subjects = [
    "repo:skillzy-us/skillzy-lab:ref:refs/heads/main",
    "repo:skillzy-us/skillzy-lab:pull_request",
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
