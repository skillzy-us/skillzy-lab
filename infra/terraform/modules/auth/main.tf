resource "aws_cognito_user_pool" "users" {
  name = "skillzy-${var.environment}-users"

  # Adults only (parent/teacher/admin) — children are never represented here.
  # See docs/trust-safety-and-compliance.md: no child email/password/persistent
  # identifier anywhere in AWS. A child is a row in the app-data table owned by
  # one of these users, selected inside the adult's authenticated session.
  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]

  password_policy {
    minimum_length    = 12
    require_lowercase = true
    require_uppercase = true
    require_numbers   = true
    require_symbols   = true
  }

  mfa_configuration = "OPTIONAL"

  software_token_mfa_configuration {
    enabled = true
  }

  account_recovery_setting {
    recovery_mechanism {
      name     = "verified_email"
      priority = 1
    }
  }
}

resource "aws_cognito_user_pool_client" "web" {
  name         = "skillzy-${var.environment}-web"
  user_pool_id = aws_cognito_user_pool.users.id

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
  ]

  # Public client — apps/web's hosting platform isn't decided yet, so this
  # can't assume it can safely hold a client secret server-side.
  generate_secret = false

  access_token_validity  = 60
  id_token_validity      = 60
  refresh_token_validity = 30

  token_validity_units {
    access_token  = "minutes"
    id_token      = "minutes"
    refresh_token = "days"
  }
}

resource "aws_cognito_user_group" "admin" {
  name         = "admin"
  user_pool_id = aws_cognito_user_pool.users.id
  description  = "Internal admin accounts."
  precedence   = 0
}

resource "aws_cognito_user_group" "teacher" {
  name         = "teacher"
  user_pool_id = aws_cognito_user_pool.users.id
  description  = "Teacher accounts — manage assigned students (School Edition, post-MVP)."
  precedence   = 10
}

resource "aws_cognito_user_group" "parent" {
  name         = "parent"
  user_pool_id = aws_cognito_user_pool.users.id
  description  = "Parent/guardian accounts — own child profiles, manage consent."
  precedence   = 20
}
