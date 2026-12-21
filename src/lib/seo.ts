// Naslovi, opisi, kanonske adrese i Open Graph za sve stranice (zadatak 35).
import type { Metadata } from "next";

export const SAJT = "Interhug";
export const ADRESA_SAJTA = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
export const OPIS_SAJTA =
  "Interhug je domaći brend odeće i dodataka. Majice, duksevi i sitnice sa porukama o ljubavi, bliskosti i zagrljajima.";

const SLIKA_SAJTA = {
  url: "/images/og-interhug.jpg",
  width: 1200,
  height: 630,
  alt: "Interhug: zagrljaj koji se nosi",
};

export const punaAdresa = (putanja: string) => new URL(putanja, `${ADRESA_SAJTA}/`).toString();

// Zajedničko za sve stranice. Next ne spaja openGraph iz layouta i stranice, pa ga koristi i seo().
export const OPEN_GRAPH = { siteName: SAJT, locale: "sr_RS", type: "website" as const, images: [SLIKA_SAJTA] };

type Seo = {
  naslov: string; // bez „| Interhug“, dodaje se samo
  opis: string;
  putanja: string; // kanonska adresa, bez filtera i ostalih parametara
  slika?: { url: string; alt: string } | null;
};

export function seo({ naslov, opis, putanja, slika }: Seo): Metadata {
  const title = naslov.includes(SAJT) ? naslov : `${naslov} | ${SAJT}`;
  return {
    title,
    description: opis,
    alternates: { canonical: putanja },
    openGraph: { ...OPEN_GRAPH, title, description: opis, url: putanja, images: [slika ?? SLIKA_SAJTA] },
    twitter: { card: "summary_large_image", title, description: opis, images: [slika ?? SLIKA_SAJTA] },
  };
}
