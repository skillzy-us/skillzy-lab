variable "environment" {
  description = "Short environment name used in resource naming, e.g. \"nonprod\" or \"prod\""
  type        = string
}

variable "app_data_table_name" {
  description = "modules/data-store table name"
  type        = string
}

variable "app_data_table_arn" {
  description = "modules/data-store table ARN"
  type        = string
}

variable "ai_log_table_name" {
  description = "modules/observability interaction-log table name"
  type        = string
}

variable "ai_log_table_arn" {
  description = "modules/observability interaction-log table ARN"
  type        = string
}

variable "bedrock_model_id" {
  description = "Bedrock model id the wrapper invokes. Bedrock + Claude is the decided provider (docs/trust-safety-and-compliance.md); haiku-4-5 by default — fast/cheap, plenty capable for short kid-facing responses. This model only supports on-demand invocation through a cross-region inference profile, not the bare foundation-model id directly (confirmed against a real AccessDenied/ValidationException on invoke) — using the \"us.\" profile to keep processing in-region. Override per env if a different model is ever needed."
  type        = string
  default     = "us.anthropic.claude-haiku-4-5-20251001-v1:0"
}
