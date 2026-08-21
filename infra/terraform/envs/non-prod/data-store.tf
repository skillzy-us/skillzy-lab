module "data_store" {
  source = "../../modules/data-store"

  environment = "nonprod"
}

output "app_data_table_name" {
  value = module.data_store.table_name
}

output "app_data_table_arn" {
  value = module.data_store.table_arn
}
