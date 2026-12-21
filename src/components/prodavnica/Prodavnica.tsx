import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shop/ProductCard";
import { ButtonLink } from "@/components/ui";
import { brojAktivnih, linkProdavnice, PRAZNI_FILTERI } from "@/lib/prodavnica";
import {
  filteriIzUrla,
  kategorijeProdavnice,
  opcijeFiltera,
  proizvodiZaStranu,
  type UpitIzUrla,
} from "@/lib/prodavnica-server";
import { OkvirProdavnice } from "./OkvirProdavnice";
import { Paginacija } from "./Paginacija";
import { ZaglavljeProdavnice } from "./ZaglavljeProdavnice";

type ProdavnicaProps = {
  params?: Promise<{ kategorija: string }>;
  searchParams: Promise<UpitIzUrla>;
};

// Ceo sadržaj za /prodavnica i /prodavnica/[kategorija]
export async function Prodavnica({ params, searchParams }: ProdavnicaProps) {
  const slug = (await params)?.kategorija;
  const { filteri, stanje, ispravni } = filteriIzUrla(await searchParams, slug);

  const kategorije = await kategorijeProdavnice();
  const aktivna = kategorije.find((k) => k.slug === slug);
  if (slug && !aktivna) notFound();

  const [{ proizvodi, meta }, opcije] = await Promise.all([proizvodiZaStranu(filteri), opcijeFiltera(slug)]);

  return (
    <>
      <ZaglavljeProdavnice kategorije={kategorije} aktivna={aktivna} stanje={stanje} />

      <OkvirProdavnice kategorija={slug} stanje={stanje} opcije={opcije} ukupno={meta.total}>
        {!ispravni && (
          <p className="mb-5 rounded-2xl bg-snow px-5 py-4 font-medium">
            Filteri iz ovog linka nisu ispravni, pa prikazujemo celu ponudu.
          </p>
        )}

        {proizvodi.length === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-3xl bg-snow p-6 sm:p-10">
            <h2 className="text-2xl font-black uppercase">Ništa za zagrljaj</h2>
            {brojAktivnih(stanje) > 0 ? (
              <>
                <p className="text-carbon/70">Nijedan proizvod ne odgovara svim izabranim filterima. Skloni neki i probaj ponovo.</p>
                <ButtonLink href={linkProdavnice(slug, { ...PRAZNI_FILTERI, sort: stanje.sort })} scroll={false}>
                  Poništi filtere
                </ButtonLink>
              </>
            ) : (
              <p className="text-carbon/70">Ovde još nema proizvoda. Navrati uskoro.</p>
            )}
          </div>
        ) : (
          <>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
              {proizvodi.map((p) => (
                <li key={p.id}>
                  <ProductCard
                    proizvod={{
                      slug: p.slug,
                      naziv: p.naziv,
                      cena: p.cena,
                      slika: p.slika ?? "/brand/znak-crni.svg",
                      kolekcija: p.sifra,
                      podnaslov: p.kategorija.naziv,
                      rasprodato: !p.naStanju,
                    }}
                  />
                </li>
              ))}
            </ul>
            <Paginacija kategorija={slug} stanje={stanje} strana={meta.page} ukupnoStrana={meta.totalPages} />
          </>
        )}
      </OkvirProdavnice>
    </>
  );
}
