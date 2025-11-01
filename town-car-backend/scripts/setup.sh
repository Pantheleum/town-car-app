#!/bin/bash

# Town Car Backend Setup Script
# This script automates the initial setup process

set -e

echo "=========================================="
echo "Town Car Backend Setup"
echo "=========================================="
echo ""

# Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18+ is required. Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"
echo ""

# Check npm
echo "Checking npm..."
if ! command -v npm &> /dev/null; then
    echo "❌ Error: npm is not installed"
    exit 1
fi
echo "✅ npm version: $(npm -v)"
echo ""

# Check PostgreSQL
echo "Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "⚠️  Warning: psql command not found. Make sure PostgreSQL is installed and accessible."
else
    echo "✅ PostgreSQL is installed"
fi
echo ""

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✅ Dependencies installed"
echo ""

# Setup environment variables
if [ ! -f .env ]; then
    echo "Setting up environment variables..."
    cp .env.example .env
    echo "✅ .env file created from .env.example"
    echo "⚠️  Please edit .env file with your configuration"
else
    echo "✅ .env file already exists"
fi
echo ""

# Generate Prisma client
echo "Generating Prisma client..."
npm run prisma:generate
echo "✅ Prisma client generated"
echo ""

# Create directories
echo "Creating necessary directories..."
mkdir -p logs uploads uploads/profiles uploads/vehicles uploads/services
echo "✅ Directories created"
echo ""

echo "=========================================="
echo "Setup completed successfully! 🎉"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Edit .env file with your database and API keys"
echo "2. Run 'npm run prisma:migrate' to setup database"
echo "3. Run 'npm run prisma:seed' to seed initial data"
echo "4. Run 'npm run dev' to start development server"
echo ""
echo "Or use Docker:"
echo "  docker-compose up -d"
echo ""
