# BlockVault Production Deployment Guide

This guide provides step-by-step instructions to deploy BlockVault on Cloudflare Pages (frontend) and backend options.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Cloudflare Edge                          │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Cloudflare Pages (Frontend)                          │  │
│  │  - SPA hosting with auto-deployment                   │  │
│  │  - Cache static assets (index-*.js, index-*.css)      │  │
│  │  - SPA routing via _redirects                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                           ↓ (API calls)                      │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Cloudflare Workers or Your Backend                   │  │
│  │  Option A: Workers (serverless)                       │  │
│  │  Option B: Traditional VPS/Cloud (Express.js)         │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
         ↓
┌─────────────────────────────────────────────────────────────┐
│              External Services (via Backend)                │
│  - MongoDB Atlas                                            │
│  - Redis Cloud                                              │
│  - Pinata IPFS                                              │
│  - Polygon RPC (Alchemy)                                    │
│  - Google OAuth                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Part 1: Frontend Deployment (Cloudflare Pages)

### Prerequisites
- GitHub account with repository access
- Cloudflare account (Free tier works)
- Project pushed to GitHub (public or private)

### Step 1: Connect GitHub to Cloudflare Pages

1. **Go to Cloudflare Dashboard:**
   - https://dash.cloudflare.com

2. **Navigate to Pages:**
   - Left sidebar > Pages

3. **Create a new project:**
   - Click "Create a project"
   - Select "Connect to Git"
   - Authorize Cloudflare to access your GitHub account
   - Select your BlockVault repository

### Step 2: Configure Build Settings

1. **Project name:**
   - `blockvault-frontend` (or your preferred name)

2. **Production branch:**
   - `main` (or your default branch)

3. **Build command:**
   ```
   npm install && npm run build
   ```

4. **Build output directory:**
   ```
   dist
   ```

5. **Root directory (if using monorepo):**
   ```
   sdp/frontend
   ```

6. **Environment variables:**
   - Add `VITE_API_URL`, `VITE_POLYGON_RPC_URL`, `VITE_CONTRACT_ADDRESS`
   - See ENVIRONMENT_CONFIG.md for values

### Step 3: Deploy

1. **Click "Save and Deploy"**
   - Cloudflare automatically builds and deploys from git
   - Watch deployment progress in the dashboard

2. **Once deployed:**
   - Your site is live at: `https://[project-name].pages.dev`
   - Preview deployments are created for every pull request

### Step 4: Custom Domain (Optional)

1. **Add a custom domain:**
   - Pages > Your Project > Custom domain
   - Enter your domain (e.g., `blockvault.com`)
   - Cloudflare will guide DNS setup

### Step 5: SSL/TLS (Automatic)

- Cloudflare automatically provides free SSL/TLS certificates
- HTTPS is enabled by default
- Certificate renews automatically

### Continuous Deployment

- **Automatic:** Every push to `main` triggers a new deployment
- **Preview:** Every PR creates a preview deployment
- **Rollback:** Use previous deployment history in dashboard

---

## Part 2: Backend Deployment Options

### Option A: Cloudflare Workers (Recommended for Serverless)

**Advantages:**
- Zero cold starts
- Global edge network
- No server management
- Free tier: 100,000 requests/day

**Disadvantages:**
- Limited to Node.js compatible APIs
- May require code refactoring

#### Setup Instructions

1. **Install Wrangler CLI:**
   ```bash
   npm install -g wrangler
   ```

2. **Authenticate with Cloudflare:**
   ```bash
   wrangler login
   ```

3. **Navigate to backend:**
   ```bash
   cd sdp/backend
   ```

4. **Deploy development environment:**
   ```bash
   wrangler deploy --env development
   ```

5. **Set secrets:**
   ```bash
   wrangler secret put MONGODB_URI
   wrangler secret put JWT_SECRET
   wrangler secret put GOOGLE_CLIENT_SECRET
   # ... (repeat for all sensitive variables)
   ```

6. **Deploy to production:**
   ```bash
   wrangler deploy --env production
   ```

#### Local Development with Workers

```bash
# Start local development server
wrangler dev

# Your backend runs at http://127.0.0.1:8787
# Update frontend VITE_API_URL=http://127.0.0.1:8787
```

---

### Option B: Traditional Backend Deployment

If you prefer not to use Cloudflare Workers, deploy on traditional platforms:

#### Heroku / Railway / Render (Quick Setup)

1. **Prepare for deployment:**
   ```bash
   cd sdp/backend
   npm install
   npm run build
   ```

2. **Add Procfile (for Heroku):**
   ```
   web: node dist/server.js
   ```

3. **Set environment variables on platform**
   - Use platform's dashboard or CLI
   - See ENVIRONMENT_CONFIG.md for all required variables

4. **Deploy:**
   - Heroku: `git push heroku main`
   - Railway/Render: Connect GitHub and auto-deploy on push

#### DigitalOcean / AWS / GCP (VPS)

1. **Provision a server:**
   - Ubuntu 22.04 LTS recommended
   - 2GB+ RAM, 30GB+ storage

2. **Setup Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. **Clone and setup:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/blockvault.git
   cd blockvault/sdp/backend
   npm install
   npm run build
   ```

4. **Set environment variables:**
   ```bash
   cp .env.example .env
   nano .env  # Edit with actual values
   ```

5. **Run with PM2 (process manager):**
   ```bash
   npm install -g pm2
   pm2 start dist/server.js --name "blockvault-backend"
   pm2 startup
   pm2 save
   ```

6. **Setup Nginx reverse proxy:**
   ```bash
   sudo apt-get install -y nginx
   sudo nano /etc/nginx/sites-available/blockvault
   ```

   Add:
   ```nginx
   server {
       listen 80;
       server_name api.blockvault.com;

       location / {
           proxy_pass http://127.0.0.1:5000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

7. **Enable SSL with Let's Encrypt:**
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d api.blockvault.com
   ```

---

## Part 3: Connect Frontend to Backend

### Development (Local)

1. **Frontend:** Update `.env.local`
   ```
   VITE_API_URL=http://localhost:5000
   ```

2. **Backend:** Start server
   ```bash
   cd sdp/backend
   npm run dev
   ```

3. **Frontend:** Start dev server
   ```bash
   cd sdp/frontend
   npm run dev
   ```

### Production (Cloudflare Pages + Backend)

1. **Get your backend URL:**
   - Cloudflare Workers: `https://blockvault-backend.workers.dev`
   - Heroku/Railway: `https://blockvault-api.herokuapp.com`
   - Custom domain: `https://api.blockvault.com`

2. **Update frontend in Cloudflare Dashboard:**
   - Pages > Settings > Environment Variables (Production)
   - Set `VITE_API_URL=https://your-backend-url`

3. **Redeploy frontend:**
   - Push to main branch, or manually rerun build in Cloudflare

---

## Part 4: CI/CD Pipeline

### Automatic Deployment Flow

```
┌──────────────────┐
│  Developer       │
│  git push main   │
└────────┬─────────┘
         │
         ↓
┌──────────────────────────────────┐
│  GitHub                          │
│  - Run tests (if configured)     │
│  - Run lint checks               │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│  Cloudflare Pages                │
│  - Build: npm run build          │
│  - Deploy to edge network        │
│  - Create preview + production   │
└──────────────────────────────────┘
```

### Manual CI/CD Setup (GitHub Actions)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy BlockVault

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
        working-directory: sdp/frontend
      
      - name: Run lint
        run: npm run lint
        working-directory: sdp/frontend
      
      - name: Build
        run: npm run build
        working-directory: sdp/frontend
      
      - name: Deploy to Cloudflare Pages
        uses: cloudflare/pages-action@v1
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          projectName: blockvault-frontend
          directory: sdp/frontend/dist
          branch: main

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
        working-directory: sdp/backend
      
      - name: Run build
        run: npm run build
        working-directory: sdp/backend
      
      - name: Deploy to Cloudflare Workers
        if: github.ref == 'refs/heads/main'
        run: |
          npm install -g wrangler
          wrangler deploy --env production
        working-directory: sdp/backend
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
```

---

## Part 5: Monitoring & Logging

### Cloudflare Pages Analytics

- Dashboard > Pages > Your Project > Analytics
- View page views, errors, caching metrics

### Backend Logging

1. **Console logs (development):**
   ```bash
   npm run dev  # See logs in terminal
   ```

2. **Cloudflare Workers logs:**
   ```bash
   wrangler tail --env production
   ```

3. **VPS/Server logs (PM2):**
   ```bash
   pm2 logs blockvault-backend
   pm2 logs blockvault-backend --err  # errors only
   ```

### Error Monitoring (Optional)

Integrate Sentry for error tracking:
- https://sentry.io
- Add to frontend and backend for detailed error reports

---

## Part 6: Production Verification Checklist

Before going live, verify:

- [ ] Frontend loads on Cloudflare Pages domain
- [ ] All environment variables are set correctly
- [ ] API calls work (check Network tab in DevTools)
- [ ] User authentication works (login flow)
- [ ] File upload/download functions work
- [ ] Blockchain transactions execute
- [ ] SPA routing works (refresh on different routes)
- [ ] HTTPS is enabled (check browser address bar)
- [ ] Performance acceptable (< 2s page load)
- [ ] No console errors in production
- [ ] Mobile responsiveness working
- [ ] Admin dashboard accessible
- [ ] Rate limiting active (if configured)

---

## Part 7: Rollback Strategy

### If something breaks in production:

#### Cloudflare Pages Rollback

1. **Dashboard > Pages > Your Project > Deployments**
2. Find the previous stable deployment
3. Click "Rollback to this deployment"
4. Site reverts to previous version within seconds

#### Backend Rollback

**Cloudflare Workers:**
```bash
wrangler rollback --env production
```

**VPS/PM2:**
```bash
pm2 restart blockvault-backend
# Or if major failure:
git checkout previous-stable-commit
npm run build
pm2 restart blockvault-backend
```

---

## Part 8: Troubleshooting

### Frontend shows "Cannot find module" errors

**Solution:**
- Check that all dependencies are installed on Cloudflare Pages
- Verify build command is correct: `npm install && npm run build`

### API calls return 404 or CORS errors

**Solution:**
- Check `VITE_API_URL` in environment variables
- Ensure backend is accepting CORS from your Pages URL
- Check backend logs: `wrangler tail --env production`

### Blockchain transactions fail

**Solution:**
- Verify `VITE_POLYGON_RPC_URL` is correct and reachable
- Check that RPC provider has not rate-limited you
- Verify contract address is deployed on the network

### Database connections failing

**Solution:**
- Check `MONGODB_URI` or `DATABASE_URL` is correct
- Verify database is accessible from your deployment environment
- Check firewall rules (whitelist Cloudflare Workers IP ranges if needed)

---

## Contact & Support

- GitHub Issues: https://github.com/YOUR_USERNAME/blockvault/issues
- Cloudflare Docs: https://developers.cloudflare.com/pages/
- Wrangler Docs: https://developers.cloudflare.com/workers/cli-wrangler/
