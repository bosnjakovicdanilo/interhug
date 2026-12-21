import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProdavnice } from "@/components/prodavnica/KosturProdavnice";
import { Prodavnica } from "@/components/prodavnica/Prodavnica";

export const metadata: Metadata = {
  title: "Prodavnica | Interhug",
  description: "Majice, duksevi i dodaci brenda Interhug. Pronađi nešto što grli.",
};

export default function ProdavnicaPage({ searchParams }: PageProps<"/prodavnica">) {
  return (
    <Suspense fallback={<KosturProdavnice naslov="Prodavnica" />}>
      <Prodavnica searchParams={searchParams} />
    </Suspense>
  );
}
