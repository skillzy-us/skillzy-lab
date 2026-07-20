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

## Not started yet

- Terraform state bootstrap (S3 + DynamoDB lock table per account)
- GitHub OIDC federation (so GitHub Actions can deploy without static AWS keys)
- Any actual infrastructure (VPC, RDS, Lambda, Cognito, etc.) or application code
- Model provider selection for `services/ai-wrapper`
