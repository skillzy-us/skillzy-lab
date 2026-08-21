module "ai_wrapper" {
  source = "../../modules/ai-wrapper"

  environment = "nonprod"

  app_data_table_name = module.data_store.table_name
  app_data_table_arn  = module.data_store.table_arn
  ai_log_table_name   = module.observability.log_table_name
  ai_log_table_arn    = module.observability.log_table_arn
}

output "ai_wrapper_api_endpoint" {
  value = module.ai_wrapper.api_endpoint
}

output "ai_wrapper_service_token_secret_arn" {
  value = module.ai_wrapper.service_token_secret_arn
}
