import type { Metadata } from "next";
import { KopirajKod } from "@/components/nalog/KopirajKod";
import { NaslovNaloga } from "@/components/nalog/NaslovNaloga";
import { Badge } from "@/components/ui";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { NAGRADA_PROCENAT, opisPopusta } from "@/lib/kuponi";
import { datumSr, mojiKuponi, type StanjeKupona } from "@/lib/nalog";

export const metadata: Metadata = { title: "Moji kuponi | Interhug", robots: { index: false } };
export const instant = false;

const STANJE: Record<Exclude<StanjeKupona, "VAZI">, string> = {
  ISKORISCEN: "Iskorišćen",
  ISTEKAO: "Istekao",
  ISKLJUCEN: "Ne važi",
};

export default async function MojiKuponiPage() {
  const korisnik = await zahtevajUlogu("/nalog/kuponi");
  const kuponi = await mojiKuponi(korisnik.id);

  return (
    <>
      <NaslovNaloga
        opis={`Posle svake kupovine dobijaš lični kupon od ${NAGRADA_PROCENAT}% za sledeću porudžbinu. Kod upiši u korpi ili na plaćanju.`}
      >
        Moji kuponi
      </NaslovNaloga>

      {kuponi.length === 0 ? (
        <p className="karta bg-paper px-10 py-8 text-center text-carbon/70">Još nemaš ličnih kupona. Prvi stiže posle prve kupovine.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {kuponi.map((k) => {
            const vazi = k.stanje === "VAZI";
            return (
              <li
                key={k.id}
                className={`karta flex flex-col gap-3 px-9 py-6 ${
                  vazi ? "bg-wine text-snow" : "bg-paper text-carbon/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-xl font-bold ${vazi ? "" : "line-through"}`}>{k.kod}</span>
                  {k.stanje !== "VAZI" && <Badge ton="carbon">{STANJE[k.stanje]}</Badge>}
                </div>
                <p className={`text-lg font-black ${vazi ? "font-rukopis text-[28px]! font-normal! leading-none" : ""}`}>{opisPopusta(k)}</p>
                <p className="text-sm">
                  {k.minIznosPorudzbine > 0 && `Za porudžbine od ${formatCena(k.minIznosPorudzbine)}. `}
                  {k.vaziDo ? `Važi do ${datumSr(k.vaziDo)}` : "Bez roka važenja."}
                </p>
                {vazi && <KopirajKod kod={k.kod} />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
