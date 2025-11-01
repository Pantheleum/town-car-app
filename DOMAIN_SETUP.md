# Town Car - Domain & DNS Configuration Guide

## Overview
This guide covers the complete domain setup, DNS configuration, and SSL certificate installation for the Town Car production environment.

---

## Domain Structure

### Primary Domain
- **Main Domain**: `towncar.com`
- **www Redirect**: `www.towncar.com` → `towncar.com`

### Subdomains
- **API Backend**: `api.towncar.com`
- **Admin Panel**: `admin.towncar.com`
- **CDN/Assets**: `cdn.towncar.com`
- **Staging**: `staging.towncar.com` (optional)

---

## DNS Configuration

### Required DNS Records

#### A Records (IPv4)
```
@ (root)              A      <LOAD_BALANCER_IP>
www                   A      <LOAD_BALANCER_IP>
api                   A      <API_SERVER_IP>
admin                 A      <ADMIN_SERVER_IP>
```

#### AAAA Records (IPv6) - Optional but recommended
```
@ (root)              AAAA   <LOAD_BALANCER_IPV6>
www                   AAAA   <LOAD_BALANCER_IPV6>
api                   AAAA   <API_SERVER_IPV6>
admin                 AAAA   <ADMIN_SERVER_IPV6>
```

#### CNAME Records
```
cdn                   CNAME  d1234567890abc.cloudfront.net.
staging               CNAME  staging-server.us-east-1.compute.amazonaws.com.
```

#### MX Records (Email)
```
@                     MX     10 mx1.sendgrid.net.
@                     MX     20 mx2.sendgrid.net.
```

#### TXT Records

**SPF Record** (Email authentication):
```
@                     TXT    "v=spf1 include:sendgrid.net ~all"
```

**DKIM Record** (SendGrid):
```
s1._domainkey         TXT    "k=rsa; p=<SENDGRID_DKIM_PUBLIC_KEY>"
s2._domainkey         TXT    "k=rsa; p=<SENDGRID_DKIM_PUBLIC_KEY>"
```

**DMARC Record** (Email policy):
```
_dmarc                TXT    "v=DMARC1; p=quarantine; rua=mailto:dmarc@towncar.com"
```

**Domain Verification** (AWS Certificate Manager):
```
_<random>             CNAME  _<random>.acm-validations.aws.
```

---

## SSL/TLS Certificate Setup

### Option 1: AWS Certificate Manager (Recommended)

#### Step 1: Request Certificate
1. Log in to AWS Console
2. Navigate to Certificate Manager
3. Click "Request a certificate"
4. Choose "Request a public certificate"

#### Step 2: Add Domain Names
Add the following domains:
- `towncar.com`
- `*.towncar.com` (wildcard for all subdomains)

#### Step 3: Validation
1. Choose **DNS validation**
2. AWS will provide CNAME records
3. Add these CNAME records to your DNS:
   ```
   _<random>.towncar.com    CNAME    _<random>.acm-validations.aws.
   ```
4. Wait 5-30 minutes for validation

#### Step 4: Attach to Resources
- **Load Balancer**: Add certificate in ALB listener (port 443)
- **CloudFront**: Select certificate in distribution settings
- **API Gateway**: Add custom domain with certificate

### Option 2: Let's Encrypt (Alternative)

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot python3-certbot-nginx

# Request certificate
sudo certbot --nginx -d towncar.com -d www.towncar.com -d api.towncar.com -d admin.towncar.com

# Auto-renewal (already configured by Certbot)
sudo certbot renew --dry-run
```

**Renewal Cron Job** (automatic):
```bash
0 2 * * * certbot renew --quiet --post-hook "systemctl reload nginx"
```

---

## Nginx Configuration

### Main Domain (towncar.com)
```nginx
server {
    listen 80;
    server_name towncar.com www.towncar.com;
    return 301 https://towncar.com$request_uri;
}

server {
    listen 443 ssl http2;
    server_name www.towncar.com;
    return 301 https://towncar.com$request_uri;

    ssl_certificate /etc/ssl/certs/towncar.com.crt;
    ssl_certificate_key /etc/ssl/private/towncar.com.key;
}

server {
    listen 443 ssl http2;
    server_name towncar.com;

    ssl_certificate /etc/ssl/certs/towncar.com.crt;
    ssl_certificate_key /etc/ssl/private/towncar.com.key;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # HSTS
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Root directory
    root /var/www/towncar/public;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### API Backend (api.towncar.com)
```nginx
server {
    listen 80;
    server_name api.towncar.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.towncar.com;

    ssl_certificate /etc/ssl/certs/towncar.com.crt;
    ssl_certificate_key /etc/ssl/private/towncar.com.key;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Proxy to Node.js backend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # WebSocket support
    location /socket.io {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://localhost:3000/health;
        access_log off;
    }
}
```

### Admin Panel (admin.towncar.com)
```nginx
server {
    listen 80;
    server_name admin.towncar.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name admin.towncar.com;

    ssl_certificate /etc/ssl/certs/towncar.com.crt;
    ssl_certificate_key /etc/ssl/private/towncar.com.key;

    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Root directory
    root /var/www/towncar-admin/public;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## CloudFront CDN Configuration

### Create Distribution

1. **Origin Settings**:
   - Origin Domain: `towncar-uploads-prod.s3.amazonaws.com`
   - Origin Path: (leave empty)
   - Enable Origin Shield: Yes (recommended)

2. **Default Cache Behavior**:
   - Viewer Protocol Policy: Redirect HTTP to HTTPS
   - Allowed HTTP Methods: GET, HEAD, OPTIONS
   - Cache Policy: CachingOptimized
   - Origin Request Policy: CORS-S3Origin

3. **Distribution Settings**:
   - Alternate Domain Names (CNAMEs): `cdn.towncar.com`
   - SSL Certificate: Select your ACM certificate
   - Supported HTTP Versions: HTTP/2, HTTP/3
   - Default Root Object: index.html

4. **Geographic Restrictions**: None (or configure as needed)

5. **Create Distribution** and wait for deployment (15-20 minutes)

6. **Update DNS**: Add CNAME record pointing to CloudFront domain

---

## Verification Checklist

### SSL/TLS Verification
- [ ] Visit https://towncar.com - No certificate warnings
- [ ] Visit https://www.towncar.com - Redirects to https://towncar.com
- [ ] Visit https://api.towncar.com - Backend responds
- [ ] Visit https://admin.towncar.com - Admin panel loads
- [ ] Visit https://cdn.towncar.com - CDN serves files

### SSL Labs Test
- [ ] Run test: https://www.ssllabs.com/ssltest/analyze.html?d=towncar.com
- [ ] Target grade: A or A+

### Security Headers
Check with: https://securityheaders.com/
- [ ] Strict-Transport-Security: max-age=31536000
- [ ] X-Frame-Options: DENY or SAMEORIGIN
- [ ] X-Content-Type-Options: nosniff
- [ ] X-XSS-Protection: 1; mode=block

### DNS Propagation
- [ ] Check with: https://www.whatsmydns.net/
- [ ] All A records propagated globally
- [ ] All CNAME records propagated globally
- [ ] MX records configured (if using email)
- [ ] TXT records configured (SPF, DKIM, DMARC)

### HTTP to HTTPS Redirect
- [ ] http://towncar.com → https://towncar.com
- [ ] http://api.towncar.com → https://api.towncar.com
- [ ] http://admin.towncar.com → https://admin.towncar.com

### Performance Tests
- [ ] Run Lighthouse audit
- [ ] Check PageSpeed Insights
- [ ] Verify HTTP/2 or HTTP/3 enabled

---

## Troubleshooting

### Certificate Not Working
1. Verify certificate is valid: `openssl s_client -connect towncar.com:443`
2. Check certificate chain is complete
3. Ensure intermediate certificates are included
4. Restart web server: `sudo systemctl restart nginx`

### DNS Not Resolving
1. Check DNS propagation: `dig towncar.com`
2. Verify nameservers are correct
3. Clear local DNS cache: `sudo systemd-resolve --flush-caches`
4. Wait up to 48 hours for full propagation

### Mixed Content Warnings
1. Ensure all resources load via HTTPS
2. Update absolute URLs to use HTTPS
3. Use relative URLs where possible
4. Check browser console for specific URLs

### Redirect Loop
1. Check X-Forwarded-Proto header handling
2. Verify proxy settings in Nginx
3. Disable CloudFlare SSL temporarily to test
4. Review redirect rules in .htaccess or Nginx config

---

## Maintenance

### Certificate Renewal (Let's Encrypt)
```bash
# Check certificate expiration
sudo certbot certificates

# Renew manually
sudo certbot renew

# Test renewal
sudo certbot renew --dry-run
```

### Certificate Renewal (AWS ACM)
- ACM certificates auto-renew if DNS validation records remain in place
- Monitor expiration in AWS Console
- Receive email notifications before expiration

### DNS Updates
1. Log in to domain registrar
2. Update DNS records as needed
3. Wait for propagation (5 minutes to 48 hours)
4. Verify with: `dig @8.8.8.8 towncar.com`

---

## Security Best Practices

1. **Use Strong Cipher Suites**: TLSv1.2+ only
2. **Enable HSTS**: max-age=31536000 (1 year)
3. **Implement CAA Records**: Specify which CAs can issue certificates
4. **Use DNSSEC**: Protect against DNS spoofing
5. **Regular Certificate Monitoring**: Set up expiration alerts
6. **Restrict Admin Access**: IP whitelist for admin.towncar.com
7. **Enable DDoS Protection**: Use AWS Shield or CloudFlare

---

## Support Contacts

- **Domain Registrar**: [Your registrar support]
- **DNS Provider**: [Your DNS provider support]
- **SSL Certificate**: AWS Support or Let's Encrypt Community
- **CDN Support**: AWS CloudFront Support

---

**Last Updated**: 2025-10-30
**Document Version**: 1.0
