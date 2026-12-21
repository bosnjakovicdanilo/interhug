import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { InstagramObjava } from "@/components/pocetna/InstagramObjava";
import { PricaProizvoda } from "@/components/pocetna/PricaProizvoda";
import { Traka } from "@/components/pocetna/Traka";
import { JsonLd } from "@/components/seo/JsonLd";
import { KosturMreze, MrezaProizvoda } from "@/components/shop/MrezaProizvoda";
import { ButtonLink } from "@/components/ui";
import { jsonLdBrenda } from "@/lib/json-ld";
import { istaknutiProizvodi, KOLEKCIJA } from "@/lib/pocetna";
import { seo } from "@/lib/seo";

export const metadata: Metadata = seo({
  naslov: "Interhug: majice, duksevi i dodaci koji grle",
  opis: "Unisex majice, duksevi i dodaci sa porukama o ljubavi i bliskosti. Pogledaj kolekciju Zima 2026/27 i pronađi komad koji te podseti na nekoga.",
  putanja: "/",
});

const okvir = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10";
const naslov = "text-4xl font-black uppercase leading-[0.95] sm:text-6xl";

const kategorije = [
  { slug: "majice", naziv: "Majice", slika: "/images/proizvodi/tee-02-ljubav.jpg" },
  { slug: "duksevi", naziv: "Duksevi", slika: "/images/proizvodi/hde-02-planeta.jpg" },
  { slug: "dodaci", naziv: "Dodaci", slika: "/images/proizvodi/cap-01-bre-volim-te.jpg" },
];

async function Istaknuti() {
  return <MrezaProizvoda proizvodi={await istaknutiProizvodi()} />;
}

export default function Home() {
  return (
    <main className="flex-1">
      <JsonLd podaci={jsonLdBrenda} />
      <section className={`${okvir} grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-16`}>
        <div className="flex flex-col items-start gap-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-wine">Kolekcija {KOLEKCIJA}</p>
          <h1 className="text-6xl font-black uppercase leading-[0.88] sm:text-8xl xl:text-9xl">
            Zagrljaj koji se <span className="text-wine">nosi</span>
          </h1>
          <p className="max-w-lg text-lg text-carbon/80 sm:text-xl">
            Majice i duksevi za ljude koji veruju da najjače stvari u životu nastaju iz bliskosti.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/prodavnica" velicina="lg">
              Pogledaj ponudu
            </ButtonLink>
            <ButtonLink href="#prica" varijanta="secondary" velicina="lg">
              Naša priča
            </ButtonLink>
          </div>
        </div>
        <Link href="/proizvodi/hde-03-beskraj" className="relative mx-auto block aspect-[4/5] w-full max-w-xl overflow-hidden rounded-3xl bg-snow">
          <Image
            src="/images/proizvodi/hde-03-beskraj.jpg"
            alt="Bordo duks Beskraj sa belim linijskim Interhug znakom preko grudi"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width: 1280px) 530px, (min-width: 1024px) 45vw, (min-width: 640px) 576px, calc(100vw - 2rem)"
            className="object-cover"
          />
        </Link>
      </section>

      <Traka />

      <section className={`${okvir} py-16 sm:py-24`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <h2 className={naslov}>Izdvajamo</h2>
          <ButtonLink href="/prodavnica" varijanta="secondary">
            Cela prodavnica
          </ButtonLink>
        </div>
        <Suspense fallback={<KosturMreze />}>
          <Istaknuti />
        </Suspense>
      </section>

      <section className={`${okvir} pb-16 sm:pb-24`}>
        <h2 className="sr-only">Kategorije</h2>
        <ul className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {kategorije.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/prodavnica/${k.slug}`}
                className="group flex items-center gap-4 overflow-hidden rounded-3xl bg-paper-dark p-4 sm:flex-col sm:items-stretch sm:p-6"
              >
                <span className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-2xl bg-snow sm:w-full">
                  <Image
                    src={k.slika}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 340px, (min-width: 640px) 30vw, 96px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </span>
                <span className="text-2xl font-black uppercase group-hover:text-wine lg:text-4xl">{k.naziv}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="prica" className="scroll-mt-20 bg-carbon text-snow">
        <div className={`${okvir} grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
          <Image src="/brand/znak-beli.svg" alt="" width={420} height={330} className="mx-auto h-auto w-3/5 max-w-sm lg:w-full" />
          <div className="flex flex-col gap-5">
            <h2 className={naslov}>Planeta, prsten, zagrljaj</h2>
            <p className="text-lg text-snow/80">
              Planeta u našem znaku je Zemlja, svi mi na jednom mestu. Prsten oko nje ima oblik beskonačnosti i srca na krajevima. To
              je zagrljaj koji ne prestaje i obećanje da ćemo uvek biti tu.
            </p>
            <p className="text-lg text-snow/80">
              Interhug je nastao iz želje za pripadanjem. Zato svaki komad nosi poruku koja te podseti na nekoga koga voliš, ali i na
              dete u tebi. Vrati se tim čistim emocijama i čuvaj ljude koji su ti važni.
            </p>
          </div>
        </div>
      </section>

      <section className={`${okvir} py-16 sm:py-24`}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <h2 className={naslov}>Svaki komad ima priču</h2>
          <ButtonLink href="/kolekcije" varijanta="secondary">
            Cela kolekcija
          </ButtonLink>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <PricaProizvoda
            href="/proizvodi/tee-01-mamina-ljubav"
            sifra="TEE 01"
            naslov="Mamina ljubav"
            tekst="Stara porodična fotografija i jedna rečenica za koju svi znamo da je istinita. Posvećeno prvom zagrljaju koji smo upoznali."
            slika="/images/proizvodi/tee-01-mamina-ljubav.jpg"
            alt="Bela majica sa porodičnom fotografijom i crvenim rukopisom Mamina ljubav je neprevaziđena"
          />
          <PricaProizvoda
            href="/proizvodi/hde-01-voli-me-ne-voli-me"
            sifra="HDE 01"
            naslov="Voli me, ne voli me"
            tekst="Igra iz detinjstva: kidaš latice i čekaš odgovor. Podsetnik na nevinost prvih simpatija."
            slika="/images/proizvodi/hde-01-voli-me-ne-voli-me.jpg"
            alt="Bež duks sa crvenim cvetom i natpisom Voli me, ne voli me na leđima"
          />
        </div>
      </section>

      <InstagramObjava className={`${okvir} pb-16 sm:pb-24`} />

      <section className={`${okvir} pb-8`}>
        <div className="flex flex-col items-start gap-5 rounded-3xl bg-wine p-7 text-snow sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3">
            <h2 className="text-3xl font-black uppercase leading-none sm:text-5xl">Ostani blizu</h2>
            <p className="max-w-xl text-lg text-snow/85">Na newsletteru prvi saznaješ za nove kolekcije i kupone.</p>
          </div>
          {/* Forma za prijavu je u footeru: Nikolin zadatak 33 */}
          <a
            href="#newsletter"
            className="shrink-0 rounded-full bg-snow px-8 py-4 font-bold uppercase tracking-wider text-carbon transition hover:-translate-y-0.5"
          >
            Prijavi se
          </a>
        </div>
      </section>
    </main>
  );
}
