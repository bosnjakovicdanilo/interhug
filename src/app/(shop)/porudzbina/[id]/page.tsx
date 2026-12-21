import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { DugmePlatiKarticom } from "@/components/placanje/DugmePlatiKarticom";
import { ButtonLink } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { formatCena } from "@/lib/format";
import { nagradniKuponPorudzbine } from "@/lib/kuponi";
import { NAZIV_METODA, PODACI_ZA_UPLATU } from "@/lib/placanje";
import { porudzbinaZaPrikaz, potvrdiPlacanjeKarticom } from "@/lib/porudzbine";
import { stripeJePodesen } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Porudžbina | Interhug",
  robots: { index: false },
  // Adresa može da sadrži tajni ključ gosta: ne šalje se drugim sajtovima.
  referrer: "no-referrer",
};

// Zavisi od prijavljenog korisnika i parametara u adresi.
export const instant = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUS = {
  NOVA: { naziv: "Primljena", boja: "bg-pacific-cyan" },
  PLACENA: { naziv: "Plaćena", boja: "bg-sea-green" },
  POSLATA: { naziv: "Poslata", boja: "bg-velvet-orchid" },
  ISPORUCENA: { naziv: "Isporučena", boja: "bg-pine-teal" },
  OTKAZANA: { naziv: "Otkazana", boja: "bg-crimson" },
} as const;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string | string[]; stripe_session?: string | string[] }>;
};

const jedan = (v: string | string[] | undefined) => (typeof v === "string" ? v : null);

export default async function PorudzbinaPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID.test(id)) notFound();
  const token = jedan(sp.token);

  const korisnik = await getCurrentUser();
  const p = await porudzbinaZaPrikaz(id.toLowerCase(), korisnik, token);
  if (!p) notFound();

  // Povratak sa Stripe-a: pitamo Stripe da li je plaćeno.
  let status = p.status;
  const sesija = jedan(sp.stripe_session);
  if (sesija && stripeJePodesen()) {
    try {
      status = await potvrdiPlacanjeKarticom(p, sesija);
    } catch (greska) {
      console.error("Provera Stripe plaćanja nije uspela:", greska);
    }
  }
  const s = STATUS[status];
  // Lični kupon za sledeću kupovinu vidi samo vlasnik porudžbine.
  const nagrada = korisnik && p.korisnikId === korisnik.id ? await nagradniKuponPorudzbine(p.id) : null;
  const neplacenaKartica = p.metodPlacanja === "KARTICA" && status === "NOVA";

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold uppercase tracking-wider text-carbon/60">Porudžbina {p.broj}</p>
        <h1 className="text-4xl font-black uppercase leading-none sm:text-6xl">
          {neplacenaKartica ? "Plaćanje nije završeno" : <>Hvala, <span className="text-wine">{p.ime}</span>!</>}
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-sm font-bold text-snow ${s.boja}`}>{s.naziv}</span>
          <span className="text-carbon/70">Kontakt email: {p.email}</span>
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-3xl bg-snow p-6 sm:p-8" aria-labelledby="naslov-placanje">
        <h2 id="naslov-placanje" className="text-xl font-black uppercase">
          Plaćanje: {NAZIV_METODA[p.metodPlacanja].toLowerCase()}
        </h2>
        {p.metodPlacanja === "POUZECEM" && (
          <p>Plaćate kuriru prilikom preuzimanja paketa, iznos {formatCena(p.ukupno)}.</p>
        )}
        {p.metodPlacanja === "KARTICA" &&
          (neplacenaKartica ? (
            <>
              <p>Porudžbina je sačuvana, ali plaćanje karticom nije završeno. Možete pokušati ponovo.</p>
              <p className="text-sm text-carbon/60">Test kartica: 4242 4242 4242 4242, bilo koji budući datum i CVC.</p>
              <DugmePlatiKarticom porudzbinaId={p.id} token={token} />
            </>
          ) : (
            <p>Plaćeno karticom. Hvala!</p>
          ))}
        {p.metodPlacanja === "UPLATNICA" && (
          <>
            <p>Uplatite iznos na račun ispod. Paket šaljemo čim uplata stigne.</p>
            <dl className="grid gap-x-6 gap-y-2 rounded-2xl bg-paper/60 p-4 sm:grid-cols-[auto_1fr]">
              <dt className="text-carbon/70">Primalac</dt>
              <dd className="font-bold">{PODACI_ZA_UPLATU.primalac}</dd>
              <dt className="text-carbon/70">Račun primaoca</dt>
              <dd className="font-bold">{PODACI_ZA_UPLATU.racun}</dd>
              <dt className="text-carbon/70">Iznos</dt>
              <dd className="font-bold">{formatCena(p.ukupno)}</dd>
              <dt className="text-carbon/70">Šifra plaćanja</dt>
              <dd className="font-bold">{PODACI_ZA_UPLATU.sifraPlacanja}</dd>
              <dt className="text-carbon/70">Svrha</dt>
              <dd className="font-bold">
                {PODACI_ZA_UPLATU.svrha} {p.broj}
              </dd>
              <dt className="text-carbon/70">Poziv na broj</dt>
              <dd className="font-bold">{p.broj}</dd>
            </dl>
          </>
        )}
      </section>

      {nagrada && (
        <section
          className="flex flex-col gap-3 rounded-3xl bg-wine p-6 text-snow sm:flex-row sm:items-center sm:justify-between sm:p-8"
          aria-labelledby="naslov-nagrada"
        >
          <div>
            <h2 id="naslov-nagrada" className="text-xl font-black uppercase">
              Poklon za sledeću kupovinu
            </h2>
            <p className="mt-1 text-snow/80">
              {nagrada.vrednost}% popusta na sledeću porudžbinu. Kupon je vezan za tvoj nalog
              {nagrada.vaziDo ? ` i važi do ${nagrada.vaziDo.toLocaleDateString("sr-Latn-RS")}` : "."}
            </p>
          </div>
          <span className="self-start rounded-2xl border-2 border-dashed border-snow/60 px-5 py-3 font-mono text-xl font-bold tracking-wider whitespace-nowrap sm:self-auto">
            {nagrada.kod}
          </span>
        </section>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <section className="rounded-3xl bg-snow p-6 sm:p-8" aria-labelledby="naslov-stavke">
          <h2 id="naslov-stavke" className="text-xl font-black uppercase">
            Stavke
          </h2>
          <ul className="mt-4 divide-y divide-carbon/10">
            {p.stavke.map((st) => (
              <li key={st.id} className="flex gap-3 py-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-paper">
                  {st.slika && <Image src={st.slika} alt="" fill sizes="64px" className="object-contain p-1" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-bold">{st.naziv}</span>
                  <span className="text-sm text-carbon/70">
                    {st.velicina} · {st.boja} · {st.kolicina} × {formatCena(st.cenaPoKomadu)}
                  </span>
                </div>
                <span className="font-bold">{formatCena(st.ukupno)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 flex flex-col gap-2 border-t border-carbon/10 pt-4">
            <div className="flex justify-between">
              <dt className="text-carbon/70">Međuzbir</dt>
              <dd className="font-bold">{formatCena(p.medjuzbir)}</dd>
            </div>
            {p.popust > 0 && (
              <div className="flex justify-between">
                <dt className="text-carbon/70">Popust{p.kuponKod ? ` (${p.kuponKod})` : ""}</dt>
                <dd className="font-bold">−{formatCena(p.popust)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-carbon/70">Dostava</dt>
              <dd className="font-bold">{p.dostava === 0 ? "Besplatna" : formatCena(p.dostava)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-carbon/10 pt-3">
              <dt className="font-bold">Ukupno</dt>
              <dd className="text-2xl font-black">{formatCena(p.ukupno)}</dd>
            </div>
          </dl>
        </section>

        <section className="flex flex-col gap-2 rounded-3xl bg-snow p-6 sm:p-8" aria-labelledby="naslov-dostava">
          <h2 id="naslov-dostava" className="text-xl font-black uppercase">
            Dostava
          </h2>
          <address className="not-italic leading-relaxed">
            {p.ime} {p.prezime}
            <br />
            {p.adresa}
            <br />
            {p.postanskiBroj} {p.grad}
            <br />
            {p.telefon}
          </address>
          {p.napomena && <p className="text-sm text-carbon/70">Napomena: {p.napomena}</p>}
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/prodavnica">Nastavi kupovinu</ButtonLink>
        {korisnik && (
          <ButtonLink href="/nalog" varijanta="secondary">
            Moj nalog
          </ButtonLink>
        )}
      </div>
      {!korisnik && (
        <p className="text-sm text-carbon/60">Sačuvaj ovu stranicu: preko nje uvek možeš da vidiš svoju porudžbinu.</p>
      )}
    </main>
  );
}
