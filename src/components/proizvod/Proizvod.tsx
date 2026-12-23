import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DugmeListaZelja } from "@/components/listaZelja/DugmeListaZelja";
import { PovezaniProizvodi } from "@/components/shop/PovezaniProizvodi";
import { SekcijaRecenzija } from "@/components/recenzije/SekcijaRecenzija";
import { JsonLd } from "@/components/seo/JsonLd";
import { RatingStars } from "@/components/ui/RatingStars";
import { formatCena } from "@/lib/format";
import { jsonLdProizvoda, jsonLdPutanje } from "@/lib/json-ld";
import { oceneIzKesa, povezaniIzKesa } from "@/lib/kes-kataloga";
import { redosledProizvoda } from "@/lib/prodavnica-server";
import { proizvodZaStranicu } from "@/lib/proizvod-server";
import { punaAdresa } from "@/lib/seo";
import { tabelaVelicina } from "@/lib/tabela-velicina";
import { Deljenje } from "./Deljenje";
import { RedosledListanja } from "./ListanjeProizvoda";
import { Galerija } from "./Galerija";
import { IzborVarijante } from "./IzborVarijante";
import { OdeljciProizvoda } from "./OdeljciProizvoda";

async function Povezani({ slug }: { slug: string }) {
  return <PovezaniProizvodi {...await povezaniIzKesa(slug)} className="mt-16 sm:mt-24" />;
}

// Cela stranica proizvoda. Kad se proizvod otvori preko prodavnice, prikazuje ga SadrzajProzora.
export async function Proizvod({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await proizvodZaStranicu(slug);
  if (!p) notFound();

  const [ocene, redosled] = await Promise.all([oceneIzKesa([p.id]), redosledProizvoda()]);
  const ocena = ocene.get(p.id); // zadatak 25

  return (
    <>
      <RedosledListanja vrsta="svi" proizvodi={redosled} />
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

          <OdeljciProizvoda proizvod={p} />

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
