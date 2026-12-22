// Chatbot Interhuga (zadatak 31): znanje i logika, bez plaćenog API-ja.
// Bot zna 6 osnovnih pitanja i 3 potpitanja (spisak je u Odlukama plana).
// Na dugme odgovara direktno, a na slobodno kucanje prepoznaje ključne reči.
// Fajl ne koristi bazu ni server, pa radi u browseru (widget, zadatak 32) i na serveru.

import { INSTAGRAM_PROFIL } from "@/lib/drustvene-mreze";
import { formatCena } from "@/lib/format";
import { CENA_DOSTAVE } from "@/lib/placanje";

export type Link = { naziv: string; href: string };

export type Tema = {
  id: string;
  pitanje: string; // tekst na dugmetu i u razgovoru
  odgovor: string[]; // pasusi odgovora
  linkovi?: Link[];
  potpitanja?: string[]; // id-jevi tema koje se nude posle odgovora
  kljucneReci: string[]; // početak reči je dovoljan: „dostav“ pokriva dostava, dostavu, dostave...
};

export type OdgovorBota = {
  tekst: string[];
  linkovi: Link[];
  ponude: { id: string; pitanje: string }[]; // dugmad za sledeće pitanje
  temaId: string | null; // null kad bot nije razumeo
};

// Podaci o poslovanju na jednom mestu, da se lako promene.
export const PODACI = {
  dostavaCena: formatCena(CENA_DOSTAVE), // ista cena kao na plaćanju, iz lib/placanje.ts
  dostavaRok: "2 do 4 radna dana",
  rokZaPovracaj: "14 dana",
  instagram: INSTAGRAM_PROFIL || "https://www.instagram.com/", // adresa se menja u lib/drustvene-mreze.ts
};

// ---------- 6 osnovnih pitanja ----------

const OSNOVNE: Tema[] = [
  {
    id: "velicine",
    pitanje: "Koje veličine imate i kako da izaberem?",
    odgovor: [
      "Majice i duksevi su u veličinama XS, S, M, L, XL i 2XL. Čarape dolaze u 36–40 i 41–46, a kapa, ceger i šolja su jedna veličina.",
      "Najlakše je da izmeriš majicu koju voliš da nosiš (širinu od pazuha do pazuha i dužinu) i uporediš sa tabelom veličina na stranici proizvoda. Ako si između dve veličine, za opušteniji izgled uzmi veću.",
    ],
    linkovi: [{ naziv: "Pogledaj prodavnicu", href: "/prodavnica" }],
    potpitanja: ["kroj"],
    kljucneReci: ["velicin", "broj", "xs", "xl", "2xl", "mera", "meri", "izmer", "tabel", "mala", "mali", "velika", "veliki", "uzak", "uska", "sirok", "siroka"],
  },
  {
    id: "dostava",
    pitanje: "Koliko košta i koliko traje dostava?",
    odgovor: [
      `Dostava kurirskom službom je ${PODACI.dostavaCena} i stiže za ${PODACI.dostavaRok} od potvrde porudžbine.`,
      "Besplatnu dostavu otključavaš kuponom. Prati newsletter, tamo ih delimo prve.",
    ],
    linkovi: [{ naziv: "Prijavi se na newsletter", href: "/#newsletter" }],
    potpitanja: ["inostranstvo"],
    kljucneReci: ["dostav", "isporuk", "posta", "postarin", "kurir", "slanj", "salj", "stize", "stici", "stigne", "kada", "koliko traje", "rok", "paket"],
  },
  {
    id: "placanje",
    pitanje: "Kako mogu da platim?",
    odgovor: [
      "Možeš da platiš na tri načina: pouzećem kuriru kad ti stigne paket, karticom online (sigurno, preko Stripe-a) ili uplatom na račun. Instrukcije za uplatu dobijaš posle porudžbine.",
    ],
    linkovi: [{ naziv: "Idi u korpu", href: "/korpa" }],
    potpitanja: ["kupon"],
    kljucneReci: ["plat", "placa", "placanj", "kartic", "pouzec", "uplat", "racun", "stripe", "novac", "pare", "kes", "visa", "master"],
  },
  {
    id: "povracaj",
    pitanje: "Mogu li da vratim ili zamenim proizvod?",
    odgovor: [
      `Možeš. Imaš ${PODACI.rokZaPovracaj} od prijema paketa da vratiš ili zameniš proizvod, ako je nenošen i sa etiketom.`,
      "Zamena veličine je besplatna: mi plaćamo slanje nove veličine. Kod povraćaja novca troškove slanja nazad plaća kupac, a novac vraćamo čim paket stigne.",
      "Javi nam se porukom na Instagramu sa brojem porudžbine i sve ćemo dogovoriti.",
    ],
    linkovi: [{ naziv: "Piši nam na Instagramu", href: PODACI.instagram }],
    kljucneReci: ["vrat", "vraca", "vracanj", "povrac", "zamen", "zameni", "reklamac", "ne odgovara", "ne pase", "nije dobr", "refund", "nazad"],
  },
  {
    id: "odrzavanje",
    pitanje: "Kako da održavam majicu ili duks?",
    odgovor: [
      "Peri na 30 °C, okrenuto na naličje, sa sličnim bojama. Bez izbeljivača i bez sušenja u mašini, jer print i pamuk najduže traju kad se suše prirodno.",
      "Pegla se na srednjoj temperaturi, isto na naličje, nikad direktno preko printa. Tako zagrljaj traje dugo.",
    ],
    kljucneReci: ["odrzav", "pere", "pranj", "opra", "masin", "pegl", "susi", "susenj", "skupi", "skuplja", "print", "izbled", "temperatur", "stepen", "cuvam", "cuva"],
  },
  {
    id: "prica",
    pitanje: "Šta znači Interhug i koja je priča iza kolekcija?",
    odgovor: [
      "Interhug je spoj reči „inter“ i „hug“: zagrljaj među ljudima. Verujemo da garderoba može da poveže ljude, zato su ljubav, pripadnost i povezanost u srcu svakog dizajna.",
      "Naš znak je planeta koju grli prsten u obliku beskonačnosti. Svaka kolekcija priča o nekom zagrljaju: maminom, prvoj simpatiji, prijateljima. Kolekcija Zima 2026/27 je upravo u prodavnici.",
    ],
    linkovi: [{ naziv: "Pogledaj kolekciju", href: "/prodavnica" }],
    kljucneReci: ["interhug", "znaci", "znacenj", "ime", "naziv", "prica", "kolekcij", "brend", "ko ste", "ideja", "zagrljaj", "dizajn", "logo", "znak"],
  },
];

// ---------- 3 potpitanja ----------

const POTPITANJA: Tema[] = [
  {
    id: "kroj",
    pitanje: "Kakav je kroj, da li je unisex?",
    odgovor: [
      "Sve majice i duksevi su unisex. Klasične majice imaju standardan kroj, a modeli sa oznakom Heavyweight su od gušćeg pamuka, širi su (boxy) i imaju spušteno rame.",
      "Ako voliš da ti stoji uz telo, uzmi svoju uobičajenu veličinu. Za oversized izgled uzmi broj veću.",
    ],
    kljucneReci: ["kroj", "unisex", "uniseks", "muski", "muska", "zenski", "zenska", "oversiz", "boxy", "heavyweight", "stoji", "stoje", "fit"],
  },
  {
    id: "inostranstvo",
    pitanje: "Da li šaljete van Srbije?",
    odgovor: [
      "Za sada šaljemo samo na adrese u Srbiji. Region je sledeći korak. Prijavi se na newsletter i bićeš među prvima koji saznaju kad krenemo.",
    ],
    linkovi: [{ naziv: "Prijavi se na newsletter", href: "/#newsletter" }],
    kljucneReci: ["inostran", "van srbij", "region", "hrvatsk", "bosn", "bih", "crn gor", "crnu goru", "makedonij", "sloven", "evrop", "eu", "ino", "drugu drzavu", "u inostranstvo"],
  },
  {
    id: "kupon",
    pitanje: "Kako da iskoristim kupon?",
    odgovor: [
      "Kod kupona upiši u korpi, u polje „Kupon“, i klikni Primeni. Popust se odmah vidi u ukupnoj ceni.",
      "Neki kuponi važe do određenog datuma ili od nekog iznosa korpe. Posle svake kupovine dobijaš kupon za sledeću, a studenti imaju poseban kupon preko newslettera.",
    ],
    linkovi: [{ naziv: "Idi u korpu", href: "/korpa" }],
    kljucneReci: ["kupon", "popust", "akcij", "snizenj", "promo", "vaucer", "gratis", "besplatn"],
  },
];

export const TEME: Tema[] = [...OSNOVNE, ...POTPITANJA];
const PO_ID = new Map(TEME.map((t) => [t.id, t]));

// Ponuda na početku razgovora i posle svakog odgovora.
export const POCETNA_PITANJA = OSNOVNE.map(({ id, pitanje }) => ({ id, pitanje }));

export const POZDRAV: OdgovorBota = {
  tekst: [
    "Ćao! Ja sam Interhug pomoćnik. 🤍",
    "Mogu da ti pomognem oko veličina, dostave, plaćanja, povraćaja, održavanja i priče brenda. Izaberi pitanje ili ga napiši svojim rečima.",
  ],
  linkovi: [],
  ponude: POCETNA_PITANJA,
  temaId: null,
};

// ---------- Prepoznavanje slobodnog unosa ----------

// Mala slova, bez kvačica i znakova interpunkcije: „Koliko KOŠTA dostava?!“ -> „koliko kosta dostava“
export function normalizujPoruku(tekst: string) {
  return tekst
    .toLowerCase()
    .replace(/dž/g, "dz")
    .replace(/đ/g, "dj")
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Koliko se poruka poklapa sa temom. Ključna reč od jedne reči se traži kao početak neke reči
// u poruci („dostav“ nalazi „dostavu“), a fraza od više reči kao deo teksta od početka neke reči.
function poeni(poruka: string, reci: string[], tema: Tema) {
  let p = 0;
  for (const k of tema.kljucneReci) {
    if (k.includes(" ") ? ` ${poruka}`.includes(` ${k}`) : reci.some((r) => r.startsWith(k))) {
      p += k.length >= 5 ? 2 : 1; // duže, preciznije reči vrede više
    }
  }
  return p;
}

const POZDRAVI = ["zdravo", "cao", "hej", "hello", "hi", "pozdrav", "dobar dan", "dobro jutro", "dobro vece", "ej"];
const ZAHVALE = ["hvala", "fala", "thanks", "thx", "super", "odlicno", "ok", "okej", "jasno", "razumem"];

// Odgovor na temu po id-ju (klik na dugme).
export function odgovorNaTemu(id: string): OdgovorBota | null {
  const t = PO_ID.get(id);
  if (!t) return null;
  const potpitanja = (t.potpitanja ?? []).map((pid) => PO_ID.get(pid)!).map(({ id, pitanje }) => ({ id, pitanje }));
  // Posle potpitanja nudimo ostala osnovna pitanja, da razgovor može da se nastavi.
  const ostala = POCETNA_PITANJA.filter((p) => p.id !== t.id && !t.potpitanja?.includes(p.id));
  return {
    tekst: t.odgovor,
    linkovi: t.linkovi ?? [],
    ponude: potpitanja.length ? potpitanja : ostala,
    temaId: t.id,
  };
}

// Odgovor na poruku koju je korisnik sam ukucao.
// `prethodnaTema` pomaže kod kratkih nastavaka: posle dostave, „a van Srbije?“ ide na inostranstvo.
export function odgovori(poruka: string, prethodnaTema: string | null = null): OdgovorBota {
  const n = normalizujPoruku(poruka);
  const reci = n.split(" ").filter(Boolean);

  if (reci.length === 0) return POZDRAV;

  let najbolja: Tema | null = null;
  let najvise = 0;
  for (const t of TEME) {
    let p = poeni(n, reci, t);
    // Potpitanje teme o kojoj se upravo pričalo dobija prednost.
    if (p > 0 && prethodnaTema && PO_ID.get(prethodnaTema)?.potpitanja?.includes(t.id)) p += 1;
    if (p > najvise) {
      najvise = p;
      najbolja = t;
    }
  }
  if (najbolja) return odgovorNaTemu(najbolja.id)!;

  if (reci.length <= 4 && POZDRAVI.some((z) => n === z || n.startsWith(z + " "))) return POZDRAV;
  if (reci.length <= 4 && ZAHVALE.some((z) => reci.includes(z))) {
    return {
      tekst: ["Nema na čemu! Ako te zanima još nešto, tu sam. 🤍"],
      linkovi: [],
      ponude: POCETNA_PITANJA,
      temaId: null,
    };
  }

  return {
    tekst: [
      "Hm, nisam siguran da sam te razumeo. Probaj da pitaš drugim rečima ili izaberi jedno od pitanja ispod.",
      "Za sve ostalo piši nam na Instagramu, odgovaramo brzo.",
    ],
    linkovi: [{ naziv: "Piši nam na Instagramu", href: PODACI.instagram }],
    ponude: POCETNA_PITANJA,
    temaId: null,
  };
}
