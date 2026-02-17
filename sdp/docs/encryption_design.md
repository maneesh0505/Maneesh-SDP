# Encryption Design Document

## Overview
This document describes the cryptographic architecture of the Decentralized Secure File Transfer Platform. The system implements end-to-end encryption (E2E) ensuring that files are encrypted client-side before upload and decrypted client-side after download. The server and IPFS storage never have access to plaintext data or encryption keys.

## Cryptographic Primitives

### Symmetric Encryption
- **Algorithm**: AES-256-GCM (Galois/Counter Mode)
- **Key Size**: 256 bits (32 bytes)
- **IV/Nonce**: 96 bits (12 bytes), unique per chunk
- **Authentication Tag**: 128 bits (16 bytes)
- **Rationale**: AES-GCM provides both confidentiality and authenticity, preventing tampering

### Key Derivation
- **Algorithm**: HKDF (HMAC-based Key Derivation Function)
- **Hash Function**: SHA-256
- **Usage**: Derive chunk-specific keys from master file key
- **Rationale**: Ensures each chunk uses a unique derived key

### Asymmetric Encryption (Key Wrapping)
- **Primary**: X25519 (Elliptic Curve Diffie-Hellman)
- **Fallback**: RSA-4096 with OAEP padding
- **Usage**: Encrypt the AES symmetric key for each authorized receiver
- **Rationale**: X25519 provides modern, efficient key exchange; RSA provides compatibility

### Hashing
- **Algorithm**: SHA-256
- **Usage**: 
  - Email hashing for privacy
  - Policy hash generation
  - File integrity verification
- **Rationale**: Industry standard, collision-resistant

## Encryption Pipeline

### Upload Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. File Selection (Client)                                  │
│    - User selects file via drag-and-drop or file picker     │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Key Generation (Client - WebCrypto)                      │
│    - Generate random 256-bit AES key                        │
│    - masterKey = crypto.getRandomValues(new Uint8Array(32)) │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. File Chunking (Client)                                   │
│    - Split file into 1MB chunks                             │
│    - chunks = splitFile(file, 1024 * 1024)                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Chunk Encryption (Client - WebCrypto)                    │
│    For each chunk:                                           │
│    - Derive chunk key: chunkKey = HKDF(masterKey, chunkIdx) │
│    - Generate unique IV: iv = crypto.getRandomValues(12)    │
│    - Encrypt: encChunk = AES-GCM(chunkKey, iv, chunk)       │
│    - Store: {encChunk, iv, authTag}                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Key Wrapping (Client)                                    │
│    For each receiver:                                        │
│    - Get receiver's public key (X25519 or RSA)              │
│    - Wrap master key: wrappedKey = encrypt(pubKey, master)  │
│    - Store mapping: {receiverAddr: wrappedKey}              │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. IPFS Upload (Client → Pinata)                            │
│    - Upload encrypted chunks to IPFS                         │
│    - Receive CID for each chunk                             │
│    - Store chunk manifest: [{cid, iv, chunkIdx}]            │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. Metadata Storage (Client → Backend → Blockchain)         │
│    - Generate policy hash                                    │
│    - Call smart contract: registerFile(cid, hash, ...)      │
│    - Store off-chain: {wrappedKeys, chunkManifest}          │
└─────────────────────────────────────────────────────────────┘
```

### Download Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Access Request (Client → Backend)                        │
│    - Receiver authenticates (wallet signature or OAuth)     │
│    - Request access token for fileId                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Policy Verification (Backend → Blockchain)               │
│    - Call: verifyAccess(fileId, receiverAddr)               │
│    - Check: expiry, maxAccess, revoked status               │
│    - Verify receiver is authorized                          │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Token Issuance (Backend)                                 │
│    If access granted:                                        │
│    - Issue short-lived JWT (5 min expiry)                   │
│    - Include: {fileId, receiverAddr, wrappedKey}            │
│    - Return token to client                                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Chunk Retrieval (Client → IPFS)                          │
│    - Fetch chunk manifest from backend                       │
│    - Download encrypted chunks from IPFS using CIDs          │
│    - Verify chunk integrity (hash check)                     │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Key Unwrapping (Client - WebCrypto)                      │
│    - Get receiver's private key (from wallet or keystore)   │
│    - Unwrap: masterKey = decrypt(privKey, wrappedKey)       │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 6. Chunk Decryption (Client - WebCrypto)                    │
│    For each encrypted chunk:                                 │
│    - Derive chunk key: chunkKey = HKDF(masterKey, chunkIdx) │
│    - Decrypt: chunk = AES-GCM-decrypt(chunkKey, iv, enc)    │
│    - Verify authentication tag                              │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 7. File Reconstruction (Client)                             │
│    - Concatenate decrypted chunks in order                   │
│    - Create Blob and trigger download                        │
│    - Clear sensitive data from memory                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 8. Access Logging (Backend → Blockchain)                    │
│    - Call: recordAccess(fileId, receiverAddr)               │
│    - Increment usedAccess counter                           │
│    - Emit AccessGranted event                               │
└─────────────────────────────────────────────────────────────┘
```

## Key Management

### Client-Side Key Storage
- **Wallet-based**: Keys derived from wallet signatures (deterministic)
- **Email-based**: Keys stored encrypted in browser IndexedDB
- **Session**: Keys cleared on logout or session expiry

### Server-Side (Backend)
- **Wrapped Keys Only**: Server stores only encrypted (wrapped) keys
- **No Plaintext**: Server never has access to master keys or plaintext
- **Access Control**: Wrapped keys released only after policy verification

### Blockchain
- **No Keys Stored**: Blockchain stores only policy hashes and metadata
- **Immutable Logs**: All access events logged on-chain

## Security Properties

### Confidentiality
- ✅ Files encrypted with AES-256-GCM before leaving client
- ✅ IPFS and server never see plaintext
- ✅ Keys wrapped with strong asymmetric encryption

### Integrity
- ✅ GCM mode provides authenticated encryption
- ✅ Chunk hashes verified on download
- ✅ Tampering detected and rejected

### Access Control
- ✅ Smart contract enforces expiry and download limits
- ✅ Only authorized receivers can unwrap keys
- ✅ Revocation immediately prevents new access

### Forward Secrecy
- ✅ Unique keys per file
- ✅ Revoking a file doesn't compromise other files
- ✅ Key rotation supported via re-encryption

### Auditability
- ✅ All access attempts logged on-chain
- ✅ Immutable audit trail
- ✅ Admin can review logs without accessing content

## Threat Model (STRIDE Analysis)

### Spoofing
- **Threat**: Attacker impersonates legitimate receiver
- **Mitigation**: Wallet signature verification, OAuth tokens

### Tampering
- **Threat**: Attacker modifies encrypted chunks
- **Mitigation**: AES-GCM authentication tags, chunk hash verification

### Repudiation
- **Threat**: User denies downloading a file
- **Mitigation**: Blockchain immutable logs, signed access events

### Information Disclosure
- **Threat**: Attacker gains access to plaintext
- **Mitigation**: E2E encryption, no server-side decryption

### Denial of Service
- **Threat**: Attacker floods system with requests
- **Mitigation**: Rate limiting, IPFS redundancy

### Elevation of Privilege
- **Threat**: Receiver gains admin access
- **Mitigation**: Role-based access control, separate admin auth

## Compliance Considerations

### GDPR
- Email hashes (SHA-256) used instead of plaintext emails
- Right to erasure: revoke file access, delete wrapped keys
- Data minimization: only essential metadata stored

### HIPAA (if applicable)
- E2E encryption meets "encryption at rest and in transit"
- Audit logs satisfy accountability requirements
- Access controls enforce minimum necessary principle

## Implementation Libraries

### Browser (Frontend)
```javascript
// WebCrypto API (built-in)
crypto.subtle.encrypt()
crypto.subtle.decrypt()
crypto.subtle.deriveKey()
crypto.getRandomValues()
```

### Node.js (Backend)
```javascript
// Node.js crypto module
const crypto = require('crypto');
crypto.createCipheriv('aes-256-gcm', key, iv);
crypto.createDecipheriv('aes-256-gcm', key, iv);
crypto.hkdf('sha256', masterKey, salt, info, 32);
```

### Optional Enhancement
```javascript
// libsodium (for advanced features)
const sodium = require('libsodium-wrappers');
// Sealed boxes, secret streams
```

## Performance Considerations

### Chunking
- **Chunk Size**: 1MB (balance between memory and parallelization)
- **Parallel Upload**: Up to 4 chunks uploaded concurrently
- **Streaming**: Large files processed in streaming mode

### Key Derivation
- **HKDF**: Fast, deterministic, no rainbow table attacks
- **Caching**: Derived chunk keys cached during session

### Browser Limits
- **Memory**: Avoid loading entire file into memory
- **IndexedDB**: Store large encrypted chunks temporarily
- **Web Workers**: Offload encryption to background threads

## Future Enhancements

1. **Proxy Re-Encryption (PRE)**
   - Allow sender to revoke and re-encrypt without re-uploading
   - Use threshold cryptography for key splitting

2. **Zero-Knowledge Proofs**
   - Prove access rights without revealing identity
   - zk-SNARKs for privacy-preserving verification

3. **Homomorphic Encryption**
   - Enable computation on encrypted data
   - Virus scanning without decryption

4. **Post-Quantum Cryptography**
   - Migrate to quantum-resistant algorithms (CRYSTALS-Kyber)
   - Hybrid approach during transition
