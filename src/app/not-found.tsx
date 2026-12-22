import type { Metadata } from "next";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";
import { ButtonLink } from "@/components/ui";

export const metadata: Metadata = { title: "Stranica ne postoji | Interhug" };

export default function StranicaNePostoji() {
  return (
    <>
      <Header />
      <main className="relative flex min-h-[calc(100svh-var(--visina-headera))] w-full flex-1 flex-col items-center justify-center gap-5 overflow-hidden px-4 py-16 text-center">
        <div aria-hidden className="zraci [--izvor:50%]" />
        <p className="font-rukopis text-[34px] leading-none text-wine">Izgubljen zagrljaj, 404</p>
        <h1 className="relative text-4xl font-black uppercase leading-none sm:text-6xl">Ova stranica ne postoji</h1>
        <p className="relative text-lg text-carbon/70">Link je možda star ili pogrešno ukucan.</p>
        <div className="relative flex flex-wrap justify-center gap-3">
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
