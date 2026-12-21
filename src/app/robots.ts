import type { MetadataRoute } from "next";
import { punaAdresa } from "@/lib/seo";

// Korpa, nalog, prijava i pretraga imaju robots: noindex u svojim stranicama, pa ih ovde ne blokiramo
// (pretraživač mora da otvori stranicu da bi video noindex).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: ["/", "/api/proizvodi/"], disallow: ["/admin", "/api/"] },
    sitemap: punaAdresa("/sitemap.xml"),
  };
}
