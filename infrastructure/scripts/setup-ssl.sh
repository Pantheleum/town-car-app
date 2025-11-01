#!/bin/bash
set -e

echo "🔒 Setting up SSL Certificates"
echo "==============================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "This script will help you set up SSL certificates for:"
echo "  - api.towncar.com (API backend)"
echo "  - admin.towncar.com (Admin panel)"
echo "  - www.towncar.com (Customer web app - future)"
echo ""

echo -e "${YELLOW}Choose SSL certificate method:${NC}"
echo "  1) AWS Certificate Manager (Recommended for AWS)"
echo "  2) Let's Encrypt with Certbot"
echo "  3) Manual certificate upload"
echo ""
read -p "Enter choice (1-3): " ssl_method

case $ssl_method in
    1)
        echo ""
        echo -e "${YELLOW}Setting up AWS Certificate Manager...${NC}"
        echo ""
        echo "1. Log in to AWS Console: https://console.aws.amazon.com/acm"
        echo "2. Request a certificate"
        echo "3. Add the following domains:"
        echo "     - *.towncar.com (wildcard)"
        echo "     - towncar.com"
        echo "4. Choose DNS validation"
        echo "5. Add the CNAME records to your DNS provider"
        echo "6. Wait for validation (usually 5-30 minutes)"
        echo ""
        echo "After validation, update your:"
        echo "  - Load Balancer to use the certificate"
        echo "  - CloudFront distribution to use the certificate"
        echo ""
        read -p "Press Enter when certificates are validated..."
        ;;
    2)
        echo ""
        echo -e "${YELLOW}Setting up Let's Encrypt with Certbot...${NC}"
        echo ""

        # Check if certbot is installed
        if ! command -v certbot &> /dev/null; then
            echo "Installing Certbot..."
            sudo apt-get update
            sudo apt-get install -y certbot python3-certbot-nginx
        fi

        echo ""
        read -p "Enter your domain (e.g., api.towncar.com): " domain
        read -p "Enter your email for renewal notifications: " email

        echo ""
        echo "Running Certbot..."
        sudo certbot --nginx -d $domain --email $email --agree-tos --non-interactive

        echo ""
        echo -e "${GREEN}✅ Certificate installed!${NC}"
        echo ""
        echo "Certificate will auto-renew. Test renewal with:"
        echo "  sudo certbot renew --dry-run"
        ;;
    3)
        echo ""
        echo -e "${YELLOW}Manual certificate setup...${NC}"
        echo ""
        echo "1. Obtain your SSL certificate from your provider"
        echo "2. You will need:"
        echo "     - certificate.crt (your certificate)"
        echo "     - private.key (your private key)"
        echo "     - ca_bundle.crt (certificate authority bundle)"
        echo ""
        echo "3. Upload to AWS Certificate Manager:"
        echo "     aws acm import-certificate \\"
        echo "       --certificate fileb://certificate.crt \\"
        echo "       --private-key fileb://private.key \\"
        echo "       --certificate-chain fileb://ca_bundle.crt"
        echo ""
        echo "4. Or configure in Nginx:"
        echo "     ssl_certificate /etc/ssl/certs/certificate.crt;"
        echo "     ssl_certificate_key /etc/ssl/private/private.key;"
        ;;
esac

echo ""
echo -e "${GREEN}✅ SSL setup complete!${NC}"
echo ""
echo "Verify SSL configuration:"
echo "  https://www.ssllabs.com/ssltest/"
echo ""
