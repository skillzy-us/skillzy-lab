module "github_oidc_deploy" {
  source = "../../modules/github-oidc"

  role_name = "github-actions-deploy-prod"

  # Only assumable from a job that declares `environment: production` in
  # the workflow — which is exactly the GitHub Environment that already
  # requires a manual approving review. No PR or plain push can reach prod.
  trust_subjects = [
    "repo:skillzy-us/skillzy-lab:environment:production",
  ]

  # Broad for now, same rationale as non-prod — tighten once the real
  # permission surface is known.
  policy_arns = ["arn:aws:iam::aws:policy/AdministratorAccess"]
}

output "deploy_role_arn" {
  value = module.github_oidc_deploy.role_arn
}
