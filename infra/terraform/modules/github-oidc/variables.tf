variable "role_name" {
  description = "Name of the IAM role GitHub Actions assumes via OIDC"
  type        = string
}

variable "trust_subjects" {
  description = "Exact OIDC 'sub' claim values allowed to assume this role, e.g. repo:org/repo:ref:refs/heads/main or repo:org/repo:environment:production"
  type        = list(string)
}

variable "policy_arns" {
  description = "Managed policy ARNs to attach to the deploy role, keyed by a caller-chosen stable name. Map (not list) so each attachment has a stable for_each identity independent of whether the ARN value itself is known at plan time (e.g. a policy created in the same apply) — swapping which policies are attached then only ever adds/removes the specific keys that actually changed, never reshuffling unrelated attachments."
  type        = map(string)
}
