# WhisperDrop — Account‑less, End‑to‑End Encrypted Sharing

A polished, production-ready PWA for secure file and note sharing via **E2EE magic links**—no accounts required.

## 🚀 Quick Start

```bash
# Clone and setup
git clone https://github.com/yourusername/whisperdrop.git
cd whisperdrop
pnpm install

# Start development
pnpm dev

# Build for production
pnpm build
```

## ✨ Features

- **Zero-knowledge**: Server stores only ciphertext + metadata
- **Keys in URL fragment**: Server never sees encryption keys
- **Modern crypto**: AES-GCM with HKDF-derived nonces
- **PWA ready**: Offline support, background uploads, responsive UI
- **Chunked uploads**: Resumable, streaming downloads
- **WebRTC P2P**: Direct transfer when both peers online
- **Burn-after-read**: Optional one-time access links
- **Password protection**: Argon2id with client-side key derivation

## 🏗️ Architecture

```
[PWA (React/TypeScript)] ← WebCrypto, Workers, WebRTC
    ↓
[API (Fastify/Node)] ← Presigned URLs, Rate limits, Audit
    ↓
[Object Storage (S3/R2)] ← Ciphertext chunks only
```

## 📚 Documentation

- [Architecture Guide](docs/ARCH.md)
- [Security Model](docs/SECURITY.md)
- [Threat Model](docs/THREATMODEL.md)
- [API Reference](docs/API.md)
- [Contributing](docs/CONTRIBUTING.md)

## 🔒 Security

- **End-to-end encryption**: Keys never leave the client
- **Zero-knowledge server**: Cannot decrypt your data
- **Modern cryptography**: AES-256-GCM, HKDF, Argon2id
- **Auditable**: Open source with comprehensive threat model

## 🛠️ Tech Stack

- **Frontend**: React, TypeScript, Vite, PWA
- **Backend**: Fastify, Node.js, TypeScript
- **Crypto**: WebCrypto API, HKDF, AES-GCM
- **Storage**: S3/R2 compatible object storage
- **Infra**: Terraform, Kubernetes, GitHub Actions

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.

## 🐛 Security Issues

Please report security vulnerabilities to security@whisperdrop.dev or see [SECURITY.md](docs/SECURITY.md).
