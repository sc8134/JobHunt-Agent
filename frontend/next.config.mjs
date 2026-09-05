/** @type {import('next').NextConfig} */
const nextConfig = {
  // Proxy is handled by src/app/api/backend/[...path]/route.ts
  // Using a Route Handler instead of rewrites removes the ~30 s timeout cap
  // and correctly forwards multipart/form-data bodies for PDF uploads.
};

export default nextConfig;
