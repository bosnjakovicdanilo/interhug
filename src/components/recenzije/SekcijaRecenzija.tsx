"use client";

// Recenzije na stranici proizvoda (zadatak 25): prosek, raspodela ocena, lista i forma.
// Upotreba: <SekcijaRecenzija slug={proizvod.slug} />

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge, Button } from "@/components/ui";
import { RatingStars } from "@/components/ui/RatingStars";

type Recenzija = { id: string; autor: string; ocena: number; komentar: string | null; datumKreiranja: string; izmenjena: boolean };
type Moja = { id: string; ocena: number; komentar: string | null; status: "OBJAVLJENA" | "SKRIVENA" } | null;
type Meta = {
  total: number;
  page: number;
  totalPages: number;
  prosek: number;
  poOceni: Record<string, number>;
  prijavljen: boolean;
  mozeDaOceni: boolean;
  moja: Moja;
};

const PO_STRANI = 5;
const MAKS_KOMENTAR = 1000;

export function brojRecenzija(n: number) {
  const d = n % 10;
  const s = n % 100;
  return `${n} ${d === 1 && s !== 11 ? "recenzija" : d >= 2 && d <= 4 && (s < 12 || s > 14) ? "recenzije" : "recenzija"}`;
}

const datum = (d: string) => new Date(d).toLocaleDateString("sr-Latn-RS", { day: "numeric", month: "long", year: "numeric" });

export function SekcijaRecenzija({ slug }: { slug: string }) {
  const router = useRouter();
  const [lista, setLista] = useState<Recenzija[]>([]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [greska, setGreska] = useState<string | null>(null);
  const [ucitava, setUcitava] = useState(false);

  const ucitaj = useCallback(
    async (strana: number) => {
      setUcitava(true);
      try {
        const r = await fetch(`/api/proizvodi/${slug}/recenzije?page=${strana}&limit=${PO_STRANI}`, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const telo = (await r.json()) as { data: Recenzija[]; meta: Meta };
        setLista((l) => (strana === 1 ? telo.data : [...l, ...telo.data]));
        setMeta(telo.meta);
        setGreska(null);
      } catch {
        setGreska("Recenzije trenutno ne mogu da se učitaju.");
      } finally {
        setUcitava(false);
      }
    },
    [slug],
  );

  useEffect(() => {
    let prekinuto = false;
    fetch(`/api/proizvodi/${slug}/recenzije?page=1&limit=${PO_STRANI}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((telo: { data: Recenzija[]; meta: Meta }) => {
        if (prekinuto) return;
        setLista(telo.data);
        setMeta(telo.meta);
      })
      .catch(() => !prekinuto && setGreska("Recenzije trenutno ne mogu da se učitaju."));
    return () => {
      prekinuto = true;
    };
  }, [slug]);

  // Posle izmene: nova lista i nov prosek u zaglavlju stranice (server).
  const posleIzmene = useCallback(async () => {
    await ucitaj(1);
    router.refresh();
  }, [ucitaj, router]);

  return (
    <section id="recenzije" aria-labelledby="naslov-recenzije" className="mt-16 scroll-mt-24 border-t border-carbon/15 pt-10 sm:mt-24">
      <h2 id="naslov-recenzije" className="text-3xl font-black uppercase leading-none sm:text-4xl">
        Recenzije
      </h2>

      {!meta ? (
        greska ? (
          <p className="mt-6 text-carbon/70">{greska}</p>
        ) : (
          <div key="ucitavanje" aria-hidden className="mt-8 h-96 animate-pulse rounded-3xl bg-snow" />
        )
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[340px_1fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <Pregled meta={meta} />
            <MojaOcena slug={slug} meta={meta} onPromena={posleIzmene} />
          </div>

          <div>
            {lista.length === 0 ? (
              <p className="rounded-3xl bg-snow p-6 text-carbon/70 sm:p-8">
                Još niko nije ocenio ovaj proizvod. Ako si ga poručio, budi prvi.
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-carbon/10 rounded-3xl bg-snow px-5 sm:px-8">
                {lista.map((r) => (
                  <li key={r.id} className="flex flex-col gap-2 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <RatingStars ocena={r.ocena} />
                      <time dateTime={r.datumKreiranja} className="text-sm text-carbon/60">
                        {datum(r.datumKreiranja)}
                        {r.izmenjena && " · izmenjeno"}
                      </time>
                    </div>
                    {r.komentar && <p className="whitespace-pre-line text-carbon/85">{r.komentar}</p>}
                    <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      {r.autor}
                      <span className="text-xs font-medium text-pine-teal">✓ Verifikovana kupovina</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
            {meta.page < meta.totalPages && (
              <div className="mt-4">
                <Button varijanta="secondary" onClick={() => ucitaj(meta.page + 1)} disabled={ucitava}>
                  {ucitava ? "Učitavam…" : "Prikaži još"}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Pregled({ meta }: { meta: Meta }) {
  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-snow p-6 sm:p-8">
      <div className="flex items-end gap-3">
        <span className="text-5xl font-black leading-none">{meta.total ? meta.prosek.toFixed(1) : "–"}</span>
        <div className="flex flex-col gap-1 pb-0.5">
          <RatingStars ocena={meta.prosek} />
          <span className="text-sm text-carbon/60">{brojRecenzija(meta.total)}</span>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5" aria-label="Broj recenzija po oceni">
        {[5, 4, 3, 2, 1].map((o) => {
          const n = meta.poOceni[o] ?? 0;
          return (
            <li key={o} className="grid grid-cols-[2.5rem_1fr_2rem] items-center gap-2 text-sm">
              <span className="font-bold">{o} ★</span>
              <span className="h-2 overflow-hidden rounded-full bg-paper-dark">
                <span className="block h-full rounded-full bg-crimson" style={{ width: `${meta.total ? (n / meta.total) * 100 : 0}%` }} />
              </span>
              <span className="text-right text-carbon/60">{n}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MojaOcena({ slug, meta, onPromena }: { slug: string; meta: Meta; onPromena: () => Promise<void> }) {
  const [menja, setMenja] = useState(false);
  const [greska, setGreska] = useState<string | null>(null);
  const [radi, setRadi] = useState(false);
  const moja = meta.moja;

  if (!meta.prijavljen) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl border-[1.5px] border-dashed border-carbon/20 p-6">
        <p className="font-bold">Poručio si ovaj proizvod?</p>
        <p className="text-sm text-carbon/70">Prijavi se i ostavi ocenu. Tvoje iskustvo pomaže drugima da izaberu.</p>
        <Link
          href={`/prijava?sledeca=${encodeURIComponent(`/proizvodi/${slug}#recenzije`)}`}
          className="text-sm font-bold text-wine underline-offset-4 hover:underline"
        >
          Prijavi se da oceniš
        </Link>
      </div>
    );
  }

  async function obrisi() {
    if (!moja || !confirm("Da li sigurno želiš da obrišeš svoju recenziju?")) return;
    setRadi(true);
    const r = await fetch(`/api/recenzije/${moja.id}`, { method: "DELETE" }).catch(() => null);
    setRadi(false);
    if (!r?.ok) return setGreska("Recenzija nije obrisana. Pokušaj ponovo.");
    await onPromena();
  }

  if (moja && !menja) {
    return (
      <div className="flex flex-col gap-3 rounded-3xl border-[1.5px] border-wine/30 p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold">Tvoja ocena</p>
          {moja.status === "SKRIVENA" && <Badge ton="carbon">Sakrivena</Badge>}
        </div>
        <RatingStars ocena={moja.ocena} />
        {moja.komentar && <p className="whitespace-pre-line text-sm text-carbon/80">{moja.komentar}</p>}
        {moja.status === "SKRIVENA" && (
          <p className="text-sm text-carbon/60">Tim je sakrio ovu recenziju, pa je drugi kupci ne vide.</p>
        )}
        {greska && (
          <p role="alert" className="text-sm font-medium text-crimson">
            {greska}
          </p>
        )}
        <div className="flex gap-4 text-sm font-bold">
          <button type="button" onClick={() => setMenja(true)} className="text-wine hover:underline">
            Izmeni
          </button>
          <button type="button" onClick={obrisi} disabled={radi} className="text-carbon/60 hover:text-crimson">
            Obriši
          </button>
        </div>
      </div>
    );
  }

  if (!moja && !meta.mozeDaOceni) {
    return (
      <p className="rounded-3xl border-[1.5px] border-dashed border-carbon/20 p-6 text-sm text-carbon/70">
        Ocenu mogu da ostave kupci koji su poručili ovaj proizvod.
      </p>
    );
  }

  return (
    <FormaRecenzije
      slug={slug}
      moja={moja}
      onOdustani={moja ? () => setMenja(false) : undefined}
      onSacuvano={async () => {
        setMenja(false);
        await onPromena();
      }}
    />
  );
}

function FormaRecenzije({
  slug,
  moja,
  onOdustani,
  onSacuvano,
}: {
  slug: string;
  moja: Moja;
  onOdustani?: () => void;
  onSacuvano: () => Promise<void>;
}) {
  const [ocena, setOcena] = useState(moja?.ocena ?? 0);
  const [komentar, setKomentar] = useState(moja?.komentar ?? "");
  const [greska, setGreska] = useState<string | null>(null);
  const [salje, setSalje] = useState(false);

  async function posalji(e: FormEvent) {
    e.preventDefault();
    if (!ocena) return setGreska("Izaberi ocenu od 1 do 5 zvezdica.");
    setSalje(true);
    setGreska(null);
    try {
      const r = await fetch(moja ? `/api/recenzije/${moja.id}` : `/api/proizvodi/${slug}/recenzije`, {
        method: moja ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ocena, komentar }),
      });
      if (!r.ok) {
        const telo = (await r.json().catch(() => ({}))) as { error?: { message?: string } };
        setGreska(telo.error?.message ?? "Recenzija nije sačuvana. Pokušaj ponovo.");
        return;
      }
      await onSacuvano();
    } catch {
      setGreska("Nema veze sa serverom. Pokušaj ponovo.");
    } finally {
      setSalje(false);
    }
  }

  return (
    <form onSubmit={posalji} className="flex flex-col gap-4 rounded-3xl bg-snow p-6">
      <p className="font-bold">{moja ? "Izmeni ocenu" : "Oceni proizvod"}</p>
      <div>
        <RatingStars ocena={ocena} onChange={setOcena} velicina="md" />
        <p className="mt-1 text-sm text-carbon/60" aria-live="polite">
          {ocena ? `${ocena} od 5` : "Klikni na zvezdicu"}
        </p>
      </div>
      <label className="flex flex-col gap-1.5 text-sm font-bold">
        <span>
          Komentar <span className="font-medium text-carbon/50">(nije obavezno)</span>
        </span>
        <textarea
          value={komentar}
          onChange={(e) => setKomentar(e.target.value)}
          maxLength={MAKS_KOMENTAR}
          rows={4}
          placeholder="Kako ti stoji, kakav je materijal, da li bi preporučio?"
          className="rounded-xl border-[1.5px] border-carbon/15 bg-snow px-4 py-3 font-medium outline-none transition placeholder:text-carbon/40 focus:border-wine"
        />
        <span className="self-end text-xs font-medium text-carbon/50">
          {komentar.length}/{MAKS_KOMENTAR}
        </span>
      </label>
      {greska && (
        <p role="alert" className="text-sm font-medium text-crimson">
          {greska}
        </p>
      )}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={salje}>
          {salje ? "Čuvam…" : moja ? "Sačuvaj izmene" : "Objavi recenziju"}
        </Button>
        {onOdustani && (
          <button type="button" onClick={onOdustani} className="text-sm font-bold text-carbon/60 hover:text-carbon">
            Odustani
          </button>
        )}
      </div>
    </form>
  );
}
