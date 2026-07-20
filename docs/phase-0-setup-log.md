# Phase 0 Setup Log

A record of the account/access/repo setup done so far, in order. This is Phase 0 ("Foundations") from the [MVP Technical Roadmap](./roadmap-and-planning/MVP%20Technical%20Roadmap.docx) — nothing here is application code yet, it's the scaffolding everything else builds on.

## GitHub

**Accounts:** a dedicated GitHub account (`olivia-skillzy`) was created for Skillzy work, separate from the personal `olivialomax` account, since both are used on the same machine.

**Local machine — multi-account git/SSH setup** (so the right identity/key is used automatically depending on which repo you're in, with zero manual switching):
- Dedicated SSH keypair: `~/.ssh/id_ed25519_skillzy`
- SSH config alias in `~/.ssh/config`:
  ```
  Host github.com-skillzy
    HostName github.com
    User git
    IdentityFile ~/.ssh/id_ed25519_skillzy
    IdentitiesOnly yes
  ```
- Git identity auto-switch: `~/.gitconfig` has `includeIf "gitdir:~/repos/skillzy/"` pointing to `~/.gitconfig-skillzy`, which sets `user.name`/`user.email` to the Skillzy identity (`Olivia Lomax <olivia.lomax@skillzy.us>`) for anything under `~/repos/skillzy/`. Verified: repos outside that folder still use the personal identity.
- `gh` CLI has both accounts authenticated (`gh auth login` run for `olivia-skillzy`); switch active account with `gh auth switch --hostname github.com --user <name>`.
- Public key for `olivia-skillzy` was added via `gh auth login`'s SSH flow (auto-uploaded, scope `admin:public_key`).

**Organization & repo:**
- Org: **`skillzy-us`**, owned by `olivia-skillzy`
- Repo: **[`skillzy-us/skillzy-lab`](https://github.com/skillzy-us/skillzy-lab)** — private
- Remote is wired to the SSH alias: `git@github.com-skillzy:skillzy-us/skillzy-lab.git`
- Initial commit pushed: monorepo scaffold (`apps/web`, `services/ai-wrapper`, `packages/shared`, `infra/terraform`), CI workflow skeleton, `.gitignore`, and the existing planning docs moved under `docs/`
- `delete_branch_on_merge` enabled

**Still pending (manual, low-effort):**
- Secret scanning + push protection — hit a transient 503 from GitHub's API when set programmatically; toggle both at [repo Settings → Code security](https://github.com/skillzy-us/skillzy-lab/settings/security_analysis)
- Branch protection on `main` (require PR + 1 approving review) — blocked on GitHub's free plan for private-repo branch protection; requires the **org** (not just the personal account) to be on GitHub Team. Org plan was checked via API and still shows `"free"` as of this setup — confirm the org-level upgrade went through, then branch protection can be applied with one API call.

## AWS

**Account structure — two accounts under one AWS Organization**, so a non-prod mistake can never touch real user data:

| Account | Account ID | Purpose |
|---|---|---|
| Management account | *(existing AWS account, now converted to Organizations management account)* | Billing, Organizations, IAM Identity Center only — no workloads |
| `skillzy-nonprod` | `730355530846` | Staging / dev |
| `skillzy-prod` | `258975981182` | Production — the only copy of real kids'/parents' data |

**Identity & access:**
- IAM Identity Center (SSO) enabled on the management account
- User `olivia.lomax` created in Identity Center, MFA enabled
- Permission set `AdministratorAccess` created and assigned to that user for both `skillzy-nonprod` and `skillzy-prod`
- No IAM users or long-lived access keys created in either workload account — all human access is via SSO-assumed roles

**Local machine:**
- AWS CLI v2 installed (`brew install awscli`)
- Two SSO profiles configured in `~/.aws/config`: `skillzy-nonprod` and `skillzy-prod` (both under the shared `sso-session skillzy`)
- Verified via `aws sts get-caller-identity --profile <name>` — each resolves to the correct account via `assumed-role/AWSReservedSSO_AdministratorAccess_.../olivia.lomax`

## Terraform

**Local tooling:** Terraform 1.15.8 installed directly from HashiCorp's release archive (Homebrew's formula install failed on outdated Xcode Command Line Tools; the binary install sidesteps that).

**Remote state — one S3 bucket per account, no DynamoDB table.** Terraform 1.10+ supports native S3-based state locking (`use_lockfile = true`, via S3 conditional writes) instead of the older DynamoDB-lock-table pattern, so that's what's configured:

| Env | Bucket | Region |
|---|---|---|
| non-prod | `skillzy-nonprod-tfstate-730355530846` | `us-east-1` |
| prod | `skillzy-prod-tfstate-258975981182` | `us-east-1` |

Both buckets: versioning enabled, SSE-S3 (AES256) default encryption, all public access blocked. Created directly via `aws s3api` (not Terraform-managed) — this is the standard chicken-and-egg exception: the state backend itself can't be bootstrapped by the Terraform run that depends on it.

**Config layout:** `infra/terraform/envs/non-prod/` and `infra/terraform/envs/prod/` each have their own `backend.tf` (points at that account's bucket) and `provider.tf` (AWS provider, region `us-east-1`, default tags `Project=skillzy-lab`). No resources defined yet — `terraform init` and `terraform plan` were run against both real accounts (via `AWS_PROFILE=skillzy-nonprod`/`skillzy-prod`) and both come back clean ("No changes").

**Note:** an earlier version of this used a DynamoDB `terraform-locks` table per account (the older pattern); those tables were created then deleted once we moved to native S3 locking. Also: `.terraform.lock.hcl` is intentionally committed to git (Terraform's own recommendation, to pin provider versions) — it was briefly gitignored by mistake and has been un-ignored.

## GitHub OIDC federation

Each AWS account has its own OIDC provider + deploy role (`infra/terraform/modules/github-oidc`), so GitHub Actions authenticates with short-lived assumed-role credentials — no static AWS access keys anywhere.

| Account | Role | Trusted only from |
|---|---|---|
| non-prod | `github-actions-deploy-nonprod` | this repo's PRs (`pull_request`) and pushes to `main` |
| prod | `github-actions-deploy-prod` | a job that declares `environment: production` |

Both roles currently have `AdministratorAccess` attached — intentionally broad for now, since no real infra exists yet to write a scoped policy against. Tighten this once the network/data-store/ai-wrapper modules land.

**Applying this hit Claude Code's own safety classifier** (creating an IAM role with `AdministratorAccess` attached is exactly the kind of action it's designed to block, even after in-chat approval) — so the `terraform apply` for both envs was run manually in a terminal rather than by the assistant.

**GitHub Environments:**
- `staging` — no protection rules. The non-prod role's trust is ref/PR-based, not environment-based, so the deploy role ARN is a plain repo variable (`AWS_NONPROD_DEPLOY_ROLE_ARN`), not environment-scoped.
- `production` — created with a branch policy restricting deploys to `main`. **Required-reviewer approval could not be added** — same root cause as branch protection: the org needs to be on a paid GitHub plan, and `skillzy-us` still shows `"free"` via the API as of this setup. Until that's resolved, the only gate on prod deploys is that the workflow is `workflow_dispatch`-only (manual trigger) — nothing auto-deploys to prod on merge.

**GitHub Environment/repo variables set:**
- `AWS_NONPROD_DEPLOY_ROLE_ARN` (repo-level) → `arn:aws:iam::730355530846:role/github-actions-deploy-nonprod`
- `AWS_DEPLOY_ROLE_ARN` (env-scoped, `production`) → `arn:aws:iam::258975981182:role/github-actions-deploy-prod`

**CI workflow (`.github/workflows/ci.yml`) now does:**
- `terraform-plan-nonprod` — runs on every PR, plans against non-prod via OIDC
- `deploy-staging` — runs on push to `main`, applies non-prod via OIDC
- `deploy-production` — manual (`workflow_dispatch`) only, applies prod via OIDC, gated by the `production` environment (branch-restricted to `main`; reviewer approval pending the plan upgrade above)

## Not started yet

- Org-level GitHub plan upgrade to unblock branch protection + required reviewers (flagged twice above — this is the one loose end that affects both)
- Any actual infrastructure (VPC, RDS, Lambda, Cognito, etc.) or application code
- Model provider selection for `services/ai-wrapper`
- Scoping the deploy roles down from `AdministratorAccess` once real infra exists
