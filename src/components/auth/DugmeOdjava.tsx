"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui";
import { useAuth } from "./AuthProvider";

export function DugmeOdjava() {
  const { odjava } = useAuth();
  const router = useRouter();
  const [salje, setSalje] = useState(false);

  return (
    <Button
      varijanta="secondary"
      disabled={salje}
      onClick={async () => {
        setSalje(true);
        await odjava();
        router.replace("/");
        router.refresh();
      }}
    >
      {salje ? "Odjavljujem…" : "Odjavi se"}
    </Button>
  );
}
