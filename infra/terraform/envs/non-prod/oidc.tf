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

  # Step 1 of 2 of scoping down from AdministratorAccess (see
  # deploy-role-policy.tf for the actual permission boundary): attach the
  # scoped policy ALONGSIDE AdministratorAccess first, deliberately, rather
  # than replacing it in one apply. This role modifies its own attached
  # policies, and Terraform doesn't guarantee create-before-destroy ordering
  # across different for_each keys of the same resource — a same-apply
  # detach-old/attach-new could theoretically detach AdministratorAccess
  # before the new policy is attached, leaving the role with zero standing
  # permissions (including none to attach anything to itself) and no way to
  # recover through the role itself. Once the scoped policy is confirmed
  # sufficient, a separate follow-up apply removes AdministratorAccess as
  # the only change in that apply — a single isolated detach with nothing
  # else to race against.
  #
  # The AdministratorAccess entry is keyed by its own ARN so it lines up
  # exactly with the for_each key toset() previously derived for it — this
  # entry is a pure no-op here, only the "scoped" key is new.
  policy_arns = {
    "arn:aws:iam::aws:policy/AdministratorAccess" = "arn:aws:iam::aws:policy/AdministratorAccess"
    "scoped"                                      = aws_iam_policy.deploy_scoped.arn
  }
}

output "deploy_role_arn" {
  value = module.github_oidc_deploy.role_arn
}
