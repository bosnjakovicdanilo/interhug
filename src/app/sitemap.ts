import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { podaciZaMapuSajta } from "@/lib/katalog-seo";
import { punaAdresa } from "@/lib/seo";

async function stavke(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const { kategorije, proizvodi } = await podaciZaMapuSajta();
  return [
    { url: punaAdresa("/"), changeFrequency: "weekly", priority: 1 },
    { url: punaAdresa("/prodavnica"), changeFrequency: "daily", priority: 0.9 },
    ...kategorije.map((k) => ({
      url: punaAdresa(`/prodavnica/${k.slug}`),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    { url: punaAdresa("/kolekcije"), changeFrequency: "weekly", priority: 0.7 },
    ...proizvodi.map((p) => ({
      url: punaAdresa(`/proizvodi/${p.slug}`),
      lastModified: p.datumKreiranja,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: p.slike.map(punaAdresa),
    })),
  ];
}

// Pravi se pri prvoj poseti, a ne pri buildu, pa build radi i bez baze.
export default async function sitemap() {
  await connection();
  return stavke();
}
