# Certificates used by the Nginx container.
#
# Files expected here (NOT committed to git):
#   origin.crt  – local mkcert certificate for HTTPS testing, or a Cloudflare
#                 Origin Certificate for the production overlay
#   origin.key  – matching private key (keep secret, never commit)
#
# Local HTTPS setup (localhost):
#   If the browser is Windows Chrome/Edge, install mkcert on Windows, run
#   `mkcert -install` in Windows PowerShell, then generate the files directly
#   into this WSL repository:
#
#     mkcert -cert-file "\\wsl.localhost\Ubuntu\home\dell\KBS\nginx\certs\origin.crt" `
#       -key-file "\\wsl.localhost\Ubuntu\home\dell\KBS\nginx\certs\origin.key" `
#       localhost 127.0.0.1 ::1
#
#   If the browser runs inside Linux/WSL instead, install mkcert and
#   libnss3-tools there, run `mkcert -install`, and from the repository root:
#
#     mkdir -p nginx/certs
#     mkcert -cert-file nginx/certs/origin.crt \
#       -key-file nginx/certs/origin.key localhost 127.0.0.1 ::1
#   4. Set `FRONTEND_URL=https://localhost` in the root `.env`.
#   5. Ensure Docker Desktop WSL Integration has Ubuntu enabled before using
#      the HTTPS Compose overlay; it bind-mounts this directory into Nginx.
#
# Production HTTPS setup:
#   1. Go to Cloudflare Dashboard → yourdomain.com → SSL/TLS → Origin Server.
#   2. Create a certificate for your real domain and save the certificate as
#      `nginx/certs/origin.crt` and its private key as `origin.key`.
#   3. Set permissions: `chmod 600 nginx/certs/origin.key`.
#
# These files are gitignored (see root .gitignore).
