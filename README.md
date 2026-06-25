<div align="center">
  <h1>🚀 VibeCoding Suite</h1>
  <p><strong>A Premium, High-Performance Suite of Privacy-First Client-Side Web Utilities</strong></p>

  <p>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19.x-blue.svg?style=for-the-badge&logo=react" alt="React" />
    </a>
    <a href="https://nextjs.org/">
      <img src="https://img.shields.io/badge/Next.js-15.x-black.svg?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
    </a>
    <a href="https://tailwindcss.com/">
      <img src="https://img.shields.io/badge/TailwindCSS-v3%20%26%20v4-38B2AC.svg?style=for-the-badge&logo=tailwind-css" alt="TailwindCSS" />
    </a>
    <a href="https://webassembly.org/">
      <img src="https://img.shields.io/badge/WebAssembly-WASM-654FF0.svg?style=for-the-badge&logo=webassembly" alt="WebAssembly" />
    </a>
    <a href="https://www.typescriptlang.org/">
      <img src="https://img.shields.io/badge/TypeScript-Ready-3178C6.svg?style=for-the-badge&logo=typescript" alt="TypeScript" />
    </a>
  </p>

  <h4>
    <a href="#-workspace-overview">Workspace Overview</a> •
    <a href="#-projects-comparison">Comparison</a> •
    <a href="#-project-breakdown">Project Details</a> •
    <a href="#-quick-start">Setup & Installation</a> •
    <a href="#-developer-information">Developer Profile</a>
  </h4>
</div>

---

## 📂 Workspace Overview

The **VibeCoding Suite** is an elite monorepo workspace containing three privacy-first, serverless utility applications. By shifting all heavy operations (such as media conversion, character recognition, scanning, and encryption) to the client side, these tools eliminate bandwidth costs, deliver lightning-fast responses, and ensure absolute user data privacy.

```mermaid
graph TD
    Root["📂 VibeCoding Suite (Root)"]
    Root --> FF["🌊 FileFlow (Next.js 15)"]
    Root --> EC["✨ EmojiCrypt (React 19)"]
    Root --> QX["📱 Qrix PWA (React 19 / Vite 7)"]

    subgraph "Core Technologies"
        FF --> FF_Tech["FFmpeg WASM / Tesseract OCR / SheetJS"]
        EC --> EC_Tech["AES-256-GCM / Obsidian Theme / Obfuscators"]
        QX --> QX_Tech["ZBar WASM QR Scanner / Tap Card / Split Bill"]
    end

    style Root fill:#1e1e2e,stroke:#cba6f7,stroke-width:2px,color:#cdd6f4
    style FF fill:#11111b,stroke:#89b4fa,stroke-width:2px,color:#cdd6f4
    style EC fill:#11111b,stroke:#a6e3a1,stroke-width:2px,color:#cdd6f4
    style QX fill:#11111b,stroke:#f9e2af,stroke-width:2px,color:#cdd6f4
```

---

## 📊 Projects Comparison

| Project | Core Purpose | Technology Stack | Key Modules / Engines | Data Privacy Level |
| :--- | :--- | :--- | :--- | :--- |
| **🌊 FileFlow** | Local file processing, media conversion, compression & OCR | Next.js 15, React 19, TS, Tailwind v3 | FFmpeg WebAssembly, Tesseract.js, SheetJS, Terser | 🟢 **100% Client-Side** (No server uploads) |
| **✨ EmojiCrypt** | Military-grade text encryption with fun presets | React 19, TS, Tailwind v3, Framer Motion | Crypto-JS (AES-256-GCM), Custom mapping presets | 🟢 **100% Client-Side** (Zero-Knowledge) |
| **📱 Qrix** | PWA QR code kit, digital business card & UPI splitting | React 19, Vite 7, TS, Tailwind v4 | Zbar WASM, `qrcode.react`, `localforage` (IndexedDB) | 🟢 **100% Client-Side** (Offline-First PWA) |

---

## 🔍 Project Breakdown

### 1. 🌊 FileFlow
> **Next-generation serverless media converter, compressor, document parser, and OCR engine.**

FileFlow executes high-performance computation directly inside the browser sandbox using multithreaded WebAssembly. It bypasses upload bottlenecks entirely, delivering instant conversions.

*   **⚡ Audio & Video Transcoding:** Powered by `@ffmpeg/ffmpeg` WebAssembly compilation for transcoding `MP4`, `WEBM`, `MP3`, `WAV`, and `OGG` without network transit.
*   **📷 Optical Character Recognition (OCR):** Uses `tesseract.js` to run on-device character recognition to extract editable text from raw images.
*   **📄 Document & Spreadsheet Parsers:** Integrates `pdfjs-dist`, `jspdf`, and `xlsx` (SheetJS) to convert and restructure spreadsheets, markdown files, and PDFs locally.
*   **📦 Batch ZIP Assembly:** Compress multiple documents, minified assets, or media simultaneously, exporting them in a single client-generated ZIP.

> [!IMPORTANT]
> Because FileFlow uses multi-threaded WebAssembly, the hosting environment must configure custom HTTP security headers:
> - `Cross-Origin-Opener-Policy: same-origin`
> - `Cross-Origin-Embedder-Policy: require-corp`
> Without these headers, the browser will block `SharedArrayBuffer` operations, disabling FFmpeg WASM functions.

---

### 2. ✨ EmojiCrypt
> **Obfuscate military-grade AES-256-GCM ciphertexts into unsuspicious representations.**

EmojiCrypt merges state-of-the-art Web Cryptography concepts with premium visual interfaces. It lets you disguise encrypted payloads behind four distinct obfuscation structures.

*   **🔒 High-Security Encryption:** Executes zero-knowledge AES-256-GCM cipher algorithms locally inside the user's browser via Crypto-JS.
*   **🎭 Obfuscation maps:**
    1.  **Emojis:** Disguises your cipher block behind standard emojis.
    2.  **Numbers:** Translates ciphertext into what appears to be numerical coordinates or serial parameters.
    3.  **Mix Alphabets:** Shifts characters into randomized upper/lowercase sets.
    4.  **Words:** Generates seemingly random English dictionary sequences (e.g. `stone shield tree breeze`).
*   **💎 Obsidian & Aurora Theme:** Responsive design built with dynamic, glowing glassmorphic canvas grids, morphing vaults, and Framer Motion spring physics.
*   **📋 Security Utilities:** Auto-wipes the device clipboard after copying decrypted data to prevent local snooping.

---

### 3. 📱 Qrix
> **Offline-first PWA utility for custom QR builds, UPI payment splits, and NFC virtual profiles.**

Qrix is designed for fast daily operations. By running as a Progressive Web App, it functions completely offline and can be installed as a native app on iOS or Android devices.

*   **⚡ Hardware-Accelerated Scanner:** Integrates C++-compiled `@undecaf/zbar-wasm` and `qr-scanner` for real-time camera scanning.
*   **💳 NFC Tap Card (vCard Profile):** Generates clean, responsive virtual business card dashboards containing profile images, social URLs, and bios. Includes vCard file exports for instant contacts database saving.
*   **💸 UPI Split-Bill Calculator:** Enter group costs and split numbers; Qrix immediately generates a canvas-based UPI QR code. Scanning the QR prompts other users to pay their exact split share to the target UPI ID.
*   **📂 Structured Database:** Uses local IndexedDB instances via `localforage` to store history logs, collections, favorites, and statistics locally.

---

## ⚙️ Quick Start

Ensure you have [Node.js](https://nodejs.org/) installed (v18.17.0+ recommended) along with standard terminal tooling.

### 1. Clone the Repository
```bash
git clone https://github.com/akhilbehara999/vibecodeing.git
cd vibecodeing
```

### 2. Launch FileFlow
```bash
cd FileFlow
npm install
npm run dev
# Running local preview at http://localhost:3000
```

### 3. Launch EmojiCrypt
```bash
cd ../EmojiCrypt
npm install
npm run dev
# Running local preview at http://localhost:5173
```

### 4. Launch Qrix
```bash
cd ../qrix
npm install
npm run dev
# Running local preview at http://localhost:5173
```

---

## 👨‍💻 Developer Information

<div align="center">
  <img src="https://img.shields.io/badge/Status-B.Tech_4th_Year_Student-blue?style=for-the-badge" alt="Academic Level" />
  <img src="https://img.shields.io/badge/Department-AI_%26_Data_Science-green?style=for-the-badge" alt="Department" />
</div>

<br/>

- **Developer:** **Pondara Akhil Behara**
- **Academic Level:** B.Tech 4th Year Student (Artificial Intelligence & Data Science)
- **Department:** Artificial Intelligence & Data Science (AI & DS)
- **Institution:** Chaitanya Engineering College, Kommadi, Visakhapatnam
- **Portfolio:** [akhilbehara999.github.io/my-portfolio](https://akhilbehara999.github.io/my-portfolio/)

---

## 🤝 Contributing & License

This workspace is fully open-source and released under the **MIT License**. Check individual folders for specific license details and file arrangements. Pull requests, issue templates, and feedback are always appreciated.

<div align="center">
  <p>Created with 💖, TypeScript, and WebAssembly by Akhil Behara</p>
</div>
