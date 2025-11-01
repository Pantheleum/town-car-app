# =========================================
# S3 Module - Outputs
# =========================================

output "bucket_id" {
  description = "S3 bucket ID"
  value       = aws_s3_bucket.main.id
}

output "bucket_name" {
  description = "S3 bucket name"
  value       = aws_s3_bucket.main.bucket
}

output "bucket_arn" {
  description = "S3 bucket ARN"
  value       = aws_s3_bucket.main.arn
}

output "bucket_domain_name" {
  description = "S3 bucket domain name"
  value       = aws_s3_bucket.main.bucket_domain_name
}

output "bucket_regional_domain_name" {
  description = "S3 bucket regional domain name"
  value       = aws_s3_bucket.main.bucket_regional_domain_name
}

output "logs_bucket_id" {
  description = "S3 logs bucket ID"
  value       = aws_s3_bucket.logs.id
}

output "cloudfront_logs_bucket_id" {
  description = "CloudFront logs bucket ID"
  value       = var.enable_cloudfront_logs ? aws_s3_bucket.cloudfront_logs[0].id : null
}
