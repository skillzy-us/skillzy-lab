module "observability" {
  source = "../../modules/observability"

  environment = "nonprod"
}

output "ai_log_table_name" {
  value = module.observability.log_table_name
}

output "ai_log_table_arn" {
  value = module.observability.log_table_arn
}

output "ai_wrapper_log_group_name" {
  value = module.observability.ai_wrapper_log_group_name
}
