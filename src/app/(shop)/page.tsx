import type { Metadata } from "next";
import Image from "next/image";
import { FilmskaTraka } from "@/components/pocetna/FilmskaTraka";
import { FormaNewsletter } from "@/components/pocetna/FormaNewsletter";
import { FotoAutomat } from "@/components/pocetna/FotoAutomat";
import { Hero } from "@/components/pocetna/Hero";
import { InstagramObjava } from "@/components/pocetna/InstagramObjava";
import { ObrisZnaka } from "@/components/pocetna/ObrisZnaka";
import { PriceOKomadima } from "@/components/pocetna/PriceOKomadima";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui";
import { jsonLdBrenda } from "@/lib/json-ld";
import { seo } from "@/lib/seo";

export const metadata: Metadata = seo({
  naslov: "Interhug: majice, duksevi i dodaci koji grle",
  opis: "Unisex majice, duksevi i dodaci sa porukama o ljubavi i bliskosti. Pogledaj kolekciju Zima 2026/27 i pronađi komad koji te podseti na nekoga.",
  putanja: "/",
});

const okvir = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10";
const razmak = "py-16 sm:py-24 lg:py-28";
const naslov = "text-balance text-4xl font-black uppercase leading-[0.95] sm:text-6xl";

export default function Home() {
  return (
    <main className="flex-1">
      <JsonLd podaci={jsonLdBrenda} />
      <Hero />

      <p className={`${okvir} text-balance py-14 text-center text-xl leading-snug sm:py-20 sm:text-[28px]`}>
        Majice i duksevi za ljude koji veruju
        <br className="hidden sm:block" /> da najjače stvari u životu nastaju iz bliskosti.
      </p>

      <FilmskaTraka />

      <section className={`${okvir} ${razmak} text-center`}>
        <h2 className={`${naslov} mb-10 sm:mb-16`}>Svaki komad ima priču</h2>
        <PriceOKomadima />
        <ButtonLink href="/kolekcije" className="mt-8">
          Cela kolekcija
        </ButtonLink>
      </section>

      <section className={`relative overflow-hidden bg-wine [--ivica-dugmeta:#4a0a0c] ${razmak}`}>
        <ObrisZnaka />
        <div className={`${okvir} relative text-center`}>
          <h2 className="sr-only">Kategorije</h2>
          <FotoAutomat />
          <ButtonLink href="/prodavnica" varijanta="secondary" className="mt-12 sm:mt-16">
            Cela prodavnica
          </ButtonLink>
        </div>
      </section>

      <section id="prica" className={`${okvir} ${razmak} scroll-mt-10 text-center`}>
        <Image src="/brand/znak-boja.svg" alt="" width={380} height={297} className="mx-auto mb-10 h-auto w-[min(64vw,380px)]" />
        <h2 className={naslov}>Planeta + prsten + zagrljaj</h2>
        <div className="mx-auto mt-7 grid max-w-[940px] gap-5 text-lg text-carbon/75 md:grid-cols-2 md:gap-14">
          <p>
            Planeta u našem znaku je Zemlja, svi mi na jednom mestu. Prsten oko nje ima oblik beskonačnosti i srca na krajevima. To je
            zagrljaj koji ne prestaje.
          </p>
          <p>
            Interhug je nastao iz želje za pripadanjem. Zato svaki komad nosi poruku koja te podseti na nekoga koga voliš, ali i na dete u
            tebi.
          </p>
        </div>
      </section>

      <InstagramObjava className={`${okvir} pb-16 sm:pb-24`} />

      {/* Crvena površina ide do podnožja i sama ga odvaja, pa prekriva razmak i liniju na njegovom vrhu (-mb-36) */}
      <section id="newsletter" className="relative -mb-36 scroll-mt-[var(--visina-headera)] bg-wine text-snow">
        <div className="mx-auto grid w-full max-w-[2200px] items-center gap-9 px-[var(--ivica-headera)] py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <h2 className="text-[clamp(52px,8vw,132px)] font-black uppercase leading-[0.89] tracking-[-0.03em]">
              Ostani <span className="block">blizu</span>
            </h2>
            <p className="max-w-md text-balance text-lg text-snow/85">Prvi saznaj za nove kolekcije i kupone.</p>
          </div>
          <FormaNewsletter />
        </div>
      </section>
    </main>
  );
}
