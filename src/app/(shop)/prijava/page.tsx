import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthOkvir, FormaUcitavanje } from "@/components/auth/AuthOkvir";
import { FormaPrijave } from "@/components/auth/FormaPrijave";

export const metadata: Metadata = {
  title: "Prijava | Interhug",
  description: "Prijavi se na svoj Interhug nalog.",
  robots: { index: false },
};

export default function PrijavaPage() {
  return (
    <AuthOkvir naslov="Prijava" podnaslov="Dobro nam došao nazad. Prijavi se da vidiš porudžbine i sačuvane proizvode.">
      {/* Forma čita ?sledeca= iz adrese, pa ide u Suspense (cacheComponents). */}
      <Suspense fallback={<FormaUcitavanje />}>
        <FormaPrijave />
      </Suspense>
    </AuthOkvir>
  );
}
