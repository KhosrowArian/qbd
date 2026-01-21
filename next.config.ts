import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use webpack instead of Turbopack for now to handle PDF.js workers
  // Or explicitly set empty turbopack config
  turbopack: {},
  // External packages that should not be bundled
  serverExternalPackages: ['pdf-parse'],
};

export default nextConfig;
