terraform {
  backend "s3" {
    bucket       = "skillzy-prod-tfstate-258975981182"
    key          = "prod/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
    encrypt      = true
  }
}
