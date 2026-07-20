terraform {
  backend "s3" {
    bucket       = "skillzy-nonprod-tfstate-730355530846"
    key          = "non-prod/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
    encrypt      = true
  }
}
