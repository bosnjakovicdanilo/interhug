"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";
import { Prekidac } from "@/components/admin/Prekidac";
import { Potvrda, Select } from "@/components/ui";
import type { Uloga } from "@/db/schema/korisnici";
import { NAZIV_ULOGE } from "./nazivi";

type Izmena = { uloga?: Uloga; aktivan?: boolean };

// Promena uloge i aktiviranje/deaktiviranje jednog korisnika (zadatak 27).
export function KontroleKorisnika({
  id,
  ime,
  uloga,
  aktivan,
  jaSam,
}: {
  id: string;
  ime: string;
  uloga: Uloga;
  aktivan: boolean;
  jaSam: boolean;
}) {
  const router = useRouter();
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const [pitanje, setPitanje] = useState<Izmena | null>(null); // izmena koja čeka potvrdu

  async function izmeni(telo: Izmena) {
    setRadi(true);
    try {
      await adminApi(`/api/admin/korisnici/${id}`, "PATCH", telo);
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
    }
    setRadi(false);
  }

  if (jaSam) return <span className="text-sm font-bold text-carbon/70">Vaš nalog</span>;

  return (
    <div className="flex items-center gap-2">
      <Select
        aria-label={`Uloga: ${ime}`}
        velicina="sm"
        className="w-40"
        value={uloga}
        disabled={radi}
        opcije={(Object.keys(NAZIV_ULOGE) as Uloga[]).map((u) => ({ vrednost: u, naziv: NAZIV_ULOGE[u] }))}
        onChange={(e) => {
          const nova = e.target.value as Uloga;
          if (nova === "ADMIN") setPitanje({ uloga: nova });
          else izmeni({ uloga: nova });
        }}
      />
      <Prekidac
        ukljuceno={aktivan}
        naziv={aktivan ? "Deaktiviraj" : "Aktiviraj"}
        radi={radi}
        onPromena={() => (aktivan ? setPitanje({ aktivan: false }) : izmeni({ aktivan: true }))}
        greska={greska}
        onZatvoriGresku={() => setGreska(null)}
      />
      <Potvrda
        otvoren={pitanje !== null}
        onClose={() => setPitanje(null)}
        naslov={pitanje?.uloga ? "Dati ulogu admina?" : "Deaktivirati nalog?"}
        dugme={pitanje?.uloga ? "Da, promeni" : "Da, deaktiviraj"}
        onPotvrda={() => (pitanje ? izmeni(pitanje) : undefined)}
      >
        <p>
          <b>{ime}</b>{" "}
          {pitanje?.uloga
            ? "će imati pun pristup admin panelu, uključujući korisnike."
            : "će odmah biti odjavljen i neće moći da se prijavi."}
        </p>
      </Potvrda>
    </div>
  );
}
