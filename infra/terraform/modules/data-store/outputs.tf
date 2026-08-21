output "table_name" {
  value = aws_dynamodb_table.app_data.name
}

output "table_arn" {
  value = aws_dynamodb_table.app_data.arn
}

output "gsi1_name" {
  value = "GSI1"
}
