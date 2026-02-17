# Architecture & Sequence Diagrams

## System Overview
The Decentralized Secure File Transfer Platform consists of a React frontend, a Node.js backend, and a set of Solidity smart contracts deployed on the Polygon blockchain. Files are encrypted client-side using strong cryptographic primitives before being uploaded to IPFS (Pinata) in chunks. Access policies are enforced by the smart contracts and verified by the backend policy engine.

## Sequence Diagrams

### Upload Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant IPFS
    participant Blockchain
    
    User->>Frontend: Select File
    Frontend->>Frontend: Generate AES-256 Key
    Frontend->>Frontend: Chunk & Encrypt File (AES-GCM)
    Frontend->>Frontend: Encrypt AES Key (RSA/PRE)
    Frontend->>IPFS: Upload Encrypted Chunks
    IPFS-->>Frontend: Return CID
    Frontend->>Backend: Request Policy Hash (cid, expiry, maxAccess)
    Backend-->>Frontend: Return Policy Hash + Signature
    Frontend->>Blockchain: Create File Record (cid, hash, verifySignature)
    Blockchain-->>Frontend: Transaction Receipt
    Frontend->>User: Upload Complete
```

### Download Flow
```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Blockchain
    participant IPFS

    User->>Frontend: Request File Download (fileId)
    Frontend->>Backend: Request Access Token (fileId, userAuth)
    Backend->>Blockchain: Verify Policy (expiry, maxAccess, revoked)
    Blockchain-->>Backend: Policy Valid / Invalid
    Backend-->>Backend: Check if policy met (count, time)
    alt Policy Valid
        Backend->>Frontend: Issue Download Token (JWT)
        Frontend->>IPFS: Fetch Encrypted Chunks (using token if gated)
        IPFS-->>Frontend: Return Encrypted Chunks
        Frontend->>Frontend: Decrypt Chunks (AES-GCM) using Wallet/Key
        Frontend->>User: Reassemble & Save File
        Backend->>Blockchain: Increment Access Count (async)
    else Policy Invalid
        Backend-->>Frontend: Access Denied
    end
```

## Component Diagram
```mermaid
graph TD
    subgraph Client
        Browser[Browser (React, WebCrypto)]
        Wallet[MetaMask Wallet]
    end

    subgraph Server
        API[Node.js API (Express/Fastify)]
        Auth[Auth Service (Passport/Custom)]
        Policy[Policy Engine]
        DB[(MongoDB / PostgreSQL)]
        Redis[(Redis Cache)]
    end

    subgraph Infrastructure
        IPFS[Pinata IPFS]
        Polygon[Polygon Smart Contracts]
    end

    Browser <--> API
    Browser <--> Wallet
    Browser <--> IPFS
    API <--> DB
    API <--> Redis
    API <--> Polygon
    API <--> IPFS
```
