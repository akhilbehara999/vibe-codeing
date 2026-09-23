<div align="center">
  <h1>✨ VibeCoding Workspace</h1>
  <p><strong>My personal creative development workspace housing vibe-coded web apps, tools, and interactive experiments.</strong></p>

  <p>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    </a>
    <a href="https://vite.dev/">
      <img src="https://img.shields.io/badge/Vite-Bundler-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    </a>
    <a href="https://tailwindcss.com/">
      <img src="https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS v4" />
    </a>
    <a href="https://www.typescriptlang.org/">
      <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    </a>
    <img src="https://img.shields.io/badge/VibeCoding-Active%20Lab-FF6B6B.svg?style=for-the-badge" alt="VibeCoding" />
  </p>

  <h4>
    <a href="#-about-this-workspace">About Workspace</a> •
    <a href="#-featured-apps--projects">Featured Projects</a> •
    <a href="#-projects-overview">Comparison Matrix</a> •
    <a href="#-quick-start">Run Locally</a> •
    <a href="#-developer-profile">Developer Profile</a>
  </h4>
</div>

---

## 🌌 About This Workspace

Welcome to **VibeCoding**! This repository is my personal workspace, sandbox, and monorepo where I build, experiment with, and showcase **vibe-coded web applications, modern utility tools, and interactive digital projects**.

Every application inside this workspace is crafted with a focus on:
- ⚡ **Modern Web Engineering:** Powered by React 19, TypeScript, Vite, and Tailwind CSS.
- 🔒 **Privacy-First & Client-Side:** Heavy computations (file conversions, cryptography, QR parsing) run directly inside the browser using WebAssembly and client APIs.
- 🎨 **Sleek Aesthetics:** Obsidian dark modes, glassmorphism, responsive mobile layouts, and snappy micro-animations.

```mermaid
graph TD
    Workspace["📂 vibe-codeing (Creative Workspace)"]
    Workspace --> FF["⚡ FileFlow<br/><i>In-Browser Converter, Compressor & Resizer</i>"]
    Workspace --> QX["📱 Qrix<br/><i>PWA QR Toolkit, NFC Tap Card & Split Bill</i>"]
    Workspace --> EC["🔐 EmojiCrypt<br/><i>8-Cipher Zero-Knowledge Cryptographic Studio</i>"]
    Workspace --> More["✨ Next Vibe-Coded Project...<br/><i>(Coming Soon)</i>"]

    style Workspace fill:#141C2E,stroke:#6366F1,stroke-width:2px,color:#FFFFFF
    style FF fill:#0E1524,stroke:#38BDF8,stroke-width:2px,color:#FFFFFF
    style QX fill:#0E1524,stroke:#F59E0B,stroke-width:2px,color:#FFFFFF
    style EC fill:#0E1524,stroke:#10B981,stroke-width:2px,color:#FFFFFF
    style More fill:#0E1524,stroke:#A855F7,stroke-width:2px,stroke-dasharray: 5 5,color:#A855F7
```

---

## 🚀 Featured Apps & Projects

Here are the active projects currently built and hosted inside this workspace:

---

### 1. ⚡ [FileFlow](./FileFlow/README.md)
> **In-browser file converter, live media compressor, image dimension resizer, and batch processing engine.**

A zero-server file utility suite that processes documents, spreadsheets, images, and archives completely on your machine.
- 🔄 **Universal Conversion:** Transcode between PNG, JPG, WEBP, PDF, DOCX, XLSX, CSV, TXT, MD, and HTML.
- 🗜️ **Live Media Compressor:** Live projected output file size calculation (MB/KB) with real-time compression slider and visual preview.
- 📐 **Pro Resizer:** Aspect-locked image resizing with 1-click percentage presets (25%, 50%, 75%, 150%, 200%).
- 📦 **Mixed Batch Converter:** Upload mixed file types together, assign individual target formats or 1-click category presets, and download all as a single `.zip` bundle.
- 📂 **ZIP Explorer:** Inspect and extract archive contents directly in the browser.

🚀 **Live Demo:** [https://fileflow-black.vercel.app/](https://fileflow-black.vercel.app/)  
👉 **Explore Project Docs & Details:** [FileFlow/README.md](./FileFlow/README.md)

---

### 2. 📱 [Qrix](./qrix/README.md)
> **Mobile-first Progressive Web App (PWA) QR toolkit, NFC/vCard virtual business card creator, and UPI split-billing utility.**

A feature-packed QR and contact toolkit with an Aurora glassmorphism UI.
- ⚡ **WASM Camera Scanner:** Hardware-accelerated camera QR decoding using C++ ZBar compiled to WebAssembly.
- 💳 **NFC / vCard Tap Card:** Design and export digital business cards with social links, bio, and direct contact saving.
- 💸 **UPI Split-Billing:** Generate instant canvas-based payment QR codes dividing group tabs for standard UPI apps.
- 📂 **Local Collections:** IndexedDB-backed scan history, favorites, and JSON database export/import.
- 📲 **Installable PWA:** Works 100% offline and installs directly to iOS/Android home screens.

🚀 **Live Demo:** [https://qrix-three.vercel.app/](https://qrix-three.vercel.app/)  
👉 **Explore Project Docs & Details:** [qrix/README.md](./qrix/README.md)

---

### 3. 🔐 [EmojiCrypt](./EmojiCrypt/README.md)
> **Military-grade zero-knowledge cryptographic studio that encrypts confidential text into deterministic emoji ciphers.**

An encryption studio designed to disguise sensitive passwords and messages behind unsuspicious, customizable emoji representations.
- 🛡️ **8 Cryptographic Ciphers:** AES-256, Blowfish (up to 448 bits), Triple DES (3DES), DES, Rabbit, Rabbit Legacy, RC4, and RC4Drop.
- 🎭 **65-Token Bijective Emoji Space:** Fully reversible 1-to-1 deterministic mapping of Base64 ciphertext into Unicode emoji tokens.
- 📱 **QR Scanner & Generator:** Export emoji ciphers to high-contrast QR codes or decode encrypted QR streams from webcam/images.
- 🔒 **Security Utilities:** Configurable auto-clearing clipboard timeout and real-time password entropy analyzer.

🚀 **Live Demo:** [https://emojicrypt-gamma.vercel.app/](https://emojicrypt-gamma.vercel.app/)  
👉 **Explore Project Docs & Details:** [EmojiCrypt/README.md](./EmojiCrypt/README.md)

---

## 📊 Projects Overview

| Application | Core Category | Primary Technologies | Live Demo | Project Docs |
| :--- | :--- | :--- | :--- | :--- |
| **⚡ FileFlow** | File Conversion & Media Utilities | React 19, Vite 8, Tailwind v4, PDF.js, SheetJS, Docx, JSZip | [fileflow-black.vercel.app](https://fileflow-black.vercel.app/) | 📖 [FileFlow Docs](./FileFlow/README.md) |
| **📱 Qrix** | PWA QR Toolkit & Contact Cards | React 19, Vite 7, Tailwind v4, ZBar WASM, LocalForage | [qrix-three.vercel.app](https://qrix-three.vercel.app/) | 📖 [Qrix Docs](./qrix/README.md) |
| **🔐 EmojiCrypt** | Zero-Knowledge Cryptography | React 19, Vite 6, Tailwind CSS, Crypto-JS (8 Ciphers), QR | [emojicrypt-gamma.vercel.app](https://emojicrypt-gamma.vercel.app/) | 📖 [EmojiCrypt Docs](./EmojiCrypt/README.md) |

---

## ⚙️ Quick Start

You can run and test any application from this workspace locally:

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- Standard package manager (`npm`, `yarn`, or `pnpm`)

### 1. Clone the Workspace
```bash
git clone https://github.com/akhilbehara999/vibecodeing.git
cd vibecodeing
```

### 2. Run Any App Locally

#### ⚡ Launch FileFlow
```bash
cd FileFlow
npm install
npm run dev
# Running on http://localhost:5173
```

#### 📱 Launch Qrix
```bash
cd qrix
npm install
npm run dev
# Running on http://localhost:5173
```

#### 🔐 Launch EmojiCrypt
```bash
cd EmojiCrypt
npm install
npm run dev
# Running on http://localhost:5173
```

---

## 👨‍💻 Developer Profile

<div align="center">
  <img src="https://img.shields.io/badge/Status-B.Tech_4th_Year_Student-blue?style=for-the-badge" alt="Academic Level" />
  <img src="https://img.shields.io/badge/Department-AI_%26_Data_Science-green?style=for-the-badge" alt="Department" />
</div>

<br/>

- **Developer:** **Pondara Akhil Behara**
- **Academic Level:** B.Tech 4th Year Student (Artificial Intelligence & Data Science)
- **Department:** Artificial Intelligence & Data Science (AI & DS)
- **Institution:** Chaitanya Engineering College, Kommadi, Visakhapatnam
- **Portfolio:** [https://akhil-portfolio-rho.vercel.app/](https://akhil-portfolio-rho.vercel.app/)

---

## 🤝 Contributing & License

This workspace is open-source under the **MIT License**. Feel free to fork, experiment, submit ideas, or open pull requests!

<div align="center">
  <p>Vibe-coded with 💖, TypeScript, WebAssembly, and modern web tech by <strong>Akhil Behara</strong></p>
</div>
