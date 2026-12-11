import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Auth com cookies exige renderização dinâmica previsível
  experimental: {
    serverActions: {
      // Logo do estúdio (multipart) pode passar de 1 MB
      bodySizeLimit: "3mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
