data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Replaces AdministratorAccess now that the real infra footprint (data-store,
# auth, observability, ai-wrapper) is known. Scoped by service + a
# skillzy-nonprod-* resource-name/prefix boundary rather than enumerating
# every single action — a deliberate tradeoff of "not perfectly minimal" for
# "won't silently break a future PR's apply over one missing action", given
# how disruptive it'd be for this specific role to lock itself out.
#
# The one line that matters most: iam:PassRole is scoped to the two specific
# ai-wrapper Lambda roles only, never to a role/skillzy-nonprod-* wildcard —
# an unscoped PassRole would let this role pass any role it can create to a
# Lambda, which defeats the entire point of scoping this policy down.
data "aws_iam_policy_document" "deploy_scoped" {
  statement {
    sid    = "TerraformState"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:ListBucket",
    ]
    resources = [
      "arn:aws:s3:::skillzy-nonprod-tfstate-${data.aws_caller_identity.current.account_id}",
      "arn:aws:s3:::skillzy-nonprod-tfstate-${data.aws_caller_identity.current.account_id}/*",
    ]
  }

  statement {
    sid       = "DynamoDb"
    effect    = "Allow"
    actions   = ["dynamodb:*"]
    resources = ["arn:aws:dynamodb:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:table/skillzy-nonprod-*"]
  }

  # CreateUserPool has no resource-level permission support (the pool doesn't
  # exist yet) — must be granted on "*". Everything else scopes to pools in
  # this account/region.
  statement {
    sid       = "CognitoCreate"
    effect    = "Allow"
    actions   = ["cognito-idp:CreateUserPool"]
    resources = ["*"]
  }

  statement {
    sid    = "Cognito"
    effect = "Allow"
    actions = [
      "cognito-idp:UpdateUserPool",
      "cognito-idp:DeleteUserPool",
      "cognito-idp:DescribeUserPool",
      "cognito-idp:CreateUserPoolClient",
      "cognito-idp:UpdateUserPoolClient",
      "cognito-idp:DeleteUserPoolClient",
      "cognito-idp:DescribeUserPoolClient",
      "cognito-idp:CreateGroup",
      "cognito-idp:UpdateGroup",
      "cognito-idp:DeleteGroup",
      "cognito-idp:GetGroup",
      "cognito-idp:ListGroups",
      "cognito-idp:TagResource",
      "cognito-idp:UntagResource",
    ]
    resources = ["arn:aws:cognito-idp:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:userpool/*"]
  }

  statement {
    sid       = "Lambda"
    effect    = "Allow"
    actions   = ["lambda:*"]
    resources = ["arn:aws:lambda:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:function:skillzy-nonprod-*"]
  }

  # API Gateway v2 resource ARNs are id-based, not name-based, so they can't
  # be prefix-scoped by project name before creation — this is a documented
  # AWS limitation, not an oversight. Still bounded to apigatewayv2 (HTTP
  # API) management actions, not full apigateway:*.
  statement {
    sid    = "ApiGatewayV2"
    effect = "Allow"
    actions = [
      "apigateway:GET",
      "apigateway:POST",
      "apigateway:PUT",
      "apigateway:PATCH",
      "apigateway:DELETE",
    ]
    resources = ["arn:aws:apigateway:${data.aws_region.current.name}::/apis*"]
  }

  statement {
    sid       = "SecretsManager"
    effect    = "Allow"
    actions   = ["secretsmanager:*"]
    resources = ["arn:aws:secretsmanager:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:secret:skillzy/nonprod/*"]
  }

  # Guardrail id isn't known ahead of CreateGuardrail (same reasoning as
  # CognitoCreate above) — Create* on "*", everything else scoped to the
  # guardrail resource type in this account/region.
  statement {
    sid       = "BedrockGuardrailCreate"
    effect    = "Allow"
    actions   = ["bedrock:CreateGuardrail"]
    resources = ["*"]
  }

  statement {
    sid    = "BedrockGuardrailManage"
    effect = "Allow"
    actions = [
      "bedrock:UpdateGuardrail",
      "bedrock:DeleteGuardrail",
      "bedrock:GetGuardrail",
      "bedrock:CreateGuardrailVersion",
      "bedrock:ListGuardrails",
      "bedrock:TagResource",
      "bedrock:UntagResource",
      "bedrock:ListTagsForResource",
    ]
    resources = ["arn:aws:bedrock:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:guardrail/*"]
  }

  statement {
    sid       = "Ssm"
    effect    = "Allow"
    actions   = ["ssm:*"]
    resources = ["arn:aws:ssm:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:parameter/skillzy/nonprod/*"]
  }

  statement {
    sid    = "LogsLogGroups"
    effect = "Allow"
    actions = [
      "logs:CreateLogGroup",
      "logs:DeleteLogGroup",
      "logs:PutRetentionPolicy",
      "logs:DescribeLogGroups",
      "logs:TagResource",
      "logs:UntagResource",
      "logs:PutMetricFilter",
      "logs:DeleteMetricFilter",
      "logs:DescribeMetricFilters",
    ]
    resources = [
      "arn:aws:logs:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:log-group:/aws/lambda/skillzy-nonprod-*",
      "arn:aws:logs:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:log-group:/aws/apigateway/skillzy-nonprod-*",
    ]
  }

  statement {
    sid       = "CloudWatchAlarms"
    effect    = "Allow"
    actions   = ["cloudwatch:PutMetricAlarm", "cloudwatch:DeleteAlarms", "cloudwatch:DescribeAlarms", "cloudwatch:TagResource", "cloudwatch:UntagResource"]
    resources = ["arn:aws:cloudwatch:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:alarm:skillzy-nonprod-*"]
  }

  # Roles Terraform itself creates for this stack — bounded to the
  # skillzy-nonprod-* naming convention every module in this repo follows.
  statement {
    sid    = "IamRoleManagement"
    effect = "Allow"
    actions = [
      "iam:CreateRole",
      "iam:DeleteRole",
      "iam:GetRole",
      "iam:PutRolePolicy",
      "iam:DeleteRolePolicy",
      "iam:GetRolePolicy",
      "iam:ListRolePolicies",
      "iam:ListAttachedRolePolicies",
      "iam:TagRole",
      "iam:UntagRole",
    ]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/skillzy-nonprod-*"]
  }

  # Terraform's refresh step (every plan/apply, not just create) calls a
  # batch of Describe*/List*/Get* actions to detect drift on resources that
  # already exist — several of these specifically require Resource: "*" per
  # AWS's own IAM design (list/describe-all actions generally don't support
  # resource-level scoping the way single-resource get/put actions do).
  # Broad but strictly read-only: no risk of modifying or deleting anything.
  # Includes the pre-existing GitHub OIDC provider (bootstrapped outside
  # this stack's skillzy-nonprod-* naming, so not covered by any statement
  # above) since Terraform refreshes it on every plan too.
  statement {
    sid    = "DescribeForDrift"
    effect = "Allow"
    actions = [
      "ssm:DescribeParameters",
      "logs:DescribeLogGroups",
      "logs:ListTagsForResource",
      "iam:GetOpenIDConnectProvider",
      "iam:ListOpenIDConnectProviders",
      "cognito-idp:GetUserPoolMfaConfig",
      "cloudwatch:ListTagsForResource",
      "dynamodb:ListTagsOfResource",
    ]
    resources = ["*"]
  }

  # The deploy role manages ITSELF (this role + its own attached policy, via
  # modules/github-oidc and this file) — a second bootstrap-era gap distinct
  # from the OIDC provider above. Neither resource follows the
  # skillzy-nonprod-* convention (this role predates it; the policy's name
  # does match the convention, but IamRoleManagement's resource pattern only
  # covers the role/ ARN type, not policy/), so nothing else in this
  # document covers refreshing them. Scoped to these two specific resources
  # only, not a wildcard.
  statement {
    sid    = "SelfManage"
    effect = "Allow"
    actions = [
      "iam:GetRole",
      "iam:ListRolePolicies",
      "iam:ListAttachedRolePolicies",
    ]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/github-actions-deploy-nonprod"]
  }

  # Deliberately read-only, unlike every other statement in this file that
  # manages resources this stack creates. iam:CreatePolicyVersion on this
  # policy's own ARN would let the role rewrite its own permissions to
  # anything (e.g. Action:"*") — the exact escalation path #6/#7's
  # attach-new-then-remove-old two-step apply was designed to avoid. Any
  # future *change* to this policy's content still requires the same manual
  # apply (own SSO credentials) as before — this only fixes the ability to
  # read/refresh the resource that already exists.
  statement {
    sid    = "SelfManagePolicy"
    effect = "Allow"
    actions = [
      "iam:GetPolicy",
      "iam:GetPolicyVersion",
      "iam:ListPolicyVersions",
    ]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/skillzy-nonprod-deploy-scoped"]
  }

  # The one permission that could silently undo all of the above scoping if
  # left broad — restricted to exactly the two roles this stack passes to
  # Lambda, not a wildcard.
  statement {
    sid    = "PassRoleAiWrapperOnly"
    effect = "Allow"
    actions = [
      "iam:PassRole",
    ]
    resources = [
      "arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/skillzy-nonprod-ai-wrapper-handler",
      "arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/skillzy-nonprod-ai-wrapper-authorizer",
    ]
  }
}

resource "aws_iam_policy" "deploy_scoped" {
  name   = "skillzy-nonprod-deploy-scoped"
  policy = data.aws_iam_policy_document.deploy_scoped.json
}
