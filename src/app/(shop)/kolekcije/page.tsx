import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Komad, Poglavlje } from "@/components/kolekcije/Poglavlje";
import { RedosledListanja } from "@/components/proizvod/ListanjeProizvoda";
import { ButtonLink } from "@/components/ui";
import { KOLEKCIJA, proizvodiKolekcije } from "@/lib/pocetna";
import { seo } from "@/lib/seo";
import { ZAGRLJAJI } from "@/lib/zagrljaji";

export const metadata: Metadata = seo({
  naslov: `Kolekcija ${KOLEKCIJA}`,
  opis: `Interhug kolekcija ${KOLEKCIJA}: majice, duksevi i dodaci u bordo, crnoj, beloj i bež boji. Svaki komad priča o jednom zagrljaju.`,
  putanja: "/kolekcije",
});

const NASLOVNE = [
  { slika: "/images/pocetna/polaroid-mamina-ljubav.jpg", mesto: "left-0 top-[4%] -rotate-6" },
  { slika: "/images/pocetna/polaroid-voli-me.jpg", mesto: "right-0 top-0 rotate-5" },
  { slika: "/images/pocetna/polaroid-ti-i-ja.jpg", mesto: "bottom-0 left-[26%] -rotate-1" },
];

// Naslovna strana kolekcije, kao korice albuma
function Naslovna() {
  return (
    <header className="poglavlje mreza grid items-center gap-10 px-[var(--ivica-headera)] py-10 lg:grid-cols-2 lg:py-6">
      <div className="flex flex-col items-start gap-6">
        <h1 className="text-[clamp(56px,min(8.4vw,19svh),170px)] font-black uppercase leading-[0.89] tracking-[-0.03em]">
          Zima <span className="block">2026/27</span>
        </h1>
        <p className="max-w-md text-pretty text-lg text-carbon/80">
          Kolekcija ispričana kroz {ZAGRLJAJI.length} zagrljaja. Skroluj kao da listaš album, a klikni na komad koji te podseti na nekoga.
        </p>
      </div>
      <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[min(520px,68svh)]">
        {NASLOVNE.map((n, i) => (
          <div key={n.slika} className={`absolute w-[52%] bg-white p-[2.6%] pb-[8%] shadow-polaroid ${n.mesto}`}>
            <Image src={n.slika} alt="" width={840} height={840} loading="eager" fetchPriority={i === 2 ? "high" : undefined} sizes="(min-width: 1024px) 270px, 48vw" className="h-auto w-full" />
          </div>
        ))}
      </div>
    </header>
  );
}

// Čitanje searchParams odlaže upit do posete, pa build radi i bez baze, a link iz menija ipak može da pripremi stranicu unapred.
async function Zagrljaji({ searchParams }: { searchParams: PageProps<"/kolekcije">["searchParams"] }) {
  await searchParams;
  const proizvodi = await proizvodiKolekcije(KOLEKCIJA);
  const poSlugu = new Map(proizvodi.map((p) => [p.slug, p]));
  const poglavlja = ZAGRLJAJI.map((z) => ({ zagrljaj: z, komadi: z.komadi.flatMap((s) => poSlugu.get(s) ?? []) }));
  const uPricama = poglavlja.flatMap((p) => p.komadi);
  // Komad koji je dodat iz admin panela, a još nema svoju priču, ide na kraj
  const ostali = proizvodi.filter((p) => !uPricama.includes(p));

  return (
    <>
      <RedosledListanja proizvodi={[...uPricama, ...ostali].map(({ slug, naziv }) => ({ slug, naziv }))} />
      {poglavlja.map(({ zagrljaj, komadi }, i) => (
        <Poglavlje key={zagrljaj.naslov} zagrljaj={zagrljaj} redni={i + 1} ukupno={poglavlja.length} proizvodi={komadi} />
      ))}
      {ostali.length > 0 && (
        <section className="mreza relative px-[var(--ivica-headera)] py-14">
          <h2 className="mb-8 text-4xl font-black uppercase leading-none">Još iz kolekcije</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {ostali.map((p) => (
              <li key={p.slug}>
                <Komad proizvod={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function KosturPoglavlja() {
  return <div role="status" aria-label="Učitavanje kolekcije" className="poglavlje min-h-[70svh] animate-pulse bg-paper-dark" />;
}

// Kolekcija kao album: poglavlja preko celog ekrana koja se skrolovanjem slažu jedno preko drugog. Bez cena, one su u prodavnici.
export default function KolekcijePage({ searchParams }: PageProps<"/kolekcije">) {
  return (
    <main className="flex-1">
      <div>
        <Naslovna />
        <Suspense fallback={<KosturPoglavlja />}>
          <Zagrljaji searchParams={searchParams} />
        </Suspense>
      </div>
      <div className="flex justify-center px-4 pt-16">
        <ButtonLink href="/prodavnica" varijanta="secondary">
          Svi proizvodi i cene
        </ButtonLink>
      </div>
    </main>
  );
}
