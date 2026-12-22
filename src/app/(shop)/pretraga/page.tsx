import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Paginacija } from "@/components/prodavnica/Paginacija";
import { KosturMreze, MrezaProizvoda } from "@/components/shop/MrezaProizvoda";
import { Button, ButtonLink } from "@/components/ui";
import { parsirajFiltere } from "@/lib/katalog";
import { linkPretrage, MAKS_PRETRAGA } from "@/lib/pretraga";
import { brojProizvoda } from "@/lib/prodavnica";
import { proizvodiZaStranu } from "@/lib/prodavnica-server";

export const metadata: Metadata = {
  title: "Pretraga | Interhug",
  description: "Pretraži majice, dukseve i dodatke brenda Interhug po nazivu, opisu ili kolekciji.",
  robots: { index: false, follow: true },
};

type Upit = PageProps<"/pretraga">["searchParams"];

function Polje({ q = "" }: { q?: string }) {
  return (
    <Form action="/pretraga" role="search" className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row">
      <input
        key={q}
        name="q"
        type="search"
        required
        defaultValue={q}
        maxLength={MAKS_PRETRAGA}
        placeholder="Naziv, opis ili kolekcija"
        aria-label="Pretraži proizvode"
        className="h-14 min-w-0 rounded-full border-[1.5px] border-carbon bg-snow px-6 text-lg font-bold outline-none focus:border-wine placeholder:text-carbon/60 sm:flex-1"
      />
      <Button type="submit">Traži</Button>
    </Form>
  );
}

async function Rezultati({ searchParams }: { searchParams: Upit }) {
  const upit = await searchParams;
  const q = ([upit.q].flat()[0] ?? "").trim().slice(0, MAKS_PRETRAGA).trim();
  if (!q) {
    return (
      <>
        <Polje />
        <p className="mt-8 text-center text-lg text-carbon/70">Upiši šta tražiš, na primer „duks“, „ljubav“ ili „zima“.</p>
      </>
    );
  }

  const params = new URLSearchParams({ q });
  const strana = Number([upit.page].flat()[0]);
  if (Number.isSafeInteger(strana) && strana > 0) params.set("page", String(strana));
  const filteri = parsirajFiltere(params);
  if (!filteri.ok) throw new Error(filteri.poruka);
  const { proizvodi, meta } = await proizvodiZaStranu(filteri.podaci);

  return (
    <>
      <Polje q={q} />
      <h2 className="mb-8 mt-10 text-center text-2xl font-black [overflow-wrap:anywhere]">
        {meta.total ? `${brojProizvoda(meta.total)} za „${q}“` : `Nema rezultata za „${q}“`}
      </h2>
      {proizvodi.length ? (
        <>
          <MrezaProizvoda proizvodi={proizvodi} naVrhu />
          <Paginacija strana={meta.page} ukupnoStrana={meta.totalPages} link={(broj) => linkPretrage(q, broj)} />
        </>
      ) : (
        <div className="flex flex-col items-center gap-5 text-center">
          <p className="text-carbon/70">Probaj kraću reč ili pogledaj celu ponudu. Kvačice nisu važne: „carape“ nalazi „Čarape“.</p>
          <ButtonLink href="/prodavnica">Cela prodavnica</ButtonLink>
        </div>
      )}
    </>
  );
}

export default function PretragaPage({ searchParams }: PageProps<"/pretraga">) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
      <h1 className="mb-8 text-center text-5xl font-black uppercase leading-[0.9] sm:text-7xl">Pretraga</h1>
      <Suspense
        fallback={
          <>
            <Polje />
            <div className="mb-8 mt-10 h-8" />
            <KosturMreze />
          </>
        }
      >
        <Rezultati searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
