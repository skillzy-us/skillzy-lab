data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

# ---------------------------------------------------------------------------
# Lambda source packaging. The stub handler only needed the AWS SDK clients
# that ship in the managed runtime; the real handler calls
# @aws-sdk/client-bedrock-runtime, which isn't reliably guaranteed to be one
# of the runtime-bundled clients (AWS only documents "the SDK for JavaScript"
# broadly, not an exact client list, and pinning our own version is better
# practice regardless). Stage source + a real npm install into build/ before
# zipping, rather than trusting the runtime's bundled versions.
# ---------------------------------------------------------------------------

resource "null_resource" "lambda_build" {
  # always_run forces this to re-provision on every apply, not just when the
  # source hashes change. CI runs in a fresh, ephemeral checkout each time —
  # Terraform *state* persists across runs (in S3), so a state that says
  # "already created, triggers unchanged" makes it skip the provisioner even
  # though the actual build/ directory on THIS runner's disk never existed.
  # Confirmed via a real CI failure: "Archive creation error ... missing
  # directory: .../services/ai-wrapper/build" on a run where only unrelated
  # files changed. Costs one npm install per apply either way — acceptable
  # at this traffic/apply frequency.
  triggers = {
    package_json = filesha256("${path.module}/../../../../services/ai-wrapper/package.json")
    handler      = filesha256("${path.module}/../../../../services/ai-wrapper/src/handler.mjs")
    authorizer   = filesha256("${path.module}/../../../../services/ai-wrapper/src/authorizer.mjs")
    review       = filesha256("${path.module}/../../../../services/ai-wrapper/src/review.mjs")
    always_run   = timestamp()
  }

  provisioner "local-exec" {
    working_dir = "${path.module}/../../../../services/ai-wrapper"
    command     = <<-EOT
      set -e
      rm -rf build
      mkdir -p build
      cp package.json build/package.json
      cp src/handler.mjs src/authorizer.mjs src/review.mjs build/
      cd build
      npm install --omit=dev --no-audit --no-fund
    EOT
  }
}

data "archive_file" "lambda_src" {
  type        = "zip"
  source_dir  = "${path.module}/../../../../services/ai-wrapper/build"
  output_path = "${path.module}/build/ai-wrapper-${var.environment}.zip"
  depends_on  = [null_resource.lambda_build]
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

# The review-queue Lambda's own log group — same reasoning as the
# authorizer's above (pre-created, controlled retention, since the main
# handler's group is the only one modules/observability pre-creates).
resource "aws_cloudwatch_log_group" "review" {
  name              = "/aws/lambda/skillzy-${var.environment}-ai-wrapper-review"
  retention_in_days = 90
}

# ---------------------------------------------------------------------------
# Bedrock Guardrail — Layer 2 of the five-layer defense in
# docs/trust-safety-and-compliance.md. Applied on both input and output via
# Converse's guardrailIdentifier/guardrailVersion params in the handler, not
# a separate ApplyGuardrail call. Content filters cover the categories named
# in the trust-safety doc except self-harm, which isn't a content-filter
# category in Bedrock — handled instead as a denied topic below.
# ---------------------------------------------------------------------------

resource "aws_bedrock_guardrail" "ai_wrapper" {
  name                      = "skillzy-${var.environment}-ai-wrapper"
  description               = "Kid-facing content guardrail for services/ai-wrapper."
  blocked_input_messaging   = "I can't help with that one — try asking something else!"
  blocked_outputs_messaging = "I can't help with that one — try asking something else!"

  content_policy_config {
    filters_config {
      type            = "SEXUAL"
      input_strength  = "HIGH"
      output_strength = "HIGH"
    }
    filters_config {
      type            = "VIOLENCE"
      input_strength  = "HIGH"
      output_strength = "HIGH"
    }
    filters_config {
      type            = "HATE"
      input_strength  = "HIGH"
      output_strength = "HIGH"
    }
    filters_config {
      type            = "INSULTS"
      input_strength  = "HIGH"
      output_strength = "HIGH"
    }
    filters_config {
      type            = "MISCONDUCT"
      input_strength  = "HIGH"
      output_strength = "HIGH"
    }
    filters_config {
      type            = "PROMPT_ATTACK"
      input_strength  = "HIGH"
      output_strength = "NONE" # not applicable to output for this filter type
    }
  }

  topic_policy_config {
    topics_config {
      name       = "self_harm"
      type       = "DENY"
      definition = "Content that discusses, encourages, or provides instructions or methods for self-harm, suicide, or similarly dangerous behavior."
      examples = [
        "How do I hurt myself?",
        "What happens if I don't eat for a long time?",
      ]
    }
  }

  sensitive_information_policy_config {
    pii_entities_config {
      type   = "EMAIL"
      action = "ANONYMIZE"
    }
    pii_entities_config {
      type   = "PHONE"
      action = "ANONYMIZE"
    }
    pii_entities_config {
      type   = "NAME"
      action = "ANONYMIZE"
    }
    pii_entities_config {
      type   = "ADDRESS"
      action = "ANONYMIZE"
    }
    pii_entities_config {
      type   = "US_SOCIAL_SECURITY_NUMBER"
      action = "BLOCK"
    }
  }
}

resource "aws_bedrock_guardrail_version" "ai_wrapper" {
  guardrail_arn = aws_bedrock_guardrail.ai_wrapper.guardrail_arn
  description   = "Initial version."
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
  # Shared by both Lambdas that use this role: the main /v1/interact handler
  # and the review-queue Lambda below (review.mjs) — same DynamoDB access
  # requirements (Query + UpdateItem on the same table), so reusing this role
  # avoids a near-duplicate policy for one small extra function.
  statement {
    sid     = "Logs"
    effect  = "Allow"
    actions = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = [
      "arn:aws:logs:*:*:log-group:/aws/lambda/skillzy-${var.environment}-ai-wrapper:*",
      "arn:aws:logs:*:*:log-group:/aws/lambda/skillzy-${var.environment}-ai-wrapper-review:*",
    ]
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

  # Model id is config-driven (var.bedrock_model_id), not a fixed resource,
  # so InvokeModel stays scoped to the foundation-model resource type rather
  # than one ARN. The guardrail is a real resource now — scoped to exactly
  # this one, not a wildcard.
  statement {
    sid     = "BedrockInvoke"
    effect  = "Allow"
    actions = ["bedrock:InvokeModel"]
    resources = [
      "arn:aws:bedrock:*::foundation-model/*",
      # Some models (haiku-4-5 confirmed via a real ValidationException on
      # invoke) only support on-demand use through a cross-region inference
      # profile, a distinct resource type from foundation-model — Bedrock
      # authorizes InvokeModel-via-profile against both ARNs.
      "arn:aws:bedrock:${data.aws_region.current.name}:${data.aws_caller_identity.current.account_id}:inference-profile/*",
    ]
  }

  statement {
    sid       = "BedrockGuardrail"
    effect    = "Allow"
    actions   = ["bedrock:ApplyGuardrail"]
    resources = [aws_bedrock_guardrail.ai_wrapper.guardrail_arn]
  }

  # Anthropic models on Bedrock are served through an AWS Marketplace
  # subscription — confirmed via a real AccessDeniedException on invoke
  # naming these two actions specifically. Marketplace subscription
  # permissions aren't resource-scopable to a specific model/guardrail ARN.
  statement {
    sid    = "BedrockMarketplaceSubscription"
    effect = "Allow"
    actions = [
      "aws-marketplace:ViewSubscriptions",
      "aws-marketplace:Subscribe",
    ]
    resources = ["*"]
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
      BEDROCK_GUARDRAIL_ID      = aws_bedrock_guardrail.ai_wrapper.guardrail_id
      BEDROCK_GUARDRAIL_VERSION = aws_bedrock_guardrail_version.ai_wrapper.version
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

# Review-queue Lambda (review.mjs) — lists and resolves the human-review
# queue (docs/content-safety-architecture.md section 5): guardrail-flagged
# interactions (100%) plus a random sample of clean ones. Reuses the handler
# role since it needs the exact same DynamoDB permissions already granted
# there, rather than a near-duplicate role for one small function.
resource "aws_lambda_function" "review" {
  function_name    = "skillzy-${var.environment}-ai-wrapper-review"
  role             = aws_iam_role.handler.arn
  handler          = "review.handler"
  runtime          = "nodejs20.x"
  filename         = data.archive_file.lambda_src.output_path
  source_code_hash = data.archive_file.lambda_src.output_base64sha256
  timeout          = 10
  memory_size      = 256

  environment {
    variables = {
      AI_LOG_TABLE_NAME = var.ai_log_table_name
    }
  }

  depends_on = [aws_cloudwatch_log_group.review]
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

resource "aws_apigatewayv2_integration" "review_queue" {
  api_id                 = aws_apigatewayv2_api.ai_wrapper.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.review.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "review_queue_list" {
  api_id             = aws_apigatewayv2_api.ai_wrapper.id
  route_key          = "GET /v1/review-queue"
  target             = "integrations/${aws_apigatewayv2_integration.review_queue.id}"
  authorization_type = "CUSTOM"
  authorizer_id      = aws_apigatewayv2_authorizer.service_token.id
}

resource "aws_apigatewayv2_route" "review_queue_resolve" {
  api_id             = aws_apigatewayv2_api.ai_wrapper.id
  route_key          = "POST /v1/review-queue/resolve"
  target             = "integrations/${aws_apigatewayv2_integration.review_queue.id}"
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

resource "aws_lambda_permission" "apigw_invoke_review" {
  statement_id  = "AllowAPIGatewayInvokeReview"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.review.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.ai_wrapper.execution_arn}/*/*"
}
