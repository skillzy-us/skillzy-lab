output "log_table_name" {
  value = aws_dynamodb_table.ai_interaction_logs.name
}

output "log_table_arn" {
  value = aws_dynamodb_table.ai_interaction_logs.arn
}

output "flagged_index_name" {
  value = "flagged-index"
}

output "child_profile_index_name" {
  value = "child_profile_id-index"
}

output "ai_wrapper_log_group_name" {
  value = aws_cloudwatch_log_group.ai_wrapper.name
}

output "ai_wrapper_log_group_arn" {
  value = aws_cloudwatch_log_group.ai_wrapper.arn
}
