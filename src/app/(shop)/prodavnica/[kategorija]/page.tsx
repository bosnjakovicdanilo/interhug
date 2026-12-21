import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProdavnice } from "@/components/prodavnica/KosturProdavnice";
import { Prodavnica } from "@/components/prodavnica/Prodavnica";
import { kategorijeProdavnice } from "@/lib/prodavnica-server";

type Props = PageProps<"/prodavnica/[kategorija]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kategorija: slug } = await params;
  const kategorija = (await kategorijeProdavnice()).find((k) => k.slug === slug);
  if (!kategorija) return { title: "Kategorija ne postoji | Interhug" };
  return {
    title: `${kategorija.naziv} | Interhug`,
    description: `${kategorija.naziv} brenda Interhug. Izaberi veličinu, boju i cenu.`,
  };
}

export default function KategorijaPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<KosturProdavnice />}>
      <Prodavnica params={params} searchParams={searchParams} />
    </Suspense>
  );
}
