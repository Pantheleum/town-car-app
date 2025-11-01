# =========================================
# Town Car - Development Environment Configuration
# =========================================

# Environment
environment  = "dev"
project_name = "towncar"
aws_region   = "us-east-1"

# VPC Configuration
vpc_cidr                = "10.0.0.0/16"
availability_zones      = ["us-east-1a", "us-east-1b"]
public_subnet_cidrs     = ["10.0.1.0/24", "10.0.2.0/24"]
private_subnet_cidrs    = ["10.0.11.0/24", "10.0.12.0/24"]
database_subnet_cidrs   = ["10.0.21.0/24", "10.0.22.0/24"]

# RDS Configuration
db_instance_class          = "db.t3.micro"
db_allocated_storage       = 20
db_engine_version          = "15.4"
db_name                    = "towncar_dev"
db_username                = "towncar_admin"
db_multi_az                = false
db_backup_retention_period = 1

# ElastiCache Configuration
redis_node_type              = "cache.t3.micro"
redis_num_cache_nodes        = 1
redis_parameter_group_family = "redis7"

# S3 Configuration
enable_s3_versioning         = true
s3_lifecycle_transition_days = 30

# CloudFront Configuration
enable_cloudfront       = false
cloudfront_price_class  = "PriceClass_100"

# Monitoring Configuration
enable_enhanced_monitoring = false
monitoring_interval        = 0

# Additional Tags
additional_tags = {
  CostCenter  = "Development"
  Team        = "Engineering"
  Purpose     = "Development and Testing"
}
