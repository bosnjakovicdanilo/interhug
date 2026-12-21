import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProizvoda } from "@/components/proizvod/KosturProizvoda";
import { Proizvod } from "@/components/proizvod/Proizvod";
import { ADRESA_ZA_BUILD, proizvodZaNaslov } from "@/lib/katalog-seo";
import { seo } from "@/lib/seo";

type Props = PageProps<"/proizvodi/[slug]">;

export function generateStaticParams() {
  return [{ slug: ADRESA_ZA_BUILD }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await proizvodZaNaslov(slug);
  if (!p) return { title: "Proizvod ne postoji | Interhug", robots: { index: false } };
  return seo({
    naslov: `${p.naziv} | ${p.kategorija}`,
    opis: p.kratakOpis,
    putanja: `/proizvodi/${slug}`,
    slika: p.slike[0] ? { url: p.slike[0], alt: p.naziv } : null,
  });
}

export default function ProizvodPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-10">
      <Suspense fallback={<KosturProizvoda />}>
        <Proizvod params={params} />
      </Suspense>
    </main>
  );
}
