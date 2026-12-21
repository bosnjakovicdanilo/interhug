"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

// Ponovni pokušaj plaćanja karticom za porudžbinu koja još nije plaćena.
export function DugmePlatiKarticom({ porudzbinaId, token }: { porudzbinaId: string; token: string | null }) {
  const [salje, setSalje] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);

  async function plati() {
    setSalje(true);
    setGreska(null);
    try {
      const r = await fetch(`/api/orders/${porudzbinaId}/kartica`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const telo = (await r.json().catch(() => ({}))) as { data?: { url: string }; error?: { message?: string } };
      if (r.ok && telo.data?.url) {
        window.location.assign(telo.data.url);
        return;
      }
      setGreska(telo.error?.message ?? "Plaćanje nije pokrenuto. Pokušajte ponovo.");
    } catch {
      setGreska("Nema veze sa serverom. Pokušajte ponovo.");
    }
    setSalje(false);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button onClick={plati} disabled={salje}>
        {salje ? "Preusmeravam…" : "Plati karticom"}
      </Button>
      {greska && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
    </div>
  );
}
