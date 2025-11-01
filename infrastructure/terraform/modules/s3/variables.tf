# =========================================
# S3 Module - Variables
# =========================================

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "project_name" {
  description = "Project name"
  type        = string
}

variable "enable_versioning" {
  description = "Enable bucket versioning"
  type        = bool
  default     = true
}

variable "lifecycle_transition_days" {
  description = "Days before transitioning to IA storage"
  type        = number
  default     = 90
}

variable "cloudfront_distribution_arn" {
  description = "ARN of CloudFront distribution for bucket policy"
  type        = string
  default     = ""
}

variable "enable_cloudfront_logs" {
  description = "Enable CloudFront logging bucket"
  type        = bool
  default     = false
}

variable "tags" {
  description = "Tags to apply to resources"
  type        = map(string)
  default     = {}
}
