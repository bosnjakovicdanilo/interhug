import { ButtonLink } from "@/components/ui";

export default function KategorijaNijePronadjena() {
  return (
    <div className="flex flex-col items-start gap-5 py-10">
      <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">Ova kategorija ne postoji</h1>
      <p className="text-lg text-carbon/70">Možda je link star. Svi proizvodi su u prodavnici.</p>
      <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
    </div>
  );
}
