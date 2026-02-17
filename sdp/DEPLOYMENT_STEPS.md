# 🚀 Cloudflare Deployment Checklist - STEP BY STEP

**Project:** BlockVault  
**Target:** Cloudflare Pages (Frontend) + Cloudflare Workers (Backend)  
**Date:** February 17, 2026  

---

## STEP 1: Verify Builds (5 min) ✅

```bash
# Frontend
cd sdp/frontend
npm run build
# Should show: ✓ 2294 modules transformed, ✓ built in 11.30s

# Backend
cd ../backend
npm run build
# Should show: (no errors)
```

**Checklist:**
- [ ] Frontend build successful (0 errors)
- [ ] Backend build successful (0 errors)
- [ ] dist/ folders created in both

---

## STEP 2: Commit to GitHub (5 min)

```bash
cd d:\Maneesh SDP\sdp
git add -A
git commit -m "production: CORS security fix, rate limiter enabled, gitignore"
git push origin main
```

**Checklist:**
- [ ] All changes committed
- [ ] Pushed to main branch
- [ ] GitHub shows latest commit

---

## STEP 3: Deploy Smart Contract to Polygon (30 min) ⏳

You need Polygon testnet or mainnet setup. If you haven't deployed yet:

```bash
cd sdp/contracts
npx hardhat ignition deploy ignition/modules/SecureFileTransfer.ts --network polygon --verify
```

**Expected Output:**
```
✓ Deployment completed successfully
📋 Deployment summary
└─ SecureFileTransfer: 0x1234567890...
```

**Checklist:**
- [ ] Contract deployed to Polygon
- [ ] Contract address noted: `0x__________`
- [ ] Verify on PolygonScan (optional)

---

## STEP 4: Get Required API Keys (15 min)

Before deploying, gather these credentials:

### Alchemy (for Polygon RPC)
1. Go to https://alchemy.com
2. Create account or sign in
3. Click "Create App"
4. Name: "BlockVault"
5. Chain: Polygon
6. Network: Mainnet
7. Copy API Key

**Checklist:**
- [ ] Alchemy API Key: `https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY`

### Google OAuth
1. Go to https://console.cloud.google.com
2. Create new project: "BlockVault"
3. Search for "OAuth 2.0 Client IDs"
4. Create OAuth 2.0 Client ID
5. Application type: Web application
6. Authorized redirect URIs:
   - `https://your-workers-domain.workers.dev/auth/google/callback` (add after you get Workers domain)
7. Copy Client ID and Secret

**Checklist:**
- [ ] Google Client ID: `____________`
- [ ] Google Client Secret: `____________`

### Pinata (IPFS)
1. Go to https://www.pinata.cloud
2. Sign up or login
3. Go to API Keys section
4. Create new API key
5. Copy API Key, Secret, and JWT

**Checklist:**
- [ ] Pinata API Key: `____________`
- [ ] Pinata Secret: `____________`
- [ ] Pinata JWT: `____________`

### MongoDB Atlas
1. Go to https://www.mongodb.com/cloud/atlas
2. Create cluster or use existing
3. Get connection string for production
4. Format: `mongodb+srv://user:password@cluster.mongodb.net/database?retryWrites=true&w=majority`

**Checklist:**
- [ ] MongoDB URI: `____________`

### Redis Cloud
1. Go to https://redis.com/try-free
2. Create database (0 GB free tier available)
3. Get host, port, password

**Checklist:**
- [ ] Redis Host: `____________`
- [ ] Redis Port: `____________`
- [ ] Redis Password: `____________`

---

## STEP 5: Deploy Frontend to Cloudflare Pages (10 min)

1. Go to https://dash.cloudflare.com
2. Click **"Pages"** in sidebar
3. Click **"Create application"**
4. Click **"Connect to Git"**
5. Authorize GitHub and select your **BlockVault** repository
6. Click **"Begin setup"**

### Build Configuration:
- **Framework:** Vite
- **Build command:** `npm install && npm run build`
- **Build output directory:** `sdp/frontend/dist`
- **Root directory:** (leave blank or `/sdp`)

### Environment Variables:
Click **"Add environment variable"** for each:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://<your-workers-domain>.workers.dev/api` |
| `VITE_POLYGON_RPC_URL` | `https://polygon-mainnet.g.alchemy.com/v2/<API_KEY>` |
| `VITE_CONTRACT_ADDRESS` | `0x<contract-address>` |

7. Click **"Save and Deploy"**

**Wait for deployment to complete (~2-5 min)**

**Checklist:**
- [ ] Repository connected to Cloudflare Pages
- [ ] Build settings configured
- [ ] Environment variables set
- [ ] Deployment successful
- [ ] Pages domain created (e.g., `https://blockvault-abc123.pages.dev`)
- [ ] Frontend loads without errors

**Test Frontend:**
- Visit your Pages domain
- Should see BlockVault landing page
- Navigation should work

---

## STEP 6: Deploy Backend to Cloudflare Workers (15 min)

### Install Wrangler CLI (if not installed):
```bash
npm install -g wrangler
```

### Authenticate with Cloudflare:
```bash
wrangler login
# Opens browser to authorize
```

### Update wrangler.toml:
Edit `sdp/backend/wrangler.toml`:

```toml
name = "blockvault-api"
type = "service"
main = "dist/server.js"
compatibility_date = "2024-01-01"

[env.production]
routes = [
  { pattern = "api.example.com/*", zone_name = "example.com" }
]

[[env.production.r2_buckets]]
binding = "R2_BUCKET"
bucket_name = "blockvault-files"
```

### Deploy Backend:

**Set secrets first** (Interactive prompts):
```bash
cd sdp/backend
wrangler secret put MONGODB_URI --env production
wrangler secret put JWT_SECRET --env production
wrangler secret put JWT_REFRESH_SECRET --env production
wrangler secret put GOOGLE_CLIENT_ID --env production
wrangler secret put GOOGLE_CLIENT_SECRET --env production
wrangler secret put GOOGLE_CALLBACK_URL --env production
wrangler secret put PINATA_API_KEY --env production
wrangler secret put PINATA_SECRET_API_KEY --env production
wrangler secret put PINATA_JWT --env production
wrangler secret put POLYGON_RPC_URL --env production
wrangler secret put CONTRACT_ADDRESS --env production
wrangler secret put PRIVATE_KEY --env production
wrangler secret put CORS_ORIGIN --env production
wrangler secret put SESSION_SECRET --env production
```

**Deploy:**
```bash
npm run wrangler:deploy:prod
```

**Expected Output:**
```
✓ Deployed to https://blockvault-api.workers.dev
```

**Checklist:**
- [ ] Wrangler CLI installed
- [ ] Authenticated with Cloudflare
- [ ] All 14 secrets set
- [ ] Backend deployed
- [ ] Workers domain noted: `https://____________.workers.dev`

---

## STEP 7: Update Frontend Environment Variables (5 min)

Now that you have the Workers domain, update frontend environment variables:

1. Go back to Cloudflare Pages dashboard
2. Find your BlockVault project
3. Click **"Settings"**
4. Click **"Environment variables"**
5. Edit `VITE_API_URL`:
   - Old: `https://<your-workers-domain>.workers.dev/api`
   - New: `https://<workers-domain>.workers.dev/api`
6. Click **"Redeploy"** to trigger new build with correct API URL

**Checklist:**
- [ ] Frontend env vars updated
- [ ] Frontend redeployed
- [ ] Build successful

---

## STEP 8: Verify Deployment (15 min)

### Test Frontend:
1. Visit your Cloudflare Pages domain
2. Should see BlockVault landing page
3. Click "Dashboard" → should show login page
4. Check browser console (F12) for errors
5. Network tab should show API calls to `/api/...`

### Test Backend Health:
```bash
curl https://<workers-domain>.workers.dev/health
```

Expected response:
```json
{
  "status": "ok",
  "uptime": "..."
}
```

### Test Authentication:
1. On landing page, click "Sign In"
2. Try Email or MetaMask login
3. Should complete without errors
4. Check logs for any errors

### Test File Upload:
1. Login successfully
2. Go to "Files" section
3. Upload a test file
4. Should succeed
5. Should appear in file list

### Check Cloudflare Logs:
1. Go to Cloudflare Pages dashboard
2. Click your project
3. View "Deployments" and "Logs"
4. Should show successful requests
5. No 5xx errors

**Checklist:**
- [ ] Frontend loads without errors
- [ ] No console errors
- [ ] Backend health endpoint works
- [ ] Login flows work
- [ ] File upload works
- [ ] Database saved data correctly
- [ ] No Cloudflare errors in logs

---

## STEP 9: Update Custom Domain (Optional, 10 min)

If you have a domain (e.g., `blockvault.com`):

### For Frontend (Pages):
1. Cloudflare Pages dashboard
2. Click your project
3. Click **"Custom domain"**
4. Enter your domain: `blockvault.com`
5. Verify DNS is pointing to Cloudflare

### For Backend (Workers):
1. Cloudflare dashboard
2. Click your **zone** (domain)
3. Workers → Routes
4. Add route: `api.blockvault.com/*` → `blockvault-api` worker

**Checklist:**
- [ ] Frontend custom domain working (if applicable)
- [ ] Backend API custom domain working (if applicable)
- [ ] SSL/TLS enabled (automatic)

---

## STEP 10: Production Monitoring (5 min)

### Enable Analytics:
1. Cloudflare Pages dashboard → Analytics
2. Monitor requests, build times, errors

### Monitor Errors:
1. Workers dashboard → Tail real-time logs
2. Set up email alerts for errors

### Test One More Time:
1. Full end-to-end test from login to file upload/download
2. Verify all features work
3. Check no errors in logs

**Checklist:**
- [ ] Analytics dashboard set up
- [ ] Error alerts configured
- [ ] Final end-to-end test passed
- [ ] All systems operational

---

## 🎉 Deployment Complete!

### Summary:
- ✅ Frontend deployed to Cloudflare Pages
- ✅ Backend deployed to Cloudflare Workers
- ✅ All services connected
- ✅ Production monitoring active

### Your Live URLs:
- **Frontend:** `https://blockvault-xxx.pages.dev` (or your custom domain)
- **Backend:** `https://blockvault-api.workers.dev` (or your custom domain)

### Next Steps:
1. Monitor logs for 24 hours
2. Share URLs with team for testing
3. Create status page / monitoring dashboard
4. Plan database backups
5. Update DNS records (if using custom domains)

### Support:
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Full guide
- [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md) - Ongoing verification
- [ENVIRONMENT_CONFIG.md](./ENVIRONMENT_CONFIG.md) - Env var reference

---

**Deployment Time Estimate:** 1-2 hours total (mostly manual credential setup)

**Go-Live Status:** ✅ READY

