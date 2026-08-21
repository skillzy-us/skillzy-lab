module "auth" {
  source = "../../modules/auth"

  environment = "nonprod"
}

output "user_pool_id" {
  value = module.auth.user_pool_id
}

output "user_pool_arn" {
  value = module.auth.user_pool_arn
}

output "app_client_id" {
  value = module.auth.app_client_id
}
