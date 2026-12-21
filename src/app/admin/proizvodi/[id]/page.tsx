import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BrisanjeProizvoda } from "@/components/admin/BrisanjeProizvoda";
import { FormaProizvoda } from "@/components/admin/FormaProizvoda";
import { UrednikVarijanti } from "@/components/admin/UrednikVarijanti";
import { UrednikVeza } from "@/components/admin/UrednikVeza";
import { Badge } from "@/components/ui";
import { velicinaEnum } from "@/db/schema";
import { kategorijeZaAdmin, proizvodZaAdmin, sviProizvodiUkratko } from "@/lib/admin-katalog";
import { zahtevajUlogu } from "@/lib/auth";
import { dostupniFilteri } from "@/lib/katalog";
import { jeUuid } from "@/lib/validacija-katalog";

export const metadata: Metadata = { title: "Izmena proizvoda" };
export const instant = false;

export default async function IzmenaProizvodaPage({ params, searchParams }: PageProps<"/admin/proizvodi/[id]">) {
  const { id } = await params;
  await zahtevajUlogu(`/admin/proizvodi/${id}`, "ADMIN", "MENADZER");
  if (!jeUuid(id)) notFound();

  const [p, kategorije, filteri, svi, sp] = await Promise.all([
    proizvodZaAdmin(id),
    kategorijeZaAdmin(),
    dostupniFilteri(),
    sviProizvodiUkratko(),
    searchParams,
  ]);
  if (!p) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/proizvodi" className="text-sm font-bold text-carbon/60 hover:text-wine">
          ← Proizvodi
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">{p.naziv}</h1>
          {!p.aktivan && <Badge ton="carbon">Sakriven</Badge>}
        </div>
        <p className="mt-2 text-carbon/70">
          {p.sifra}
          {p.aktivan && (
            <>
              {" · "}
              <Link href={`/proizvodi/${p.slug}`} className="font-bold text-wine underline-offset-4 hover:underline">
                Pogledaj u prodavnici ↗
              </Link>
            </>
          )}
        </p>
      </div>

      {sp.novo === "1" && (
        <p role="status" className="rounded-2xl bg-sea-green/15 px-5 py-4 font-bold text-pine-teal">
          Proizvod je napravljen. Sad mu dodaj veličine sa zalihama, inače kupci nemaju šta da izaberu.
        </p>
      )}

      <FormaProizvoda
        key={p.id}
        kategorije={kategorije}
        poznateBoje={filteri.boje}
        proizvod={{
          id: p.id,
          naziv: p.naziv,
          slug: p.slug,
          sifra: p.sifra,
          kratakOpis: p.kratakOpis,
          opis: p.opis,
          cena: p.cena,
          kategorijaId: p.kategorijaId,
          kolekcija: p.kolekcija,
          materijal: p.materijal,
          slike: p.slike,
          boje: p.boje,
          istaknut: p.istaknut,
          aktivan: p.aktivan,
        }}
      />
      <UrednikVarijanti proizvodId={p.id} boje={p.boje} velicine={velicinaEnum.enumValues} varijante={p.varijante} />
      <UrednikVeza proizvodId={p.id} cena={p.cena} svi={svi} upsell={p.veze.upsell} crossSell={p.veze.crossSell} />
      <BrisanjeProizvoda id={p.id} naziv={p.naziv} />
    </div>
  );
}
