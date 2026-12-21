import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturProizvoda } from "@/components/proizvod/KosturProizvoda";
import { Proizvod } from "@/components/proizvod/Proizvod";
import { proizvodZaStranicu } from "@/lib/proizvod-server";

type Props = PageProps<"/proizvodi/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await proizvodZaStranicu((await params).slug);
  if (!p) return { title: "Proizvod ne postoji | Interhug" };
  return { title: `${p.naziv} | Interhug`, description: p.kratakOpis };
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
