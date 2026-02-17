# Deployment Guide

## Prerequisites

### Required Software
- **Node.js**: v18+ (LTS recommended)
- **npm**: v9+ or **yarn**: v1.22+
- **MongoDB**: v6+ or **PostgreSQL**: v14+
- **Redis**: v7+
- **MetaMask**: Browser extension
- **Git**: For version control

### Required Accounts (Free Tier Available)
- **Pinata**: IPFS pinning service ([pinata.cloud](https://pinata.cloud))
- **Google Cloud**: OAuth credentials ([console.cloud.google.com](https://console.cloud.google.com))
- **Polygon**: RPC access (free via [polygon-rpc.com](https://polygon-rpc.com))

---

## Local Development Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd sdp
```

### 2. Install Dependencies

#### Frontend
```bash
cd frontend
npm install
```

#### Backend
```bash
cd ../backend
npm install
```

#### Contracts
```bash
cd ../contracts
npm install
```

### 3. Configure Environment Variables

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `.env` and configure:
```env
# Server
PORT=5000
NODE_ENV=development

# Database (choose one)
MONGODB_URI=mongodb://localhost:27017/secure-file-transfer
# OR
# DATABASE_URL=postgresql://user:password@localhost:5432/secure_file_transfer

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=generate-a-strong-random-secret-here
JWT_REFRESH_SECRET=generate-another-strong-secret

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Pinata
PINATA_API_KEY=your-pinata-api-key
PINATA_SECRET_API_KEY=your-pinata-secret-key
PINATA_JWT=your-pinata-jwt

# Blockchain
POLYGON_RPC_URL=https://polygon-rpc.com
CONTRACT_ADDRESS=<deployed-contract-address>
PRIVATE_KEY=<your-wallet-private-key>

# CORS
CORS_ORIGIN=http://localhost:5173
```

#### Frontend (.env)
```bash
cd ../frontend
touch .env
```

Add:
```env
VITE_API_URL=http://localhost:5000/api
VITE_POLYGON_RPC_URL=https://polygon-rpc.com
VITE_POLYGON_CHAIN_ID=137
VITE_CONTRACT_ADDRESS=<deployed-contract-address>
```

### 4. Start Local Services

#### MongoDB
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# OR install locally
# macOS: brew install mongodb-community
# Windows: Download from mongodb.com
# Linux: sudo apt install mongodb
```

#### Redis
```bash
# Using Docker
docker run -d -p 6379:6379 --name redis redis:latest

# OR install locally
# macOS: brew install redis
# Windows: Download from redis.io
# Linux: sudo apt install redis-server
```

### 5. Deploy Smart Contracts

```bash
cd contracts

# Compile contracts
npx hardhat compile

# Deploy to local network (for testing)
npx hardhat node
# In another terminal:
npx hardhat run scripts/deploy.ts --network localhost

# Deploy to Polygon Mumbai (testnet)
npx hardhat run scripts/deploy.ts --network mumbai

# Deploy to Polygon Mainnet (production)
npx hardhat run scripts/deploy.ts --network polygon
```

Copy the deployed contract address to your `.env` files.

### 6. Run the Application

#### Terminal 1: Backend
```bash
cd backend
npm run dev
```

#### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

The application should now be running:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

---

## Production Deployment

### Option 1: Traditional VPS (DigitalOcean, AWS EC2, etc.)

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Redis
sudo apt install -y redis-server
sudo systemctl start redis
sudo systemctl enable redis

# Install Nginx
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

#### 2. Deploy Application
```bash
# Clone repository
git clone <repository-url> /var/www/sdp
cd /var/www/sdp

# Install dependencies
cd backend && npm install --production
cd ../frontend && npm install && npm run build
cd ../contracts && npm install
```

#### 3. Configure PM2
```bash
# Create ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'backend',
    script: 'dist/server.js',
    cwd: '/var/www/sdp/backend',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    }
  }]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

#### 4. Configure Nginx
```bash
sudo nano /etc/nginx/sites-available/sdp
```

Add:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/sdp/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/sdp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 5. SSL Certificate (Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### Option 2: Docker Deployment

#### 1. Create Dockerfiles

**Backend Dockerfile**:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["node", "dist/server.js"]
```

**Frontend Dockerfile**:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 2. Docker Compose
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  redis:
    image: redis:latest
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongodb:27017/secure-file-transfer
      - REDIS_HOST=redis
    depends_on:
      - mongodb
      - redis

  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

Run:
```bash
docker-compose up -d
```

### Option 3: Cloud Platform (Vercel + Railway)

#### Frontend (Vercel)
```bash
cd frontend
npm install -g vercel
vercel login
vercel --prod
```

#### Backend (Railway)
1. Go to [railway.app](https://railway.app)
2. Create new project
3. Add MongoDB and Redis plugins
4. Deploy from GitHub
5. Set environment variables

---

## Post-Deployment Checklist

### Security
- [ ] Change all default secrets and keys
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall (UFW/iptables)
- [ ] Set up fail2ban
- [ ] Enable MongoDB authentication
- [ ] Set Redis password
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Set up monitoring (Sentry, Datadog)

### Blockchain
- [ ] Deploy contracts to mainnet
- [ ] Verify contracts on Polygonscan
- [ ] Fund deployer wallet with MATIC
- [ ] Test all contract functions
- [ ] Set up event monitoring

### IPFS
- [ ] Verify Pinata API keys
- [ ] Test file pinning
- [ ] Set up redundancy (Web3.Storage)
- [ ] Configure CID verification

### Monitoring
- [ ] Set up uptime monitoring (UptimeRobot)
- [ ] Configure error tracking (Sentry)
- [ ] Set up log aggregation (Logtail)
- [ ] Create alerting rules

### Backup
- [ ] Configure MongoDB backups
- [ ] Set up Redis persistence
- [ ] Backup environment variables
- [ ] Document recovery procedures

---

## Troubleshooting

### Backend won't start
```bash
# Check logs
pm2 logs backend

# Check MongoDB connection
mongo --eval "db.adminCommand('ping')"

# Check Redis connection
redis-cli ping
```

### Frontend build fails
```bash
# Clear cache
rm -rf node_modules package-lock.json
npm install

# Check environment variables
cat .env
```

### Smart contract deployment fails
```bash
# Check network connection
npx hardhat run scripts/test-connection.ts --network polygon

# Verify wallet has MATIC
# Check gas price
```

### IPFS upload fails
```bash
# Test Pinata connection
curl -X GET "https://api.pinata.cloud/data/testAuthentication" \
  -H "pinata_api_key: YOUR_API_KEY" \
  -H "pinata_secret_api_key: YOUR_SECRET_KEY"
```

---

## Maintenance

### Update Dependencies
```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd frontend
npm update
npm audit fix

# Contracts
cd contracts
npm update
```

### Database Backup
```bash
# MongoDB
mongodump --uri="mongodb://localhost:27017/secure-file-transfer" --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb://localhost:27017/secure-file-transfer" /backup/20260212
```

### Log Rotation
```bash
# Configure logrotate
sudo nano /etc/logrotate.d/sdp
```

Add:
```
/var/log/sdp/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data www-data
    sharedscripts
}
```

---

## Support

For issues and questions:
- GitHub Issues: <repository-url>/issues
- Documentation: <repository-url>/docs
- Email: support@yourdomain.com
