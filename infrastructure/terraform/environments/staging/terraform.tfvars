# =========================================
# Town Car - Staging Environment Configuration
# =========================================

# Environment
environment  = "staging"
project_name = "towncar"
aws_region   = "us-east-1"

# VPC Configuration
vpc_cidr                = "10.1.0.0/16"
availability_zones      = ["us-east-1a", "us-east-1b", "us-east-1c"]
public_subnet_cidrs     = ["10.1.1.0/24", "10.1.2.0/24", "10.1.3.0/24"]
private_subnet_cidrs    = ["10.1.11.0/24", "10.1.12.0/24", "10.1.13.0/24"]
database_subnet_cidrs   = ["10.1.21.0/24", "10.1.22.0/24", "10.1.23.0/24"]

# RDS Configuration
db_instance_class          = "db.t3.small"
db_allocated_storage       = 50
db_engine_version          = "15.4"
db_name                    = "towncar_staging"
db_username                = "towncar_admin"
db_multi_az                = false
db_backup_retention_period = 3

# ElastiCache Configuration
redis_node_type              = "cache.t3.small"
redis_num_cache_nodes        = 2
redis_parameter_group_family = "redis7"

# S3 Configuration
enable_s3_versioning         = true
s3_lifecycle_transition_days = 60

# CloudFront Configuration
enable_cloudfront       = true
cloudfront_price_class  = "PriceClass_100"

# Monitoring Configuration
enable_enhanced_monitoring = true
monitoring_interval        = 60

# Additional Tags
additional_tags = {
  CostCenter  = "Development"
  Team        = "Engineering"
  Purpose     = "Pre-Production Testing"
}
