import Link from "next/link";
import type { KategorijaUKatalogu } from "@/lib/katalog";
import { linkProdavnice, type StanjeFiltera } from "@/lib/prodavnica";

type ZaglavljeProps = {
  kategorije: KategorijaUKatalogu[];
  aktivna?: KategorijaUKatalogu;
  stanje: StanjeFiltera;
};

export function ZaglavljeProdavnice({ kategorije, aktivna, stanje }: ZaglavljeProps) {
  // Boja, cena i sortiranje ostaju kad se promeni kategorija, a veličine ne (čarape nemaju M).
  const zaDrugu = { ...stanje, velicine: [] };
  const stavke = [{ slug: undefined, naziv: "Sve" }, ...kategorije];

  return (
    <header className="flex flex-col gap-6">
      <nav aria-label="Putanja" className="text-sm text-carbon/70">
        <ol className="flex gap-2">
          <li>
            <Link href="/" className="hover:text-wine">
              Početna
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            {aktivna ? (
              <Link href="/prodavnica" className="hover:text-wine">
                Prodavnica
              </Link>
            ) : (
              <span aria-current="page">Prodavnica</span>
            )}
          </li>
          {aktivna && (
            <>
              <li aria-hidden>/</li>
              <li aria-current="page">{aktivna.naziv}</li>
            </>
          )}
        </ol>
      </nav>

      <h1 className="text-[2.6rem] min-[360px]:text-5xl font-black uppercase leading-[0.9] sm:text-7xl lg:text-8xl">
        {aktivna?.naziv ?? "Prodavnica"}
      </h1>

      <nav aria-label="Kategorije">
        <ul className="flex flex-wrap gap-2">
          {stavke.map((k) => {
            const izabrana = k.slug === aktivna?.slug;
            return (
              <li key={k.slug ?? "sve"}>
                <Link
                  href={linkProdavnice(k.slug, izabrana ? stanje : zaDrugu)}
                  aria-current={izabrana ? "page" : undefined}
                  className={`block rounded-full border-[1.5px] border-carbon px-4 py-2.5 text-sm font-bold transition hover:bg-carbon hover:text-snow ${
                    izabrana ? "bg-carbon text-snow" : ""
                  }`}
                >
                  {k.naziv}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
