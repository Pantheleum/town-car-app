# =========================================
# Security Groups Module - Outputs
# =========================================

output "alb_sg_id" {
  description = "Security group ID for ALB"
  value       = aws_security_group.alb.id
}

output "backend_sg_id" {
  description = "Security group ID for backend"
  value       = aws_security_group.backend.id
}

output "rds_sg_id" {
  description = "Security group ID for RDS"
  value       = aws_security_group.rds.id
}

output "redis_sg_id" {
  description = "Security group ID for Redis"
  value       = aws_security_group.redis.id
}

output "bastion_sg_id" {
  description = "Security group ID for bastion host"
  value       = var.enable_bastion ? aws_security_group.bastion[0].id : null
}

output "vpc_endpoints_sg_id" {
  description = "Security group ID for VPC endpoints"
  value       = aws_security_group.vpc_endpoints.id
}
