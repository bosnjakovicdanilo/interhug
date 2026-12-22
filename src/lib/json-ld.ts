// Strukturirani podaci: brend, sajt, proizvod i putanja (zadatak 36).
import { PROFILI } from "@/lib/drustvene-mreze";
import type { ProizvodDetalji } from "@/shared/types";
import { ADRESA_SAJTA, OPIS_SAJTA, punaAdresa, SAJT } from "@/lib/seo";

const ID_BRENDA = `${ADRESA_SAJTA}/#brend`;

export const jsonLdBrenda = {
  "@graph": [
    {
      "@type": "Organization",
      "@id": ID_BRENDA,
      name: SAJT,
      url: ADRESA_SAJTA,
      logo: punaAdresa("/brand/logo-horizontalni.svg"),
      description: OPIS_SAJTA,
      ...(PROFILI.length > 0 && { sameAs: PROFILI }),
    },
    {
      "@type": "WebSite",
      name: SAJT,
      url: ADRESA_SAJTA,
      inLanguage: "sr-Latn",
      publisher: { "@id": ID_BRENDA },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${ADRESA_SAJTA}/pretraga?q={upit}` },
        "query-input": "required name=upit",
      },
    },
  ],
};

export function jsonLdProizvoda(p: ProizvodDetalji, ocena?: { prosek: number; broj: number }) {
  return {
    "@type": "Product",
    name: p.naziv,
    description: p.kratakOpis,
    sku: p.sifra,
    category: p.kategorija.naziv,
    image: p.slike.map(punaAdresa),
    ...(p.materijal && { material: p.materijal }),
    ...(p.boje.length > 0 && { color: p.boje.map((b) => b.naziv).join(", ") }),
    brand: { "@type": "Brand", name: SAJT },
    offers: {
      "@type": "Offer",
      url: punaAdresa(`/proizvodi/${p.slug}`),
      price: p.cena,
      priceCurrency: "RSD",
      itemCondition: "https://schema.org/NewCondition",
      availability: `https://schema.org/${p.naStanju ? "InStock" : "OutOfStock"}`,
      seller: { "@type": "Organization", "@id": ID_BRENDA, name: SAJT },
    },
    // Bez recenzija nema ni ocene: Google ne prihvata prosek od nula ocena.
    ...(ocena && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: ocena.prosek, reviewCount: ocena.broj, bestRating: 5 },
    }),
  };
}

export function jsonLdPutanje(stavke: { naziv: string; putanja: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: stavke.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.naziv,
      item: punaAdresa(s.putanja),
    })),
  };
}
