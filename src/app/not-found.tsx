import type { Metadata } from "next";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Stranica ne postoji | Interhug" };

export default function StranicaNePostoji() {
  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start gap-5 px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-wine">Greška 404</p>
        <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Ova stranica ne postoji</h1>
        <p className="text-lg text-carbon/70">Link je možda star ili pogrešno ukucan.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/">Početna</ButtonLink>
          <ButtonLink href="/prodavnica" varijanta="secondary">
            Prodavnica
          </ButtonLink>
        </div>
      </main>
      <Footer />
    </>
  );
}
