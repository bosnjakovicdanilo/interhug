import type { Metadata } from "next";
import Link from "next/link";
import { PrekidacRecenzije } from "@/components/admin/recenzije/PrekidacRecenzije";
import { Badge } from "@/components/ui";
import { RatingStars } from "@/components/ui/RatingStars";
import { zahtevajUlogu } from "@/lib/auth";
import { recenzijeZaAdmin, type FilterRecenzija } from "@/lib/recenzije";

export const metadata: Metadata = { title: "Recenzije" };
export const instant = false;

const FILTERI: { vrednost: FilterRecenzija; naziv: string }[] = [
  { vrednost: "sve", naziv: "Sve" },
  { vrednost: "objavljene", naziv: "Objavljene" },
  { vrednost: "skrivene", naziv: "Sakrivene" },
];

export default async function AdminRecenzijePage({ searchParams }: PageProps<"/admin/recenzije">) {
  await zahtevajUlogu("/admin/recenzije", "ADMIN", "MENADZER");
  const sp = await searchParams;
  const filter = FILTERI.find((f) => f.vrednost === sp.filter)?.vrednost ?? "sve";
  const recenzije = await recenzijeZaAdmin(filter);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Recenzije</h1>
        <p className="mt-2 text-carbon/70">
          Ocenu mogu da ostave samo kupci koji su poručili proizvod. Recenzija se objavljuje odmah, a ovde može da se sakrije
          (npr. uvredljiv sadržaj ili reklama).
        </p>
      </div>

      <div className="flex gap-1" role="group" aria-label="Prikaži">
        {FILTERI.map((f) => (
          <Link
            key={f.vrednost}
            href={f.vrednost === "sve" ? "/admin/recenzije" : `/admin/recenzije?filter=${f.vrednost}`}
            aria-current={filter === f.vrednost ? "true" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${filter === f.vrednost ? "bg-carbon text-snow" : "hover:bg-paper-dark"}`}
          >
            {f.naziv}
          </Link>
        ))}
      </div>

      {recenzije.length === 0 ? (
        <p className="rounded-2xl bg-snow p-8 text-center text-carbon/70">Nema recenzija za ovaj prikaz.</p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-snow">
          {recenzije.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 border-b border-carbon/10 px-4 py-4 last:border-0 sm:px-5">
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <RatingStars ocena={r.ocena} />
                  <Link href={`/proizvodi/${r.proizvodSlug}#recenzije`} className="font-bold hover:text-wine">
                    {r.proizvodNaziv}
                  </Link>
                  {r.status === "SKRIVENA" && <Badge ton="carbon">Sakrivena</Badge>}
                </div>
                {r.komentar ? (
                  <p className="whitespace-pre-line text-sm text-carbon/80">{r.komentar}</p>
                ) : (
                  <p className="text-sm italic text-carbon/50">Bez komentara</p>
                )}
                <p className="text-xs text-carbon/60">
                  {r.autor} · {r.email} · {r.datumKreiranja.toLocaleDateString("sr-Latn-RS")}
                </p>
              </div>
              <PrekidacRecenzije id={r.id} skrivena={r.status === "SKRIVENA"} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
