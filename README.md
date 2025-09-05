# Secret Sharing Scheme (SSS)
> A robust and elegant implementation of Shamir's Secret Sharing algorithm with error detection capabilities.

---

## Overview

This project provides a comprehensive implementation of **Shamir's Secret Sharing Scheme**, a cryptographic algorithm that enables secure distribution of secrets across multiple parties. The implementation supports multi-base input formats, threshold-based reconstruction, and tampered share detection.

**Key Capabilities:**
- 🔐 Split secrets into distributed shares
- 🔄 Reconstruct secrets using threshold cryptography
- 🛡️ Detect corrupted or malicious shares
- 🌐 Support for multiple numeric bases (binary, decimal, octal, hexadecimal, etc.)
- 📊 Clean JSON-based input/output interface

---

## What is Shamir's Secret Sharing?

Shamir's Secret Sharing is a cryptographic technique that divides a secret into multiple parts called "shares." The key properties are:

- **Threshold Security**: Only `k` out of `n` shares are needed to reconstruct the secret
- **Information Theoretic Security**: Fewer than `k` shares reveal no information about the secret
- **Fault Tolerance**: The system remains functional even if some shares are lost or corrupted

**Applications:**
- Cryptographic key management and backup
- Multi-signature cryptocurrency wallets  
- Distributed access control systems
- Secure backup and recovery solutions

---

## Features

### Core Functionality
- **Flexible Threshold Configuration** - Set any `k-of-n` sharing scheme
- **Multi-Base Support** - Process shares in binary, decimal, octal, hexadecimal, and custom bases
- **Error Detection** - Identify tampered, corrupted, or incorrect shares
- **Precise Reconstruction** - Mathematical guarantee of exact secret recovery
- **Structured Output** - Clean JSON responses with detailed results

### Technical Highlights
- Polynomial interpolation using Lagrange's method
- Finite field arithmetic for cryptographic security
- Comprehensive input validation
- Modular, maintainable codebase

---

## Usage Example

### Input Format
```json
{
  "keys": {
    "n": 4,
    "k": 3
  },
  "1": {
    "base": "10",
    "value": "4"
  },
  "2": {
    "base": "2", 
    "value": "111"
  },
  "3": {
    "base": "10",
    "value": "12"
  },
  "6": {
    "base": "4",
    "value": "213"
  }
}
```

### Output
```json
{
  "secret": "3",
  "wrongShares": []
}
```

**Result**: Secret successfully reconstructed as `3` with no corrupted shares detected.

---

## Getting Started

### Prerequisites
- Node.js (version 12 or higher)
- npm or yarn package manager

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd secret-sharing-scheme

# Install dependencies (if any)
npm install

# Run the implementation
node index.js
```

### Project Structure
```
📦 hashira/
├── 📜 main.js         # Main implementation
├── 📜 shares.json      # Sample input data
└── 📜 README.md        # Documentation
```

---

## Input Specification

The input JSON should contain:

- **`keys`**: Configuration object
  - `n`: Total number of shares
  - `k`: Minimum shares required for reconstruction
- **Share entries**: Numbered objects (1, 2, 3, etc.) containing:
  - `base`: Numeric base of the share value (2-36)
  - `value`: The share value as a string

---

## Algorithm Details

The implementation uses:
1. **Polynomial Construction**: Secrets are embedded as coefficients in polynomials over finite fields
2. **Share Generation**: Polynomial evaluation at distinct points creates shares
3. **Lagrange Interpolation**: Mathematical reconstruction from threshold shares
4. **Error Detection**: Validation through polynomial consistency checking

---

## Security Considerations

- This implementation is designed for educational and development purposes
- For production cryptographic applications, consider additional security measures:
  - Secure random number generation
  - Side-channel attack protection  
  - Formal security audits
  - Compliance with relevant standards

---

## Contributing

Contributions are welcome! Please ensure:
- Code follows existing style conventions
- All functions include proper documentation
- Test cases cover new functionality
- Security implications are considered

---

## License

This project is released under the MIT License. See the LICENSE file for details.

---

*Built with mathematical precision and developer experience in mind.*