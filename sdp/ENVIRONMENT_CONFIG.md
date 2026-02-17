# Environment Configuration Guide

This document outlines all environment variables required for development, staging, and production deployment on Cloudflare.

## Frontend Environment Variables (Cloudflare Pages)

Frontend uses Vite, which only exposes variables prefixed with `VITE_` at build time.

### Development (Local)
File: `.env.local` (not committed)

```dotenv
VITE_API_URL=http://localhost:5000
VITE_POLYGON_RPC_URL=https://polygon-amoy.g.alchemy.com/v2/[YOUR_KEY]
VITE_CONTRACT_ADDRESS=0x[YOUR_CONTRACT_ADDRESS]
```

### Staging (Cloudflare Pages Preview)
Set in Cloudflare Dashboard:
- Pages > Settings > Environment Variables > Preview

```
VITE_API_URL=https://api-staging.blockvault.com
VITE_POLYGON_RPC_URL=https://polygon-amoy.g.alchemy.com/v2/[YOUR_KEY]
VITE_CONTRACT_ADDRESS=0x[YOUR_CONTRACT_ADDRESS]
```

### Production (Cloudflare Pages)
Set in Cloudflare Dashboard:
- Pages > Settings > Environment Variables > Production

```
VITE_API_URL=https://api.blockvault.com
VITE_POLYGON_RPC_URL=https://polygon.g.alchemy.com/v2/[YOUR_KEY]
VITE_CONTRACT_ADDRESS=0x[YOUR_CONTRACT_ADDRESS]
```

**Important:** Only `VITE_*` variables are exposed to frontend. All other variables are removed at build time.

---

## Backend Environment Variables (Express / Node.js)

### Development (Local)
File: `.env` (not committed; use `.env.example` as template)

```dotenv
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/secure-file-transfer

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Secrets (CRITICAL: Change in production)
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRY=5m
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production
JWT_REFRESH_EXPIRY=7d

# Google OAuth (from Google Cloud Console)
GOOGLE_CLIENT_ID=your-dev-client-id
GOOGLE_CLIENT_SECRET=your-dev-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Pinata IPFS (from Pinata.cloud)
PINATA_API_KEY=your-dev-key
PINATA_SECRET_API_KEY=your-dev-secret
PINATA_JWT=your-dev-jwt

# Polygon/Blockchain
POLYGON_RPC_URL=https://polygon-amoy.g.alchemy.com/v2/[YOUR_KEY]
POLYGON_CHAIN_ID=80002
CONTRACT_ADDRESS=0x[YOUR_CONTRACT]
PRIVATE_KEY=your-deployer-key-for-contract-interactions

# Admin
ADMIN_EMAIL=admin@example.com
ADMIN_2FA_SECRET=your-2fa-secret

# Security
CORS_ORIGIN=http://localhost:5173
SESSION_SECRET=dev-session-secret
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=104857600
```

### Staging (Cloudflare Workers or Traditional VPS)

Set via Wrangler (for Workers) or environment management tool:

```bash
# Using Wrangler CLI (for Workers deployment):
wrangler secret put DATABASE_URL
wrangler secret put JWT_SECRET
wrangler secret put GOOGLE_CLIENT_SECRET
# ... (repeat for all secrets)
```

Or set environment variables on your hosting platform (Heroku, Railway, Render, DigitalOcean, etc.).

### Production (Cloudflare Workers or Traditional VPS)

**CRITICAL SECURITY NOTES:**
1. **Never commit `.env` file** - use `.env.example` as template only
2. **Use strong, randomly generated secrets** for JWT_SECRET, JWT_REFRESH_SECRET, SESSION_SECRET
3. **Rotate secrets regularly** in production
4. **Enable 2FA on admin accounts**
5. **Use dedicated API keys** per environment (dev, staging, prod)

Set via Wrangler or platform-specific environment manager:

```bash
# For Cloudflare Workers:
wrangler env production secret put MONGODB_URI
wrangler env production secret put JWT_SECRET
# ... (etc.)

# Then deploy with:
wrangler deploy --env production
```

---

## Checklist: Environment Setup

- [ ] Frontend: `.env.local` created with `VITE_*` variables
- [ ] Backend: `.env` created from `.env.example` with all required values
- [ ] All secrets are randomly generated and strong (>32 characters)
- [ ] Database connection string is valid and accessible
- [ ] Redis instance is running (if using session store)
- [ ] Blockchain RPC URL is valid (Polygon Amoy for testnet, Polygon for mainnet)
- [ ] Google OAuth credentials are configured
- [ ] Pinata API credentials are valid
- [ ] JWT secrets are different from each other
- [ ] CORS_ORIGIN matches your frontend URL
- [ ] `.env` files are in `.gitignore` (never commit secrets)

---

## Production Security Best Practices

1. **Separate secrets per environment:**
   - Development: Use weak/fake secrets (safe to expose locally)
   - Staging: Use real but non-production secrets
   - Production: Use strong, randomly generated secrets

2. **Secret rotation:**
   - Rotate JWT_SECRET annually
   - Rotate all OAuth secrets after key compromise
   - Use automated secret rotation if available

3. **Admin credentials:**
   - Use strong passwords (>16 characters)
   - Enable 2FA for all admin accounts
   - Limit admin access to production databases

4. **Audit logging:**
   - Log all secret changes
   - Monitor unauthorized access attempts
   - Use Cloudflare audit logs for deployments

5. **Backup and recovery:**
   - Keep encrypted backups of production secrets
   - Document recovery process for secret loss
   - Test recovery procedure regularly
