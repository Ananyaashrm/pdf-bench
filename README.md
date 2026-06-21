# PDFbench

> A privacy-first PDF toolkit that processes everything locally in the browser — no server uploads, ever.

🔗 **Live Demo:** _[coming soon — link will be added after Vercel deployment]_

---

## Why I Built This

Most free PDF tools online require you to upload your files to a third-party server. That's a real problem when those files contain personal documents, contracts, invoices, or anything sensitive. PDFbench solves this by doing all the heavy lifting directly in your browser using WebAssembly and JavaScript — your files never leave your device.

---

## Features

- 🔗 **Merge PDFs** — Combine multiple PDFs into one; drag to reorder files before merging
- ✂️ **Split PDF** — Extract specific pages or page ranges into a new file
- 🔄 **Rotate Pages** — Fix page orientation with 90°, 180°, or 270° rotation
- ↕️ **Reorder / Remove Pages** — Drag a thumbnail grid to rearrange pages, click × to delete
- 🖼️ **Images → PDF** — Convert JPG/PNG images into a single PDF, one image per page

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, JavaScript) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| PDF manipulation | [pdf-lib](https://pdf-lib.js.org) |
| PDF rendering / thumbnails | [pdfjs-dist](https://mozilla.github.io/pdf.js/) |
| Hosting | [Vercel](https://vercel.com) (free Hobby plan) |

---

## Built With AI

This project was built using **[Google Antigravity](https://deepmind.google)** with **Claude Sonnet 4.6** as the AI coding assistant.

---

## Getting Started

Clone the repo and run it locally:

```bash
git clone https://github.com/Ananyaashrm/pdf-bench.git
cd pdf-bench
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Requirements

- Node.js 18+
- npm 9+

---

## Privacy Guarantee

PDFbench has no backend, no database, and no file storage. When you open a PDF in this app, it is read by your browser's JavaScript engine and processed entirely on your device. Nothing is transmitted over the network.

---

## License

MIT
