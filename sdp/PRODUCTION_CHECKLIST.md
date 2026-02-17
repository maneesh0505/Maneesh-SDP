# Production Readiness Checklist

Complete this checklist before deploying BlockVault to production.

---

## Pre-Deployment (1 week before)

### Infrastructure & Hosting

- [ ] Cloudflare account created
- [ ] Domain registered and pointed to Cloudflare
- [ ] Database (MongoDB Atlas or similar) provisioned
- [ ] Redis instance ready (Cloud Redis or self-hosted)
- [ ] Blockchain RPC provider (Alchemy) account active
- [ ] IPFS provider (Pinata) account active
- [ ] Backend hosting selected (Cloudflare Workers, Heroku, or VPS)

### Source Code & Configuration

- [ ] Repository on GitHub (public or private)
- [ ] All secrets added to `.env.example` (no actual values)
- [ ] Build process tested locally: `npm run build`
- [ ] Production build artifact verified: `dist/` folder for frontend
- [ ] Backend compiled: `npm run build` generates `dist/` folder
- [ ] No secrets hardcoded in source code
- [ ] `.env` and `.env.local` in `.gitignore`
- [ ] Reviewed `.gitignore` for sensitive files

### Third-Party Services

- [ ] Google OAuth credentials created (client ID + secret)
- [ ] Google OAuth redirect URLs set correctly
- [ ] Pinata API key generated
- [ ] Polygon RPC URL tested and working
- [ ] Smart contract deployed to Polygon network
- [ ] Smart contract address saved in config

### Testing

- [ ] Authentication flow tested (login/logout)
- [ ] File upload tested with various file sizes
- [ ] File download + decryption tested
- [ ] Blockchain transactions verified
- [ ] Admin dashboard tested
- [ ] Admin request workflow tested
- [ ] Database queries under load tested
- [ ] API rate limiting verified

---

## Deployment Day (Frontend)

### Cloudflare Pages Setup

- [ ] GitHub repository connected to Cloudflare Pages
- [ ] Build command set: `npm install && npm run build`
- [ ] Output directory set: `dist`
- [ ] Root directory set: `sdp/frontend`
- [ ] Environment variables added:
  - [ ] `VITE_API_URL`
  - [ ] `VITE_POLYGON_RPC_URL`
  - [ ] `VITE_CONTRACT_ADDRESS`

### Frontend Deployment

- [ ] All code committed and pushed to `main` branch
- [ ] Build passes without errors
- [ ] Deployment succeeds on Cloudflare Pages
- [ ] Pages domain accessible: `https://[project].pages.dev`
- [ ] Custom domain configured (if applicable)
- [ ] SSL certificate provisioned automatically

### Frontend Verification

- [ ] Page loads without errors
- [ ] No console errors (check DevTools)
- [ ] All assets load (CSS, JS files)
- [ ] Images display correctly
- [ ] Responsive design works (mobile, tablet, desktop)
- [ ] Navigation links work
- [ ] Page refresh doesn't break routing

---

## Deployment Day (Backend)

### Backend Setup (Choose One)

#### Option A: Cloudflare Workers

- [ ] `wrangler.toml` configured
- [ ] Local deployment tested: `wrangler dev`
- [ ] All secrets set via `wrangler secret put`
- [ ] Development environment tested: `wrangler deploy --env development`
- [ ] Production environment ready: `wrangler deploy --env production`

#### Option B: Heroku / Railway / Render

- [ ] Procfile created (if Heroku)
- [ ] Environment variables set on platform
- [ ] Database URI configured and tested
- [ ] GitHub connected for auto-deployment
- [ ] Build succeeds on platform
- [ ] Server starts without errors

#### Option C: VPS (DigitalOcean / AWS / GCP)

- [ ] Server provisioned with OS (Ubuntu 22.04 LTS)
- [ ] Node.js installed (v20+)
- [ ] MongoDB/Redis accessible
- [ ] Source code cloned from GitHub
- [ ] Dependencies installed: `npm install`
- [ ] Build completed: `npm run build`
- [ ] Environment variables set
- [ ] PM2 configured and running
- [ ] Nginx reverse proxy configured
- [ ] SSL certificate provisioned (Let's Encrypt)

### Backend Deployment

- [ ] Backend starts and listens on correct port
- [ ] Database connects successfully
- [ ] Redis cache connects (if used)
- [ ] No errors in startup logs

### Backend Verification

- [ ] Health check endpoint responds: `GET /health`
- [ ] Authentication endpoint works: `POST /api/auth/wallet/nonce`
- [ ] File upload endpoint works: `POST /api/files/register`
- [ ] Admin endpoints respond correctly
- [ ] API responds with correct CORS headers
- [ ] Rate limiting active
- [ ] Errors return correct HTTP status codes

---

## Post-Deployment (Day 1)

### Frontend Verification

- [ ] SPA routing works (navigate to different pages)
- [ ] Page refresh maintains state
- [ ] Back button works
- [ ] Links to external resources work
- [ ] Images lazy-load correctly
- [ ] Animations performant (no stuttering)
- [ ] Accessibility features work (keyboard navigation, screen readers)

### Backend & API Verification

- [ ] Frontend successfully calls backend API
- [ ] Login flow completes end-to-end
- [ ] User can authenticate via Google OAuth
- [ ] User can authenticate via MetaMask wallet
- [ ] File upload works via web UI
- [ ] File download works via web UI
- [ ] Admin panel accessible and functional
- [ ] Admin requests can be submitted and reviewed

### Blockchain Verification

- [ ] Transactions submit successfully
- [ ] Transactions confirm on-chain
- [ ] Contract state updates correctly
- [ ] Smart contract events emit correctly
- [ ] Audit logs record blockchain interactions

### Database Verification

- [ ] User data persists correctly
- [ ] File metadata stored in database
- [ ] Admin actions logged to audit trail
- [ ] No missing data in records
- [ ] Database backups functioning

### Security Verification

- [ ] SSL/TLS working (green lock in browser)
- [ ] No sensitive data in console logs
- [ ] No secrets exposed in frontend code
- [ ] API auth tokens valid
- [ ] CORS headers correct (no wildcard "*")
- [ ] Rate limiting prevents abuse
- [ ] Invalid requests rejected with proper errors

---

## Post-Deployment (Week 1)

### Monitoring

- [ ] Setup error tracking (Sentry, LogRocket, etc.)
- [ ] Cloudflare Analytics working
- [ ] Backend logs being captured
- [ ] Database query performance monitored
- [ ] Uptime monitoring configured

### Performance

- [ ] Page load time < 3 seconds (Lighthouse)
- [ ] API response time < 500ms (average)
- [ ] No memory leaks observed
- [ ] Database queries optimized
- [ ] Asset delivery cached properly

### User Testing

- [ ] Internal team uses product for 1 week
- [ ] No critical bugs found
- [ ] Performance acceptable under normal load
- [ ] User feedback positive
- [ ] All core features working as designed

---

## Post-Deployment (Ongoing)

### Weekly Checks

- [ ] No increased error rate
- [ ] API response times stable
- [ ] Uptime > 99.9%
- [ ] No security incidents
- [ ] User feedback positive
- [ ] Database size growing as expected

### Monthly Tasks

- [ ] Review and archive logs
- [ ] Rotate API keys (if recommended)
- [ ] Update dependencies (if safe)
- [ ] Backup user data
- [ ] Review access logs for anomalies
- [ ] Update security group rules (if VPS)

### Quarterly Tasks

- [ ] Load testing with increased traffic
- [ ] Disaster recovery drill
- [ ] Security audit
- [ ] Performance optimization review
- [ ] Capacity planning for growth

---

## Rollback Procedure

If critical issues found immediately post-deployment:

### Frontend

1. **Access Cloudflare Dashboard**
2. **Pages > Your Project > Deployments**
3. **Find previous stable deployment**
4. **Click "Rollback to this deployment"**
5. **Verify site reverts within 30 seconds**

### Backend (Cloudflare Workers)

```bash
wrangler rollback --env production
```

### Backend (Traditional Server)

```bash
# Option 1: Restart previous version
pm2 restart blockvault-backend

# Option 2: Revert and rebuild
git checkout previous-stable-commit
npm run build
pm2 restart blockvault-backend
```

---

## Escalation Contacts

Keep this information ready for deployment day:

| Contact | Role | Phone | Email |
|---------|------|-------|-------|
| [Name] | Backend Lead | | |
| [Name] | Frontend Lead | | |
| [Name] | DevOps | | |
| [Name] | Database Admin | | |

---

## Sign-Off

- [ ] Product Owner approves deployment
- [ ] Tech Lead approves deployment
- [ ] QA Lead signs off on testing
- [ ] Operations lead ready for monitoring
- [ ] All team members notified of deployment

**Deployment approved by:** _________________ **Date:** _________________

**Deployed by:** __________________________ **Time:** _________________

**Go-live confirmed by:** _________________ **Time:** _________________

---

## Post-Deployment Success Criteria

✅ Site is live and accessible  
✅ All features working correctly  
✅ No console errors or warnings  
✅ Performance meets targets  
✅ No security issues detected  
✅ Database healthy  
✅ Monitoring active  
✅ Team available for support  

**If all criteria met:** ✅ PRODUCTION DEPLOYMENT SUCCESSFUL
