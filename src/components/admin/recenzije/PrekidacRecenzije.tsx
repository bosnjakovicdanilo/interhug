"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";
import { Prekidac } from "@/components/admin/Prekidac";

// Sakrij / objavi recenziju (zadatak 25).
export function PrekidacRecenzije({ id, skrivena }: { id: string; skrivena: boolean }) {
  const router = useRouter();
  const [radi, setRadi] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function promeni() {
    setRadi(true);
    try {
      await adminApi(`/api/admin/recenzije/${id}`, "PATCH", { status: skrivena ? "OBJAVLJENA" : "SKRIVENA" });
      router.refresh();
    } catch (g) {
      setGreska(porukaGreske(g));
    }
    setRadi(false);
  }

  return (
    <Prekidac
      ukljuceno={!skrivena}
      naziv={skrivena ? "Objavi" : "Sakrij"}
      radi={radi}
      onPromena={promeni}
      greska={greska}
      onZatvoriGresku={() => setGreska(null)}
    />
  );
}
