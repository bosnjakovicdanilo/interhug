import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { DugmeListaZelja } from "@/components/listaZelja/DugmeListaZelja";
import { PovezaniProizvodi } from "@/components/shop/PovezaniProizvodi";
import { SekcijaRecenzija } from "@/components/recenzije/SekcijaRecenzija";
import { JsonLd } from "@/components/seo/JsonLd";
import { RatingStars } from "@/components/ui/RatingStars";
import { PODACI } from "@/lib/chatbot";
import { formatCena } from "@/lib/format";
import { jsonLdProizvoda, jsonLdPutanje } from "@/lib/json-ld";
import { CENA_DOSTAVE } from "@/lib/placanje";
import { oceneIzKesa, povezaniIzKesa } from "@/lib/kes-kataloga";
import { redosledProizvoda } from "@/lib/prodavnica-server";
import { proizvodZaStranicu } from "@/lib/proizvod-server";
import { punaAdresa } from "@/lib/seo";
import { tabelaVelicina } from "@/lib/tabela-velicina";
import { Deljenje } from "./Deljenje";
import { RedosledListanja } from "./ListanjeProizvoda";
import { Galerija } from "./Galerija";
import { IzborVarijante } from "./IzborVarijante";

function Odeljak({ naslov, otvoren, children }: { naslov: string; otvoren?: boolean; children: ReactNode }) {
  return (
    <details open={otvoren} className="group border-b border-carbon/15 py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">
        {naslov}
        <span aria-hidden className="text-xl leading-none transition group-open:rotate-45">+</span>
      </summary>
      <div className="mt-3 flex flex-col gap-2 text-carbon/75">{children}</div>
    </details>
  );
}

async function Povezani({ slug }: { slug: string }) {
  return <PovezaniProizvodi {...await povezaniIzKesa(slug)} className="mt-16 sm:mt-24" />;
}

type ProizvodProps = {
  params: Promise<{ slug: string }>;
  uProzoru?: boolean; // otvoren preko prodavnice: bez putanje i podataka za pretraživače
};

export async function Proizvod({ params, uProzoru = false }: ProizvodProps) {
  const { slug } = await params;
  const p = await proizvodZaStranicu(slug);
  if (!p) notFound();

  const [ocene, redosled] = await Promise.all([oceneIzKesa([p.id]), redosledProizvoda()]);
  const ocena = ocene.get(p.id); // zadatak 25
  const jeTekstil = p.varijante.some((v) => v.velicina !== "UNI");

  return (
    <>
      <RedosledListanja vrsta="svi" proizvodi={redosled} />
      {!uProzoru && (
        <>
          <JsonLd podaci={jsonLdProizvoda(p, ocena)} />
          <JsonLd
            podaci={jsonLdPutanje([
              { naziv: "Prodavnica", putanja: "/prodavnica" },
              { naziv: p.kategorija.naziv, putanja: `/prodavnica/${p.kategorija.slug}` },
              { naziv: p.naziv, putanja: `/proizvodi/${p.slug}` },
            ])}
          />
          <nav aria-label="Putanja" className="mb-6 text-sm text-carbon/70">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href="/prodavnica" className="hover:text-wine">Prodavnica</Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href={`/prodavnica/${p.kategorija.slug}`} className="hover:text-wine">{p.kategorija.naziv}</Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page">{p.naziv}</li>
            </ol>
          </nav>
        </>
      )}

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14 xl:gap-18">
        <Galerija key={p.id} slike={p.slike} opis={[`Interhug ${p.naziv}`, ...p.boje.map((b) => b.naziv.toLowerCase())].join(", ")} />

        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-3">
            <h1 className="text-balance text-4xl font-black uppercase leading-[0.95] sm:text-5xl xl:text-6xl">{p.naziv}</h1>
            {ocena && (
              <a href="#recenzije" className="self-start hover:opacity-80">
                <RatingStars ocena={ocena.prosek} brojRecenzija={ocena.broj} />
              </a>
            )}
            <p className="text-2xl font-black">{formatCena(p.cena)}</p>
          </header>

          <p className="text-lg text-carbon/80">{p.kratakOpis}</p>

          <IzborVarijante
            key={p.id}
            proizvod={{ slug: p.slug, naziv: p.naziv, cena: p.cena, slika: p.slika }}
            boje={p.boje}
            varijante={p.varijante}
            tabela={tabelaVelicina(p.kategorija.slug)}
            srce={<DugmeListaZelja slug={p.slug} prikaz="okruglo" />}
          />

          <div className="border-t border-carbon/15">
            <Odeljak naslov="Priča" otvoren>
              <p>{p.opis}</p>
            </Odeljak>
            {(p.materijal || jeTekstil) && (
              <Odeljak naslov={jeTekstil ? "Materijal i nega" : "Materijal"}>
                {p.materijal && <p>{p.materijal}</p>}
                {jeTekstil && <p>Peri na 30 °C, okrenuto na naličje. Bez izbeljivača i bez sušenja u mašini.</p>}
              </Odeljak>
            )}
            <Odeljak naslov="Dostava i povraćaj">
              <p>
                Dostava je {formatCena(CENA_DOSTAVE)} i stiže za {PODACI.dostavaRok}.
              </p>
              <p>Proizvod možeš da vratiš ili zameniš u roku od {PODACI.rokZaPovracaj} od prijema, ako je nenošen i sa etiketom.</p>
            </Odeljak>
          </div>

          <Deljenje adresa={punaAdresa(`/proizvodi/${p.slug}`)} naziv={p.naziv} />
        </div>
      </div>

      <Suspense fallback={null}>
        <Povezani slug={p.slug} />
      </Suspense>

      <SekcijaRecenzija key={p.id} slug={p.slug} />
    </>
  );
}
