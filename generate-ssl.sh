#!/bin/bash

# Generate self-signed SSL certificates for development
# For production, use Let's Encrypt or purchase certificates

mkdir -p ssl

# Generate private key
openssl genrsa -out ssl/private.key 2048

# Generate certificate signing request
openssl req -new -key ssl/private.key -out ssl/certificate.csr \
  -subj "/C=US/ST=State/L=City/O=Organization/OU=Department/CN=localhost"

# Generate self-signed certificate
openssl x509 -req -days 365 -in ssl/certificate.csr \
  -signkey ssl/private.key -out ssl/certificate.crt

# Set proper permissions
chmod 600 ssl/private.key
chmod 644 ssl/certificate.crt

echo "SSL certificates generated in ssl/ directory"
echo "Private key: ssl/private.key"
echo "Certificate: ssl/certificate.crt"