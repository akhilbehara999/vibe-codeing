<div align="center">
  <h1>🔐 EmojiCrypt</h1>
  <p><strong>Military-grade cryptographic engine transforming sensitive data into deterministic emoji ciphers entirely client-side.</strong></p>

  <p>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    </a>
    <a href="https://vite.dev/">
      <img src="https://img.shields.io/badge/Vite-6.x-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 6" />
    </a>
    <a href="https://www.typescriptlang.org/">
      <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    </a>
    <img src="https://img.shields.io/badge/Privacy-100%25%20Zero--Knowledge-43C98B.svg?style=for-the-badge&logo=shield&logoColor=white" alt="Zero-Knowledge" />
    <img src="https://img.shields.io/badge/Ciphers-8%20Engines-9B7BFF.svg?style=for-the-badge" alt="8 Ciphers" />
    <a href="https://emojicrypt-gamma.vercel.app/">
      <img src="https://img.shields.io/badge/Live%20Demo-Vercel-black.svg?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
  </p>

  <p>
    🚀 <strong>Live Demo:</strong> <a href="https://emojicrypt-gamma.vercel.app/">https://emojicrypt-gamma.vercel.app/</a>
  </p>
</div>

---

## 🌟 Overview

**EmojiCrypt** is an open-source, privacy-first cryptographic studio that encrypts plain text into innocuous, visually fun, and fully reversible **emoji ciphers**. Built on a **zero-knowledge architecture**, all encryption and decryption operations execute 100% within the user's browser—guaranteeing that secret keys, passphrases, and plaintexts never touch a remote server, external API, or third-party database.

Whether you're concealing passwords, transmitting sensitive messages across social channels, or studying cryptographic mechanisms, EmojiCrypt pairs industrial-strength security with an ultra-sleek, cyberpunk terminal aesthetic.

---

## 🚀 Key Features

### 🛡️ 8 Cryptographic Ciphers
Choose between industry-standard block and stream ciphers depending on your security needs:
- **AES-256 (Default):** Military-grade Advanced Encryption Standard with 256-bit key length and 14 transformation rounds.
- **Blowfish:** Bruce Schneier's high-speed symmetric block cipher with key-dependent S-boxes (up to 448 bits).
- **Triple DES (3DES):** EDE triple-stage block cipher (168-bit effective key length).
- **DES:** Classic Data Encryption Standard Feistel network (56-bit).
- **Rabbit & Rabbit Legacy:** High-performance stream ciphers vetted by the European eSTREAM portfolio (128-bit).
- **RC4 & RC4Drop:** High-throughput stream ciphers with customizable initial keystream discard.

### 🎭 Bijective Emoji Mapping Space
- Maps 64 Base64 characters (`A-Z`, `a-z`, `0-9`, `+`, `/`) and padding (`=`) onto a curated 65-token Unicode emoji space.
- Fully deterministic and 100% reversible: `Plaintext ⇄ Base64 Ciphertext ⇄ Emoji Cipher`.
- Supports interchangeable Emoji Themes (Cyberpunk, Galactic, Classic, Fantasy, Nature).

### 📱 Built-in QR Scanner & Generator
- **QR Export:** Instant generation of high-contrast QR codes encoding your encrypted emoji payload.
- **Live Camera Scanner:** Decodes QR codes in real-time from webcam or mobile camera feeds.
- **Image Upload:** Upload QR code screenshots directly to decode and decrypt instantly.

### 🔒 Zero-Knowledge & Ephemeral Memory
- **No Remote Telemetry:** No backend servers, no analytics trackers, and no external network calls.
- **Auto-Clearing Clipboard:** Configurable clipboard timeout (5s, 15s, 30s, 60s) to prevent sensitive credential exposure.
- **Password Strength Analyzer:** Live entropy calculations analyzing passphrase strength, character variety, and crack resistance.

---

## 🔬 Cryptographic Specifications

| Cipher | Category | Key Size | Block / Stream Size | Security Profile |
| :--- | :--- | :--- | :--- | :--- |
| **AES-256** | Block Cipher | 256 bits (32 bytes) | 128-bit block (16 bytes) | 🟢 Military Grade |
| **Blowfish** | Block Cipher | 32 to 448 bits (Variable) | 64-bit block (8 bytes) | 🟣 High Security |
| **TripleDES** | Block Cipher | 168 bits (3 × 56-bit keys) | 64-bit block (8 bytes) | 🟡 Legacy Standard |
| **Rabbit** | Stream Cipher | 128 bits (16 bytes) | Continuous 128-bit state | 🟣 High Security |
| **DES** | Block Cipher | 56 bits | 64-bit block (8 bytes) | ⚪ Historical / Academic |
| **RC4 / RC4Drop** | Stream Cipher | Variable (40 to 2048 bits) | Byte-by-byte keystream | ⚪ Historical / Academic |

---

## 🛠️ Tech Stack

- **Core Framework:** React 19 + TypeScript + Vite 6
- **Cryptography Engine:** `crypto-js` (AES, Blowfish, 3DES, DES, Rabbit, RC4, PBKDF2)
- **Styling:** Vanilla CSS & Tailwind utility classes with custom Obsidian/Cyberpunk tokens
- **QR Toolkit:** `qrcode` (SVG / Canvas rendering) & `jsqr` (Real-time camera feed computer vision)
- **Icons & Motion:** `lucide-react` & `framer-motion`

---

## 📂 Project Structure

```
EmojiCrypt/
├── components/             # React UI components
│   ├── AboutModal.tsx      # Deep dive cipher guide & algorithm specs
│   ├── CipherSelector.tsx  # Interactive algorithm picker with badges
│   ├── ClipboardToast.tsx  # Ephemeral clipboard security toast
│   ├── KeySelector.tsx     # Custom emoji theme & key map selector
│   ├── PasswordStrengthMeter.tsx # Real-time entropy evaluator
│   ├── QRModal.tsx         # QR generation & export modal
│   ├── QRScanner.tsx       # Live camera and image drop QR reader
│   └── SingleCardStudio.tsx# Core unified encrypt/decrypt card
├── contexts/               # App state & clipboard timers
├── hooks/                  # Custom React hooks (scanner, timers, storage)
├── utils/                  # Core cryptographic logic
│   ├── cipher.ts           # Encryption, decryption & Base64-to-Emoji mapping
│   ├── cipherDetails.ts    # Comprehensive theoretical cipher docs
│   ├── constants.ts        # 65-token Unicode emoji maps & Base64 tables
│   └── translations.ts     # Multi-language string tables
├── App.tsx                 # Root application wrapper
├── index.html              # HTML5 entry with security headers
├── package.json            # Tooling & dependencies
└── vite.config.ts          # Vite bundler configuration
```

---

## ⚙️ Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- NPM, Yarn, or PNPM

### Installation & Run

1. **Clone or navigate to the directory:**
   ```bash
   cd EmojiCrypt
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:5173
   ```

5. **Build for production:**
   ```bash
   npm run build
   ```

---

## 👨‍💻 Developer Information

- **Developer:** Pondara Akhil Behara
- **Academic Level:** B.Tech 4th Year Student (Artificial Intelligence & Data Science)
- **Department:** Artificial Intelligence & Data Science (AI & DS)
- **Institution:** Chaitanya Engineering College, Kommadi, Visakhapatnam
- **Portfolio:** [https://akhil-portfolio-rho.vercel.app/](https://akhil-portfolio-rho.vercel.app/)

---

## 🤝 Contributing & License

This project is licensed under the **MIT License**. Contributions, bug reports, and pull requests are welcome!
