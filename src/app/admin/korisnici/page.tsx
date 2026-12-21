import type { Metadata } from "next";
import Link from "next/link";
import { KontroleKorisnika } from "@/components/admin/korisnici/KontroleKorisnika";
import { NAZIV_ULOGE } from "@/components/admin/korisnici/nazivi";
import { Badge } from "@/components/ui";
import type { Uloga } from "@/db/schema";
import { brojPoUlozi, listaKorisnika, ULOGE, type FilterStatusa } from "@/lib/admin-korisnici";
import { zahtevajUlogu } from "@/lib/auth";

export const metadata: Metadata = { title: "Korisnici" };
export const instant = false;

const STATUSI: { vrednost: FilterStatusa; naziv: string }[] = [
  { vrednost: "aktivni", naziv: "Aktivni" },
  { vrednost: "neaktivni", naziv: "Deaktivirani" },
];

const datum = (d: Date) =>
  new Intl.DateTimeFormat("sr-Latn-RS", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Belgrade" }).format(d);

export default async function AdminKorisniciPage({ searchParams }: PageProps<"/admin/korisnici">) {
  const ja = await zahtevajUlogu("/admin/korisnici", "ADMIN");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const uloga = ULOGE.find((u) => u === sp.uloga);
  const status = STATUSI.find((s) => s.vrednost === sp.status)?.vrednost;
  const page = Math.max(1, Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1);

  const [{ korisnici, meta }, poUlozi] = await Promise.all([listaKorisnika({ q: q || undefined, uloga, status, page }), brojPoUlozi()]);
  const ukupno = Object.values(poUlozi).reduce((a, b) => a + b, 0);

  const link = (izmene: { uloga?: Uloga | null; status?: FilterStatusa | null; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const u = izmene.uloga === undefined ? uloga : izmene.uloga;
    if (u) p.set("uloga", u);
    const s = izmene.status === undefined ? status : izmene.status;
    if (s) p.set("status", s);
    if ((izmene.page ?? 1) > 1) p.set("page", String(izmene.page));
    const upit = p.toString();
    return `/admin/korisnici${upit ? `?${upit}` : ""}`;
  };
  const cip = (aktivan: boolean) =>
    `flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${aktivan ? "bg-carbon text-snow" : "bg-snow hover:bg-paper-dark"}`;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Korisnici</h1>
        <p className="mt-2 text-carbon/70">
          Promena uloge i deaktivacija važe odmah. Deaktiviran korisnik se ne može prijaviti, a njegove porudžbine ostaju.
        </p>
      </div>

      <form role="search" className="flex w-full max-w-lg gap-2">
        {uloga && <input type="hidden" name="uloga" value={uloga} />}
        {status && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Ime, prezime ili email"
          aria-label="Traži korisnike"
          className="w-full rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-2.5 font-medium outline-none focus:border-wine"
        />
        <button type="submit" className="rounded-xl bg-carbon px-4 font-bold text-snow">
          Traži
        </button>
      </form>

      <div className="flex flex-col gap-2">
        <nav aria-label="Filter po ulozi" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <ul className="flex gap-1.5">
            {[null, ...ULOGE].map((u) => (
              <li key={u ?? "sve"} className="shrink-0">
                <Link href={link({ uloga: u, page: 1 })} aria-current={(u ?? undefined) === uloga ? "true" : undefined} className={cip((u ?? undefined) === uloga)}>
                  {u ? NAZIV_ULOGE[u] : "Svi"}
                  <span className="opacity-60">{u ? poUlozi[u] : ukupno}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Filter po statusu" className="flex gap-1.5">
          {[null, ...STATUSI].map((s) => {
            const aktivan = (s?.vrednost ?? undefined) === status;
            return (
              <Link key={s?.vrednost ?? "svi"} href={link({ status: s?.vrednost ?? null, page: 1 })} aria-current={aktivan ? "true" : undefined} className={cip(aktivan)}>
                {s?.naziv ?? "Svi statusi"}
              </Link>
            );
          })}
        </nav>
      </div>

      <p className="text-sm text-carbon/60">
        {meta.total} {meta.total % 10 === 1 && meta.total % 100 !== 11 ? "korisnik" : "korisnika"}
        {q ? ` za „${q}“` : ""}
      </p>

      {korisnici.length === 0 ? (
        <p className="rounded-2xl bg-snow p-8 text-center text-carbon/70">Nema korisnika za ovu pretragu.</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-snow">
          {korisnici.map((k) => (
            <li
              key={k.id}
              className={`flex flex-col gap-3 border-b border-carbon/10 px-4 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${
                k.aktivan ? "" : "bg-paper/60"
              }`}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`font-bold ${k.aktivan ? "" : "text-carbon/50 line-through"}`}>
                    {k.ime} {k.prezime}
                  </span>
                  {k.uloga !== "KUPAC" && <Badge ton={k.uloga === "ADMIN" ? "wine" : "carbon"}>{NAZIV_ULOGE[k.uloga]}</Badge>}
                  {!k.aktivan && <Badge ton="carbon">Deaktiviran</Badge>}
                </div>
                <span className="truncate text-sm text-carbon/70">{k.email}</span>
                <span className="text-xs text-carbon/60">
                  Od {datum(k.datumKreiranja)} ·{" "}
                  {k.brojPorudzbina > 0 ? (
                    <Link href={`/admin/porudzbine?q=${encodeURIComponent(k.email)}`} className="font-bold text-wine hover:underline">
                      porudžbina: {k.brojPorudzbina}
                    </Link>
                  ) : (
                    "bez porudžbina"
                  )}
                </span>
              </div>
              <KontroleKorisnika id={k.id} ime={`${k.ime} ${k.prezime}`} uloga={k.uloga} aktivan={k.aktivan} jaSam={k.id === ja.id} />
            </li>
          ))}
        </ul>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Strane" className="flex items-center justify-center gap-2 text-sm font-bold">
          {page > 1 && (
            <Link href={link({ page: page - 1 })} className="rounded-full bg-snow px-4 py-2 hover:bg-paper-dark">
              ← Prethodna
            </Link>
          )}
          <span className="px-2 text-carbon/60">
            Strana {page} od {meta.totalPages}
          </span>
          {page < meta.totalPages && (
            <Link href={link({ page: page + 1 })} className="rounded-full bg-snow px-4 py-2 hover:bg-paper-dark">
              Sledeća →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
