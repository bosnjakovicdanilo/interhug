import { ButtonLink } from "@/components/ui/Button";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start justify-center gap-6 px-4 py-24 sm:px-6 lg:px-10">
      <h1 className="text-5xl font-black uppercase leading-[0.9] sm:text-7xl">
        Prodavnica je <span className="text-wine">u izradi</span>
      </h1>
      <p className="max-w-md text-lg text-carbon/70">Početna stranica Interhuga stiže u zadatku 14.</p>
      <ButtonLink href="/komponente">Pogledaj komponente</ButtonLink>
    </main>
  );
}
