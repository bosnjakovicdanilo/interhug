import type { Metadata } from "next";
import { ListaZeljaStranica } from "@/components/listaZelja/ListaZeljaStranica";

export const metadata: Metadata = {
  title: "Lista želja | Interhug",
  description: "Proizvodi koje si sačuvao za kasnije.",
  robots: { index: false },
};

export default function ListaZeljaPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:px-10">
      <h1 className="text-center text-4xl font-black uppercase leading-none sm:text-6xl">Lista želja</h1>
      <ListaZeljaStranica />
    </main>
  );
}
