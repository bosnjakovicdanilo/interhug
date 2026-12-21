import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AVIF je manji od WebP; browser koji ga ne podržava dobija WebP.
  images: { formats: ["image/avif", "image/webp"] },
  cacheComponents: true,
  partialPrefetching: true,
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
