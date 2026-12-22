"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";
import { Prekidac } from "@/components/admin/Prekidac";

// Uključi / isključi kupon.
export function PrekidacKupona({ id, aktivan, kod }: { id: string; aktivan: boolean; kod: string }) {
  const router = useRouter();
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function promeni() {
    setRadi(true);
    try {
      await adminApi(`/api/admin/kuponi/${id}`, "PATCH", { aktivan: !aktivan });
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
    }
    setRadi(false);
  }

  return (
    <Prekidac
      ukljuceno={aktivan}
      naziv={aktivan ? "Isključi" : "Uključi"}
      opis={`${aktivan ? "Isključi" : "Uključi"} kupon ${kod}`}
      radi={radi}
      onPromena={promeni}
      greska={greska}
      onZatvoriGresku={() => setGreska(null)}
    />
  );
}
