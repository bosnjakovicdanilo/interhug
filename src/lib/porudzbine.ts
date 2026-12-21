// Porudžbine (zadatak 21): kreiranje i čitanje. Rute u app/api/orders samo pozivaju ove funkcije.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  porudzbina,
  proizvod,
  stavkaPorudzbine,
  varijanta,
  type Porudzbina,
  type StavkaPorudzbine,
} from "@/db/schema";
import type { TrenutniKorisnik } from "@/lib/auth";
import { dodeliNagradniKupon, proveriKupon, zabeleziIskoriscenje } from "@/lib/kuponi";
import { CENA_DOSTAVE } from "@/lib/placanje";
import { stripe, uPare } from "@/lib/stripe";
import type { PodaciPorudzbine } from "@/lib/validacija";

export { CENA_DOSTAVE } from "@/lib/placanje";

export type ProblemStavke = {
  varijantaId: string;
  razlog: "NE_POSTOJI" | "NIJE_AKTIVAN" | "NEMA_DOVOLJNO";
  trazeno: number;
  naStanju: number;
};

// Baca se unutar transakcije da bi se sve poništilo.
export class NemaNaStanju extends Error {
  constructor(public problemi: ProblemStavke[]) {
    super("Neki proizvodi nisu dostupni u traženoj količini.");
  }
}

export type KreiranaPorudzbina = {
  id: string;
  broj: string;
  ukupno: number;
  status: Porudzbina["status"];
  metodPlacanja: Porudzbina["metodPlacanja"];
  // Samo za gosta: tajni token za pregled potvrde (GET /api/orders/[id]?token=...).
  // U bazi se čuva samo njegov heš, pa se ne može ponovo dobiti.
  tokenGosta?: string;
  // Prijavljenom kupcu: lični kupon za sledeću kupovinu (program lojalnosti).
  nagradniKupon?: { kod: string; vrednost: number; vaziDo: Date | null };
};

const hesTokena = (token: string) => createHash("sha256").update(token).digest("hex");

export async function kreirajPorudzbinu(
  podaci: PodaciPorudzbine,
  korisnik: TrenutniKorisnik | null,
): Promise<KreiranaPorudzbina> {
  const email = podaci.kupac.email ?? korisnik?.email;
  if (!email) throw new Error("Email kupca nedostaje."); // validacija ovo sprečava za gosta

  const tokenGosta = korisnik ? undefined : randomBytes(24).toString("base64url");
  const ids = podaci.stavke.map((s) => s.varijantaId);

  return db.transaction(async (tx) => {
    // Zaključavamo redove varijanti (FOR UPDATE) da dve istovremene porudžbine
    // ne prodaju isti poslednji komad. Redosled po id-u sprečava deadlock.
    const redovi = await tx
      .select({
        id: varijanta.id,
        zaliha: varijanta.zaliha,
        velicina: varijanta.velicina,
        boja: varijanta.boja,
        sku: varijanta.sku,
        proizvodId: proizvod.id,
        slug: proizvod.slug,
        naziv: proizvod.naziv,
        sifra: proizvod.sifra,
        cena: proizvod.cena,
        slike: proizvod.slike,
        aktivan: proizvod.aktivan,
      })
      .from(varijanta)
      .innerJoin(proizvod, eq(varijanta.proizvodId, proizvod.id))
      .where(inArray(varijanta.id, ids))
      .orderBy(asc(varijanta.id))
      .for("update", { of: varijanta });
    const poId = new Map(redovi.map((r) => [r.id, r]));

    const problemi: ProblemStavke[] = [];
    for (const s of podaci.stavke) {
      const r = poId.get(s.varijantaId);
      if (!r) problemi.push({ varijantaId: s.varijantaId, razlog: "NE_POSTOJI", trazeno: s.kolicina, naStanju: 0 });
      else if (!r.aktivan)
        problemi.push({ varijantaId: s.varijantaId, razlog: "NIJE_AKTIVAN", trazeno: s.kolicina, naStanju: 0 });
      else if (r.zaliha < s.kolicina)
        problemi.push({ varijantaId: s.varijantaId, razlog: "NEMA_DOVOLJNO", trazeno: s.kolicina, naStanju: r.zaliha });
    }
    if (problemi.length) throw new NemaNaStanju(problemi);

    // Cene uvek iz baze, nikad od klijenta.
    const stavke = podaci.stavke.map((s) => {
      const r = poId.get(s.varijantaId)!;
      return {
        varijantaId: r.id,
        proizvodId: r.proizvodId,
        proizvodSlug: r.slug,
        naziv: r.naziv,
        sifra: r.sifra,
        sku: r.sku,
        velicina: r.velicina,
        boja: r.boja,
        slika: r.slike[0] ?? null,
        cenaPoKomadu: r.cena,
        kolicina: s.kolicina,
        ukupno: r.cena * s.kolicina,
      };
    });
    const medjuzbir = stavke.reduce((zbir, s) => zbir + s.ukupno, 0);
    // Kupon se proverava ponovo ovde, sa zaključanim redom, da se poslednje korišćenje
    // ne potroši dvaput. Popust od klijenta se nikad ne prima.
    const primenjen = podaci.kuponKod
      ? await proveriKupon(
          {
            kod: podaci.kuponKod,
            medjuzbir,
            dostava: CENA_DOSTAVE,
            korisnikId: korisnik?.id ?? null,
            email,
            zakljucaj: true,
          },
          tx,
        )
      : null;
    const popust = primenjen?.popust ?? 0;
    const dostava = primenjen?.dostava ?? CENA_DOSTAVE;
    const ukupno = Math.max(0, medjuzbir - popust) + dostava;

    const [nova] = await tx
      .insert(porudzbina)
      .values({
        korisnikId: korisnik?.id ?? null,
        tokenGostaHes: tokenGosta ? hesTokena(tokenGosta) : null,
        email,
        ime: podaci.kupac.ime,
        prezime: podaci.kupac.prezime,
        telefon: podaci.kupac.telefon,
        adresa: podaci.kupac.adresa,
        grad: podaci.kupac.grad,
        postanskiBroj: podaci.kupac.postanskiBroj,
        napomena: podaci.kupac.napomena,
        metodPlacanja: podaci.metodPlacanja,
        medjuzbir,
        popust,
        dostava,
        ukupno,
        kuponId: primenjen?.kupon.id ?? null,
        kuponKod: primenjen?.kupon.kod ?? null,
      })
      .returning({
        id: porudzbina.id,
        broj: porudzbina.broj,
        ukupno: porudzbina.ukupno,
        status: porudzbina.status,
        metodPlacanja: porudzbina.metodPlacanja,
      });

    await tx.insert(stavkaPorudzbine).values(stavke.map((s) => ({ ...s, porudzbinaId: nova.id })));

    for (const s of stavke) {
      // Redovi su zaključani, pa je ovo bezbedno; CHECK zaliha >= 0 je dodatna zaštita.
      const r = poId.get(s.varijantaId)!;
      await tx
        .update(varijanta)
        .set({ zaliha: r.zaliha - s.kolicina })
        .where(eq(varijanta.id, s.varijantaId));
    }

    if (primenjen) {
      await zabeleziIskoriscenje(tx, {
        kuponId: primenjen.kupon.id,
        porudzbinaId: nova.id,
        korisnikId: korisnik?.id ?? null,
        email,
      });
    }

    if (tokenGosta) return { ...nova, tokenGosta };
    // Gost nema nalog, pa nagradni kupon dobija samo prijavljen kupac.
    const nagrada = await dodeliNagradniKupon(tx, korisnik!.id, nova.id);
    return { ...nova, nagradniKupon: { kod: nagrada.kod, vrednost: nagrada.vrednost, vaziDo: nagrada.vaziDo } };
  });
}

// ---------- Čitanje ----------

export type PorudzbinaSaStavkama = Omit<Porudzbina, "tokenGostaHes"> & {
  stavke: Omit<StavkaPorudzbine, "porudzbinaId">[];
};

function bezTokena(p: Porudzbina): Omit<Porudzbina, "tokenGostaHes"> {
  const kopija: Partial<Porudzbina> = { ...p };
  delete kopija.tokenGostaHes;
  return kopija as Omit<Porudzbina, "tokenGostaHes">;
}

async function dodajStavke(lista: Porudzbina[]): Promise<PorudzbinaSaStavkama[]> {
  if (!lista.length) return [];
  const sve = await db
    .select()
    .from(stavkaPorudzbine)
    .where(inArray(stavkaPorudzbine.porudzbinaId, lista.map((p) => p.id)))
    .orderBy(asc(stavkaPorudzbine.naziv));
  return lista.map((p) => ({
    ...bezTokena(p),
    stavke: sve
      .filter((s) => s.porudzbinaId === p.id)
      .map((s) => {
        const kopija: Partial<StavkaPorudzbine> = { ...s };
        delete kopija.porudzbinaId;
        return kopija as Omit<StavkaPorudzbine, "porudzbinaId">;
      }),
  }));
}

// Porudžbine prijavljenog korisnika, najnovije prve (za nalog, zadatak 26).
export async function porudzbineKorisnika(korisnikId: string) {
  const lista = await db
    .select()
    .from(porudzbina)
    .where(eq(porudzbina.korisnikId, korisnikId))
    .orderBy(desc(porudzbina.datumKreiranja));
  return dodajStavke(lista);
}

// Jedna porudžbina, samo ako je sme videti: vlasnik, ADMIN/MENADZER ili gost sa tačnim tokenom.
// U svim ostalim slučajevima vraća null (ruta odgovara 404, da se ne otkriva da postoji).
export async function porudzbinaZaPrikaz(
  id: string,
  korisnik: TrenutniKorisnik | null,
  tokenGosta: string | null,
): Promise<PorudzbinaSaStavkama | null> {
  const [p] = await db.select().from(porudzbina).where(eq(porudzbina.id, id)).limit(1);
  if (!p) return null;

  const jeOsoblje = korisnik?.uloga === "ADMIN" || korisnik?.uloga === "MENADZER";
  const jeVlasnik = !!korisnik && p.korisnikId === korisnik.id;
  const imaToken = !!tokenGosta && !!p.tokenGostaHes && isti(hesTokena(tokenGosta), p.tokenGostaHes);
  if (!jeOsoblje && !jeVlasnik && !imaToken) return null;

  const [sa] = await dodajStavke([p]);
  return sa;
}

function isti(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------- Plaćanje karticom (zadatak 22, Stripe Checkout u test modu) ----------
// Bez webhooka: posle povratka sa Stripe-a stranica potvrde pita Stripe za status sesije.

const adresaPotvrde = (origin: string, id: string, token: string | null) =>
  `${origin}/porudzbina/${id}${token ? `?token=${encodeURIComponent(token)}` : ""}`;

// Pravi Stripe Checkout sesiju za porudžbinu i vraća adresu na koju se kupac šalje.
// Iznosi su iz porudžbine (a one iz baze), nikad od klijenta.
export async function napraviStripeSesiju(p: PorudzbinaSaStavkama, origin: string, token: string | null) {
  const stavke =
    p.popust > 0
      ? // Sa popustom (kupon, zadatak 23) šaljemo jednu stavku sa konačnim iznosom.
        [{ naziv: `Porudžbina ${p.broj}`, cena: p.ukupno, kolicina: 1 }]
      : [
          ...p.stavke.map((s) => ({
            naziv: `${s.naziv} (${s.velicina}, ${s.boja})`,
            cena: s.cenaPoKomadu,
            kolicina: s.kolicina,
          })),
          ...(p.dostava > 0 ? [{ naziv: "Dostava", cena: p.dostava, kolicina: 1 }] : []),
        ];

  const potvrda = adresaPotvrde(origin, p.id, token);
  const sesija = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: p.email,
    client_reference_id: p.id,
    metadata: { porudzbinaId: p.id, broj: p.broj },
    line_items: stavke.map((s) => ({
      quantity: s.kolicina,
      price_data: { currency: "rsd", unit_amount: uPare(s.cena), product_data: { name: s.naziv } },
    })),
    // {CHECKOUT_SESSION_ID} Stripe sam zameni pravim ID-jem sesije.
    success_url: `${potvrda}${token ? "&" : "?"}stripe_session={CHECKOUT_SESSION_ID}`,
    cancel_url: potvrda,
  });
  if (!sesija.url) throw new Error("Stripe nije vratio adresu za plaćanje.");
  return sesija.url;
}

// Proverava kod Stripe-a da li je sesija plaćena i odgovara ovoj porudžbini.
// Ako jeste, porudžbina prelazi iz NOVA u PLACENA (više poziva ne menja ništa).
export async function potvrdiPlacanjeKarticom(p: PorudzbinaSaStavkama, sessionId: string) {
  if (p.metodPlacanja !== "KARTICA" || p.status !== "NOVA") return p.status;
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return p.status;

  const sesija = await stripe().checkout.sessions.retrieve(sessionId);
  const odgovara =
    sesija.metadata?.porudzbinaId === p.id &&
    sesija.payment_status === "paid" &&
    sesija.currency === "rsd" &&
    sesija.amount_total === uPare(p.ukupno);
  if (!odgovara) return p.status;

  await db
    .update(porudzbina)
    .set({ status: "PLACENA" })
    .where(and(eq(porudzbina.id, p.id), eq(porudzbina.status, "NOVA")));
  return "PLACENA" as const;
}
