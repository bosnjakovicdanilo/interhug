import type { Metadata } from "next";
import { ListaZeljaStranica } from "@/components/listaZelja/ListaZeljaStranica";
import { NaslovNaloga } from "@/components/nalog/NaslovNaloga";
import { zahtevajUlogu } from "@/lib/auth";
import { SACUVANO } from "@/lib/uloge";

export const metadata: Metadata = { title: "Sačuvani proizvodi | Interhug", robots: { index: false } };
export const instant = false;

export default async function SacuvanoPage() {
  await zahtevajUlogu(SACUVANO);
  return (
    <>
      <NaslovNaloga>Sačuvano za kasnije</NaslovNaloga>
      <ListaZeljaStranica />
    </>
  );
}
