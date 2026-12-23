import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NaslovNaloga } from "@/components/nalog/NaslovNaloga";
import { ButtonLink } from "@/components/ui";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { datumSr } from "@/lib/nalog";
import { NAZIV_METODA, STATUS_PORUDZBINE } from "@/lib/placanje";
import { porudzbineKorisnika } from "@/lib/porudzbine";

export const metadata: Metadata = { title: "Moje porudžbine | Interhug", robots: { index: false } };
export const instant = false;

export default async function MojePorudzbinePage() {
  const korisnik = await zahtevajUlogu("/nalog/porudzbine");
  const porudzbine = await porudzbineKorisnika(korisnik.id);

  return (
    <>
      <NaslovNaloga>Moje porudžbine</NaslovNaloga>

      {porudzbine.length === 0 ? (
        <div className="flex flex-col items-start gap-4 py-4">
          <p className="text-xl font-bold">Još nemaš porudžbina.</p>
          <p className="text-carbon/70">Kad nešto poručiš, ovde ćeš pratiti status.</p>
          <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
        </div>
      ) : (
        <ul className="divide-y divide-carbon/10 border-y border-carbon/10">
          {porudzbine.map((p) => {
            const s = STATUS_PORUDZBINE[p.status];
            const komada = p.stavke.reduce((z, st) => z + st.kolicina, 0);
            return (
              <li key={p.id}>
                <Link
                  href={`/porudzbina/${p.id}`}
                  className="group flex flex-col gap-4 rounded-lg px-2 py-5 transition-colors duration-300 hover:bg-paper/60 sm:flex-row sm:items-center sm:justify-between sm:px-4"
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-black">{p.broj}</span>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] ${s.boja}`}>{s.naziv}</span>
                    </div>
                    <span className="text-sm text-carbon/70">
                      {datumSr(p.datumKreiranja)} · {NAZIV_METODA[p.metodPlacanja]} · {komada} kom.
                    </span>
                    <span className="truncate text-sm text-carbon/80">{p.stavke.map((st) => st.naziv).join(", ")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex -space-x-3">
                      {p.stavke.slice(0, 3).map((st) => (
                        <span key={st.id} className="relative size-12 overflow-hidden rounded-xl border-2 border-snow bg-paper">
                          {st.slika && <Image src={st.slika} alt="" fill sizes="48px" className="object-cover" />}
                        </span>
                      ))}
                    </div>
                    <div className="text-right">
                      <span className="block text-lg font-black">{formatCena(p.ukupno)}</span>
                      <span className="inline-block text-sm font-bold text-wine transition-transform duration-300 ease-glatko group-hover:translate-x-1 motion-reduce:transition-none">Detalji →</span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
