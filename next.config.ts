import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Samo WebP: AVIF je nešto manji, ali se pri prvom otvaranju pakuje oko tri puta duže.
  // Slike proizvoda se ne menjaju pod istim imenom, pa gotove ostaju u kešu mesec dana.
  images: { formats: ["image/webp"], minimumCacheTTL: 60 * 60 * 24 * 31 },
  // Lista želja je sada deo naloga, stari linkovi i dalje rade.
  redirects: async () => [{ source: "/lista-zelja", destination: "/nalog/sacuvano", permanent: true }],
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
