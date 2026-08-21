resource "aws_dynamodb_table" "app_data" {
  name         = "skillzy-${var.environment}-app-data"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "PK"
  range_key    = "SK"

  attribute {
    name = "PK"
    type = "S"
  }

  attribute {
    name = "SK"
    type = "S"
  }

  # Only USER#<id>/METADATA items carry cognito_sub, so GSI1 is sparse —
  # it only ever indexes users, which is exactly the "look up a user by
  # cognito_sub at login" access pattern it exists for.
  attribute {
    name = "cognito_sub"
    type = "S"
  }

  global_secondary_index {
    name            = "GSI1"
    hash_key        = "cognito_sub"
    range_key       = "SK"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = true
  }

  server_side_encryption {
    enabled = true
  }
}
