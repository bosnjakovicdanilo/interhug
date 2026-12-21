import type { Metadata } from "next";
import Link from "next/link";
import { FormaProizvoda } from "@/components/admin/FormaProizvoda";
import { kategorijeZaAdmin } from "@/lib/admin-katalog";
import { zahtevajUlogu } from "@/lib/auth";
import { dostupniFilteri } from "@/lib/katalog";

export const metadata: Metadata = { title: "Novi proizvod" };
export const instant = false;

export default async function NoviProizvodPage() {
  await zahtevajUlogu("/admin/proizvodi/novi", "ADMIN", "MENADZER");
  const [kategorije, filteri] = await Promise.all([kategorijeZaAdmin(), dostupniFilteri()]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/proizvodi" className="text-sm font-bold text-carbon/60 hover:text-wine">
          ← Proizvodi
        </Link>
        <h1 className="mt-2 text-3xl font-black uppercase leading-none sm:text-4xl">Novi proizvod</h1>
        <p className="mt-2 text-carbon/70">Posle čuvanja dodaješ veličine sa zalihama i povezane proizvode.</p>
      </div>
      <FormaProizvoda kategorije={kategorije} poznateBoje={filteri.boje} />
    </div>
  );
}
