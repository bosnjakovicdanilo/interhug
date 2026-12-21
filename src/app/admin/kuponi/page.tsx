import type { Metadata } from "next";
import Link from "next/link";
import { FormaKupona } from "@/components/admin/kuponi/FormaKupona";
import { PrekidacKupona } from "@/components/admin/kuponi/PrekidacKupona";
import { Badge } from "@/components/ui";
import { listaKupona, type VrstaKupona } from "@/lib/admin-kuponi";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { opisPopusta } from "@/lib/kuponi";

export const metadata: Metadata = { title: "Kuponi" };
export const instant = false;

const VRSTE: { vrednost: VrstaKupona; naziv: string }[] = [
  { vrednost: "opsti", naziv: "Kampanje" },
  { vrednost: "licni", naziv: "Lični (lojalnost)" },
  { vrednost: "svi", naziv: "Svi" },
];

const datum = (d: Date | null) => (d ? d.toLocaleDateString("sr-Latn-RS") : null);

export default async function AdminKuponiPage({ searchParams }: PageProps<"/admin/kuponi">) {
  await zahtevajUlogu("/admin/kuponi", "ADMIN", "MENADZER");
  const sp = await searchParams;
  const vrsta = VRSTE.find((v) => v.vrednost === sp.vrsta)?.vrednost ?? "opsti";
  const kuponi = await listaKupona({ vrsta });
  const sada = new Date();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Kuponi</h1>
        <p className="mt-2 text-carbon/70">
          Kupci kod upisuju u korpi ili na plaćanju. Posle svake kupovine prijavljen kupac sam dobija lični kupon od 10%.
        </p>
      </div>

      <FormaKupona />

      <div className="flex gap-1" role="group" aria-label="Prikaži">
        {VRSTE.map((v) => (
          <Link
            key={v.vrednost}
            href={v.vrednost === "opsti" ? "/admin/kuponi" : `/admin/kuponi?vrsta=${v.vrednost}`}
            aria-current={vrsta === v.vrednost ? "true" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${vrsta === v.vrednost ? "bg-carbon text-snow" : "hover:bg-paper-dark"}`}
          >
            {v.naziv}
          </Link>
        ))}
      </div>

      {kuponi.length === 0 ? (
        <p className="rounded-2xl bg-snow p-8 text-center text-carbon/70">Nema kupona za ovaj prikaz.</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-snow">
          {kuponi.map((k) => {
            const istekao = !!k.vaziDo && k.vaziDo < sada;
            const potrosen = k.maxKoriscenja !== null && k.brojKoriscenja >= k.maxKoriscenja;
            return (
              <li
                key={k.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-carbon/10 px-4 py-3 last:border-0 sm:grid-cols-[minmax(0,1fr)_150px_130px_auto]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold">{k.kod}</span>
                    {!k.aktivan && <Badge ton="carbon">Isključen</Badge>}
                    {istekao && <Badge ton="crimson">Istekao</Badge>}
                    {potrosen && <Badge ton="old-rose">Iskorišćen</Badge>}
                    {k.korisnikId && <Badge ton="velvet-orchid">Lični</Badge>}
                  </div>
                  <p className="text-sm text-carbon/60">
                    {opisPopusta(k)}
                    {k.minIznosPorudzbine > 0 && ` · od ${formatCena(k.minIznosPorudzbine)}`}
                    {k.opis && ` · ${k.opis}`}
                  </p>
                </div>
                <div className="hidden text-sm sm:block">
                  <span className="block text-carbon/60">Važi</span>
                  <span className="font-bold">
                    {k.vaziOd || k.vaziDo ? `${datum(k.vaziOd) ?? "odmah"} – ${datum(k.vaziDo) ?? "bez roka"}` : "bez roka"}
                  </span>
                </div>
                <div className="hidden text-sm sm:block">
                  <span className="block text-carbon/60">Iskorišćeno</span>
                  <span className="font-bold">
                    {k.brojKoriscenja}
                    {k.maxKoriscenja !== null ? ` / ${k.maxKoriscenja}` : ""}
                  </span>
                </div>
                <PrekidacKupona id={k.id} aktivan={k.aktivan} kod={k.kod} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
