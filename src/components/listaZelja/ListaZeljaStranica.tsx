"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { RiHeart3Line } from "@remixicon/react";
import { useKorpa } from "@/components/korpa/CartProvider";
import { Badge, Button, ButtonLink } from "@/components/ui";
import { formatCena } from "@/lib/format";
import { useListaZelja, type StavkaListe } from "./ListaZeljaProvider";

function SrceNaPapiru() {
  return (
    <span aria-hidden className="selotejp mb-1 grid size-28 -rotate-3 place-items-center bg-white shadow-polaroid">
      <RiHeart3Line className="size-14 text-crimson" />
    </span>
  );
}

export function ListaZeljaStranica() {
  const { stavke, ucitano, prijavljen, greska } = useListaZelja();

  if (!ucitano) return <div key="ucitavanje" aria-hidden className="h-64 animate-pulse list-papira" />;

  // Stranica je iza prijave; ovo se vidi samo ako prijava u međuvremenu istekne.
  if (!prijavljen) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <p className="text-xl font-bold">Sačuvaj ono što ti se dopada.</p>
        <p className="max-w-prose text-carbon/70">
          Prijavi se i klikni srce na proizvodu. Lista želja čuva se na tvom nalogu, pa je imaš i na telefonu i na računaru.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink href="/prijava?sledeca=/nalog/sacuvano">Prijavi se</ButtonLink>
          <ButtonLink href="/registracija" varijanta="secondary">
            Napravi nalog
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (!stavke.length) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <SrceNaPapiru />
        <p className="font-rukopis text-[34px] leading-none text-wine">Ovde još nema ničega</p>
        <p className="text-carbon/70">Klikni srce na proizvodu koji ti se dopada i sačuvaj ga za kasnije.</p>
        <ButtonLink href="/prodavnica">Idi u prodavnicu</ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-carbon/70">
        {stavke.length === 1 ? "1 proizvod sačuvan" : `${stavke.length} proizvoda sačuvano`} za kasnije.
      </p>
      {greska && (
        <p role="alert" className="font-medium text-crimson">
          {greska}
        </p>
      )}
      <ul className="flex flex-wrap gap-4 [&>li]:w-full sm:[&>li]:w-[calc((100%-16px)/2)] lg:[&>li]:w-[calc((100%-32px)/3)]">
        {stavke.map((s) => (
          <Stavka key={s.proizvodId} stavka={s} />
        ))}
      </ul>
    </div>
  );
}

function Stavka({ stavka: s }: { stavka: StavkaListe }) {
  const { ukloni } = useListaZelja();
  const { dodaj } = useKorpa();
  const dostupne = s.varijante.filter((v) => v.zaliha > 0);
  // Ako postoji samo jedna dostupna varijanta, odmah je izabrana.
  const [izabrana, setIzabrana] = useState<string | null>(null);
  const varijanta = s.varijante.find((v) => v.id === (izabrana ?? (dostupne.length === 1 ? dostupne[0].id : null)));
  const vise = new Set(s.varijante.map((v) => v.boja)).size > 1;
  const href = `/proizvodi/${s.slug}`;

  function uKorpu() {
    if (!varijanta) return;
    dodaj(
      {
        varijantaId: varijanta.id,
        proizvodSlug: s.slug,
        naziv: s.naziv,
        slika: s.slika,
        velicina: varijanta.velicina,
        boja: varijanta.boja,
        cena: s.cena,
        zaliha: varijanta.zaliha,
      },
      1,
    );
  }

  return (
    <li className="grid grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-xl border border-carbon/10 bg-white shadow-polaroid sm:flex sm:flex-col">
      <Link href={href} className="relative block bg-paper-dark sm:aspect-[4/5]">
        {s.slika && (
          <Image
            src={s.slika}
            alt={s.naziv}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 112px"
            className={s.slika.endsWith(".svg") ? "object-contain p-6" : "object-cover"}
          />
        )}
        {!s.aktivan ? (
          <Badge ton="carbon" className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
            Nije u prodaji
          </Badge>
        ) : (
          !s.naStanju && (
            <Badge ton="carbon" className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3">
              Rasprodato
            </Badge>
          )
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <Link href={href} className="font-black uppercase leading-tight hover:text-wine">
            {s.naziv}
          </Link>
          <span className="whitespace-nowrap font-bold">{formatCena(s.cena)}</span>
        </div>

        {s.aktivan && s.naStanju && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-bold">Veličina</legend>
            <div className="flex flex-wrap gap-1.5">
              {s.varijante.map((v) => {
                const nema = v.zaliha === 0;
                const aktivna = varijanta?.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={nema}
                    aria-pressed={aktivna}
                    onClick={() => setIzabrana(v.id)}
                    title={nema ? "Nema na stanju" : undefined}
                    className={`min-w-11 rounded-full border-[1.5px] px-3 py-1.5 text-sm font-bold transition ${
                      aktivna
                        ? "border-carbon bg-carbon text-snow"
                        : "border-carbon/20 hover:border-carbon disabled:cursor-not-allowed disabled:text-carbon/30 disabled:line-through disabled:hover:border-carbon/20"
                    }`}
                  >
                    {v.velicina}
                    {vise ? ` · ${v.boja}` : ""}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          {s.aktivan && s.naStanju ? (
            <Button velicina="sm" onClick={uKorpu} disabled={!varijanta}>
              {varijanta ? "Dodaj u korpu" : "Izaberi veličinu"}
            </Button>
          ) : (
            <span className="text-sm text-carbon/70">{s.aktivan ? "Trenutno nema na stanju." : "Proizvod se više ne prodaje."}</span>
          )}
          <button
            type="button"
            onClick={() => ukloni(s.slug)}
            className="text-sm font-bold text-carbon/70 hover:text-crimson"
            aria-label={`Ukloni ${s.naziv} iz sačuvanih`}
          >
            Ukloni
          </button>
        </div>
      </div>
    </li>
  );
}
