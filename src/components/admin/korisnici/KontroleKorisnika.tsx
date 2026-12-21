"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";
import type { Uloga } from "@/db/schema/korisnici";
import { NAZIV_ULOGE } from "./nazivi";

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

  async function izmeni(telo: { uloga?: Uloga; aktivan?: boolean }, pitanje?: string) {
    if (pitanje && !confirm(pitanje)) return;
    setRadi(true);
    try {
      await adminApi(`/api/admin/korisnici/${id}`, "PATCH", telo);
      router.refresh();
    } catch (g) {
      alert(porukaGreske(g));
    }
    setRadi(false);
  }

  if (jaSam) return <span className="text-sm font-bold text-carbon/50">Vaš nalog</span>;

  return (
    <div className="flex items-center gap-2">
      <select
        aria-label={`Uloga: ${ime}`}
        value={uloga}
        disabled={radi}
        onChange={(e) => {
          const nova = e.target.value as Uloga;
          izmeni(
            { uloga: nova },
            nova === "ADMIN" ? `${ime} će imati pun pristup admin panelu, uključujući korisnike. Nastaviti?` : undefined,
          );
        }}
        className="rounded-xl border-[1.5px] border-carbon/15 bg-snow px-3 py-1.5 text-sm font-bold outline-none focus:border-wine disabled:opacity-50"
      >
        {(Object.keys(NAZIV_ULOGE) as Uloga[]).map((u) => (
          <option key={u} value={u}>
            {NAZIV_ULOGE[u]}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={radi}
        onClick={() =>
          izmeni(
            { aktivan: !aktivan },
            aktivan ? `Deaktivirati nalog ${ime}? Odmah će biti odjavljen i neće moći da se prijavi.` : undefined,
          )
        }
        className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold transition disabled:opacity-50 ${
          aktivan ? "border-[1.5px] border-carbon/20 hover:border-crimson hover:text-crimson" : "bg-carbon text-snow hover:bg-wine"
        }`}
      >
        {radi ? "…" : aktivan ? "Deaktiviraj" : "Aktiviraj"}
      </button>
    </div>
  );
}
