import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { RiArrowRightLine } from "@remixicon/react";
import { DugmeListaZelja } from "@/components/listaZelja/DugmeListaZelja";
import { RatingStars } from "@/components/ui/RatingStars";
import { formatCena } from "@/lib/format";
import { oceneIzKesa } from "@/lib/kes-kataloga";
import { redosledProizvoda } from "@/lib/prodavnica-server";
import { proizvodZaStranicu } from "@/lib/proizvod-server";
import { tabelaVelicina } from "@/lib/tabela-velicina";
import { Galerija } from "./Galerija";
import { IzborVarijante } from "./IzborVarijante";
import { LinkCelaStranica } from "./LinkCelaStranica";
import { RedosledListanja } from "./ListanjeProizvoda";
import { OdeljciProizvoda } from "./OdeljciProizvoda";

// Levo slika, desno podaci. Na telefonu slika dobija visinu koja ostane posle podataka, da sve stane bez skrolovanja.
// Na većem ekranu slika stoji, a desna strana se skroluje samo ako se otvori neki odeljak.
function Raspored({ slika, children }: { slika: ReactNode; children: ReactNode }) {
  return (
    <div className="lg:grid lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="h-[clamp(160px,calc(100svh-var(--visina-headera)-506px),33svh)] bg-foto lg:h-full lg:min-h-0">{slika}</div>
      <div className="skrol flex min-w-0 flex-col px-4 py-3 sm:px-6 lg:py-4 lg:h-full lg:px-9">
        <div className="my-auto flex flex-col gap-3 lg:gap-4">{children}</div>
      </div>
    </div>
  );
}

// Proizvod u prozoru: sve za kupovinu staje na jedan ekran. Recenzije i povezani proizvodi su na celoj stranici.
export async function SadrzajProzora({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await proizvodZaStranicu(slug);
  if (!p) notFound();

  const [ocene, redosled] = await Promise.all([oceneIzKesa([p.id]), redosledProizvoda()]);
  const ocena = ocene.get(p.id);
  const recenzije = `/proizvodi/${p.slug}#recenzije`;

  return (
    <Raspored slika={<Galerija key={p.id} slike={p.slike} opis={[`Interhug ${p.naziv}`, ...p.boje.map((b) => b.naziv.toLowerCase())].join(", ")} uProzoru />}>
      <RedosledListanja vrsta="svi" proizvodi={redosled} />

      <header className="flex flex-col gap-2">
        <h1 className="text-balance text-[26px] font-black uppercase leading-[0.95] sm:text-4xl">{p.naziv}</h1>
        <div className="flex items-center gap-4">
          <p className="text-xl font-black">{formatCena(p.cena)}</p>
          {ocena && (
            <LinkCelaStranica href={recenzije} className="flex hover:opacity-80">
              <RatingStars ocena={ocena.prosek} brojRecenzija={ocena.broj} />
            </LinkCelaStranica>
          )}
        </div>
        <p className="text-[15px] leading-snug text-carbon/80">{p.kratakOpis}</p>
      </header>

      <IzborVarijante
        key={p.id}
        proizvod={{ slug: p.slug, naziv: p.naziv, cena: p.cena, slika: p.slika }}
        boje={p.boje}
        varijante={p.varijante}
        tabela={tabelaVelicina(p.kategorija.slug)}
        srce={<DugmeListaZelja slug={p.slug} prikaz="okruglo" />}
        zbijeno
      />

      <div>
        <OdeljciProizvoda proizvod={p} zbijeno />
        <LinkCelaStranica href={recenzije} className="flex items-center justify-between py-2 text-[15px] font-bold hover:text-wine">
          Recenzije i slični proizvodi
          <RiArrowRightLine aria-hidden className="size-[18px]" />
        </LinkCelaStranica>
      </div>
    </Raspored>
  );
}

export function KosturProzora() {
  const blok = "animate-pulse bg-paper-dark";
  return (
    <div role="status" aria-label="Učitavanje proizvoda" className="h-full">
      <Raspored slika={null}>
        <div className={`h-16 rounded-2xl ${blok}`} />
        <div className={`h-24 rounded-2xl ${blok}`} />
        <div className={`h-12 rounded-full ${blok}`} />
        <div className={`h-32 rounded-2xl ${blok}`} />
      </Raspored>
    </div>
  );
}
