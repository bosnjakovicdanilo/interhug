import type { Metadata } from "next";
import { KorpaStranica } from "@/components/korpa/KorpaStranica";

export const metadata: Metadata = {
  title: "Korpa | Interhug",
  description: "Proizvodi u tvojoj korpi, kupon i ukupna cena.",
  robots: { index: false },
};

export default function KorpaPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:px-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Korpa</h1>
      <KorpaStranica />
      {/* Povezani proizvodi (RelatedProducts): Nikolin zadatak 18 */}
    </main>
  );
}
