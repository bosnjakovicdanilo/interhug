import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthOkvir, FormaUcitavanje } from "@/components/auth/AuthOkvir";
import { FormaRegistracije } from "@/components/auth/FormaRegistracije";

export const metadata: Metadata = {
  title: "Registracija | Interhug",
  description: "Napravi Interhug nalog i postani deo zajednice.",
  robots: { index: false },
};

export default function RegistracijaPage() {
  return (
    <AuthOkvir naslov="Registracija" podnaslov="Napravi nalog i postani deo Interhug zajednice.">
      <Suspense fallback={<FormaUcitavanje />}>
        <FormaRegistracije />
      </Suspense>
    </AuthOkvir>
  );
}
