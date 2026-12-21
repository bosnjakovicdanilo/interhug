import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PromenaStatusa } from "@/components/admin/PromenaStatusa";
import { METOD_PLACANJA, formatDatum } from "@/components/admin/statusi";
import { StatusOznaka } from "@/components/admin/StatusOznaka";
import { porudzbinaZaAdmina } from "@/lib/admin-porudzbine";
import { zahtevajUlogu } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { jeUuid } from "@/lib/validacija-katalog";

export const metadata: Metadata = { title: "Porudžbina" };
export const instant = false;

function Red({ naziv, vrednost, jako }: { naziv: string; vrednost: string; jako?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 ${jako ? "border-t border-carbon/10 pt-3 text-lg font-black" : "text-sm"}`}>
      <dt className={jako ? "" : "text-carbon/60"}>{naziv}</dt>
      <dd className="font-bold">{vrednost}</dd>
    </div>
  );
}

export default async function PorudzbinaPage({ params }: PageProps<"/admin/porudzbine/[id]">) {
  const { id } = await params;
  await zahtevajUlogu(`/admin/porudzbine/${id}`, "ADMIN", "MENADZER");
  if (!jeUuid(id)) notFound();
  const p = await porudzbinaZaAdmina(id.toLowerCase());
  if (!p) notFound();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/admin/porudzbine" className="text-sm font-bold text-carbon/60 hover:text-wine">
          ← Porudžbine
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">{p.broj}</h1>
          <StatusOznaka status={p.status} />
        </div>
        <p className="mt-2 text-carbon/70">
          Primljena {formatDatum(p.datumKreiranja)}
          {p.datumAzuriranja.getTime() - p.datumKreiranja.getTime() > 1000 && ` · poslednja izmena ${formatDatum(p.datumAzuriranja)}`}
        </p>
      </div>

      <section className="rounded-2xl bg-snow p-5 sm:p-6">
        <h2 className="text-lg font-black uppercase">Status</h2>
        <div className="mt-3">
          <PromenaStatusa id={p.id} broj={p.broj} sledeci={p.sledeciStatusi} />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="rounded-2xl bg-snow p-5 sm:p-6">
          <h2 className="text-lg font-black uppercase">Stavke</h2>
          <ul className="mt-3">
            {p.stavke.map((s) => (
              <li key={s.id} className="flex items-center gap-4 border-b border-carbon/10 py-3 last:border-0">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                  {s.slika && <Image src={s.slika} alt="" fill sizes="64px" className="object-contain p-1.5" />}
                </span>
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block font-bold">{s.naziv}</span>
                  <span className="block text-carbon/60">
                    {s.velicina} · {s.boja} · <span className="font-mono text-xs">{s.sku}</span>
                  </span>
                  <span className="block text-carbon/60">
                    {s.kolicina} × {formatCena(s.cenaPoKomadu)}
                  </span>
                </span>
                <span className="font-bold">{formatCena(s.ukupno)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 flex flex-col gap-2">
            <Red naziv="Međuzbir" vrednost={formatCena(p.medjuzbir)} />
            {p.popust > 0 && <Red naziv={`Popust${p.kuponKod ? ` (kupon ${p.kuponKod})` : ""}`} vrednost={`−${formatCena(p.popust)}`} />}
            <Red naziv="Dostava" vrednost={p.dostava === 0 ? "Besplatna" : formatCena(p.dostava)} />
            <Red naziv="Ukupno" vrednost={formatCena(p.ukupno)} jako />
          </dl>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-2xl bg-snow p-5 sm:p-6">
            <h2 className="text-lg font-black uppercase">Kupac</h2>
            <p className="mt-3 font-bold">
              {p.ime} {p.prezime}
              {p.gost && <span className="ml-2 text-sm font-medium text-carbon/50">kupovao kao gost</span>}
            </p>
            <p className="text-sm">
              <a href={`mailto:${p.email}`} className="text-wine underline-offset-4 hover:underline">
                {p.email}
              </a>
            </p>
            <p className="text-sm">
              <a href={`tel:${p.telefon}`} className="text-wine underline-offset-4 hover:underline">
                {p.telefon}
              </a>
            </p>
          </section>

          <section className="rounded-2xl bg-snow p-5 sm:p-6">
            <h2 className="text-lg font-black uppercase">Dostava i plaćanje</h2>
            <address className="mt-3 text-sm not-italic leading-relaxed">
              {p.adresa}
              <br />
              {p.postanskiBroj} {p.grad}
            </address>
            <p className="mt-3 text-sm">
              <span className="text-carbon/60">Plaćanje: </span>
              <b>{METOD_PLACANJA[p.metodPlacanja]}</b>
            </p>
            {p.napomena && (
              <p className="mt-3 rounded-xl bg-paper px-3 py-2 text-sm">
                <span className="block text-xs font-bold uppercase tracking-wider text-carbon/60">Napomena kupca</span>
                {p.napomena}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
