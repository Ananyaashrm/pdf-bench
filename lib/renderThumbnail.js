/**
 * renderPageThumbnail — renders a single PDF page to a data-URL using pdfjs-dist.
 *
 * @param {ArrayBuffer} arrayBuffer  — the PDF file bytes
 * @param {number}      pageNumber   — 1-indexed page number
 * @param {number}      scale        — render scale (default 0.5 → ~400px wide for A4)
 * @returns {Promise<string>}        — PNG data URL
 */
export async function renderPageThumbnail(arrayBuffer, pageNumber = 1, scale = 0.5) {
  // Dynamic import keeps pdfjs out of the server bundle
  const pdfjsLib = await import('pdfjs-dist');

  // Set worker source — use the bundled legacy worker
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
  const pdf = await loadingTask.promise;
  const page = await pdf.getPage(pageNumber);

  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;

  const dataUrl = canvas.toDataURL('image/png');

  // Clean up
  page.cleanup();
  await pdf.destroy();

  return dataUrl;
}

/**
 * renderAllThumbnails — renders all pages of a PDF.
 *
 * @param {ArrayBuffer} arrayBuffer
 * @param {number}      scale
 * @param {function}    onProgress(index, total) — optional progress callback
 * @returns {Promise<string[]>} array of PNG data URLs
 */
export async function renderAllThumbnails(arrayBuffer, scale = 0.4, onProgress) {
  const pdfjsLib = await import('pdfjs-dist');

  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
  }

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer.slice(0) });
  const pdf = await loadingTask.promise;
  const total = pdf.numPages;
  const thumbs = [];

  for (let i = 1; i <= total; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    thumbs.push(canvas.toDataURL('image/png'));
    page.cleanup();
    onProgress?.(i, total);
  }

  await pdf.destroy();
  return thumbs;
}
