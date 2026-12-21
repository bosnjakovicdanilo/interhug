"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Modal } from "@/components/ui";
import { adminApi, porukaGreske } from "./api";

// Trajno brisanje proizvoda, uz potvrdu. Za privremeno sklanjanje služi „Aktivan“ u formi.
export function BrisanjeProizvoda({ id, naziv }: { id: string; naziv: string }) {
  const router = useRouter();
  const [otvoren, setOtvoren] = useState(false);
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function obrisi() {
    setRadi(true);
    setGreska(null);
    try {
      await adminApi(`/api/admin/products/${id}`, "DELETE");
      router.push("/admin/proizvodi");
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
      setRadi(false);
    }
  }

  return (
    <section className="rounded-2xl border-[1.5px] border-crimson/30 p-5 sm:p-6">
      <h2 className="text-lg font-black uppercase text-wine">Brisanje</h2>
      <p className="mt-1 text-sm text-carbon/70">
        Briše proizvod zajedno sa varijantama i vezama. Ne može da se vrati. Ako ga samo ne želiš u prodavnici, isključi „Aktivan“.
      </p>
      <Button varijanta="secondary" className="mt-4 !border-crimson !text-crimson hover:!bg-crimson hover:!text-snow" onClick={() => setOtvoren(true)}>
        Obriši proizvod
      </Button>

      <Modal otvoren={otvoren} onClose={() => !radi && setOtvoren(false)} naslov="Obrisati proizvod?">
        <p>
          Proizvod <b>„{naziv}“</b> biće trajno obrisan, zajedno sa svim varijantama i povezanim proizvodima.
        </p>
        {greska && (
          <p role="alert" className="mt-4 rounded-xl bg-crimson/10 px-4 py-3 text-sm font-bold text-wine">
            {greska}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={obrisi} disabled={radi} className="!bg-crimson">
            {radi ? "Brišem…" : "Da, obriši"}
          </Button>
          <Button varijanta="ghost" onClick={() => setOtvoren(false)} disabled={radi}>
            Odustani
          </Button>
        </div>
      </Modal>
    </section>
  );
}
