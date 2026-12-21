import type { Metadata } from "next";
import { DugmeOdjava } from "@/components/auth/DugmeOdjava";
import { zahtevajUlogu } from "@/lib/auth";

// Privremena stranica naloga. Pun nalog kupca (podaci, porudžbine, kuponi) je zadatak 26.
export const metadata: Metadata = { title: "Moj nalog | Interhug", robots: { index: false } };

// Stranica zavisi od prijavljenog korisnika, pa se uvek prikazuje u vreme zahteva.
export const instant = false;

const NAZIV_ULOGE = { ADMIN: "Administrator", MENADZER: "Menadžer", KUPAC: "Kupac" } as const;

export default async function NalogPage() {
  const korisnik = await zahtevajUlogu("/nalog");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-12 sm:px-6 sm:py-20">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">
        Zdravo, <span className="text-wine">{korisnik.ime}</span>
      </h1>
      <dl className="grid gap-4 rounded-3xl bg-snow p-6 sm:grid-cols-2 sm:p-8">
        <div>
          <dt className="text-sm font-bold uppercase tracking-wider text-carbon/60">Ime i prezime</dt>
          <dd className="mt-1 text-lg font-medium">{korisnik.ime} {korisnik.prezime}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold uppercase tracking-wider text-carbon/60">Email</dt>
          <dd className="mt-1 break-all text-lg font-medium">{korisnik.email}</dd>
        </div>
        <div>
          <dt className="text-sm font-bold uppercase tracking-wider text-carbon/60">Uloga</dt>
          <dd className="mt-1 text-lg font-medium">{NAZIV_ULOGE[korisnik.uloga]}</dd>
        </div>
      </dl>
      <p className="text-carbon/70">Porudžbine, kuponi i promena lozinke stižu uskoro.</p>
      <div>
        <DugmeOdjava />
      </div>
    </main>
  );
}
