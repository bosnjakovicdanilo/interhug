"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, porukaGreske } from "@/components/admin/api";

// Uključi / isključi kupon.
export function PrekidacKupona({ id, aktivan, kod }: { id: string; aktivan: boolean; kod: string }) {
  const router = useRouter();
  const [radi, setRadi] = useState(false);

  async function promeni() {
    setRadi(true);
    try {
      await adminApi(`/api/admin/kuponi/${id}`, "PATCH", { aktivan: !aktivan });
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
      aria-label={`${aktivan ? "Isključi" : "Uključi"} kupon ${kod}`}
      className={`rounded-full px-3 py-1.5 text-sm font-bold transition disabled:opacity-50 ${
        aktivan ? "border-[1.5px] border-carbon/20 hover:border-crimson hover:text-crimson" : "bg-carbon text-snow hover:bg-wine"
      }`}
    >
      {radi ? "…" : aktivan ? "Isključi" : "Uključi"}
    </button>
  );
}
