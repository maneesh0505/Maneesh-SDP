# Decentralized Secure File Transfer Platform

## Project Overview
This project aims to build a production-grade, decentralized secure file transfer platform that leverages blockchain (Polygon), IPFS (Pinata), and client-side encryption (AES-256-GCM + HKDF) to provide end-to-end encrypted file sharing. The system supports wallet and Gmail login, role-based access control, and a polished, animated frontend.

## Features
- **End-to-End Encryption**: Client-side encryption ensures the server never sees plaintext files.
- **Decentralized Storage**: Files are stored on IPFS (Pinata) for redundancy and censorship resistance.
- **Smart Contract Access Control**: Access policies are enforced on-chain via Solidity smart contracts.
- **Role-Based Access**: Sender, Receiver, and Admin roles with strict permissions.
- **User-Friendly Interface**: Modern, animated frontend built with React, TailwindCSS, and Framer Motion.
- **Audit Logging**: Comprehensive logging of all file access and admin actions.

## Tech Stack
- **Frontend**: React, TypeScript, Vite, TailwindCSS, Framer Motion
- **Backend**: Node.js, TypeScript, Express, MongoDB, Redis
- **Blockchain**: Solidity, Hardhat, Polygon
- **Storage**: IPFS (Pinata)
- **Encryption**: WebCrypto API, Node.js crypto, OpenSSL

## Getting Started
See the [Deployment Guide](docs/deployment_guide.md) for instructions on how to run the project locally.

## Documentation
- [Software Requirements Specification (SRS)](docs/SRS.md)
- [Architecture Diagrams](docs/architecture_diagram.md)
- [Encryption Design](docs/encryption_design.md)
- [Threat Model](docs/threat_model.md)
- [Admin Operations Manual](docs/admin_manual.md)
