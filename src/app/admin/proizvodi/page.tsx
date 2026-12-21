import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge, ButtonLink } from "@/components/ui";
import { listaZaAdmin, type StatusFiltera } from "@/lib/admin-katalog";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";

export const metadata: Metadata = { title: "Proizvodi" };
export const instant = false;

const STATUSI: { vrednost: StatusFiltera; naziv: string }[] = [
  { vrednost: "svi", naziv: "Svi" },
  { vrednost: "aktivni", naziv: "Aktivni" },
  { vrednost: "sakriveni", naziv: "Sakriveni" },
];

export default async function AdminProizvodiPage({ searchParams }: PageProps<"/admin/proizvodi">) {
  await zahtevajUlogu("/admin/proizvodi", "ADMIN", "MENADZER");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = STATUSI.find((s) => s.vrednost === sp.status)?.vrednost ?? "svi";
  const proizvodi = await listaZaAdmin({ q: q || undefined, status });

  const link = (s: StatusFiltera) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (s !== "svi") p.set("status", s);
    const upit = p.toString();
    return `/admin/proizvodi${upit ? `?${upit}` : ""}`;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Proizvodi</h1>
          <p className="mt-2 text-carbon/70">
            {proizvodi.length} {proizvodi.length === 1 ? "proizvod" : "proizvoda"}
            {q ? ` za „${q}“` : ""}
          </p>
        </div>
        <ButtonLink href="/admin/proizvodi/novi">Novi proizvod</ButtonLink>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form role="search" className="flex w-full max-w-md gap-2">
          {status !== "svi" && <input type="hidden" name="status" value={status} />}
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Traži po nazivu ili šifri"
            aria-label="Traži proizvode"
            className="w-full rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-2.5 font-medium outline-none focus:border-wine"
          />
          <button type="submit" className="rounded-xl bg-carbon px-4 font-bold text-snow">
            Traži
          </button>
        </form>
        <div className="flex gap-1" role="group" aria-label="Prikaži">
          {STATUSI.map((s) => (
            <Link
              key={s.vrednost}
              href={link(s.vrednost)}
              aria-current={status === s.vrednost ? "true" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                status === s.vrednost ? "bg-carbon text-snow" : "hover:bg-paper-dark"
              }`}
            >
              {s.naziv}
            </Link>
          ))}
        </div>
      </div>

      {proizvodi.length === 0 ? (
        <p className="rounded-2xl bg-snow p-8 text-center text-carbon/70">Nema proizvoda za ovaj prikaz.</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-snow">
          {proizvodi.map((p) => (
            <li key={p.id} className="border-b border-carbon/10 last:border-0">
              <Link
                href={`/admin/proizvodi/${p.id}`}
                className="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 transition hover:bg-paper/60 sm:grid-cols-[56px_minmax(0,1fr)_120px_110px_100px]"
              >
                <span className="relative size-14 overflow-hidden rounded-xl bg-paper">
                  {p.slika && <Image src={p.slika} alt="" fill sizes="56px" className="object-contain p-1" />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">{p.naziv}</span>
                  <span className="flex flex-wrap items-center gap-1.5 text-sm text-carbon/60">
                    {p.sifra} · {p.kategorija}
                    {!p.aktivan && <Badge ton="carbon">Sakriven</Badge>}
                    {p.istaknut && p.aktivan && <Badge ton="wine">Istaknut</Badge>}
                  </span>
                </span>
                <span className="hidden text-sm sm:block">
                  <span className="block text-carbon/60">Zaliha</span>
                  <span className={`font-bold ${p.ukupnaZaliha === 0 ? "text-crimson" : ""}`}>
                    {p.ukupnaZaliha} kom · {p.brojVarijanti} var.
                  </span>
                </span>
                <span className="hidden text-sm sm:block">
                  <span className="block text-carbon/60">Cena</span>
                  <span className="font-bold">{formatCena(p.cena)}</span>
                </span>
                <span className="text-right text-sm font-bold text-wine">Izmeni →</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
