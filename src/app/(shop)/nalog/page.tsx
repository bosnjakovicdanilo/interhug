import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { opisPopusta } from "@/lib/kuponi";
import { datumSr, pregledNaloga } from "@/lib/nalog";
import { STATUS_PORUDZBINE } from "@/lib/placanje";

export const metadata: Metadata = { title: "Moj nalog | Interhug", robots: { index: false } };

// Stranica zavisi od prijavljenog korisnika, pa se uvek prikazuje u vreme zahteva.
export const instant = false;

const kartica = "flex flex-col gap-2 rounded-3xl bg-snow p-6 transition hover:-translate-y-0.5 hover:shadow-md";
const naslov = "text-xs font-bold uppercase tracking-[0.14em] text-carbon/70";

export default async function NalogPage() {
  const korisnik = await zahtevajUlogu("/nalog");
  const p = await pregledNaloga(korisnik.id);
  const kupon = p.kuponiKojiVaze[0];

  return (
    <>
      <div>
        <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">
          Zdravo, <span className="text-wine">{korisnik.ime}</span>
        </h1>
        <p className="mt-3 text-carbon/70">{korisnik.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {p.poslednja ? (
          <Link href={`/porudzbina/${p.poslednja.id}`} className={kartica}>
            <span className={naslov}>Poslednja porudžbina</span>
            <span className="text-xl font-black">{p.poslednja.broj}</span>
            <span className="flex flex-wrap items-center gap-2 text-sm text-carbon/70">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${STATUS_PORUDZBINE[p.poslednja.status].boja}`}>
                {STATUS_PORUDZBINE[p.poslednja.status].naziv}
              </span>
              {datumSr(p.poslednja.datum)} · {formatCena(p.poslednja.ukupno)}
            </span>
          </Link>
        ) : (
          <div className={kartica}>
            <span className={naslov}>Porudžbine</span>
            <span className="text-carbon/70">Još nemaš porudžbina.</span>
            <Link href="/prodavnica" className="text-sm font-bold text-wine hover:underline">
              Pogledaj prodavnicu
            </Link>
          </div>
        )}

        <Link href="/nalog/kuponi" className={kartica}>
          <span className={naslov}>Kuponi koji važe</span>
          {kupon ? (
            <>
              <span className="font-mono text-xl font-bold">{kupon.kod}</span>
              <span className="text-sm text-carbon/70">
                {opisPopusta(kupon)}
                {kupon.vaziDo && `, važi do ${datumSr(kupon.vaziDo)}`}
                {p.kuponiKojiVaze.length > 1 && ` · još ${p.kuponiKojiVaze.length - 1}`}
              </span>
            </>
          ) : (
            <span className="text-carbon/70">Posle svake kupovine dobijaš kupon od 10% za sledeću.</span>
          )}
        </Link>

        <Link href="/nalog/porudzbine" className={kartica}>
          <span className={naslov}>Sve porudžbine</span>
          <span className="text-4xl font-black text-wine">{p.brojPorudzbina}</span>
        </Link>

        <Link href="/lista-zelja" className={kartica}>
          <span className={naslov}>Lista želja</span>
          <span className="text-4xl font-black text-wine">{p.naListi}</span>
        </Link>
      </div>

      {korisnik.uloga !== "KUPAC" && (
        <div>
          <ButtonLink href="/admin" varijanta="secondary">
            Admin panel
          </ButtonLink>
        </div>
      )}
    </>
  );
}
