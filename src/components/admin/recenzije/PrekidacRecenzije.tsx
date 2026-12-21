"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";

// Sakrij / objavi recenziju (zadatak 25).
export function PrekidacRecenzije({ id, skrivena }: { id: string; skrivena: boolean }) {
  const router = useRouter();
  const [radi, setRadi] = useState(false);

  async function promeni() {
    setRadi(true);
    try {
      await adminApi(`/api/admin/recenzije/${id}`, "PATCH", { status: skrivena ? "OBJAVLJENA" : "SKRIVENA" });
      router.refresh();
    } catch (g) {
      alert(porukaGreske(g));
    }
    setRadi(false);
  }

  return (
    <button
      type="button"
      onClick={promeni}
      disabled={radi}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-bold transition disabled:opacity-50 ${
        skrivena ? "bg-carbon text-snow hover:bg-wine" : "border-[1.5px] border-carbon/20 hover:border-crimson hover:text-crimson"
      }`}
    >
      {radi ? "…" : skrivena ? "Objavi" : "Sakrij"}
    </button>
  );
}
