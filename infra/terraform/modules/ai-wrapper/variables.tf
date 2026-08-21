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
  description = "Bedrock model id the wrapper invokes. Bedrock + Claude is the decided provider (docs/trust-safety-and-compliance.md); the specific model id is still open — left blank until chosen, not invented here."
  type        = string
  default     = ""
}

variable "bedrock_guardrail_id" {
  description = "Bedrock Guardrail id — the guardrail resource itself (denied topics, filter thresholds) is a safety/product decision for a follow-on effort, not created by this module."
  type        = string
  default     = ""
}

variable "bedrock_guardrail_version" {
  description = "Bedrock Guardrail version to apply."
  type        = string
  default     = ""
}
