# =========================================
# Town Car - Production Environment Configuration
# =========================================

# Environment
environment  = "prod"
project_name = "towncar"
aws_region   = "us-east-1"

# VPC Configuration
vpc_cidr                = "10.2.0.0/16"
availability_zones      = ["us-east-1a", "us-east-1b", "us-east-1c"]
public_subnet_cidrs     = ["10.2.1.0/24", "10.2.2.0/24", "10.2.3.0/24"]
private_subnet_cidrs    = ["10.2.11.0/24", "10.2.12.0/24", "10.2.13.0/24"]
database_subnet_cidrs   = ["10.2.21.0/24", "10.2.22.0/24", "10.2.23.0/24"]

# RDS Configuration
db_instance_class          = "db.t3.medium"
db_allocated_storage       = 100
db_engine_version          = "15.4"
db_name                    = "towncar_prod"
db_username                = "towncar_admin"
db_multi_az                = true
db_backup_retention_period = 7

# ElastiCache Configuration
redis_node_type              = "cache.t3.medium"
redis_num_cache_nodes        = 3
redis_parameter_group_family = "redis7"

# S3 Configuration
enable_s3_versioning         = true
s3_lifecycle_transition_days = 90

# CloudFront Configuration
enable_cloudfront       = true
cloudfront_price_class  = "PriceClass_All"

# Monitoring Configuration
enable_enhanced_monitoring = true
monitoring_interval        = 60

# Additional Tags
additional_tags = {
  CostCenter  = "Production"
  Team        = "Engineering"
  Purpose     = "Production Application"
  Compliance  = "Required"
}
