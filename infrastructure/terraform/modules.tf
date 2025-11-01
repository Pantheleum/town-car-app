# =========================================
# Town Car Application - Module Declarations
# =========================================

# VPC Module
module "vpc" {
  source = "./modules/vpc"

  environment             = var.environment
  project_name            = var.project_name
  vpc_cidr                = var.vpc_cidr
  availability_zones      = var.availability_zones
  public_subnet_cidrs     = var.public_subnet_cidrs
  private_subnet_cidrs    = var.private_subnet_cidrs
  database_subnet_cidrs   = var.database_subnet_cidrs

  tags = merge(local.common_tags, var.additional_tags)
}

# Security Groups Module
module "security_groups" {
  source = "./modules/security-groups"

  environment  = var.environment
  project_name = var.project_name
  vpc_id       = module.vpc.vpc_id
  vpc_cidr     = var.vpc_cidr

  tags = merge(local.common_tags, var.additional_tags)
}

# RDS Module
module "rds" {
  source = "./modules/rds"

  environment                = var.environment
  project_name               = var.project_name
  db_instance_class          = var.db_instance_class
  db_allocated_storage       = var.db_allocated_storage
  db_engine_version          = var.db_engine_version
  db_name                    = var.db_name
  db_username                = var.db_username
  db_multi_az                = var.db_multi_az
  db_backup_retention_period = var.db_backup_retention_period

  vpc_id                     = module.vpc.vpc_id
  database_subnet_ids        = module.vpc.database_subnet_ids
  security_group_ids         = [module.security_groups.rds_sg_id]

  enable_enhanced_monitoring = var.enable_enhanced_monitoring
  monitoring_interval        = var.monitoring_interval

  tags = merge(local.common_tags, var.additional_tags)
}

# ElastiCache Redis Module
module "elasticache" {
  source = "./modules/elasticache"

  environment                  = var.environment
  project_name                 = var.project_name
  redis_node_type              = var.redis_node_type
  redis_num_cache_nodes        = var.redis_num_cache_nodes
  redis_parameter_group_family = var.redis_parameter_group_family

  subnet_ids         = module.vpc.private_subnet_ids
  security_group_ids = [module.security_groups.redis_sg_id]

  tags = merge(local.common_tags, var.additional_tags)
}

# S3 Module
module "s3" {
  source = "./modules/s3"

  environment                  = var.environment
  project_name                 = var.project_name
  enable_versioning            = var.enable_s3_versioning
  lifecycle_transition_days    = var.s3_lifecycle_transition_days

  tags = merge(local.common_tags, var.additional_tags)
}

# CloudFront Module (conditional)
module "cloudfront" {
  count  = var.enable_cloudfront ? 1 : 0
  source = "./modules/cloudfront"

  environment        = var.environment
  project_name       = var.project_name
  s3_bucket_id       = module.s3.bucket_id
  s3_bucket_domain   = module.s3.bucket_domain_name
  s3_bucket_arn      = module.s3.bucket_arn
  price_class        = var.cloudfront_price_class

  tags = merge(local.common_tags, var.additional_tags)
}
