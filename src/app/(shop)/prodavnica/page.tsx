import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProdavnice } from "@/components/prodavnica/KosturProdavnice";
import { Prodavnica } from "@/components/prodavnica/Prodavnica";
import { seo } from "@/lib/seo";

// Adrese sa filterima i stranama vode na istu kanonsku adresu, da pretraživač ne vidi duplikate.
export const metadata: Metadata = seo({
  naslov: "Prodavnica: majice, duksevi i dodaci",
  opis: "Cela ponuda brenda Interhug na jednom mestu: unisex majice, duksevi, kape, čarape, šolje i cegeri. Izaberi veličinu, boju i cenu.",
  putanja: "/prodavnica",
});

export default function ProdavnicaPage({ searchParams }: PageProps<"/prodavnica">) {
  return (
    <Suspense fallback={<KosturProdavnice naslov="Prodavnica" />}>
      <Prodavnica searchParams={searchParams} />
    </Suspense>
  );
}
