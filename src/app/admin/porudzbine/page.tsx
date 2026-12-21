import type { Metadata } from "next";
import Link from "next/link";
import { METOD_PLACANJA, STATUS_INFO, formatDatum } from "@/components/admin/statusi";
import { StatusOznaka } from "@/components/admin/StatusOznaka";
import type { StatusPorudzbine } from "@/db/schema";
import { brojPoStatusu, listaPorudzbina, STATUSI } from "@/lib/admin-porudzbine";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";

export const metadata: Metadata = { title: "Porudžbine" };
export const instant = false;

// 1 porudžbina, 2–4 porudžbine, 5 porudžbina (ali 12–14 porudžbina)
function reciPorudzbina(n: number) {
  const d = n % 10;
  const s = n % 100;
  return d >= 2 && d <= 4 && (s < 12 || s > 14) ? "porudžbine" : "porudžbina";
}

export default async function AdminPorudzbinePage({ searchParams }: PageProps<"/admin/porudzbine">) {
  await zahtevajUlogu("/admin/porudzbine", "ADMIN", "MENADZER");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = STATUSI.find((s) => s === sp.status);
  const page = Math.max(1, Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1);

  const [{ porudzbine, meta }, poStatusu] = await Promise.all([
    listaPorudzbina({ status, q: q || undefined, page }),
    brojPoStatusu(),
  ]);
  const ukupnoSvih = Object.values(poStatusu).reduce((a, b) => a + b, 0);

  const link = (izmene: { status?: StatusPorudzbine | null; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    const s = izmene.status === undefined ? status : izmene.status;
    if (s) p.set("status", s);
    const strana = izmene.page ?? 1;
    if (strana > 1) p.set("page", String(strana));
    const upit = p.toString();
    return `/admin/porudzbine${upit ? `?${upit}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Porudžbine</h1>
        <p className="mt-2 text-carbon/70">
          {meta.total} {reciPorudzbina(meta.total)}
          {status ? ` sa statusom „${STATUS_INFO[status].naziv}“` : ""}
          {q ? ` za „${q}“` : ""}
        </p>
      </div>

      <form role="search" className="flex w-full max-w-lg gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Broj, ime, email ili telefon"
          aria-label="Traži porudžbine"
          className="w-full rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-2.5 font-medium outline-none focus:border-wine"
        />
        <button type="submit" className="rounded-xl bg-carbon px-4 font-bold text-snow">
          Traži
        </button>
      </form>

      <nav aria-label="Filter po statusu" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-1.5">
          {[null, ...STATUSI].map((s) => {
            const aktivan = (s ?? undefined) === status;
            return (
              <li key={s ?? "sve"} className="shrink-0">
                <Link
                  href={link({ status: s })}
                  aria-current={aktivan ? "true" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ${
                    aktivan ? "bg-carbon text-snow" : "bg-snow hover:bg-paper-dark"
                  }`}
                >
                  {s ? STATUS_INFO[s].naziv : "Sve"}
                  <span className={`text-xs ${aktivan ? "text-snow/70" : "text-carbon/50"}`}>{s ? poStatusu[s] : ukupnoSvih}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {porudzbine.length === 0 ? (
        <p className="rounded-2xl bg-snow p-8 text-center text-carbon/70">
          {ukupnoSvih === 0 ? "Još nema nijedne porudžbine." : "Nema porudžbina za ovaj prikaz."}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-snow">
          {porudzbine.map((p) => (
            <li key={p.id} className="border-b border-carbon/10 last:border-0">
              <Link
                href={`/admin/porudzbine/${p.id}`}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3.5 transition hover:bg-paper/60 md:grid-cols-[150px_minmax(0,1fr)_120px_110px_110px]"
              >
                <span className="font-bold">
                  {p.broj}
                  <span className="block text-xs font-medium text-carbon/60">{formatDatum(p.datumKreiranja)}</span>
                </span>
                <span className="col-start-1 row-start-2 min-w-0 text-sm md:col-start-auto md:row-start-auto">
                  <span className="block truncate font-bold">
                    {p.ime} {p.prezime}
                    {p.gost && <span className="ml-1.5 font-medium text-carbon/50">(gost)</span>}
                  </span>
                  <span className="block truncate text-carbon/60">
                    {p.grad} · {p.brojKomada} kom · {METOD_PLACANJA[p.metodPlacanja]}
                  </span>
                </span>
                <span className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start">
                  <StatusOznaka status={p.status} />
                </span>
                <span className="col-start-2 row-start-2 justify-self-end font-bold md:col-start-auto md:row-start-auto md:justify-self-start">
                  {formatCena(p.ukupno)}
                </span>
                <span className="hidden text-right text-sm font-bold text-wine md:block">Detalji →</span>
              </Link>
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
