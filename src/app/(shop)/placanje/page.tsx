import type { Metadata } from "next";
import { FormaPlacanja } from "@/components/placanje/FormaPlacanja";
import { stripeJePodesen } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Plaćanje | Interhug",
  description: "Podaci za dostavu i način plaćanja.",
  robots: { index: false },
};

export default function PlacanjePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:px-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Plaćanje</h1>
      {/* Kartica se nudi samo kad je u .env podešen Stripe test ključ. */}
      <FormaPlacanja karticaDostupna={stripeJePodesen()} />
    </main>
  );
}
