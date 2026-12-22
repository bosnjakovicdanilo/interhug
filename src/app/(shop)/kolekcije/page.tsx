import type { Metadata } from "next";
import { Suspense } from "react";
import { RedosledListanja } from "@/components/proizvod/ListanjeProizvoda";
import { Polaroid } from "@/components/shop/Polaroid";
import { SlikaProizvoda } from "@/components/shop/SlikaProizvoda";
import { KOLEKCIJA, proizvodiKolekcije } from "@/lib/pocetna";
import { seo } from "@/lib/seo";

export const metadata: Metadata = seo({
  naslov: `Kolekcija ${KOLEKCIJA}`,
  opis: `Interhug kolekcija ${KOLEKCIJA}: majice, duksevi i dodaci u bordo, crnoj, beloj i bež boji. Svaki komad priča o jednom zagrljaju.`,
  putanja: "/kolekcije",
});

const zid = "flex flex-wrap justify-center gap-x-[clamp(14px,3vw,44px)] gap-y-[clamp(26px,3.4vw,52px)]";
const mesto = "w-[calc((100%-clamp(14px,3vw,44px))/2)] md:w-[calc((100%-3*clamp(14px,3vw,44px))/4)]";
const NAGIBI = ["-rotate-2 md:-rotate-3", "rotate-2 md:rotate-[1.5deg]", "-rotate-2 md:-rotate-[1.5deg]", "rotate-2 md:rotate-3"];

// Cela kolekcija kao zid polaroida.
// Čitanje searchParams odlaže upit do posete, pa build radi i bez baze, a link iz menija ipak može da pripremi stranicu unapred.
async function Zid({ searchParams }: { searchParams: PageProps<"/kolekcije">["searchParams"] }) {
  await searchParams;
  const proizvodi = await proizvodiKolekcije(KOLEKCIJA);
  return (
    <>
      <RedosledListanja proizvodi={proizvodi.map(({ slug, naziv }) => ({ slug, naziv }))} />
      <ul className={zid}>
        {proizvodi.map((p, i) => (
          <li key={p.id} className={mesto}>
            <Polaroid
              href={`/proizvodi/${p.slug}`}
              natpis={p.naziv.replace(" Heavyweight", "")}
              className={`${i % 3 === 0 ? "selotejp" : ""} group text-[clamp(18px,1.9vw,27px)] ${NAGIBI[i % NAGIBI.length]}`}
            >
              <SlikaProizvoda
                slika={p.slika ?? "/brand/znak-crni.svg"}
                alt=""
                odnos={1}
                sizes="(min-width: 1280px) 310px, (min-width: 768px) 26vw, 52vw"
                ucitaj={i === 0 ? "prva" : i < 4 ? "vidljiva" : undefined}
              />
            </Polaroid>
          </li>
        ))}
      </ul>
    </>
  );
}

function KosturZida() {
  return (
    <div role="status" aria-label="Učitavanje proizvoda" className={zid}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className={`aspect-[4/5] animate-pulse bg-paper-dark ${mesto}`} />
      ))}
    </div>
  );
}

export default function KolekcijePage({ searchParams }: PageProps<"/kolekcije">) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <header className="mb-10 text-center sm:mb-14">
        <h1 className="text-5xl font-black uppercase leading-[0.9] sm:text-7xl">{KOLEKCIJA}</h1>
        <p className="mx-auto mt-4 max-w-xl text-balance text-lg text-carbon/75">
          Bordo, crna, bela i bež, i poruke koje te podsete na nekoga.
        </p>
      </header>
      <h2 className="sr-only">Proizvodi u kolekciji</h2>
      <Suspense fallback={<KosturZida />}>
        <Zid searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
