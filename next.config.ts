import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Samo WebP: AVIF je nešto manji, ali se pri prvom otvaranju pakuje oko tri puta duže.
  // Slike proizvoda se ne menjaju pod istim imenom, pa gotove ostaju u kešu mesec dana.
  images: { formats: ["image/webp"], minimumCacheTTL: 60 * 60 * 24 * 31 },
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
