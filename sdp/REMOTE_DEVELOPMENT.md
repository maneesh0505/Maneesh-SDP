# VS Code Remote Tunnels & Cloudflare Zero Trust Guide

This guide explains how to use VS Code Remote Tunnels to develop BlockVault remotely, and optionally expose your local development environment via Cloudflare Zero Trust.

---

## Part 1: VS Code Remote Tunnels (Easy)

### What is Remote Tunnels?

VS Code Remote Tunnels allow you to:
- Access your development environment from anywhere
- Use the same VS Code experience on any machine
- No port forwarding or complex network setup needed
- Powered by GitHub authentication

### Setup Instructions

#### Step 1: Install VS Code CLI

**macOS / Linux:**
```bash
curl -FsSx https://code-server.dev/install.sh | sh
```

**Windows (PowerShell):**
```powershell
winget install Microsoft.VisualStudioCode
```

#### Step 2: Launch Remote Tunnel in VS Code

1. **Open VS Code**

2. **Open Command Palette:**
   - Mac: `Cmd + Shift + P`
   - Windows/Linux: `Ctrl + Shift + P`

3. **Search for:** `Remote-Tunnels: Connect to Tunnel`

4. **Click:** "Create New Tunnel"

5. **Follow prompts:**
   - Sign in with GitHub
   - Name your tunnel (e.g., `blockvault-dev`)
   - Choose connection type: "This machine"

6. **Tunnel is now active:**
   - You get a URL like: `https://[tunnel-name]--[random].vscode.dev`
   - You can access this from any browser

#### Step 3: Connect from Another Machine

1. **Open vscode.dev:** https://vscode.dev

2. **Click:** "Open Remote Window" (blue icon, bottom-left)

3. **Select:** "Connect to Tunnel"

4. **Choose your tunnel:** `blockvault-dev`

5. **You're in!**
   - Full VS Code experience
   - Access your project files
   - Run terminal commands

### Using Remote Tunnels for Development

```bash
# From your tunnel (vscode.dev):

# Terminal 1: Start frontend dev server
cd sdp/frontend
npm run dev

# Terminal 2: Start backend dev server
cd sdp/backend
npm run dev

# Your project is accessible from anywhere at:
# Frontend: http://localhost:5173 (via tunnel)
# Backend: http://localhost:5000 (via tunnel)
```

### Remote Tunnels Benefits

✅ **Secure:** Encrypted connection via GitHub  
✅ **No firewall config:** No port forwarding needed  
✅ **Access anywhere:** Even on mobile (via browser)  
✅ **Free:** Bundled with VS Code  
✅ **Native experience:** Full IDE + terminal  

### Remote Tunnels Limitations

⚠️ **IDE only:** Cannot directly access via URL from other apps  
⚠️ **Tunnel-bound:** Cannot expose app to public internet  
⚠️ **GitHub required:** Must have GitHub account  

---

## Part 2: Cloudflare Zero Trust (Advanced Exposure)

### What is Zero Trust?

Cloudflare Zero Trust (formerly Argo Tunnel) allows you to:
- **Expose local apps to the internet securely**
- **No port forwarding required**
- **Enforce authentication before access**
- **Monitor all access**
- **Free tier available**

### When to Use Zero Trust

Use Zero Trust if you need to:
- Share your local dev environment with team members
- Expose local APIs for testing
- Run webhooks that need real URLs
- Integrate with third-party services (Google OAuth, Pinata, etc.)

### Setup Instructions

#### Prerequisites

1. Cloudflare account (Free tier works)
2. Domain pointed to Cloudflare DNS
3. `cloudflared` CLI installed

#### Step 1: Install Cloudflared CLI

**macOS:**
```bash
brew install cloudflare/cloudflare/cloudflared
```

**Linux:**
```bash
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x cloudflared-linux-amd64
sudo mv cloudflared-linux-amd64 /usr/local/bin/cloudflared
```

**Windows:**
```powershell
choco install cloudflare-warp
# or
scoop install cloudflare
```

#### Step 2: Authenticate Cloudflared

```bash
cloudflared tunnel login
```

This will:
1. Open a browser
2. Ask you to authorize Cloudflare
3. Save credentials locally

#### Step 3: Create Tunnel for Frontend

```bash
# Create tunnel named 'blockvault-frontend'
cloudflared tunnel create blockvault-frontend

# Expected output:
# Tunnel credentials written to:
# ~/.cloudflared/[tunnel-id].json
# Created tunnel blockvault-frontend with id [tunnel-id]
```

#### Step 4: Create Tunnel Config

Create file `~/.cloudflared/config.yml`:

```yaml
tunnel: blockvault-frontend
credentials-file: /[path-to-home]/.cloudflared/[tunnel-id].json

ingress:
  # Frontend: http://blockvault-dev.example.com
  - hostname: blockvault-dev.example.com
    service: http://localhost:5173
    
  # Backend API: http://api-dev.example.com
  - hostname: api-dev.example.com
    service: http://localhost:5000
    
  # Fallback: reject all other requests
  - service: http_status:404
```

#### Step 5: Route DNS

Add DNS records in Cloudflare Dashboard:

```
blockvault-dev.example.com  CNAME  [tunnel-id].cfargotunnel.com
api-dev.example.com         CNAME  [tunnel-id].cfargotunnel.com
```

#### Step 6: Run Tunnel

```bash
# Start tunnel (keeps running)
cloudflared tunnel run blockvault-frontend

# Expected output:
# Registered tunnel connection connID=0
# Route propagating...
# Your tunnel is ready!
```

#### Step 7: Access Your Apps

- Frontend: `https://blockvault-dev.example.com`
- Backend: `https://api-dev.example.com`

### Adding Authentication (Optional but Recommended)

Protect your tunnel with Cloudflare Zero Trust authentication:

#### Step 1: Setup Access

1. **Cloudflare Dashboard > Zero Trust > Access**

2. **Applications > Create Application > Self-hosted**

3. **Fill in details:**
   - Application name: `BlockVault Frontend Dev`
   - Session duration: `12 hours` (or as needed)
   - Application URL: `https://blockvault-dev.example.com`

4. **Setup Policy:**
   - Select: "Allow"
   - Identity providers: "GitHub" (select your org)
   - This restricts access to your GitHub team members

5. **Save and configure**

#### Step 2: Add to Config

Update `~/.cloudflared/config.yml`:

```yaml
tunnel: blockvault-frontend
credentials-file: /[path-to-home]/.cloudflared/[tunnel-id].json

ingress:
  - hostname: blockvault-dev.example.com
    service: http://localhost:5173
  - hostname: api-dev.example.com
    service: http://localhost:5000
  - service: http_status:404
```

Now when accessing the tunnel:
1. User is redirected to Cloudflare authentication
2. Only GitHub-authenticated users can access
3. Access is logged and monitored

### Zero Trust Security Features

✅ **No open ports:** Firewall stays closed  
✅ **Encrypted:** All traffic is TLS encrypted  
✅ **Authentication:** Protect with SSO/GitHub/OIDC  
✅ **Zero-knowledge:** Tunneled traffic never exposed  
✅ **Audit logs:** See who accesses what  

---

## Part 3: Comparison

| Feature | Remote Tunnels | Zero Trust Tunnels |
|---------|---|---|
| **Setup time** | 5 minutes | 15 minutes |
| **IDE access** | ✅ Full VS Code | ❌ No |
| **App access** | ✅ Local only | ✅ Internet access |
| **Auth** | GitHub (automatic) | GitHub/OIDC (manual) |
| **URL** | vscode.dev | Your domain |
| **Free tier** | ✅ Yes | ✅ Yes |
| **Best for** | Development | Sharing/Testing |

---

## Part 4: Advanced: Full Team Setup

### Scenario: Team of 3 Developers

**Setup:**
1. **Each developer:**
   - Uses VS Code Remote Tunnels for local development
   - Shares tunnel URL with team lead only if debugging needed

2. **Demo/Testing:**
   - Manager exposes dev frontend via Zero Trust tunnel
   - Stakeholders preview on: `https://blockvault-demo.example.com`
   - Requires GitHub team authentication

3. **Webhooks:**
   - Ngrok or Zero Trust tunnel for Google OAuth callbacks
   - Set `GOOGLE_CALLBACK_URL=https://api-dev.example.com/api/auth/google/callback`

### Environment Variables for Tunnels

**Frontend (.env.local):**
```dotenv
VITE_API_URL=https://api-dev.example.com
VITE_POLYGON_RPC_URL=https://polygon-amoy.g.alchemy.com/v2/[YOUR_KEY]
VITE_CONTRACT_ADDRESS=0x[CONTRACT]
```

**Backend (.env):**
```dotenv
CORS_ORIGIN=https://blockvault-dev.example.com
GOOGLE_CALLBACK_URL=https://api-dev.example.com/api/auth/google/callback
# ... other vars
```

---

## Part 5: Troubleshooting

### "403 Forbidden" when accessing Zero Trust tunnel

**Solution:**
- Check: Cloudflare Dashboard > Zero Trust > Access > Applications
- Verify your GitHub user is in the allowed list
- Clear browser cookies and try again

### Tunnel keeps disconnecting

**Solution:**
```bash
# Check your internet connection
# Restart tunnel:
cloudflared tunnel run blockvault-frontend

# Or run as daemon (macOS/Linux):
sudo cloudflared service install
sudo launchctl start com.cloudflare.cloudflared
```

### "Cannot connect to http://localhost:5173"

**Solution:**
- Ensure frontend dev server is running: `npm run dev`
- Check if port 5173 is correct
- `lsof -i :5173` to verify process

### CORS errors from tunnel

**Solution:**
- Update backend `CORS_ORIGIN` to tunnel URL:
  ```
  CORS_ORIGIN=https://blockvault-dev.example.com
  ```
- Restart backend: `npm run dev`

---

## Part 6: Best Practices

### ✅ DO

- [ ] Use strong authentication on Zero Trust tunnels
- [ ] Close tunnels when not in use
- [ ] Keep `cloudflared` updated
- [ ] Document tunnel URLs in team wiki
- [ ] Rotate access credentials regularly
- [ ] Use separate tunnels for dev/staging/prod

### ❌ DON'T

- [ ] Share tunnel URLs publicly
- [ ] Store credentials in Git
- [ ] Leave tunnels running 24/7
- [ ] Use tunnels for sensitive data without auth
- [ ] Forget to update CORS_ORIGIN
- [ ] Expose production URLs via dev tunnels

---

## Part 7: Production Notes

For production deployment:
- **Do NOT use local tunnels**
- **Deploy on Cloudflare Pages + Workers** (see DEPLOYMENT.md)
- **Use Cloudflare Zero Trust for admin access only** (not user-facing)
- **Enable DDoS protection** (automatic on Cloudflare)
- **Setup WAF rules** for API protection

---

## Quick Reference

### Start Development with Tunnels

```bash
# Terminal 1: VS Code Remote Tunnel (vscode.dev)
# Terminal 2: Frontend
cd sdp/frontend
npm run dev

# Terminal 3: Backend
cd sdp/backend
npm run dev

# Access via:
# VS Code: https://[tunnel-name]--[random].vscode.dev
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

### Start Zero Trust for Demo

```bash
# Terminal 1: Start tunnel
cloudflared tunnel run blockvault-frontend

# Terminal 2: Frontend
cd sdp/frontend
npm run dev

# Terminal 3: Backend
cd sdp/backend
npm run dev

# Provide stakeholders:
https://blockvault-dev.example.com (requires auth)
```

---

## Resources

- [VS Code Remote Tunnels](https://code.visualstudio.com/docs/remote/tunnels)
- [Cloudflare Zero Trust](https://developers.cloudflare.com/cloudflare-one/)
- [Cloudflared Documentation](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
