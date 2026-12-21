// Demo porudžbine za analitiku prodaje (zadatak 29).
// Pokretanje (posle npm run db:seed): npm run db:seed:porudzbine
//
// Pravi 42 porudžbine raspoređene kroz poslednjih 90 dana: registrovani kupci i gosti, svi statusi,
// sva tri načina plaćanja i demo kuponi. Brojevi slučajnosti dolaze iz generatora sa fiksnim početkom,
// pa svi u timu dobiju iste porudžbine (samo datumi prate dan kad je skripta pokrenuta).
//
// Može da se pokrene više puta: prvo briše svoje stare porudžbine (broj počinje sa IH-SEED-), pa ih pravi iznova.
// Zalihe ne dira: smatra se da su zalihe iz seed-a stanje POSLE ovih prodaja.
import "dotenv/config";
import bcrypt from "bcrypt";
import { eq, inArray, like, sql } from "drizzle-orm";
import { db } from "./index";
import {
  iskoriscenjeKupona,
  korisnik,
  kupon,
  porudzbina,
  proizvod,
  stavkaPorudzbine,
  varijanta,
  type MetodPlacanja,
  type StatusPorudzbine,
} from "./schema";
import { CENA_DOSTAVE } from "../lib/placanje";

const PREFIKS = "IH-SEED-";
const BROJ_PORUDZBINA = 42;
const DANA_UNAZAD = 90;

// ---------- Generator slučajnih brojeva sa fiksnim početkom (mulberry32) ----------

let stanje = 2026;
function slucajno() {
  stanje = (stanje + 0x6d2b79f5) | 0;
  let t = Math.imul(stanje ^ (stanje >>> 15), 1 | stanje);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ceo = (min: number, max: number) => min + Math.floor(slucajno() * (max - min + 1));
function izaberi<T>(lista: readonly T[]): T {
  return lista[Math.floor(slucajno() * lista.length)];
}
// Izbor sa težinama: [vrednost, težina]
function poTezini<T>(lista: readonly (readonly [T, number])[]): T {
  const ukupno = lista.reduce((s, [, w]) => s + w, 0);
  let r = slucajno() * ukupno;
  for (const [v, w] of lista) {
    if ((r -= w) < 0) return v;
  }
  return lista[lista.length - 1][0];
}

// ---------- Ko kupuje ----------

// Demo kupci sa nalogom (lozinka kao kod test kupca). Gosti su posebno, bez naloga.
const DEMO_KUPCI = [
  ["Jovana", "Marković"],
  ["Stefan", "Jovanović"],
  ["Milica", "Petrović"],
  ["Luka", "Nikolić"],
  ["Teodora", "Ilić"],
  ["Nemanja", "Đorđević"],
  ["Anđela", "Stojanović"],
  ["Vuk", "Pavlović"],
  ["Sara", "Milošević"],
  ["Filip", "Stanković"],
] as const;
const LOZINKA_DEMO_KUPACA = "Kupac123!";

const GOSTI = [
  ["Ivana", "Kostić"],
  ["Marko", "Lazić"],
  ["Nina", "Popović"],
  ["Aleksa", "Ristić"],
  ["Katarina", "Simić"],
  ["Dušan", "Vasić"],
  ["Lena", "Todorović"],
  ["Ognjen", "Marić"],
] as const;

const GRADOVI = [
  ["Beograd", "11000", 9],
  ["Novi Sad", "21000", 4],
  ["Niš", "18000", 3],
  ["Kragujevac", "34000", 2],
  ["Subotica", "24000", 1],
  ["Čačak", "32000", 1],
  ["Zrenjanin", "23000", 1],
  ["Pančevo", "26000", 1],
  ["Valjevo", "14000", 1],
] as const;

const ULICE = ["Bulevar oslobođenja", "Kralja Petra", "Njegoševa", "Cara Dušana", "Vojvode Stepe", "Takovska", "Kneza Miloša", "Zmaj Jovina"];

const NAPOMENE = ["Zvoniti dva puta.", "Ostaviti kod portira.", "Pozvati pre dostave.", "Poklon je, molim bez računa u paketu.", null, null, null, null, null];

function emailOd(ime: string, prezime: string) {
  return `${ime}.${prezime}@primer.rs`
    .toLowerCase()
    .replace(/đ/g, "dj")
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z");
}

// ---------- Šta se kupuje ----------

// Koliko je koji proizvod popularan (veće = češće u korpi). Majice i duksevi sa priče brenda prednjače.
const POPULARNOST: Record<string, number> = {
  "tee-01-mamina-ljubav": 10,
  "hde-01-voli-me-ne-voli-me": 8,
  "tee-02-ljubav": 7,
  "hde-03-beskraj": 5,
  "tee-03-ljubi-voli-grli-ceni": 5,
  "hde-02-planeta": 4,
  "sock-01-srce": 6,
  "sock-02-zurim-da-volim": 4,
  "cap-01-bre-volim-te": 3,
  "bag-01-ti-i-ja-zauvek": 3,
  "mug-01-ti-plus-ja": 2,
  "box-01-ljubav": 2,
};

const TEZINA_VELICINE: Record<string, number> = { XS: 1, S: 3, M: 5, L: 5, XL: 3, "2XL": 1, UNI: 1, "36-40": 1, "41-46": 1 };

// ---------- Status prema starosti porudžbine ----------

function status(starostDana: number, metod: MetodPlacanja): StatusPorudzbine {
  if (starostDana > 14) return poTezini([["ISPORUCENA", 88], ["OTKAZANA", 12]] as const);
  if (starostDana > 5) return poTezini([["ISPORUCENA", 60], ["POSLATA", 30], ["OTKAZANA", 10]] as const);
  if (starostDana > 1) {
    if (metod === "KARTICA") return poTezini([["PLACENA", 50], ["POSLATA", 50]] as const);
    return poTezini([["NOVA", 50], ["POSLATA", 50]] as const);
  }
  // Kartica se plaća odmah, pa sveža porudžbina karticom nikad nije „Nova“.
  return metod === "KARTICA" ? "PLACENA" : "NOVA";
}

// Dan porudžbine: brend raste, pa je novijih porudžbina više. Šest porudžbina pada na dan
// kampanje na društvenim mrežama (kupon DOSTAVA), da bi se na grafikonu video skok.
const DAN_KAMPANJE = 26;
// Tri najsvežije (danas, juče, prekjuče) su tu da admin uvek ima „Nove“ porudžbine za obradu.
function danUnazad(i: number) {
  if (i < 6) return DAN_KAMPANJE;
  if (i < 9) return i - 6;
  return Math.floor(DANA_UNAZAD * (1 - Math.sqrt(slucajno())));
}

// ---------- Kuponi ----------

type DemoKupon = { id: string; kod: string; tip: "PROCENAT" | "IZNOS" | "BESPLATNA_DOSTAVA"; vrednost: number; minIznosPorudzbine: number; maxPoKorisniku: number | null };

function primeniKupon(k: DemoKupon, medjuzbir: number) {
  if (k.tip === "PROCENAT") return { popust: Math.min(medjuzbir, Math.round((medjuzbir * k.vrednost) / 100)), dostava: CENA_DOSTAVE };
  if (k.tip === "IZNOS") return { popust: Math.min(medjuzbir, k.vrednost), dostava: CENA_DOSTAVE };
  return { popust: 0, dostava: 0 };
}

async function main() {
  const sada = new Date();

  // 1. Katalog iz baze (mora prvo npm run db:seed)
  const katalog = await db
    .select({
      varijantaId: varijanta.id,
      sku: varijanta.sku,
      velicina: varijanta.velicina,
      boja: varijanta.boja,
      proizvodId: proizvod.id,
      slug: proizvod.slug,
      naziv: proizvod.naziv,
      sifra: proizvod.sifra,
      cena: proizvod.cena,
      slike: proizvod.slike,
    })
    .from(varijanta)
    .innerJoin(proizvod, eq(varijanta.proizvodId, proizvod.id))
    .where(inArray(proizvod.slug, Object.keys(POPULARNOST)));
  if (katalog.length === 0) throw new Error("Katalog je prazan. Prvo pokreni: npm run db:seed");

  const proizvodi = Object.entries(POPULARNOST)
    .map(([slug, tezina]) => ({ slug, tezina, varijante: katalog.filter((v) => v.slug === slug) }))
    .filter((p) => p.varijante.length > 0);

  const demoKuponi = (await db
    .select({ id: kupon.id, kod: kupon.kod, tip: kupon.tip, vrednost: kupon.vrednost, minIznosPorudzbine: kupon.minIznosPorudzbine, maxPoKorisniku: kupon.maxPoKorisniku })
    .from(kupon)
    .where(inArray(kupon.kod, ["DOBRODOSLI10", "STUDENT15", "ZIMA500", "DOSTAVA"]))) as DemoKupon[];
  const kuponPoKodu = new Map(demoKuponi.map((k) => [k.kod, k]));

  await db.transaction(async (tx) => {
    // 2. Demo kupci sa nalogom (postojeći se ne menjaju)
    const lozinkaHes = await bcrypt.hash(LOZINKA_DEMO_KUPACA, 10);
    await tx
      .insert(korisnik)
      .values(DEMO_KUPCI.map(([ime, prezime]) => ({ ime, prezime, email: emailOd(ime, prezime), lozinkaHes, uloga: "KUPAC" as const })))
      .onConflictDoNothing({ target: korisnik.email });
    const nalozi = await tx
      .select({ id: korisnik.id, ime: korisnik.ime, prezime: korisnik.prezime, email: korisnik.email })
      .from(korisnik)
      .where(inArray(korisnik.email, [...DEMO_KUPCI.map(([i, p]) => emailOd(i, p)), "kupac@interhug.rs"]));

    // 3. Stare demo porudžbine napolje (stavke i iskorišćenja kupona idu sa njima)
    await tx.delete(porudzbina).where(like(porudzbina.broj, `${PREFIKS}%`));

    // 4. Nove porudžbine, od najstarije ka najnovijoj
    const dani = Array.from({ length: BROJ_PORUDZBINA }, (_, i) => danUnazad(i)).sort((a, b) => b - a);
    const iskoriscenoPoKupcu = new Map<string, number>(); // "email|KOD" -> koliko puta
    let ukupnoKomada = 0;
    let prihod = 0;

    for (let i = 0; i < dani.length; i++) {
      const dan = dani[i];
      const datum = new Date(sada);
      datum.setDate(datum.getDate() - dan);
      datum.setHours(ceo(8, 23), ceo(0, 59), ceo(0, 59), 0);
      if (datum > sada) datum.setTime(sada.getTime() - ceo(5, 120) * 60_000);

      // Kupac: 60% sa nalogom, 40% gost
      const saNalogom = slucajno() < 0.6 && nalozi.length > 0;
      const kupac = saNalogom
        ? izaberi(nalozi)
        : (() => {
            const [ime, prezime] = izaberi(GOSTI);
            return { id: null, ime, prezime, email: emailOd(ime, prezime) };
          })();
      const [grad, postanskiBroj] = poTezini(GRADOVI.map(([g, pb, w]) => [[g, pb] as const, w] as const));
      const metod = poTezini([["POUZECEM", 50], ["KARTICA", 30], ["UPLATNICA", 20]] as const);
      const st = status(dan, metod);

      // Stavke: 1 do 3 različita proizvoda, uglavnom po komad
      const brojProizvoda = poTezini([[1, 55], [2, 35], [3, 10]] as const);
      const izabrani = new Set<string>();
      const stavke = [];
      while (stavke.length < brojProizvoda) {
        const p = poTezini(proizvodi.map((x) => [x, x.tezina] as const));
        if (izabrani.has(p.slug)) continue;
        izabrani.add(p.slug);
        const v = poTezini(p.varijante.map((x) => [x, TEZINA_VELICINE[x.velicina] ?? 1] as const));
        const kolicina = poTezini([[1, 85], [2, 15]] as const);
        stavke.push({ v, kolicina, ukupno: v.cena * kolicina });
      }
      const medjuzbir = stavke.reduce((s, x) => s + x.ukupno, 0);

      // Kupon: dan kampanje uvek DOSTAVA, ostalo oko 30% porudžbina, uz pravila kupona
      let k: DemoKupon | undefined;
      const kandidat =
        dan === DAN_KAMPANJE
          ? "DOSTAVA"
          : slucajno() < 0.3
            ? poTezini([["DOBRODOSLI10", 4], ["STUDENT15", 3], ["ZIMA500", 3], ["DOSTAVA", 1]] as const)
            : null;
      if (kandidat) {
        const kk = kuponPoKodu.get(kandidat);
        const kljuc = `${kupac.email}|${kandidat}`;
        if (kk && medjuzbir >= kk.minIznosPorudzbine && (kk.maxPoKorisniku === null || (iskoriscenoPoKupcu.get(kljuc) ?? 0) < kk.maxPoKorisniku)) {
          k = kk;
          iskoriscenoPoKupcu.set(kljuc, (iskoriscenoPoKupcu.get(kljuc) ?? 0) + 1);
        }
      }
      const { popust, dostava } = k ? primeniKupon(k, medjuzbir) : { popust: 0, dostava: CENA_DOSTAVE };
      const ukupno = medjuzbir - popust + dostava;

      // Poslednja izmena statusa: isporuka 2–4 dana posle porudžbine, slanje dan posle...
      const azurirano = new Date(datum);
      if (st !== "NOVA") azurirano.setDate(azurirano.getDate() + (st === "ISPORUCENA" ? ceo(2, 4) : 1));
      if (azurirano > sada) azurirano.setTime(sada.getTime());

      const [nova] = await tx
        .insert(porudzbina)
        .values({
          broj: `${PREFIKS}${String(i + 1).padStart(6, "0")}`,
          korisnikId: kupac.id,
          email: kupac.email,
          ime: kupac.ime,
          prezime: kupac.prezime,
          telefon: `06${ceo(0, 6)} ${ceo(100, 999)} ${ceo(1000, 9999)}`,
          adresa: `${izaberi(ULICE)} ${ceo(1, 120)}`,
          grad,
          postanskiBroj,
          napomena: izaberi(NAPOMENE),
          metodPlacanja: metod,
          status: st,
          medjuzbir,
          popust,
          dostava,
          ukupno,
          kuponId: k?.id ?? null,
          kuponKod: k?.kod ?? null,
          datumKreiranja: datum,
          datumAzuriranja: azurirano,
        })
        .returning({ id: porudzbina.id });

      await tx.insert(stavkaPorudzbine).values(
        stavke.map(({ v, kolicina, ukupno: u }) => ({
          porudzbinaId: nova.id,
          varijantaId: v.varijantaId,
          proizvodId: v.proizvodId,
          proizvodSlug: v.slug,
          naziv: v.naziv,
          sifra: v.sifra,
          sku: v.sku,
          velicina: v.velicina,
          boja: v.boja,
          slika: v.slike[0] ?? null,
          cenaPoKomadu: v.cena,
          kolicina,
          ukupno: u,
        })),
      );

      // Otkazana porudžbina je vratila kupon, pa se on ne broji kao iskorišćen.
      if (k && st !== "OTKAZANA") {
        await tx.insert(iskoriscenjeKupona).values({ kuponId: k.id, porudzbinaId: nova.id, korisnikId: kupac.id, email: kupac.email, datum });
      }

      if (st !== "OTKAZANA") {
        ukupnoKomada += stavke.reduce((s, x) => s + x.kolicina, 0);
        prihod += ukupno;
      }
    }

    // 5. Broj korišćenja kupona usklađen sa stvarnim iskorišćenjima
    await tx.update(kupon).set({
      brojKoriscenja: sql`(select count(*)::int from ${iskoriscenjeKupona} where ${iskoriscenjeKupona.kuponId} = "kupon"."id")`,
    });

    console.log(
      `Seed porudžbina gotov: ${dani.length} porudžbine u poslednjih ${DANA_UNAZAD} dana, ${DEMO_KUPCI.length} demo kupaca, ` +
        `${ukupnoKomada} prodatih komada, prihod ${prihod.toLocaleString("sr-RS")} RSD (bez otkazanih).`,
    );
  });
}

main()
  .catch((greska) => {
    console.error("Seed porudžbina nije uspeo:", greska);
    process.exitCode = 1;
  })
  .finally(() => db.$client.end());
