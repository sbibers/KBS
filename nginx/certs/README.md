# This directory holds the Cloudflare Origin Certificates used by Nginx.
#
# Files expected here (NOT committed to git):
#   origin.crt  – full certificate chain from Cloudflare Origin Server
#   origin.key  – private key (keep secret, never commit)
#
# How to generate:
#   1. Go to Cloudflare Dashboard → yourdomain.com → SSL/TLS → Origin Server
#   2. Click "Create Certificate"
#   3. Choose key type: RSA (2048) or EC (P-256) -- both work fine
#   4. Set hostnames: yourdomain.com, *.yourdomain.com
#   5. Set expiry: 15 years (maximum, free)
#   6. Click "Create" and download:
#        - Certificate → save as  nginx/certs/origin.crt
#        - Private key → save as  nginx/certs/origin.key
#   7. Set permissions: chmod 600 nginx/certs/origin.key
#
# These files are gitignored (see root .gitignore).
