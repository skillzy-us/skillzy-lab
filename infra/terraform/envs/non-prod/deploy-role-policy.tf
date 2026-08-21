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
      "iam:TagRole",
      "iam:UntagRole",
    ]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/skillzy-nonprod-*"]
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
