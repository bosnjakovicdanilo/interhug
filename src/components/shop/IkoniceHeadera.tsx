"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { RiHeart3Line, RiShoppingBag3Line } from "@remixicon/react";
import { MeniNaloga } from "@/components/auth/MeniNaloga";
import { useKorpa } from "@/components/korpa/CartProvider";
import { useListaZelja } from "@/components/listaZelja/ListaZeljaProvider";
import { Zaokruzeno } from "@/components/ui/Zaokruzeno";
import { SACUVANO } from "@/lib/uloge";
import { useMesto } from "./MestoUHeaderu";

export const ikonica = "relative grid size-11 max-sm:w-10 place-items-center rounded-full transition hover:text-crimson";
const krug = "inset-x-0 inset-y-0.5 h-10 w-full";

function Brojac({ broj }: { broj: number }) {
  if (broj === 0) return null;
  return (
    <span className="absolute right-0 top-0 grid min-w-[18px] place-items-center rounded-full bg-crimson px-1 text-[11px] font-bold leading-[18px] text-snow">
      {broj > 99 ? "99+" : broj}
    </span>
  );
}

// Korpa, sačuvani proizvodi i profil. Zaokruženo je ono gde se posetilac trenutno nalazi.
function Ikonice({ putanja = "" }: { putanja?: string }) {
  const korpa = useKorpa();
  const zelje = useListaZelja();
  const { mesto, klikni } = useMesto(putanja);
  const uKorpi = korpa.otvorena || mesto === "/korpa" || mesto === "/placanje";
  const uSacuvanim = mesto === SACUVANO;

  return (
    <>
      {/* Korpa (zadatak 19): otvara panel ispod headera, brojač se vidi tek kad se korpa učita */}
      <button
        type="button"
        className={`${ikonica} ${uKorpi ? "text-wine" : ""}`}
        aria-label={korpa.brojStavki ? `Korpa, ${korpa.brojStavki} kom.` : "Korpa"}
        aria-expanded={korpa.otvorena}
        onClick={korpa.otvorena ? korpa.zatvori : korpa.otvori}
      >
        {uKorpi && <Zaokruzeno mali className={krug} />}
        <RiShoppingBag3Line className="size-6" />
        <Brojac broj={korpa.brojStavki} />
      </button>
      <Link
        href={SACUVANO}
        onNavigate={() => klikni(SACUVANO)}
        className={`${ikonica} samo-prijavljeni max-[359px]:hidden ${uSacuvanim ? "text-wine" : ""}`}
        aria-current={uSacuvanim ? "page" : undefined}
        aria-label={zelje.broj ? `Sačuvani proizvodi, ${zelje.broj}` : "Sačuvani proizvodi"}
      >
        {uSacuvanim && <Zaokruzeno mali className={krug} />}
        <RiHeart3Line className="size-6" />
        <Brojac broj={zelje.broj} />
      </Link>
      <div className="max-[359px]:hidden">
        <Suspense fallback={<span className={ikonica} />}>
          <MeniNaloga className={ikonica} krug={krug} />
        </Suspense>
      </div>
    </>
  );
}

function AktivneIkonice() {
  return <Ikonice putanja={usePathname()} />;
}

export function IkoniceHeadera() {
  // Na stranicama sa promenljivom adresom putanja se zna tek u browseru
  return (
    <Suspense fallback={<Ikonice />}>
      <AktivneIkonice />
    </Suspense>
  );
}
