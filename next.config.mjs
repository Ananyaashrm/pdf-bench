/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {},
  // canvas alias needed for pdfjs in browser — handled at runtime (dynamic import), no build config needed
};

export default nextConfig;
