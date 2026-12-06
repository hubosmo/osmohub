import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run dev:oxigeno` usa uma pasta de build própria para rodar junto com a Osmo (scripts/dev-marca.mjs)
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "localhost:3001"],
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
