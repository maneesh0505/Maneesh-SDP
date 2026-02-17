# BlockVault Deployment Guide

Welcome to BlockVault's production deployment setup. This folder contains everything needed to deploy the BlockVault secure file transfer platform on Cloudflare.

## 📋 Quick Start

### 1. **Frontend Deployment (Cloudflare Pages)** — *5 minutes*

```bash
# No code changes needed!
# Just follow: DEPLOYMENT.md > Part 1: Frontend Deployment (Cloudflare Pages)

# TL;DR:
# 1. Connect GitHub to Cloudflare Pages
# 2. Set build command: npm install && npm run build
# 3. Set output directory: dist
# 4. Add environment variables (see ENVIRONMENT_CONFIG.md)
# 5. Push to main → auto-deploys
```

### 2. **Backend Deployment** — *10-30 minutes*

**Option A: Cloudflare Workers (Recommended)**

```bash
npm install -g wrangler
cd sdp/backend
wrangler login
wrangler deploy --env production
```

**Option B: Traditional Hosting (Heroku/Railway/DigitalOcean)**

See DEPLOYMENT.md > Part 2: Backend Deployment Options

### 3. **Configure Environment Variables**

See ENVIRONMENT_CONFIG.md for all required variables:
- Frontend: `VITE_*` variables
- Backend: Database, API keys, secrets

### 4. **Verify Production**

See PRODUCTION_CHECKLIST.md for complete verification steps.

---

## 📚 Full Documentation

| Document | Purpose |
|----------|---------|
| [**DEPLOYMENT.md**](./DEPLOYMENT.md) | Complete step-by-step deployment guide for Cloudflare Pages + backend options |
| [**ENVIRONMENT_CONFIG.md**](./ENVIRONMENT_CONFIG.md) | Environment variables for dev, staging, production |
| [**REMOTE_DEVELOPMENT.md**](./REMOTE_DEVELOPMENT.md) | VS Code Remote Tunnels + Cloudflare Zero Trust for remote development |
| [**PRODUCTION_CHECKLIST.md**](./PRODUCTION_CHECKLIST.md) | Pre-deployment, deployment day, and post-deployment verification |

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────┐
│              Cloudflare Edge Network               │
│  ┌──────────────────────────────────────────────┐  │
│  │  Cloudflare Pages (Frontend SPA)             │  │
│  │  - Auto-deployment from GitHub               │  │
│  │  - Global CDN caching                        │  │
│  │  - Automatic HTTPS/SSL                       │  │
│  └──────────────────────────────────────────────┘  │
│                  ↓ API calls                        │
│  ┌──────────────────────────────────────────────┐  │
│  │  Backend (Choose One)                        │  │
│  │  • Cloudflare Workers (serverless)           │  │
│  │  • Heroku / Railway (managed)                │  │
│  │  • DigitalOcean / AWS (VPS)                  │  │
│  └──────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────┘
         ↓
┌────────────────────────────────────────────────────┐
│         External Services (via API)                │
│  • MongoDB Atlas (Database)                        │
│  • Redis Cloud (Caching)                           │
│  • Pinata IPFS (File Storage)                      │
│  • Polygon RPC (Blockchain)                        │
│  • Google OAuth (Authentication)                   │
└────────────────────────────────────────────────────┘
```

---

## 🚀 Deployment Flow

```
Developer
   ↓ (git push main)
GitHub Repository
   ↓ (webhook)
Cloudflare Pages
   ↓ (npm run build)
Build Artifact (dist/)
   ↓ (automatic)
CDN Edge Nodes (Global)
   ↓
User's Browser
```

---

## 🔒 Security Checklist

Before deploying, ensure:

- [ ] No secrets in `.env` file (use `.env.example` as template)
- [ ] `CORS_ORIGIN` set to your frontend domain only
- [ ] All API keys stored in Cloudflare/platform dashboard (not in code)
- [ ] SSL/TLS enabled (automatic on Cloudflare)
- [ ] Rate limiting configured on backend
- [ ] Database access restricted to backend IP only

---

## 📊 File Structure

```
sdp/
├── frontend/
│   ├── wrangler.toml          ← Cloudflare config
│   ├── _redirects              ← SPA routing rules
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/                    ← No changes needed
│   └── dist/                   ← Build output → Cloudflare Pages
│
├── backend/
│   ├── wrangler.toml           ← Cloudflare Workers config
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/                    ← No changes needed
│   └── dist/                   ← Build output → Backend
│
├── DEPLOYMENT.md               ← 📖 Read this first
├── ENVIRONMENT_CONFIG.md       ← 🔐 Environment setup
├── PRODUCTION_CHECKLIST.md     ← ✅ Before going live
├── REMOTE_DEVELOPMENT.md       ← 💻 Remote dev setup
└── README.md                   ← This file
```

---

## 🛠️ Common Tasks

### Deploy Frontend

```bash
# Push to GitHub (auto-deploys)
git push origin main

# Or manually trigger in Cloudflare Dashboard > Pages > Deployments > Trigger Deployment
```

### Deploy Backend

```bash
# Cloudflare Workers
wrangler deploy --env production

# Traditional hosting
# Follow platform-specific instructions (Heroku, Railway, etc.)
```

### Update Environment Variables

```bash
# Cloudflare Pages: Dashboard > Pages > Settings > Environment Variables
# Cloudflare Workers: wrangler secret put SECRET_NAME
# Traditional: Platform-specific dashboard or .env file
```

### Rollback

```bash
# Cloudflare Pages: Dashboard > Pages > Deployments > Rollback
# Cloudflare Workers: wrangler rollback --env production
# Traditional: git revert + restart
```

### View Logs

```bash
# Cloudflare Pages: Dashboard > Pages > Analytics
# Cloudflare Workers: wrangler tail --env production
# Traditional: Platform-specific logs or SSH
```

---

## 🔗 Useful Links

- **Cloudflare Documentation:** https://developers.cloudflare.com/
- **Cloudflare Pages:** https://developers.cloudflare.com/pages/
- **Wrangler CLI:** https://developers.cloudflare.com/workers/wrangler/
- **Vite Build Tool:** https://vitejs.dev/
- **Express.js:** https://expressjs.com/

---

## ❓ FAQ

### Q: Will code changes affect deployment?
**A:** No. Deployment configuration is completely separate from code. The build process remains unchanged.

### Q: How do I revert a deployment?
**A:** See PRODUCTION_CHECKLIST.md > Rollback Procedure

### Q: How do I update environment variables after deployment?
**A:** Update in Cloudflare Dashboard or platform dashboard, then trigger a redeploy.

### Q: Can I use my own domain?
**A:** Yes. Add custom domain in Cloudflare Pages settings. SSL is automatic.

### Q: What if the build fails?
**A:** Check build logs in Cloudflare Pages dashboard. Common issues: missing Node.js version, incorrect build command.

### Q: How do I monitor production?
**A:** Use Cloudflare Analytics, Sentry for errors, backend logging for API requests.

---

## 📞 Support

- **GitHub Issues:** https://github.com/YOUR_USERNAME/blockvault/issues
- **Cloudflare Support:** https://support.cloudflare.com/
- **Team:** [Your Slack channel / Discord server]

---

## ✅ Deployment Readiness

Before you start:

1. **Read:** DEPLOYMENT.md (full guide)
2. **Prepare:** ENVIRONMENT_CONFIG.md (gather all secrets)
3. **Verify:** PRODUCTION_CHECKLIST.md (pre-flight checks)
4. **Execute:** Follow deployment steps
5. **Confirm:** Post-deployment verification

**Status:** ⏳ Ready for deployment

---

## 📝 Version History

| Date | Event | Deployed By |
|------|-------|-------------|
| 2026-02-17 | Initial deployment config created | DevOps Team |
| --- | Staging deployment | --- |
| --- | Production deployment | --- |

---

**Last Updated:** February 17, 2026  
**Status:** ✅ Production Ready  
**Maintained by:** DevOps Team
