<div align="center">
  <h1>⚡ FileFlow</h1>
  <p><strong>A high-speed, privacy-first, 100% in-browser file conversion, compression, and resizing suite.</strong></p>

  <p>
    <a href="https://react.dev/">
      <img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
    </a>
    <a href="https://vite.dev/">
      <img src="https://img.shields.io/badge/Vite-8.x-646CFF.svg?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
    </a>
    <a href="https://tailwindcss.com/">
      <img src="https://img.shields.io/badge/TailwindCSS-v4-38B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="TailwindCSS v4" />
    </a>
    <a href="https://www.typescriptlang.org/">
      <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6.svg?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    </a>
    <img src="https://img.shields.io/badge/Privacy-100%25%20Client--Side-43C98B.svg?style=for-the-badge&logo=shield&logoColor=white" alt="Client-Side" />
    <a href="https://fileflow-black.vercel.app/">
      <img src="https://img.shields.io/badge/Live%20Demo-Vercel-black.svg?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
  </p>

  <p>
    🚀 <strong>Live Demo:</strong> <a href="https://fileflow-black.vercel.app/">https://fileflow-black.vercel.app/</a>
  </p>
</div>

---

## 🌟 Overview

**FileFlow** is a modern, privacy-centric web application designed for lightning-fast file conversion, media compression, and image resizing—all executed **entirely within your browser**. 

Unlike conventional conversion tools that transmit confidential files across the internet to remote servers or third-party APIs, FileFlow utilizes cutting-edge client-side JavaScript, WebAssembly, and Canvas engines to ensure that **zero bytes of your data ever leave your device**.

---

## 🚀 Core Features

### 🔄 1. Universal In-Browser Converter
- **Auto-Detection:** Detects MIME types and extensions automatically upon drop or selection.
- **Dynamic Format Matrix:** Presents only strictly compatible target formats for the uploaded file.
- **Conversion Options:** Configure image quality, PDF page ranges, delimiter styles, and markdown themes.
- **Live Progress Stage Tracking:** Real-time feedback with cancellation support.

### 🗜️ 2. Smart Media Compressor
- **Real-Time Projection:** Live slider calculates projected output file size (in MB/KB) before executing.
- **Quality & Dimension Controls:** Optimize JPEG, PNG, and WebP assets to decrease storage footprints by up to 90%.
- **Live Side-by-Side Preview:** Inspect visual fidelity post-compression before downloading.

### 📐 3. Pro Image Resizer
- **Aspect Ratio Locking:** Maintain exact proportions or unlock for freeform custom pixel dimensions.
- **Preset Quick-Pills:** Instant scaling presets (25%, 50%, 75%, 100%, 150%, 200%).
- **Cross-Format Export:** Resize and simultaneously transcode between JPG, PNG, and WebP.

### 📦 4. Mixed Batch Processing
- **Heterogeneous File Support:** Upload mixed files together (e.g. PNG + PDF + XLSX).
- **Per-File Target Selectors:** Select distinct target formats for every individual item in the queue.
- **1-Click Group Presets:** Instantly set `All Compatible → PDF`, `All Images → WEBP`, `All PDFs → DOCX`, or `All Sheets → CSV`.
- **ZIP Bundle Download:** Convert entire queues in batch and package output into a single `.zip` archive.

### 📂 5. ZIP Archive Inspector & Extraction
- Open and inspect the contents of `.zip` files in the browser without extraction software.
- Preview file lists, sizes, and extract individual files directly.

---

## 📊 Supported Conversion Matrix

| Category | Input Formats | Target Outputs | Engine / Technology |
| :--- | :--- | :--- | :--- |
| **Images** | `PNG`, `JPG`, `JPEG`, `WEBP` | `WEBP`, `PNG`, `JPG`, `PDF` | HTML5 Canvas API + `jspdf` |
| **Documents** | `PDF` | `DOCX`, `TXT`, `PNG`, `JPG` | `pdfjs-dist` + `docx` |
| **Spreadsheets** | `XLSX`, `XLS`, `CSV` | `CSV`, `XLSX`, `HTML`, `PDF` | `xlsx` + `jspdf-autotable` |
| **Text & Markup**| `MD`, `HTML`, `TXT` | `HTML`, `MD`, `TXT`, `PDF` | `marked` + `dompurify` + `jspdf` |
| **Archives** | `ZIP` | Folder / File Extraction | `jszip` |

---

## 🛠️ Tech Stack

- **Framework:** React 19 + TypeScript + Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide Icons
- **PDF Engine:** `pdfjs-dist` (Mozilla PDF.js) & `jspdf` / `jspdf-autotable`
- **Spreadsheet Engine:** SheetJS (`xlsx`)
- **Word Document Engine:** `docx`
- **Archive Engine:** `jszip` & `file-saver`
- **Markdown & Security:** `marked` + `dompurify`

---

## 📂 Project Structure

```
FileFlow/
├── src/
│   ├── components/
│   │   ├── about/              # Interactive feature & creator guide modal
│   │   ├── batch/              # Mixed-format batch conversion queue
│   │   ├── compressor/         # Live size projection image compressor
│   │   ├── conversion-options/ # Specialized options for Image, PDF, Sheets, Text
│   │   ├── conversion-progress/# Animated progress state & stage indicators
│   │   ├── file-card/          # Detected file metadata display
│   │   ├── format-selector/    # Supported target formats picker
│   │   ├── layout/             # Responsive sidebar & navigation
│   │   ├── resizer/            # Aspect-locked canvas image resizer
│   │   ├── result-view/        # Post-conversion preview & download cards
│   │   └── uploader/           # Drag-and-drop file upload zone
│   ├── converters/             # Modular conversion handlers (image, pdf, sheet, text, zip)
│   ├── detection/              # File type & MIME signature detection
│   ├── registry/               # Supported format conversion registry
│   ├── types/                  # TypeScript interface definitions
│   ├── utils/                  # Download triggers, history, and size formatting
│   ├── App.tsx                 # Core application controller
│   └── index.css               # Tailwind CSS v4 styles
├── package.json
└── vite.config.ts
```

---

## ⚙️ Local Development

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- NPM, Yarn, or PNPM

### Installation & Run

1. **Clone or navigate to the directory:**
   ```bash
   cd FileFlow
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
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

This project is open-source under the **MIT License**. Contributions, feature suggestions, and pull requests are welcome!
