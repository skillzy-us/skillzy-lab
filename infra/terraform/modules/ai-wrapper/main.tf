data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

# ---------------------------------------------------------------------------
# Lambda source packaging — plain .mjs, no bundler. Both files use only the
# AWS SDK v3, which ships pre-installed in the nodejs20.x managed runtime, so
# no npm install/build step is needed to produce a working zip.
# ---------------------------------------------------------------------------

data "archive_file" "lambda_src" {
  type        = "zip"
  source_dir  = "${path.module}/../../../../services/ai-wrapper/src"
  output_path = "${path.module}/build/ai-wrapper-${var.environment}.zip"
}

# ---------------------------------------------------------------------------
# Service-token auth (Lambda authorizer validates this) + kill switch
# ---------------------------------------------------------------------------

resource "random_password" "service_token" {
  length  = 48
  special = false
}

resource "aws_secretsmanager_secret" "service_token" {
  name = "skillzy/${var.environment}/ai-wrapper/service-token"
}

resource "aws_secretsmanager_secret_version" "service_token" {
  secret_id     = aws_secretsmanager_secret.service_token.id
  secret_string = random_password.service_token.result
}

resource "aws_ssm_parameter" "kill_switch" {
  name = "/skillzy/${var.environment}/ai-wrapper/kill-switch"
  type = "String"
  value = jsonencode({
    enabled             = true
    per_track_overrides = {}
  })

  # Toggled operationally (by hand or a future ops tool), not by Terraform,
  # after initial creation — don't let a routine apply silently flip it back.
  lifecycle {
    ignore_changes = [value]
  }
}

# ---------------------------------------------------------------------------
# CloudWatch log group for the authorizer function. The main handler's log
# group is pre-created in modules/observability (same function name,
# controlled retention); this module owns the authorizer's own.
# ---------------------------------------------------------------------------

resource "aws_cloudwatch_log_group" "authorizer" {
  name              = "/aws/lambda/skillzy-${var.environment}-ai-wrapper-authorizer"
  retention_in_days = 90
}

# ---------------------------------------------------------------------------
# IAM — handler execution role
# ---------------------------------------------------------------------------

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "handler" {
  name               = "skillzy-${var.environment}-ai-wrapper-handler"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

data "aws_iam_policy_document" "handler_permissions" {
  statement {
    sid       = "Logs"
    effect    = "Allow"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["arn:aws:logs:*:*:log-group:/aws/lambda/skillzy-${var.environment}-ai-wrapper:*"]
  }

  statement {
    sid    = "AppData"
    effect = "Allow"
    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:Query",
    ]
    resources = [
      var.app_data_table_arn,
      "${var.app_data_table_arn}/index/*",
    ]
  }

  statement {
    sid    = "InteractionLogs"
    effect = "Allow"
    actions = [
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:Query",
    ]
    resources = [
      var.ai_log_table_arn,
      "${var.ai_log_table_arn}/index/*",
    ]
  }

  statement {
    sid       = "KillSwitch"
    effect    = "Allow"
    actions   = ["ssm:GetParameter"]
    resources = [aws_ssm_parameter.kill_switch.arn]
  }

  # Model/guardrail IDs aren't pinned yet (see variables.tf) — scoped to the
  # resource types this function will ever call, not "*".
  statement {
    sid    = "Bedrock"
    effect = "Allow"
    actions = [
      "bedrock:InvokeModel",
      "bedrock:ApplyGuardrail",
    ]
    resources = [
      "arn:aws:bedrock:*::foundation-model/*",
      "arn:aws:bedrock:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:guardrail/*",
    ]
  }
}

resource "aws_iam_role_policy" "handler" {
  name   = "skillzy-${var.environment}-ai-wrapper-handler"
  role   = aws_iam_role.handler.id
  policy = data.aws_iam_policy_document.handler_permissions.json
}

# ---------------------------------------------------------------------------
# IAM — authorizer execution role
# ---------------------------------------------------------------------------

resource "aws_iam_role" "authorizer" {
  name               = "skillzy-${var.environment}-ai-wrapper-authorizer"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

data "aws_iam_policy_document" "authorizer_permissions" {
  statement {
    sid       = "Logs"
    effect    = "Allow"
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.authorizer.arn}:*"]
  }

  statement {
    sid       = "ServiceToken"
    effect    = "Allow"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [aws_secretsmanager_secret.service_token.arn]
  }
}

resource "aws_iam_role_policy" "authorizer" {
  name   = "skillzy-${var.environment}-ai-wrapper-authorizer"
  role   = aws_iam_role.authorizer.id
  policy = data.aws_iam_policy_document.authorizer_permissions.json
}

# ---------------------------------------------------------------------------
# Lambda functions
# ---------------------------------------------------------------------------

resource "aws_lambda_function" "handler" {
  function_name    = "skillzy-${var.environment}-ai-wrapper"
  role             = aws_iam_role.handler.arn
  handler          = "handler.handler"
  runtime          = "nodejs20.x"
  filename         = data.archive_file.lambda_src.output_path
  source_code_hash = data.archive_file.lambda_src.output_base64sha256
  timeout          = 10
  memory_size      = 256

  environment {
    variables = {
      APP_DATA_TABLE_NAME       = var.app_data_table_name
      AI_LOG_TABLE_NAME         = var.ai_log_table_name
      BEDROCK_MODEL_ID          = var.bedrock_model_id
      BEDROCK_GUARDRAIL_ID      = var.bedrock_guardrail_id
      BEDROCK_GUARDRAIL_VERSION = var.bedrock_guardrail_version
      KILL_SWITCH_PARAM_NAME    = aws_ssm_parameter.kill_switch.name
      ENVIRONMENT               = var.environment
    }
  }
}

resource "aws_lambda_function" "authorizer" {
  function_name    = "skillzy-${var.environment}-ai-wrapper-authorizer"
  role             = aws_iam_role.authorizer.arn
  handler          = "authorizer.handler"
  runtime          = "nodejs20.x"
  filename         = data.archive_file.lambda_src.output_path
  source_code_hash = data.archive_file.lambda_src.output_base64sha256
  timeout          = 5
  memory_size      = 128

  environment {
    variables = {
      SERVICE_AUTH_SECRET_ARN = aws_secretsmanager_secret.service_token.arn
    }
  }

  depends_on = [aws_cloudwatch_log_group.authorizer]
}

# ---------------------------------------------------------------------------
# API Gateway HTTP API — server-to-server only, fronts the handler behind the
# service-token authorizer. No VPC anywhere in this stack (DynamoDB, Bedrock,
# SSM, and Secrets Manager are all public HTTPS AWS APIs).
# ---------------------------------------------------------------------------

resource "aws_cloudwatch_log_group" "api_access" {
  name              = "/aws/apigateway/skillzy-${var.environment}-ai-wrapper"
  retention_in_days = 90
}

resource "aws_apigatewayv2_api" "ai_wrapper" {
  name          = "skillzy-${var.environment}-ai-wrapper"
  protocol_type = "HTTP"
}

resource "aws_apigatewayv2_authorizer" "service_token" {
  api_id                            = aws_apigatewayv2_api.ai_wrapper.id
  authorizer_type                   = "REQUEST"
  authorizer_uri                    = aws_lambda_function.authorizer.invoke_arn
  identity_sources                  = ["$request.header.Authorization"]
  name                              = "service-token"
  authorizer_payload_format_version = "2.0"
  enable_simple_responses           = true
}

resource "aws_apigatewayv2_integration" "interact" {
  api_id                 = aws_apigatewayv2_api.ai_wrapper.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.handler.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "interact" {
  api_id             = aws_apigatewayv2_api.ai_wrapper.id
  route_key          = "POST /v1/interact"
  target             = "integrations/${aws_apigatewayv2_integration.interact.id}"
  authorization_type = "CUSTOM"
  authorizer_id      = aws_apigatewayv2_authorizer.service_token.id
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.ai_wrapper.id
  name        = "$default"
  auto_deploy = true

  # First rate-limiting layer, in front of whatever per-session/per-child
  # limiting the handler itself implements — solo-builder-scale defaults,
  # not tuned to real traffic yet.
  default_route_settings {
    throttling_burst_limit = 20
    throttling_rate_limit  = 10
  }

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_access.arn
    format = jsonencode({
      requestId      = "$context.requestId"
      requestTime    = "$context.requestTime"
      httpMethod     = "$context.httpMethod"
      routeKey       = "$context.routeKey"
      status         = "$context.status"
      integrationErr = "$context.integrationErrorMessage"
      authorizerErr  = "$context.authorizer.error"
    })
  }
}

resource "aws_lambda_permission" "apigw_invoke_handler" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.handler.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.ai_wrapper.execution_arn}/*/*"
}

resource "aws_lambda_permission" "apigw_invoke_authorizer" {
  statement_id  = "AllowAPIGatewayInvokeAuthorizer"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.authorizer.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.ai_wrapper.execution_arn}/authorizers/${aws_apigatewayv2_authorizer.service_token.id}"
}
