variable "role_name" {
  description = "Name of the IAM role GitHub Actions assumes via OIDC"
  type        = string
}

variable "trust_subjects" {
  description = "Exact OIDC 'sub' claim values allowed to assume this role, e.g. repo:org/repo:ref:refs/heads/main or repo:org/repo:environment:production"
  type        = list(string)
}

variable "policy_arns" {
  description = "Managed policy ARNs to attach to the deploy role"
  type        = list(string)
}
