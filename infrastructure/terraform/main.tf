# =========================================
# Town Car Application - Terraform Main Configuration
# =========================================
# This is the root Terraform configuration for the Town Car infrastructure
# It orchestrates all modules and manages the overall infrastructure state

terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Backend configuration for state management
  # This will store the Terraform state in S3 with DynamoDB locking
  backend "s3" {
    bucket         = "town-car-terraform-state"
    key            = "terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "town-car-terraform-locks"
  }
}

# Configure the AWS Provider
provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "TownCar"
      ManagedBy   = "Terraform"
      Environment = var.environment
      Owner       = "DevOps Team"
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_availability_zones" "available" {
  state = "available"
}

# Local variables
locals {
  account_id = data.aws_caller_identity.current.account_id
  common_tags = {
    Project     = "TownCar"
    ManagedBy   = "Terraform"
    Environment = var.environment
  }
}
