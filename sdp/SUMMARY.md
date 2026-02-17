# SecureTransfer: Platform Summary

## 🚀 Core Features
- **E2E Encryption**: Files are encrypted in the browser using AES-256-GCM. The server never sees plaintext or master keys.
- **Blockchain Enforcement**: Access policies (expiry, max downloads) are recorded and verified against smart contracts.
- **Decentralized Storage**: Encrypted chunks are pinned to IPFS (Pinata) for redundancy.
- **Multi-Role Flow**: Optimized experience for Senders (policy makers), Receivers (authenticated decryptors), and Admins (system monitors).
- **Premium UX**: Highly responsive, animated interface with dark mode and glassmorphism.

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: TailwindCSS (Custom design system)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Cryptography**: WebCrypto API

### Backend
- **Environment**: Node.js + Express + TypeScript
- **Database**: MongoDB (Identity Mapping & Metadata)
- **Cache**: Redis (Rate limiting & Nonce storage)
- **Auth**: JWT, ethers.js (Signature verification), Passport.js (Google OAuth)
- **Security**: Helmet, CORS, Rate Limiting, OWASP Hardening

### Blockchain & Storage
- **Network**: Polygon (EVM-Compatible L2)
- **Language**: Solidity 0.8.20 (OpenZeppelin)
- **Tools**: Hardhat, Ethers.js
- **IPFS**: Pinata

## 📂 Project Structure
- `/frontend`: React application, components, and crypto utilities.
- `/backend`: Node.js API, controllers, and middleware.
- `/contracts`: Solidity source, tests, and deployment scripts.
- `/docs`: Comprehensive system documentation (SRS, Design, Security).

## 🔒 Security Posture
- **No Plaintext Storage**: Files and master keys are encrypted client-side.
- **STRIDE Threat Modeled**: All components analyzed for Spoofing, Tampering, etc.
- **Signature-Based Auth**: Wallet logins use unique nonces to prevent replay attacks.
- **Short-Lived Tokens**: Access tokens expire in <5 mins to minimize risk.
- **Admin Isolation**: Admins can monitor system health but CANNOT decrypt user files.

## 🏁 Getting Started
Refer to `docs/deployment_guide.md` for local setup and production deployment instructions.
