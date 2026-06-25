<div align="center">

# 🌊 FileFlow

**A High-Performance, Privacy-First Client-Side File Manipulation Suite**

[![Next.js](https://img.shields.io/badge/Next.js-15.x-black?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.x-blue?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-WASM-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<p align="center">
  <strong>Convert, compress, and resize your media files instantly and securely—entirely inside your browser.</strong>
</p>

<h4>
  <a href="#-key-pillars">Key Pillars</a> •
  <a href="#-supported-formats">Supported Formats</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-installation--setup">Setup</a> •
  <a href="#-sharedarraybuffer--wasm">Security & WASM</a>
</h4>

---

</div>

## 🛡️ Key Pillars

FileFlow is engineered to deliver serverless file-processing capabilities while adhering to modern security, privacy, and UX standards.

*   **🔒 Absolute Privacy:** 100% of the computation happens locally on your CPU/GPU. No files are uploaded to any server. Your data never leaves your device.
*   **⚡ Zero-Bandwidth Rendering:** Traditional converters consume substantial upload and download bandwidth. FileFlow processes files at native memory speeds without transferring megabytes over the network.
*   **🚀 WASM & Multi-threading:** Uses WebAssembly (via FFmpeg and WebAssembly-ready packages) to achieve near-native execution speed inside web browsers.
*   **📦 Batch Processing:** Convert or compress multiple files simultaneously, downloading them in a single, automatically generated `.zip` archive.

---

## 🔄 Supported Formats

Below is the compatibility matrix for local conversions supported by FileFlow:

| Category | Input Formats | Target Outputs | Engine / Processing Layer |
| :--- | :--- | :--- | :--- |
| **Images** | `PNG`, `JPEG`, `WEBP`, `SVG`, `HEIC`, `HEIF` | `JPEG`, `PNG`, `WEBP`, `PDF`, `TXT (OCR)`, `ZIP` | Canvas API, `heic2any`, `jspdf`, `tesseract.js` |
| **Documents** | `PDF`, `TXT`, `CSV`, `JSON`, `MD`, `HTML`, `XLSX` | `PNG`, `JPEG`, `TXT`, `CSV`, `JSON`, `XLSX`, `PDF`, `ZIP` | `pdfjs-dist`, `xlsx` (SheetJS), `marked`, `turndown` |
| **Audio** | `MP3`, `WAV`, `OGG` | `MP3`, `WAV`, `OGG`, `ZIP` | FFmpeg WASM (Multi-threaded) |
| **Video** | `MP4`, `WEBM` | `MP4`, `WEBM`, `MP3`, `WAV`, `OGG`, `GIF`, `ZIP` | FFmpeg WASM (Multi-threaded) |
| **Code / Dev** | `JS`, `CSS` | Minified (`-min`), Formatted (`-fmt`), `ZIP` | `prettier`, `terser` |

---

## 🛠️ Tech Stack

FileFlow leverages a robust, industry-standard stack to process files client-side:

```mermaid
graph TD
    UI[React 19 / Tailwind UI] --> Context[App Context & History Manager]
    Context --> FileHandler[Local File Buffer]
    FileHandler --> WASM[FFmpeg WebAssembly Core]
    FileHandler --> JS_Engines[Client-Side Conversion Engines]
    
    subgraph Client-Side Conversion Engines
        JS_Engines --> PDF[pdf.js & jsPDF]
        JS_Engines --> OCR[Tesseract.js OCR]
        JS_Engines --> Sheet[SheetJS xlsx]
        JS_Engines --> Code[Terser & Prettier]
    end
```

-   **Frontend:** [Next.js 15](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
-   **CSS Framework:** [Tailwind CSS 3](https://tailwindcss.com/)
-   **Media Processing:**
    -   `@ffmpeg/ffmpeg` & `@ffmpeg/util` (FFmpeg compiled to WebAssembly)
    -   `heic2any` for client-side HEIC-to-JPEG transcoding
-   **OCR & Parsing:**
    -   `tesseract.js` for on-device Optical Character Recognition
    -   `pdfjs-dist` & `jspdf` for document processing and generation
    -   `xlsx` (SheetJS) for spreadsheet manipulation
    -   `marked` & `turndown` for HTML-to-Markdown and Markdown-to-HTML rendering
-   **Code Processing:**
    -   `terser` for code minification
    -   `prettier` for formatting
-   **Archiving:**
    -   `jszip` for client-side ZIP archive assembly

---

## 🚀 Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.17.0 or higher recommended)
- `npm` or `yarn` / `pnpm`

### Quick Start

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/akhilbehara999/FileFlow.git
    cd FileFlow
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    ```bash
    npm run dev
    ```

4.  **Open the App:**
    Navigate to [http://localhost:3000](http://localhost:3000) inside your web browser.

---

## 🔒 SharedArrayBuffer & WASM

Because FileFlow runs **FFmpeg WebAssembly** inside the browser, it requires high-performance multi-threading capabilities. Browsers restrict the usage of `SharedArrayBuffer` (which multi-threading depends on) unless specific security headers are configured.

In `next.config.mjs`, the following headers are set automatically to allow multi-threading:

```javascript
async headers() {
  return [
    {
      source: '/:path*',
      headers: [
        {
          key: 'Cross-Origin-Opener-Policy',
          value: 'same-origin',
        },
        {
          key: 'Cross-Origin-Embedder-Policy',
          value: 'require-corp',
        },
      ],
    },
  ];
}
```

> [!IMPORTANT]
> If you are deploying the application to custom environments (e.g. Nginx, Cloudflare Pages, Vercel, or Netlify), make sure to configure your deployment settings to inject these COOP/COEP headers. Otherwise, audio and video conversions will fail to load.

---

## 📂 Project Structure

```
FileFlow/
├── src/
│   ├── app/                # Next.js pages, layouts, and route definitions
│   ├── components/         # Premium, responsive Tailwind UI components
│   ├── context/            # Global context (App state, conversion history)
│   ├── data/               # Static datasets and tool color mappings
│   ├── services/           # core business modules (conversion, compression)
│   ├── styles/             # Tailwind theme configurations and custom styling
│   └── utils/              # Client-side decoders, encoders, and formatting utils
├── next.config.mjs         # Custom Webpack configuration & COOP/COEP headers
├── tailwind.config.js      # Custom animations, variables, and typography rules
└── tsconfig.json           # Global TypeScript settings
```

---

## 🤝 Contributing

Contributions make the open-source community an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 👨‍💻 Developer Information

- **Developer:** Pondara Akhil Behara
- **Academic Level:** B.Tech 4th Year Student (Artificial Intelligence & Data Science)
- **Department:** Artificial Intelligence & Data Science (AI & DS)
- **Institution:** Chaitanya Engineering College, Kommadi, Visakhapatnam
- **Portfolio:** [akhilbehara999.github.io/my-portfolio](https://akhilbehara999.github.io/my-portfolio/)

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
