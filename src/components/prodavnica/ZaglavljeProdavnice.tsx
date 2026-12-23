import Image from "next/image";
import Link from "next/link";
import type { KategorijaUKatalogu } from "@/shared/types";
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
    <header className="flex flex-col gap-6 text-center">
      <h1 className="text-[2.6rem] font-black uppercase leading-[0.9] min-[360px]:text-5xl sm:text-7xl">
        {aktivna?.naziv ?? "Prodavnica"}
      </h1>
      {/* Natpis je crtež (vektor), a pravi tekst je tu za čitače ekrana i pretraživače */}
      <p className="-mt-3">
        <span className="sr-only">Kome danas treba zagrljaj?</span>
        <Image src="/brand/kome-danas-treba-zagrljaj.svg" alt="" width={867} height={76} loading="eager" unoptimized className="mx-auto h-auto w-[min(100%,430px)]" />
      </p>

      <nav aria-label="Kategorije">
        <ul className="flex flex-wrap justify-center gap-2">
          {stavke.map((k) => {
            const izabrana = k.slug === aktivna?.slug;
            return (
              <li key={k.slug ?? "sve"}>
                <Link
                  href={linkProdavnice(k.slug, izabrana ? stanje : zaDrugu)}
                  prefetch
                  aria-current={izabrana ? "page" : undefined}
                  className={`block rounded-full border-[1.5px] px-4 py-2.5 text-sm font-bold transition ${
                    izabrana ? "border-carbon bg-carbon text-snow" : "border-carbon/20 hover:border-carbon"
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
