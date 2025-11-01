# =========================================
# Terraform Backend Configuration - Development
# =========================================

terraform {
  backend "s3" {
    bucket         = "town-car-terraform-state"
    key            = "dev/terraform.tfstate"
    region         = "us-east-1"
    encrypt        = true
    dynamodb_table = "town-car-terraform-locks"

    # Workspace isolation
    workspace_key_prefix = "env"
  }
}
