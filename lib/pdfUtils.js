/**
 * pdfUtils.js — pdf-lib helpers for all 5 tools.
 * All functions are client-side only (call from 'use client' components).
 */

import { PDFDocument, degrees } from 'pdf-lib';

/* ─────────────────────────── MERGE ─────────────────────────── */

/**
 * Merge multiple PDF ArrayBuffers into one and return its Uint8Array.
 * @param {ArrayBuffer[]} buffers  — ordered list of PDF buffers
 */
export async function mergePDFs(buffers) {
  const merged = await PDFDocument.create();
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf);
    const pageIndices = src.getPageIndices();
    const copied = await merged.copyPages(src, pageIndices);
    copied.forEach((p) => merged.addPage(p));
  }
  return merged.save();
}

/* ─────────────────────────── SPLIT ─────────────────────────── */

/**
 * Extract a subset of pages from a PDF.
 * @param {ArrayBuffer} buffer
 * @param {number[]}    pageIndices  — 0-indexed page numbers to keep
 */
export async function splitPDF(buffer, pageIndices) {
  const src = await PDFDocument.load(buffer);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, pageIndices);
  copied.forEach((p) => out.addPage(p));
  return out.save();
}

/* ─────────────────────────── ROTATE ─────────────────────────── */

/**
 * Rotate selected pages of a PDF.
 * @param {ArrayBuffer}         buffer
 * @param {Map<number, number>} rotationMap  — pageIndex (0-based) → degrees to ADD (90 | 180 | 270)
 */
export async function rotatePDF(buffer, rotationMap) {
  const doc = await PDFDocument.load(buffer);
  doc.getPages().forEach((page, i) => {
    const add = rotationMap.get(i);
    if (add != null) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + add) % 360));
    }
  });
  return doc.save();
}

/* ─────────────────────────── REORDER / REMOVE ──────────────── */

/**
 * Reorder and/or remove pages.
 * @param {ArrayBuffer} buffer
 * @param {number[]}    newOrder  — 0-indexed page numbers in desired order
 */
export async function reorderPDF(buffer, newOrder) {
  const src = await PDFDocument.load(buffer);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, newOrder);
  copied.forEach((p) => out.addPage(p));
  return out.save();
}

/* ─────────────────────────── IMAGES → PDF ──────────────────── */

/**
 * Combine images (JPEG/PNG) into a single PDF, one image per page.
 * @param {ArrayBuffer[]} imageBuffers  — ordered list of image buffers
 * @param {string[]}      mimeTypes     — matching mime types ('image/jpeg' | 'image/png')
 */
export async function imagesToPDF(imageBuffers, mimeTypes) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < imageBuffers.length; i++) {
    const buf = imageBuffers[i];
    const mime = mimeTypes[i];
    let img;
    if (mime === 'image/png') {
      img = await doc.embedPng(buf);
    } else {
      img = await doc.embedJpg(buf);
    }
    const { width, height } = img.scale(1);
    const page = doc.addPage([width, height]);
    page.drawImage(img, { x: 0, y: 0, width, height });
  }
  return doc.save();
}

/* ─────────────────────────── UTIL ──────────────────────────── */

/**
 * Turn a Uint8Array into an object-URL download and trigger it.
 * @param {Uint8Array} bytes
 * @param {string}     filename
 */
export function downloadBytes(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Count pages in an ArrayBuffer without rendering */
export async function countPages(buffer) {
  const doc = await PDFDocument.load(buffer);
  return doc.getPageCount();
}
