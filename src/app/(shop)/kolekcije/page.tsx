import type { Metadata } from "next";
import { Suspense } from "react";
import { KosturMreze, MrezaProizvoda } from "@/components/shop/MrezaProizvoda";
import { KOLEKCIJA, proizvodiKolekcije } from "@/lib/pocetna";

export const metadata: Metadata = {
  title: "Kolekcije | Interhug",
};

async function Proizvodi() {
  return <MrezaProizvoda proizvodi={await proizvodiKolekcije(KOLEKCIJA)} />;
}

export default function KolekcijePage() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <header className="mb-10 flex flex-col gap-5 sm:mb-14">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-wine">Kolekcija</p>
        <h1 className="text-5xl font-black uppercase leading-[0.9] sm:text-7xl lg:text-8xl">{KOLEKCIJA}</h1>
        <p className="max-w-2xl text-lg text-carbon/80">
          Svaki komad priča o jednom zagrljaju: maminom, o prvoj simpatiji, o prijateljima. Bordo, crna, bela i bež, i poruke koje te
          podsete na nekoga.
        </p>
      </header>
      <Suspense fallback={<KosturMreze broj={12} />}>
        <Proizvodi />
      </Suspense>
    </main>
  );
}
