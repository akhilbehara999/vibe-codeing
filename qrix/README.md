<div align="center">
  <h1>📱 Qrix</h1>
  <p><strong>An advanced, mobile-first Progressive Web App (PWA) QR toolkit, NFC/vCard Tap Card builder, and UPI Split-Billing utility.</strong></p>

  <p>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19.x-blue.svg?style=for-the-badge&logo=react" alt="React" />
    </a>
    <a href="https://vite.dev/">
      <img src="https://img.shields.io/badge/Vite-7.x-646CFF.svg?style=for-the-badge&logo=vite" alt="Vite" />
    </a>
    <a href="https://tailwindcss.com/">
      <img src="https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?style=for-the-badge&logo=tailwind-css" alt="TailwindCSS" />
    </a>
    <img src="https://img.shields.io/badge/WebAssembly-WASM-654FF0.svg?style=for-the-badge&logo=webassembly" alt="WebAssembly" />
    <img src="https://img.shields.io/badge/PWA-Ready-orange.svg?style=for-the-badge&logo=progressive-web-apps" alt="PWA" />
    <a href="https://qrix-three.vercel.app/">
      <img src="https://img.shields.io/badge/Live%20Demo-Vercel-black.svg?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
  </p>

  <p>
    🚀 <strong>Live Demo:</strong> <a href="https://qrix-three.vercel.app/">https://qrix-three.vercel.app/</a>
  </p>
</div>

---

## 🌟 Overview

**Qrix** is a feature-rich, high-performance web app designed to redefine how you interact with QR codes, contacts, and instant payments. Featuring a gorgeous "Aurora & Obsidian" dark-mode glassmorphic interface, Qrix runs entirely on the client, leveraging WebAssembly for real-time camera scanning and client-side database management for high privacy and zero data leakage.

---

## 🚀 Key Features

### ⚡ WASM-Powered Scanning
- Employs `@undecaf/zbar-wasm` and `qr-scanner` for instant, hardware-accelerated QR code decoding.
- Scan seamlessly from live camera feeds or upload static image files directly from your gallery.
- Detects format types in real-time (URLs, Wi-Fi networks, vCards, split bills, and geo-locations).

### 💳 Tap Card (Digital Business Card)
- Build a custom digital profile showcasing your name, title, bio, company, profile photo, and social networks (GitHub, LinkedIn, Instagram, Website).
- Generate a dynamic, downloadable vCard QR code or copy a deep link to share your contact instantly.
- Supports NFC compatibility for sharing contact cards via standard tags or direct URL scan.

### 💸 UPI Split Bill
- Generate a UPI-compatible payment QR code.
- Input total amounts, number of friends, payee UPI address, and custom payment notes.
- Produces a downloadable QR code indicating individual split shares, prompting quick payment when scanned by any standard UPI app.

### 📂 Smart Library & Collections
- Maintains scan and creation history securely in the browser using `localforage` (IndexedDB).
- Categorizes items automatically (e.g., URLs, split bills, contacts, Wi-Fi networks).
- Support for favoriting codes, viewing scan counts/timestamps, and single-click removal.

### ⚙️ Premium Settings & PWA Capabilities
- Set history auto-delete limits (e.g., clear history after 1, 7, 30 days, or keep forever).
- Full backup capability: Export your entire collection database to JSON and import it back at any time.
- Progressive Web App (PWA) configuration allows installation on iOS/Android home screens for offline usage.

---

## 🛠️ Tech Stack

- **Core:** React 19 + TypeScript + Vite 7
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite` configuration with custom CSS theme variables)
- **Scanning Engine:** `@undecaf/zbar-wasm` (C++ Zbar library compiled to WebAssembly) + `qr-scanner`
- **QR Generation:** `qrcode.react` (HTML5 Canvas & SVG renderings)
- **Animations:** Framer Motion (Shimmer effects, springy layouts, and smooth route transitions)
- **Storage:** `localforage` (IndexedDB wrapper with localstorage fallback)
- **Export Formats:** `jspdf` for printing or saving details, `file-saver` for image/data files.

---

## 📂 Project Structure

```
qrix/
├── src/
│   ├── app/                # Main application entry and root layouts
│   ├── components/         # Aurora Backgrounds, Bottom Navigator, and Modals
│   ├── context/            # Global contexts for states and collections
│   ├── pages/              # Main Views: Home, Create, Scan, Library, TapCard, SplitBill, Result, Settings
│   ├── types/              # Type definitions (ScannedQR, TapCard, SplitBill, Settings)
│   ├── utils/              # Engines for vCard generation, UPI formatting, storage, and QR parsing
│   └── index.css           # Tailwind v4 directives and glassmorphic variables
├── vite.config.ts          # Vite configuration exposing PWA plugins
└── package.json            # Tooling and package dependencies
```

---

## ⚙️ Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- NPM or another package manager (Yarn/PNPM)

### Setup Steps
1. Navigate to the `qrix` directory:
   ```bash
   cd qrix
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Access the application in your browser at `http://localhost:5173`.

---

## 👨‍💻 Developer Information

- **Developer:** Pondara Akhil Behara
- **Academic Level:** B.Tech 4th Year Student (Artificial Intelligence & Data Science)
- **Department:** Artificial Intelligence & Data Science (AI & DS)
- **Institution:** Chaitanya Engineering College, Kommadi, Visakhapatnam
- **Portfolio:** [https://akhil-portfolio-rho.vercel.app/](https://akhil-portfolio-rho.vercel.app/)

---

## 🤝 Contributing & License

This project is open-source under the **MIT License**. Feel free to fork the repository, file issues, or open a pull request!
