import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminMeni } from "@/components/admin/AdminMeni";
import { meniZaUlogu } from "@/components/admin/meni";
import { DugmeOdjava } from "@/components/auth/DugmeOdjava";
import { zahtevajUlogu } from "@/lib/auth";

// Admin panel (zadatak 20): ulaze samo ADMIN i MENADZER.
// proxy.ts već vraća ostale na prijavu, a ovde se uloga proverava i u bazi.
export const metadata: Metadata = {
  title: { default: "Admin panel | Interhug", template: "%s | Admin | Interhug" },
  robots: { index: false, follow: false },
};

// Zavisi od prijavljenog korisnika, pa se uvek prikazuje u vreme zahteva.
export const instant = false;

const NAZIV_ULOGE = { ADMIN: "Administrator", MENADZER: "Menadžer", KUPAC: "Kupac" } as const;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const korisnik = await zahtevajUlogu("/admin", "ADMIN", "MENADZER");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-carbon/15 bg-snow">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <Link href="/admin" aria-label="Admin panel, početak">
              <Image src="/brand/logo-horizontalni.svg" alt="Interhug" width={110} height={31} className="h-7 w-auto" priority />
            </Link>
            <span className="rounded-full bg-carbon px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-snow">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-right sm:block">
              <span className="block font-bold">
                {korisnik.ime} {korisnik.prezime}
              </span>
              <span className="block text-carbon/60">{NAZIV_ULOGE[korisnik.uloga]}</span>
            </span>
            <Link href="/" className="hidden rounded-full px-3 py-2 font-bold hover:bg-paper-dark md:block">
              Prodavnica ↗
            </Link>
            <DugmeOdjava />
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:px-10 lg:py-10">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <AdminMeni stavke={meniZaUlogu(korisnik.uloga)} />
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
