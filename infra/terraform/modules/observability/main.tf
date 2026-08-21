resource "aws_dynamodb_table" "ai_interaction_logs" {
  name         = "skillzy-${var.environment}-ai-interaction-logs"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "session_id"
  range_key    = "interaction_sk" # "<interaction_ts ISO8601>#<interaction_id>" — sortable by time

  attribute {
    name = "session_id"
    type = "S"
  }

  attribute {
    name = "interaction_sk"
    type = "S"
  }

  attribute {
    name = "child_profile_id"
    type = "S"
  }

  # Only written (value "true") on interactions that need review — this is a
  # sparse GSI on purpose, so the index only ever holds the review queue, not
  # every interaction. DynamoDB key attributes must be S/N/B, so this is a
  # string flag rather than the boolean the item's own "flagged" attribute is.
  attribute {
    name = "flagged"
    type = "S"
  }

  # "Anything flagged gets reviewed 100% of the time" as a queryable queue —
  # query this GSI for flagged = "true" to get the full review backlog.
  global_secondary_index {
    name            = "flagged-index"
    hash_key        = "flagged"
    range_key       = "interaction_sk"
    projection_type = "ALL"
  }

  # "Show me everything this kid did" for incident review / suspend decisions.
  global_secondary_index {
    name            = "child_profile_id-index"
    hash_key        = "child_profile_id"
    range_key       = "interaction_sk"
    projection_type = "ALL"
  }

  # Retention window is an explicit open product/legal decision (not invented
  # here) — application code computes ttl = interaction_time +
  # max(retention_days, flagged_hold_days) once that number exists.
  ttl {
    attribute_name = "ttl"
    enabled        = true
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }
}

# Pre-created so retention is controlled from day one, rather than Lambda
# auto-creating this log group (which defaults to never-expire) when
# modules/ai-wrapper's function is deployed under this same name.
resource "aws_cloudwatch_log_group" "ai_wrapper" {
  name              = "/aws/lambda/skillzy-${var.environment}-ai-wrapper"
  retention_in_days = 90
}

# Operational alarm, not the compliance record — the interaction log table
# above is that. No-data until modules/ai-wrapper's Lambda (same function
# name) exists and starts running.
resource "aws_cloudwatch_metric_alarm" "ai_wrapper_errors" {
  alarm_name          = "skillzy-${var.environment}-ai-wrapper-errors"
  alarm_description   = "ai-wrapper Lambda returned one or more errors in the last 5 minutes."
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "Errors"
  namespace           = "AWS/Lambda"
  period              = 300
  statistic           = "Sum"
  threshold           = 0
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = "skillzy-${var.environment}-ai-wrapper"
  }
}

# Defines the expected log shape (a JSON line with a top-level "flagged"
# field) ahead of the handler that will emit it — counts stay at zero until
# modules/ai-wrapper's real handler logic (a follow-on application-code
# effort) starts logging interactions in this shape.
resource "aws_cloudwatch_log_metric_filter" "flagged_interactions" {
  name           = "skillzy-${var.environment}-flagged-interactions"
  log_group_name = aws_cloudwatch_log_group.ai_wrapper.name
  pattern        = "{ $.flagged = true }"

  metric_transformation {
    name          = "FlaggedInteractionCount"
    namespace     = "Skillzy/${var.environment}/AiWrapper"
    value         = "1"
    default_value = "0"
  }
}

# Threshold is a placeholder — tune once real traffic volume is known. No
# alarm_actions wired yet since no alerting destination (email/Slack/etc.)
# has been decided; that's a product decision, not one to invent here.
resource "aws_cloudwatch_metric_alarm" "flagged_rate_spike" {
  alarm_name          = "skillzy-${var.environment}-flagged-rate-spike"
  alarm_description   = "More than 5 flagged AI interactions in 5 minutes — review queue may be getting overwhelmed."
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = aws_cloudwatch_log_metric_filter.flagged_interactions.metric_transformation[0].name
  namespace           = aws_cloudwatch_log_metric_filter.flagged_interactions.metric_transformation[0].namespace
  period              = 300
  statistic           = "Sum"
  threshold           = 5
  treat_missing_data  = "notBreaching"
}
