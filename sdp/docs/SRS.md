# Software Requirements Specification (SRS)

## 1. Introduction
This document outlines the software requirements for the Decentralized Secure File Transfer Platform, a production-grade application leveraging blockchain and cryptography for privacy-preserving file sharing.

### 1.1 Purpose
The system aims to provide a secure alternative to existing file-sharing services by ensuring end-to-end encryption (E2E), decentralized storage (IPFS), and immutable access logs (blockchain).

### 1.2 Scope
- **File Encryption**: Strong client-side encryption before upload.
- **Storage**: Decentralized storage via IPFS (Pinata).
- **Access Control**: Role-based access (Sender, Receiver, Admin) enforced on-chain and off-chain.
- **Auditing**: Comprehensive logs for admin review.
- **Frontend**: Modern, responsive UI with advanced animations.

## 2. Overall Description
### 2.1 Product Perspective
A web-based application consisting of a React frontend, Node.js backend, and Solidity smart contracts deployed on Polygon.

### 2.2 User Requirements
- **Sender**: Upload files, set access policies, revoke access.
- **Receiver**: Download files securely after authentication.
- **Admin**: Monitor system health, view audit logs, freeze users.

### 2.3 Assumptions and Dependencies
- Users have a Web3 wallet (MetaMask) or Gmail account.
- IPFS gateways (Pinata) are operational.
- Polygon network is accessible.

## 3. Specific Requirements
### 3.1 Authentication
- **Methods**: Wallet (MetaMask), Gmail (OAuth).
- **Roles**: Sender, Receiver, Admin.
- **Security**: Nonce-based login, JWT sessions.

### 3.2 File Upload & Encryption
- **Client-Side**: AES-256-GCM encryption with random keys.
- **Key Management**: Keys encrypted with Proxy Re-Encryption or RSA/X25519.
- **Chunking**: Large files split into encrypted chunks.
- **Storage**: Encrypted chunks pinned to IPFS.

### 3.3 Access Control & smart Contracts
- **Policy**: Stored on-chain (hash).
- **Verification**: Smart contract checks access count, expiry, and revocation status.
- **Token**: Backend issues short-lived JWT for download access.

### 3.4 Decryption & Download
- **Authentication**: Receiver proves identity.
- **Retrieval**: Encrypted chunks fetched from IPFS.
- **Decryption**: In-browser using WebCrypto API.
- **Reassembly**: File reconstructed and saved to disk.

### 3.5 Administration
- **Dashboard**: Visual metrics (uploads, downloads, active users).
- **Actions**: Freeze users, revoke files.
- **Logs**: Immutable audit trail.

## 4. Non-Functional Requirements
### 4.1 Security
- **Encryption**: AES-256-GCM, RSA-4096/X25519.
- **Transport**: HTTPS (TLS 1.2+).
- **Input Validation**: Strict sanitization.

### 4.2 Performance
- **Upload**: Efficient chunking and parallel uploads.
- **Download**: streaming decryption for low memory usage.

### 4.3 Reliability
- **Redundancy**: IPFS pinning across multiple nodes.
- **Availability**: 99.9% uptime target.

### 4.4 Usability
- **UI/UX**: Intuitive, accessible (WCAG AA), responsive.
