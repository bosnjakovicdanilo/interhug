import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { opisPopusta } from "@/lib/kuponi";
import { datumSr, pregledNaloga } from "@/lib/nalog";
import { STATUS_PORUDZBINE } from "@/lib/placanje";
import { SACUVANO } from "@/lib/uloge";

export const metadata: Metadata = { title: "Moj nalog | Interhug", robots: { index: false } };

// Stranica zavisi od prijavljenog korisnika, pa se uvek prikazuje u vreme zahteva.
export const instant = false;

const naslov = "text-xs font-bold uppercase tracking-[0.14em]";

// 1 porudžbina, 3 porudžbine, 5 porudžbina
const porudzbina = (n: number) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "porudžbine" : "porudžbina");

export default async function NalogPage() {
  const korisnik = await zahtevajUlogu("/nalog");
  const p = await pregledNaloga(korisnik.id);
  const kupon = p.kuponiKojiVaze[0];

  return (
    <div className="grid grow gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-8">
      {/* Članska karta */}
      <section
        aria-label="Moji podaci"
        className="sav flex min-h-64 flex-col justify-between gap-6 overflow-hidden rounded-[18px] bg-wine p-7 text-snow shadow-polaroid before:border-snow/35! sm:min-h-72 sm:p-9"
      >
        <Image
          src="/brand/znak-beli.svg"
          alt=""
          width={420}
          height={328}
          className="pointer-events-none absolute -bottom-10 -right-14 h-auto w-72 opacity-15 sm:w-88"
        />
        <p className={`${naslov} text-snow/80`}>Karta za zagrljaje</p>
        <div className="relative">
          <h1 className="font-rukopis text-[clamp(44px,6vw,72px)] font-normal leading-[0.9]">Zdravo, {korisnik.ime}</h1>
          <p className="mt-3 break-all text-snow/80">{korisnik.email}</p>
        </div>
        <div className="relative flex flex-wrap gap-x-8 gap-y-2 text-sm">
          <Link href="/nalog/porudzbine" className="underline-offset-4 hover:underline">
            <span className="mr-1.5 text-2xl font-black">{p.brojPorudzbina}</span>
            {porudzbina(p.brojPorudzbina)}
          </Link>
          <Link href={SACUVANO} className="underline-offset-4 hover:underline">
            <span className="mr-1.5 text-2xl font-black">{p.naListi}</span>
            sačuvano
          </Link>
        </div>
      </section>

      <div className="flex flex-col gap-6">
        {/* Kupon kao karta za bioskop */}
        <Link href="/nalog/kuponi" className="karta group flex flex-1 flex-col justify-center gap-1.5 bg-paper-dark px-9 py-6 transition hover:bg-[#d9ccb6]">
          <span className={`${naslov} text-carbon/70`}>{kupon ? "Kupon koji važi" : "Kuponi"}</span>
          {kupon ? (
            <>
              <span className="font-mono text-2xl font-bold">{kupon.kod}</span>
              <span className="text-sm text-carbon/75">
                {opisPopusta(kupon)}
                {kupon.vaziDo && `, važi do ${datumSr(kupon.vaziDo)}`}
                {p.kuponiKojiVaze.length > 1 && ` i još ${p.kuponiKojiVaze.length - 1}`}
              </span>
            </>
          ) : (
            <>
              <span className="font-rukopis text-[28px] leading-none text-wine">10% za sledeći zagrljaj</span>
              <span className="text-sm text-carbon/75">Kupon dobijaš posle svake kupovine.</span>
            </>
          )}
        </Link>

        {/* Poslednja porudžbina kao odsečak računa */}
        <div className="flex-1 border-2 border-dashed border-carbon/20 px-7 py-6 font-mono">
          <p className={`${naslov} text-carbon/70`}>Poslednja porudžbina</p>
          {p.poslednja ? (
            <Link href={`/porudzbina/${p.poslednja.id}`} className="mt-2 flex flex-col gap-2 hover:text-wine">
              <span className="flex flex-wrap items-baseline justify-between gap-2 text-xl font-bold">
                {p.poslednja.broj} <span>{formatCena(p.poslednja.ukupno)}</span>
              </span>
              <span className="flex flex-wrap items-center gap-2 text-sm text-carbon/70">
                <span className={`rounded-full px-2.5 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.1em] ${STATUS_PORUDZBINE[p.poslednja.status].boja}`}>
                  {STATUS_PORUDZBINE[p.poslednja.status].naziv}
                </span>
                {datumSr(p.poslednja.datum)}
              </span>
            </Link>
          ) : (
            <p className="mt-2 text-sm text-carbon/75">
              Još nemaš porudžbina.{" "}
              <Link href="/prodavnica" className="font-bold text-wine underline underline-offset-4">
                Pogledaj prodavnicu
              </Link>
            </p>
          )}
        </div>
      </div>

      {korisnik.uloga !== "KUPAC" && (
        <div>
          <ButtonLink href="/admin" varijanta="secondary">
            Admin panel
          </ButtonLink>
        </div>
      )}
    </div>
  );
}
