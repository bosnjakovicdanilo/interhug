import type { Metadata } from "next";
import { DugmeOdjava } from "@/components/auth/DugmeOdjava";
import { FormaLozinke, FormaPodataka } from "@/components/nalog/FormeNaloga";
import { zahtevajUlogu } from "@/lib/auth";

export const metadata: Metadata = { title: "Podaci i lozinka | Interhug", robots: { index: false } };
export const instant = false;

export default async function PodaciPage() {
  const korisnik = await zahtevajUlogu("/nalog/podaci");
  return (
    <>
      <h1 className="text-3xl font-black uppercase leading-none sm:text-5xl">Podaci i lozinka</h1>
      <FormaPodataka pocetno={{ ime: korisnik.ime, prezime: korisnik.prezime, email: korisnik.email }} />
      <FormaLozinke />
      <div className="flex flex-col items-start gap-3 rounded-3xl border-[1.5px] border-dashed border-carbon/20 p-6 sm:p-8">
        <p className="font-bold">Odjava</p>
        <p className="text-sm text-carbon/70">Na ovom uređaju ćeš morati ponovo da se prijaviš.</p>
        <DugmeOdjava />
      </div>
    </>
  );
}
