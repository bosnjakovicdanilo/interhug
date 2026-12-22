"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Modal } from "@/components/ui";
import type { StatusPorudzbine } from "@/db/schema/porudzbine";
import { adminApi, porukaGreske } from "./api";
import { STATUS_INFO } from "./statusi";

// Dugmad za sledeći korak porudžbine. Otkazivanje traži potvrdu jer vraća komade na zalihu.
export function PromenaStatusa({ id, broj, sledeci }: { id: string; broj: string; sledeci: StatusPorudzbine[] }) {
  const router = useRouter();
  const [radi, setRadi] = useState<StatusPorudzbine | null>(null);
  const [potvrda, setPotvrda] = useState(false);
  const [poruka, setPoruka] = useState<{ tip: "greska" | "uspeh"; tekst: string } | null>(null);

  async function promeni(status: StatusPorudzbine) {
    setRadi(status);
    setPoruka(null);
    try {
      const r = await adminApi<{ vracenoNaZalihu: number }>(`/api/admin/orders/${id}`, "PATCH", { status });
      setPoruka({
        tip: "uspeh",
        tekst:
          status === "OTKAZANA"
            ? `Porudžbina je otkazana, ${r.vracenoNaZalihu} kom vraćeno na zalihu.`
            : `Status je sada „${STATUS_INFO[status].naziv}“.`,
      });
      setPotvrda(false);
      router.refresh();
    } catch (g) {
      setPoruka({ tip: "greska", tekst: porukaGreske(g) });
    }
    setRadi(null);
  }

  if (sledeci.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-carbon/70">Porudžbina je završena i status se više ne menja.</p>
        {poruka && <p className="text-sm font-bold text-pine-teal">{poruka.tekst}</p>}
      </div>
    );
  }

  const napred = sledeci.filter((s) => s !== "OTKAZANA");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {napred.map((s) => (
          <Button key={s} velicina="sm" onClick={() => promeni(s)} disabled={radi !== null} aria-busy={radi === s}>
            {radi === s ? "Čuvam…" : STATUS_INFO[s].akcija}
          </Button>
        ))}
        {sledeci.includes("OTKAZANA") && (
          <Button velicina="sm" varijanta="ghost" className="!text-crimson" onClick={() => setPotvrda(true)} disabled={radi !== null}>
            Otkaži porudžbinu
          </Button>
        )}
      </div>
      {poruka && (
        <p role={poruka.tip === "greska" ? "alert" : "status"} className={`text-sm font-bold ${poruka.tip === "greska" ? "text-crimson" : "text-pine-teal"}`}>
          {poruka.tekst}
        </p>
      )}

      <Modal otvoren={potvrda} onClose={() => radi === null && setPotvrda(false)} naslov="Otkazati porudžbinu?">
        <p>
          Porudžbina <b>{broj}</b> biće otkazana, a svi njeni komadi vraćeni na zalihu. Otkazana porudžbina ne može ponovo da se aktivira.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={() => promeni("OTKAZANA")} disabled={radi !== null} className="!bg-crimson">
            {radi === "OTKAZANA" ? "Otkazujem…" : "Da, otkaži"}
          </Button>
          <Button varijanta="ghost" onClick={() => setPotvrda(false)} disabled={radi !== null}>
            Odustani
          </Button>
        </div>
      </Modal>
    </div>
  );
}
