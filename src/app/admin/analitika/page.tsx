import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Najprodavaniji, PrihodPoDanima, PrihodPoMesecima } from "@/components/admin/analitika/Grafikoni";
import { METOD_PLACANJA, STATUS_INFO } from "@/components/admin/statusi";
import { analitika, PERIODI, PODRAZUMEVAN_PERIOD, type Kpi } from "@/lib/analitika";
import { FilterLink } from "@/components/admin/FilterLink";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";

export const metadata: Metadata = { title: "Analitika" };
export const instant = false;

// 1 porudžbina, 2–4 porudžbine, 5 porudžbina (ali 12–14 porudžbina)
function reciPorudzbina(n: number) {
  const d = n % 10;
  const s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? "porudžbine" : "porudžbina";
}

const datum = (d: string) => {
  const [g, m, dan] = d.split("-");
  return `${Number(dan)}. ${Number(m)}. ${g}.`;
};

function Promena({ sada, pre }: { sada: number; pre: number | undefined }) {
  if (pre === undefined) return null;
  // Bez prodaje u prethodnom periodu procenat nema smisla.
  if (pre === 0) return <span className="text-sm text-carbon/70">nema podataka za prethodni period</span>;
  const p = Math.round(((sada - pre) / pre) * 100);
  const gore = p >= 0;
  return (
    <span className={`text-sm font-bold ${gore ? "text-pine-teal" : "text-crimson"}`}>
      {gore ? "▲" : "▼"} {Math.abs(p)}% <span className="font-medium text-carbon/70">u odnosu na prethodni period</span>
    </span>
  );
}

function Kartica({ naziv, vrednost, sada, pre }: { naziv: string; vrednost: string; sada: number; pre?: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-snow p-5">
      <span className="text-sm font-bold text-carbon/70">{naziv}</span>
      <span className="text-3xl font-black">{vrednost}</span>
      <Promena sada={sada} pre={pre} />
    </div>
  );
}

function Odeljak({ naslov, opis, children, className = "" }: { naslov: string; opis?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-snow p-5 sm:p-6 ${className}`}>
      <h2 className="text-lg font-black uppercase">{naslov}</h2>
      {opis && <p className="mt-1 text-sm text-carbon/70">{opis}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Tabela({ zaglavlje, redovi }: { zaglavlje: string[]; redovi: (string | number)[][] }) {
  return (
    <details className="group mt-3 text-sm">
      <summary className="flex cursor-pointer list-none items-center gap-2 font-bold text-wine [&::-webkit-details-marker]:hidden">
        Prikaži kao tabelu
        <span aria-hidden className="text-lg leading-none transition group-open:rotate-45">+</span>
      </summary>
      <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-carbon/10">
        <table className="w-full">
          <thead className="sticky top-0 bg-paper text-left">
            <tr>
              {zaglavlje.map((z, i) => (
                <th key={z} className={`px-3 py-2 ${i > 0 ? "text-right" : ""}`}>
                  {z}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {redovi.map((r, i) => (
              <tr key={i} className="border-t border-carbon/10">
                {r.map((c, j) => (
                  <td key={j} className={`px-3 py-1.5 ${j > 0 ? "text-right tabular-nums" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default async function AnalitikaPage({ searchParams }: PageProps<"/admin/analitika">) {
  await zahtevajUlogu("/admin/analitika", "ADMIN");
  const sp = await searchParams;
  const period = PERIODI.find((p) => p.vrednost === sp.period)?.vrednost ?? PODRAZUMEVAN_PERIOD;
  const a = await analitika(period);
  const pre: Partial<Kpi> = a.prethodni ?? {};
  const ukupnoPorudzbina = a.poStatusu.reduce((s, x) => s + x.broj, 0);
  const najviseStatus = Math.max(1, ...a.poStatusu.map((s) => s.broj));
  const prihodPlacanja = Math.max(1, ...a.poPlacanju.map((p) => p.prihod));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Analitika prodaje</h1>
          <p className="mt-2 text-carbon/70">
            {datum(a.od)} – {datum(a.do)} · otkazane porudžbine se ne računaju u prihod
          </p>
        </div>
        <nav aria-label="Period" className="flex flex-wrap gap-1.5">
          {PERIODI.map((p) => (
            <FilterLink
              key={p.vrednost}
              href={p.vrednost === PODRAZUMEVAN_PERIOD ? "/admin/analitika" : `/admin/analitika?period=${p.vrednost}`}
              aktivan={p.vrednost === period}
              naziv={p.naziv}
            />
          ))}
        </nav>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kartica naziv="Prihod" vrednost={formatCena(a.kpi.prihod)} sada={a.kpi.prihod} pre={pre.prihod} />
        <Kartica naziv="Porudžbine" vrednost={String(a.kpi.porudzbina)} sada={a.kpi.porudzbina} pre={pre.porudzbina} />
        <Kartica naziv="Prosečna korpa" vrednost={formatCena(a.kpi.prosecnaKorpa)} sada={a.kpi.prosecnaKorpa} pre={pre.prosecnaKorpa} />
        <Kartica naziv="Prodato komada" vrednost={String(a.kpi.komada)} sada={a.kpi.komada} pre={pre.komada} />
      </div>

      <Odeljak naslov="Prihod po danima" opis="Ukupan iznos porudžbina po danu, sa dostavom i posle popusta.">
        <PrihodPoDanima dani={a.dani} />
        <Tabela
          zaglavlje={["Dan", "Porudžbina", "Prihod"]}
          redovi={[...a.dani].reverse().map((d) => [datum(d.dan), d.porudzbina, formatCena(d.prihod)])}
        />
      </Odeljak>

      <div className="grid gap-6 lg:grid-cols-2">
        <Odeljak naslov="Najprodavaniji proizvodi" opis="Prodati komadi u izabranom periodu.">
          <Najprodavaniji proizvodi={a.najprodavaniji} />
          <Tabela
            zaglavlje={["Proizvod", "Komada", "Prihod"]}
            redovi={a.najprodavaniji.map((p) => [`${p.sifra} · ${p.naziv}`, p.komada, formatCena(p.prihod)])}
          />
        </Odeljak>

        <Odeljak naslov="Prihod po mesecima" opis="Poslednjih 6 meseci, bez obzira na izabrani period.">
          <PrihodPoMesecima meseci={a.meseci} />
          <Tabela zaglavlje={["Mesec", "Porudžbina", "Prihod"]} redovi={a.meseci.map((m) => [m.mesec, m.porudzbina, formatCena(m.prihod)])} />
        </Odeljak>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Odeljak naslov="Porudžbine po statusu" opis={`${ukupnoPorudzbina} ${reciPorudzbina(ukupnoPorudzbina)} u periodu, uključujući otkazane.`}>
          <ul className="flex flex-col gap-3">
            {a.poStatusu.map((s) => (
              <li key={s.status}>
                <Link href={`/admin/porudzbine?status=${s.status}`} className="group grid grid-cols-[100px_minmax(0,1fr)_40px] items-center gap-3 text-sm">
                  <span className="font-bold group-hover:text-wine">{STATUS_INFO[s.status].naziv}</span>
                  <span className="h-3 rounded-full bg-paper">
                    <span
                      className={`block h-3 rounded-full ${STATUS_INFO[s.status].klase.split(" ")[0]}`}
                      style={{ width: `${(s.broj / najviseStatus) * 100}%` }}
                    />
                  </span>
                  <span className="text-right font-bold tabular-nums">{s.broj}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Odeljak>

        <Odeljak naslov="Način plaćanja" opis="Broj porudžbina i prihod po načinu plaćanja.">
          <ul className="flex flex-col gap-3">
            {a.poPlacanju.map((p) => (
              <li key={p.metod} className="grid grid-cols-[100px_minmax(0,1fr)_auto] items-center gap-3 text-sm">
                <span className="font-bold">{METOD_PLACANJA[p.metod]}</span>
                <span className="h-3 rounded-full bg-paper">
                  <span className="block h-3 rounded-full bg-wine" style={{ width: `${(p.prihod / prihodPlacanja) * 100}%` }} />
                </span>
                <span className="text-right tabular-nums">
                  <b>{formatCena(p.prihod)}</b> <span className="text-carbon/70">· {p.broj}</span>
                </span>
              </li>
            ))}
          </ul>
        </Odeljak>
      </div>
    </div>
  );
}
