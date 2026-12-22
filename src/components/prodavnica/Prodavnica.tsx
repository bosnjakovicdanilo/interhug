import { notFound } from "next/navigation";
import { RedosledListanja } from "@/components/proizvod/ListanjeProizvoda";
import { MrezaProizvoda } from "@/components/shop/MrezaProizvoda";
import { ButtonLink } from "@/components/ui";
import { brojAktivnih, linkProdavnice, PRAZNI_FILTERI } from "@/lib/prodavnica";
import { kategorijeIzKesa } from "@/lib/kes-kataloga";
import {
  filteriIzUrla,
  opcijeFiltera,
  proizvodiZaStranu,
  redosledProizvoda,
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

  const kategorije = await kategorijeIzKesa();
  const aktivna = kategorije.find((k) => k.slug === slug);
  if (slug && !aktivna) notFound();

  const [{ proizvodi, meta }, opcije, redosled] = await Promise.all([
    proizvodiZaStranu(filteri),
    opcijeFiltera(slug),
    redosledProizvoda(filteri),
  ]);

  return (
    <>
      <RedosledListanja proizvodi={redosled} />
      <ZaglavljeProdavnice kategorije={kategorije} aktivna={aktivna} stanje={stanje} />

      <OkvirProdavnice kategorija={slug} stanje={stanje} opcije={opcije} ukupno={meta.total}>
        {!ispravni && (
          <p className="mb-5 rounded-2xl bg-snow px-5 py-4 text-center font-medium">
            Filteri iz ovog linka nisu ispravni, pa prikazujemo celu ponudu.
          </p>
        )}

        {proizvodi.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-14 text-center">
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
            <h2 className="sr-only">Proizvodi</h2>
            <MrezaProizvoda proizvodi={proizvodi} naVrhu />
            <Paginacija
              strana={meta.page}
              ukupnoStrana={meta.totalPages}
              link={(broj) => linkProdavnice(slug, stanje, broj)}
            />
          </>
        )}
      </OkvirProdavnice>
    </>
  );
}
