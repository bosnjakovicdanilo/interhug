import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProdavnice } from "@/components/prodavnica/KosturProdavnice";
import { Prodavnica } from "@/components/prodavnica/Prodavnica";
import { ADRESA_ZA_BUILD, kategorijaZaNaslov } from "@/lib/katalog-seo";
import { seo } from "@/lib/seo";

type Props = PageProps<"/prodavnica/[kategorija]">;

export function generateStaticParams() {
  return [{ kategorija: ADRESA_ZA_BUILD }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kategorija: slug } = await params;
  const kategorija = await kategorijaZaNaslov(slug);
  if (!kategorija) return { title: "Kategorija ne postoji | Interhug", robots: { index: false } };
  return seo({
    naslov: kategorija.naziv,
    opis: `${kategorija.naziv} brenda Interhug sa porukama o ljubavi i bliskosti. Izaberi veličinu, boju i cenu i poruči onlajn.`,
    putanja: `/prodavnica/${slug}`,
  });
}

export default function KategorijaPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<KosturProdavnice />}>
      <Prodavnica params={params} searchParams={searchParams} />
    </Suspense>
  );
}
