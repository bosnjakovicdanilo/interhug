import { ButtonLink } from "@/components/ui";

export default function ProizvodNijePronadjen() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-start gap-5 px-4 py-16 sm:px-6 lg:px-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Ovaj proizvod ne postoji</h1>
      <p className="text-lg text-carbon/70">Možda se više ne prodaje. Pogledaj šta trenutno imamo.</p>
      <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
    </main>
  );
}
