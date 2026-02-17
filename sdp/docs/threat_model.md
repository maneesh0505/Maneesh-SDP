# Threat Model (STRIDE Analysis)

## Overview
This document analyzes potential security threats to the Decentralized Secure File Transfer Platform using the STRIDE methodology (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege).

## System Components

### 1. Frontend (React Application)
- User authentication interface
- File encryption/decryption engine
- IPFS interaction
- Wallet integration

### 2. Backend (Node.js API)
- Authentication service
- Policy engine
- Access token issuance
- Audit logging

### 3. Blockchain (Polygon Smart Contracts)
- Access control enforcement
- Immutable event logging
- Policy verification

### 4. Storage (IPFS/Pinata)
- Encrypted file chunks
- Content addressing

## STRIDE Analysis

### S - Spoofing Identity

#### Threat 1.1: Wallet Address Spoofing
**Description**: Attacker attempts to impersonate a legitimate user by forging wallet signatures.

**Impact**: HIGH - Unauthorized file access

**Mitigations**:
- ✅ Cryptographic signature verification (ECDSA)
- ✅ Nonce-based authentication (prevents replay)
- ✅ Short-lived session tokens (5-minute expiry)
- ✅ Challenge-response protocol

**Residual Risk**: LOW

#### Threat 1.2: Email OAuth Token Theft
**Description**: Attacker steals OAuth tokens to impersonate Gmail users.

**Impact**: HIGH - Account takeover

**Mitigations**:
- ✅ HTTPS-only communication
- ✅ Secure cookie flags (HttpOnly, Secure, SameSite)
- ✅ Token rotation on each request
- ✅ IP address binding (optional)
- ✅ Device fingerprinting

**Residual Risk**: MEDIUM

#### Threat 1.3: Admin Impersonation
**Description**: Attacker gains admin access through credential theft.

**Impact**: CRITICAL - System-wide compromise

**Mitigations**:
- ✅ 2FA/TOTP required for admin login
- ✅ WebAuthn hardware key support
- ✅ Separate admin authentication flow
- ✅ Admin action audit logging
- ✅ IP whitelist for admin access (optional)

**Residual Risk**: LOW

---

### T - Tampering

#### Threat 2.1: Encrypted File Modification
**Description**: Attacker modifies encrypted chunks on IPFS.

**Impact**: HIGH - Data integrity compromise

**Mitigations**:
- ✅ AES-GCM authenticated encryption (detects tampering)
- ✅ IPFS content addressing (CID changes if content modified)
- ✅ Chunk hash verification on download
- ✅ Authentication tag validation

**Residual Risk**: VERY LOW

#### Threat 2.2: Smart Contract Manipulation
**Description**: Attacker attempts to modify access policies on-chain.

**Impact**: CRITICAL - Access control bypass

**Mitigations**:
- ✅ Immutable blockchain storage
- ✅ Sender-only revocation (require msg.sender == file.sender)
- ✅ OpenZeppelin audited contracts
- ✅ Slither static analysis
- ✅ Comprehensive unit tests

**Residual Risk**: VERY LOW

#### Threat 2.3: Man-in-the-Middle (MITM)
**Description**: Attacker intercepts and modifies traffic between client and server.

**Impact**: HIGH - Data interception

**Mitigations**:
- ✅ HTTPS/TLS 1.3 enforced
- ✅ HSTS headers
- ✅ Certificate pinning (optional)
- ✅ End-to-end encryption (server never sees plaintext)

**Residual Risk**: LOW

---

### R - Repudiation

#### Threat 3.1: User Denies File Upload
**Description**: Sender claims they never uploaded a file.

**Impact**: MEDIUM - Dispute resolution difficulty

**Mitigations**:
- ✅ Blockchain immutable logs (FileUploaded event)
- ✅ Wallet signature on upload transaction
- ✅ Timestamp recorded on-chain
- ✅ IPFS CID as proof of content

**Residual Risk**: VERY LOW

#### Threat 3.2: User Denies File Download
**Description**: Receiver claims they never accessed a file.

**Impact**: MEDIUM - Audit trail gaps

**Mitigations**:
- ✅ AccessGranted event on blockchain
- ✅ Off-chain detailed logs (IP, timestamp, user agent)
- ✅ JWT token issuance logged
- ✅ Download count incremented on-chain

**Residual Risk**: VERY LOW

#### Threat 3.3: Admin Denies Revocation
**Description**: Admin claims they didn't revoke a file.

**Impact**: HIGH - Accountability loss

**Mitigations**:
- ✅ Admin action logging (who, what, when)
- ✅ FileRevoked event with admin address
- ✅ Audit trail export (CSV/JSON)
- ✅ Immutable blockchain records

**Residual Risk**: VERY LOW

---

### I - Information Disclosure

#### Threat 4.1: Plaintext File Exposure
**Description**: Server or IPFS gateway gains access to unencrypted files.

**Impact**: CRITICAL - Privacy breach

**Mitigations**:
- ✅ Client-side encryption (AES-256-GCM)
- ✅ Server never receives plaintext
- ✅ IPFS stores only encrypted chunks
- ✅ Keys never leave client (except wrapped)

**Residual Risk**: VERY LOW

#### Threat 4.2: Encryption Key Leakage
**Description**: Master keys or wrapped keys are exposed.

**Impact**: CRITICAL - File decryption possible

**Mitigations**:
- ✅ Keys stored only in memory (cleared on logout)
- ✅ Wrapped keys encrypted with receiver's public key
- ✅ No key logging or persistence
- ✅ Secure key derivation (HKDF)

**Residual Risk**: LOW

#### Threat 4.3: Metadata Leakage
**Description**: File metadata (size, name, sender) exposed.

**Impact**: MEDIUM - Privacy reduction

**Mitigations**:
- ✅ Email hashed (SHA-256) before storage
- ✅ Minimal on-chain metadata (only CID, policy hash)
- ✅ Off-chain metadata access-controlled
- ⚠️ File size visible on IPFS (acceptable trade-off)

**Residual Risk**: MEDIUM

#### Threat 4.4: Side-Channel Attacks
**Description**: Timing attacks reveal encryption keys.

**Impact**: HIGH - Cryptographic compromise

**Mitigations**:
- ✅ Constant-time cryptographic operations (WebCrypto)
- ✅ No key-dependent branching
- ✅ Rate limiting prevents timing analysis
- ⚠️ Browser-based crypto (limited control)

**Residual Risk**: MEDIUM

---

### D - Denial of Service

#### Threat 5.1: API Rate Limiting Bypass
**Description**: Attacker floods backend with requests.

**Impact**: HIGH - Service unavailability

**Mitigations**:
- ✅ Redis-based rate limiting (per IP, per user)
- ✅ Exponential backoff on failures
- ✅ CAPTCHA on repeated failures
- ✅ DDoS protection (Cloudflare/similar)

**Residual Risk**: MEDIUM

#### Threat 5.2: IPFS Pinning Failure
**Description**: Files unpinned, causing download failures.

**Impact**: HIGH - Data unavailability

**Mitigations**:
- ✅ Multi-pin redundancy (Pinata + Web3.Storage)
- ✅ Automatic re-pin on failure detection
- ✅ CID integrity checks
- ✅ Monitoring and alerts

**Residual Risk**: LOW

#### Threat 5.3: Blockchain Congestion
**Description**: High gas fees prevent access logging.

**Impact**: MEDIUM - Audit trail gaps

**Mitigations**:
- ✅ Layer-2 usage (Polygon - low fees)
- ✅ Meta-transactions (gasless for users)
- ✅ Off-chain logging as backup
- ✅ Batch transaction processing

**Residual Risk**: LOW

#### Threat 5.4: Client-Side Resource Exhaustion
**Description**: Large file encryption crashes browser.

**Impact**: MEDIUM - User experience degradation

**Mitigations**:
- ✅ Chunked encryption (1MB chunks)
- ✅ Streaming processing (no full file in memory)
- ✅ Web Workers for background processing
- ✅ File size limits (configurable)

**Residual Risk**: LOW

---

### E - Elevation of Privilege

#### Threat 6.1: Receiver Gains Sender Privileges
**Description**: Receiver modifies or revokes files they don't own.

**Impact**: HIGH - Unauthorized control

**Mitigations**:
- ✅ Smart contract access control (require msg.sender == file.sender)
- ✅ Role-based permissions (Sender/Receiver/Admin)
- ✅ Backend policy verification
- ✅ Immutable ownership records

**Residual Risk**: VERY LOW

#### Threat 6.2: User Gains Admin Access
**Description**: Regular user escalates to admin privileges.

**Impact**: CRITICAL - System compromise

**Mitigations**:
- ✅ Separate admin authentication
- ✅ Admin role stored in secure database
- ✅ 2FA required for admin actions
- ✅ No client-side role determination
- ✅ Admin actions logged and auditable

**Residual Risk**: VERY LOW

#### Threat 6.3: Smart Contract Exploit
**Description**: Vulnerability in contract allows unauthorized access.

**Impact**: CRITICAL - Access control bypass

**Mitigations**:
- ✅ OpenZeppelin battle-tested libraries
- ✅ Reentrancy guards (ReentrancyGuard)
- ✅ Slither static analysis
- ✅ Comprehensive unit tests
- ✅ Bug bounty program (future)

**Residual Risk**: LOW

#### Threat 6.4: SQL/NoSQL Injection
**Description**: Attacker injects malicious queries.

**Impact**: HIGH - Database compromise

**Mitigations**:
- ✅ Parameterized queries (MongoDB/PostgreSQL)
- ✅ Input validation and sanitization
- ✅ ORM usage (Mongoose/Prisma)
- ✅ Least privilege database accounts

**Residual Risk**: LOW

---

## Additional Threats

### Cross-Site Scripting (XSS)
**Impact**: HIGH - Session hijacking

**Mitigations**:
- ✅ React auto-escaping
- ✅ Content Security Policy (CSP) headers
- ✅ No dangerouslySetInnerHTML usage
- ✅ Input sanitization

**Residual Risk**: LOW

### Cross-Site Request Forgery (CSRF)
**Impact**: MEDIUM - Unauthorized actions

**Mitigations**:
- ✅ SameSite cookie attribute
- ✅ CSRF tokens on state-changing requests
- ✅ Origin header validation

**Residual Risk**: LOW

### Dependency Vulnerabilities
**Impact**: VARIES - Supply chain attacks

**Mitigations**:
- ✅ npm audit on every build
- ✅ Dependabot alerts
- ✅ Lock files (package-lock.json)
- ✅ Minimal dependency usage

**Residual Risk**: MEDIUM

---

## Risk Summary

| Threat Category | Overall Risk | Priority |
|----------------|--------------|----------|
| Spoofing | LOW | HIGH |
| Tampering | VERY LOW | MEDIUM |
| Repudiation | VERY LOW | LOW |
| Information Disclosure | LOW-MEDIUM | CRITICAL |
| Denial of Service | LOW-MEDIUM | MEDIUM |
| Elevation of Privilege | LOW | HIGH |

---

## Recommendations

### Immediate Actions
1. ✅ Implement all mitigations marked as critical
2. ✅ Enable 2FA for admin accounts
3. ✅ Deploy rate limiting
4. ✅ Set up monitoring and alerting

### Short-Term (1-3 months)
1. Conduct external security audit
2. Implement bug bounty program
3. Add hardware key support (WebAuthn)
4. Deploy intrusion detection system

### Long-Term (6+ months)
1. Migrate to post-quantum cryptography
2. Implement zero-knowledge proofs for privacy
3. Add homomorphic encryption for virus scanning
4. Conduct penetration testing

---

## Incident Response Plan

### Detection
- Automated monitoring (Sentry, Datadog)
- Blockchain event monitoring
- Anomaly detection (unusual access patterns)

### Response
1. Isolate affected components
2. Revoke compromised access tokens
3. Freeze affected user accounts
4. Notify impacted users (GDPR compliance)

### Recovery
1. Restore from backups (if needed)
2. Patch vulnerabilities
3. Conduct post-mortem analysis
4. Update threat model

### Prevention
1. Apply lessons learned
2. Update security policies
3. Enhance monitoring
4. Conduct security training
