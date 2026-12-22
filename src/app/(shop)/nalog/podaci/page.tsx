import type { Metadata } from "next";
import { DugmeOdjava } from "@/components/auth/DugmeOdjava";
import { FormaLozinke, FormaPodataka } from "@/components/nalog/FormeNaloga";
import { NaslovNaloga } from "@/components/nalog/NaslovNaloga";
import { zahtevajUlogu } from "@/lib/auth";

export const metadata: Metadata = { title: "Podaci i lozinka | Interhug", robots: { index: false } };
export const instant = false;

export default async function PodaciPage() {
  const korisnik = await zahtevajUlogu("/nalog/podaci");
  return (
    <>
      <NaslovNaloga>Podaci i lozinka</NaslovNaloga>
      <FormaPodataka pocetno={{ ime: korisnik.ime, prezime: korisnik.prezime, email: korisnik.email }} />
      <FormaLozinke />
      <div className="flex flex-col items-start gap-3 border-t-2 border-dashed border-carbon/15 pt-7">
        <p className="font-bold">Odjava</p>
        <p className="text-sm text-carbon/70">Na ovom uređaju ćeš morati ponovo da se prijaviš.</p>
        <DugmeOdjava />
      </div>
    </>
  );
}
