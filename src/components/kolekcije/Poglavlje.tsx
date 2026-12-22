import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { SlikaProizvoda } from "@/components/shop/SlikaProizvoda";
import type { Zagrljaj } from "@/lib/zagrljaji";
import type { ProizvodUListi } from "@/shared/types";

export function Komad({ proizvod: p }: { proizvod: Pick<ProizvodUListi, "slug" | "naziv" | "slika"> }) {
  return (
    <Link href={`/proizvodi/${p.slug}`} scroll={false} className="group block">
      <SlikaProizvoda slika={p.slika ?? "/brand/znak-crni.svg"} alt="" sizes="(min-width: 1024px) 260px, 45vw" className="rounded-2xl" />
      <span className="mt-2.5 block text-sm font-bold leading-tight underline-offset-4 group-hover:underline">
        {p.naziv.replace(" Heavyweight", "")}
      </span>
    </Link>
  );
}

// Fotografije proizvoda su 3:4. Slika je najveća moguća, a da natpis ipak ceo stane u kadar bilo kog oblika.
function polozajNatpisa(natpis: Zagrljaj["kadar"]["natpis"]): CSSProperties | undefined {
  if (!natpis) return undefined;
  const { x, y, sirina, visina } = natpis;
  const w = `min(${100 / sirina}cqw, ${75 / visina}cqh)`;
  return {
    width: w,
    maxWidth: "none",
    height: `calc(${w} * 4 / 3)`,
    left: `calc(50cqw - ${x} * ${w})`,
    top: `calc(50cqh - ${(y * 4) / 3} * ${w})`,
  };
}

type PoglavljeProps = {
  zagrljaj: Zagrljaj;
  redni: number;
  ukupno: number;
  proizvodi: Pick<ProizvodUListi, "slug" | "naziv" | "slika">[]; // samo oni koji su u prodaji
};

// Jedna priča iz kolekcije preko celog ekrana: krupan kadar sa jedne strane, tekst i komadi sa druge.
export function Poglavlje({ zagrljaj: z, redni, ukupno, proizvodi }: PoglavljeProps) {
  const glavni = proizvodi.find((p) => p.slug === z.komadi[0]);
  const kadar = (
    <Image src={z.kadar.slika} alt={z.kadar.opis} fill sizes="(min-width: 1024px) 80vw, 150vw" className="object-cover" style={polozajNatpisa(z.kadar.natpis)} />
  );
  const okvirKadra = "@container-size relative block h-[88vw] max-h-[60svh] overflow-hidden bg-foto lg:h-full lg:max-h-none";

  return (
    <section className={`poglavlje grid lg:grid-cols-2 ${z.podloga}`}>
      <div className={redni % 2 === 0 ? "lg:order-last" : ""}>
        {glavni ? (
          <Link href={`/proizvodi/${glavni.slug}`} scroll={false} aria-label={`${glavni.naziv}, pogledaj proizvod`} className={okvirKadra}>
            {kadar}
          </Link>
        ) : (
          <div className={okvirKadra}>{kadar}</div>
        )}
      </div>

      <div className="flex flex-col justify-center gap-[clamp(14px,2.6svh,28px)] px-[var(--ivica-headera)] py-10 lg:py-6">
        <p className="font-rukopis text-2xl leading-none">
          {redni}. od {ukupno}
        </p>
        <h2 className="max-w-[9ch] text-[clamp(44px,min(5.2vw,11svh),104px)] font-black uppercase leading-[0.89] tracking-[-0.03em]">{z.naslov}</h2>
        <p className="max-w-lg text-pretty text-[17px] leading-relaxed opacity-85">{z.tekst}</p>
        <ul className="flex gap-3 sm:gap-4">
          {proizvodi.map((p) => (
            <li key={p.slug} className="w-[calc((100%-2rem)/3)] max-w-[clamp(130px,25svh,240px)]">
              <Komad proizvod={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
