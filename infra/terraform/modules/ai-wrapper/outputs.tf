output "api_endpoint" {
  value = aws_apigatewayv2_api.ai_wrapper.api_endpoint
}

output "handler_function_name" {
  value = aws_lambda_function.handler.function_name
}

output "authorizer_function_name" {
  value = aws_lambda_function.authorizer.function_name
}

output "service_token_secret_arn" {
  value = aws_secretsmanager_secret.service_token.arn
}

output "kill_switch_parameter_name" {
  value = aws_ssm_parameter.kill_switch.name
}
