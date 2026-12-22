// Početni podaci za bazu (zadatak 8). Katalog je Danilov katalog proizvoda, kolekcija Zima 2026/27.
import type { Uloga } from "./schema";
import type { Velicina } from "./schema/katalog";

export const KOLEKCIJA = "Zima 2026/27";

export const boje = {
  bela: { naziv: "Bela", hex: "#F4F1EA" },
  bez: { naziv: "Bež", hex: "#E3D3B8" },
  crna: { naziv: "Crna", hex: "#1C1B1B" },
  crvena: { naziv: "Crvena", hex: "#7F1416" },
} as const;

export type KodBoje = keyof typeof boje;

export const kategorije = [
  { slug: "majice", naziv: "Majice" },
  { slug: "duksevi", naziv: "Duksevi" },
  { slug: "dodaci", naziv: "Dodaci" },
] as const;

export type SeedProizvod = {
  sifra: string;
  slug: string;
  naziv: string;
  kategorija: (typeof kategorije)[number]["slug"];
  kratakOpis: string;
  opis: string;
  cena: number;
  boje: KodBoje[];
  velicine: Velicina[];
  materijal: string;
  upsell: string[];
  crossSell: string[];
  istaknut: boolean;
};

const ODECA: Velicina[] = ["XS", "S", "M", "L", "XL", "2XL"];
const CARAPE: Velicina[] = ["36-40", "41-46"];

export const proizvodi: SeedProizvod[] = [
  {
    sifra: "TEE 01",
    slug: "tee-01-mamina-ljubav",
    naziv: "Mamina ljubav",
    kategorija: "majice",
    kratakOpis: "Bela majica sa starom porodičnom fotografijom i rukopisom „Mamina ljubav je neprevaziđena“.",
    opis: "Stara fotografija iz porodičnog albuma, dva datuma rođenja i jedna rečenica koju svi znamo da je istinita. Majica je posvećena prvom zagrljaju koji smo upoznali, onom maminom. Print je na grudima, a crveni rukopis prati stil brenda. Lep poklon za mamu, ali i za sebe, kao podsetnik odakle dolazimo.",
    cena: 2290,
    boje: ["bela"],
    velicine: ODECA,
    materijal: "100% pamuk, 220 g/m²",
    upsell: ["tee-02-ljubav"],
    crossSell: ["bag-01-ti-i-ja-zauvek", "sock-01-srce"],
    istaknut: true,
  },
  {
    sifra: "TEE 02",
    slug: "tee-02-ljubav",
    naziv: "Ljubav Heavyweight",
    kategorija: "majice",
    kratakOpis: "Teška bordo majica sa velikim natpisom LJUBAV i siluetom zagrljaja između slova.",
    opis: "Reč LJUBAV ispisana visokim uskim slovima preko celih leđa, a između njih silueta dvoje ljudi u zagrljaju. Majica je naša najteža: gust pamuk od 280 g/m², boxy kroj i spušteno rame. Bordo boja je Dark Wine iz brand guidelines.",
    cena: 2790,
    boje: ["crvena"],
    velicine: ODECA,
    materijal: "100% pamuk, heavyweight 280 g/m²",
    upsell: ["hde-02-planeta"],
    crossSell: ["box-01-ljubav", "cap-01-bre-volim-te"],
    istaknut: true,
  },
  {
    sifra: "TEE 03",
    slug: "tee-03-ljubi-voli-grli-ceni",
    naziv: "Ljubi, voli, grli, ceni",
    kategorija: "majice",
    kratakOpis: "Crna majica sa četiri reči, a „grli“ je zaokruženo crvenom linijom.",
    opis: "Četiri glagola koja treba ponavljati svaki dan: ljubi, voli, grli, ceni. Reč „grli“ je zaokružena kao na spisku obaveza, jer je zagrljaj ono za šta je Interhug nastao. Unisex kroj, mekan pamuk za svaki dan.",
    cena: 2190,
    boje: ["crna"],
    velicine: ODECA,
    materijal: "100% pamuk, 220 g/m²",
    upsell: ["tee-02-ljubav"],
    crossSell: ["cap-01-bre-volim-te", "sock-02-zurim-da-volim"],
    istaknut: false,
  },
  {
    sifra: "HDE 01",
    slug: "hde-01-voli-me-ne-voli-me",
    naziv: "Voli me, ne voli me",
    kategorija: "duksevi",
    kratakOpis: "Bež duks sa kapuljačom, crvenim cvetom i porukom „Voli me / Ne voli me“ na leđima.",
    opis: "Igra iz detinjstva: kidaš latice i čekaš odgovor. Na leđima je veliki crveni cvet između reči „voli me“ i „ne voli me“, kao podsetnik na nevinost prvih simpatija. Mekan brušeni unutrašnji sloj, dvoslojna kapuljača i džep na stomaku.",
    cena: 4290,
    boje: ["bez"],
    velicine: ODECA,
    materijal: "80% pamuk, 20% poliester, 340 g/m², brušena unutrašnjost",
    upsell: ["hde-03-beskraj"],
    crossSell: ["sock-01-srce", "mug-01-ti-plus-ja"],
    istaknut: true,
  },
  {
    sifra: "HDE 03",
    slug: "hde-03-beskraj",
    naziv: "Beskraj Heavyweight",
    kategorija: "duksevi",
    kratakOpis: "Teški bordo duks sa velikim linijskim Interhug znakom preko grudi i rukava.",
    opis: "Prsten u obliku beskonačnosti iz našeg znaka grli planetu i nikad je ne pušta. Na ovom duksu je nacrtan tankom belom linijom, toliko velik da prelazi sa grudi na rukav. Gust pamuk od 420 g/m², širi kroj i spušteno rame. Naš najbolji duks.",
    cena: 4990,
    boje: ["crvena"],
    velicine: ODECA,
    materijal: "100% pamuk, heavyweight 420 g/m²",
    upsell: [], // najskuplji u katalogu: lib/povezani.ts predlaže najbliži po ceni
    crossSell: ["tee-02-ljubav", "cap-01-bre-volim-te"],
    istaknut: true,
  },
  {
    sifra: "HDE 02",
    slug: "hde-02-planeta",
    naziv: "Planeta",
    kategorija: "duksevi",
    kratakOpis: "Crni duks sa kapuljačom i malim belim Interhug znakom na grudima.",
    opis: "Najjednostavniji komad kolekcije: crni duks i mali znak planete koju grli prsten. Za one koji ne moraju mnogo da kažu da bi se znalo kome pripadaju. Mekan brušeni unutrašnji sloj i džep na stomaku.",
    cena: 3790,
    boje: ["crna"],
    velicine: ODECA,
    materijal: "80% pamuk, 20% poliester, 340 g/m², brušena unutrašnjost",
    upsell: ["hde-03-beskraj"],
    crossSell: ["cap-01-bre-volim-te", "sock-02-zurim-da-volim"],
    istaknut: false,
  },
  {
    sifra: "CAP 01",
    slug: "cap-01-bre-volim-te",
    naziv: "bre. volim te!",
    kategorija: "dodaci",
    kratakOpis: "Crvena kačket kapa sa vezenim natpisom „bre. volim te!“.",
    opis: "Najkraća beogradska ljubavna izjava, izvezena na prednjem panelu. Opušten kačket od opranog pamuka sa zakrivljenim obodom i podesivom trakom pozadi.",
    cena: 1590,
    boje: ["crvena"],
    velicine: ["UNI"],
    materijal: "100% prani pamuk, podesiva kopča",
    upsell: ["tee-01-mamina-ljubav"],
    crossSell: ["hde-02-planeta", "tee-03-ljubi-voli-grli-ceni"],
    istaknut: false,
  },
  {
    sifra: "BAG 01",
    slug: "bag-01-ti-i-ja-zauvek",
    naziv: "Ti i ja, zauvek",
    kategorija: "dodaci",
    kratakOpis: "Platneni ceger u obliku karte as srce, sa fotografijom zagrljaja i porukom „Ti i ja, zauvek“.",
    opis: "Karta as srce, a u srcu sa čipkanim rubom stara fotografija dvoje ljudi koji se grle posle mnogo zajedničkih godina. Ispod piše „Ti i ja, zauvek“. Čvrst platneni ceger sa dugim ručkama, dovoljno velik za laptop i sve sitnice dana.",
    cena: 1490,
    boje: ["bez"],
    velicine: ["UNI"],
    materijal: "100% pamučno platno, 340 g/m², 38 × 42 cm",
    upsell: ["cap-01-bre-volim-te"],
    crossSell: ["mug-01-ti-plus-ja", "tee-01-mamina-ljubav"],
    istaknut: false,
  },
  {
    sifra: "MUG 01",
    slug: "mug-01-ti-plus-ja",
    naziv: "Ti + ja = ♥",
    kategorija: "dodaci",
    kratakOpis: "Crvena keramička šolja sa natpisom „Ti + ja = ♥“.",
    opis: "Najjednostavnija jednačina na svetu, za jutarnju kafu u dvoje. Keramička šolja u crvenoj boji sa krem natpisom, može u mašinu za sudove.",
    cena: 990,
    boje: ["crvena"],
    velicine: ["UNI"],
    materijal: "Keramika, 350 ml",
    upsell: ["box-01-ljubav"],
    crossSell: ["bag-01-ti-i-ja-zauvek", "hde-01-voli-me-ne-voli-me"],
    istaknut: false,
  },
  {
    sifra: "SCK 01",
    slug: "sock-01-srce",
    naziv: "Srce",
    kategorija: "dodaci",
    kratakOpis: "Visoke bordo čarape sa belim prugama i malim srcem.",
    opis: "Rebraste visoke čarape u bordo boji, sa dve bele pruge na vrhu i malim belim srcem sa strane. Savršen mali dodatak uz svaku porudžbinu.",
    cena: 690,
    boje: ["crvena"],
    velicine: CARAPE,
    materijal: "80% češljani pamuk, 17% poliamid, 3% elastin",
    upsell: ["mug-01-ti-plus-ja"],
    crossSell: ["box-01-ljubav"],
    istaknut: false,
  },
  {
    sifra: "SCK 02",
    slug: "sock-02-zurim-da-volim",
    naziv: "Žuuurim da volim",
    kategorija: "dodaci",
    kratakOpis: "Bele visoke čarape sa crvenim natpisom „žuuuurim da volim“.",
    opis: "Za sve koji uvek negde jure, a zapravo samo žure kod onih koje vole. Rebraste bele čarape sa crvenim natpisom na manžetni.",
    cena: 690,
    boje: ["bela"],
    velicine: CARAPE,
    materijal: "80% češljani pamuk, 17% poliamid, 3% elastin",
    upsell: ["box-01-ljubav"],
    crossSell: ["tee-03-ljubi-voli-grli-ceni", "sock-01-srce"],
    istaknut: false,
  },
  {
    sifra: "BOX 01",
    slug: "box-01-ljubav",
    naziv: "Ljubav bokserice",
    kategorija: "dodaci",
    kratakOpis: "Prugaste bordo bokserice sa natpisom LJUBAV.",
    opis: "Ljubav počinje od onoga što niko ne vidi. Pamučne bokserice u bordo prugama sa belim natpisom LJUBAV i Interhug etiketom na pojasu. Lep poklon u paru sa čarapama.",
    cena: 1290,
    boje: ["crvena"],
    velicine: ["S", "M", "L", "XL"],
    materijal: "100% pamučni poplin, elastični pojas",
    upsell: ["bag-01-ti-i-ja-zauvek"],
    crossSell: ["sock-01-srce", "tee-02-ljubav"],
    istaknut: false,
  },
];

// Test nalozi, samo za razvoj i odbranu projekta (zapisani i u README-u).
export const testNalozi: { ime: string; prezime: string; email: string; lozinka: string; uloga: Uloga }[] = [
  { ime: "Ana", prezime: "Admin", email: "admin@interhug.rs", lozinka: "Admin123!", uloga: "ADMIN" },
  { ime: "Marko", prezime: "Menadžer", email: "menadzer@interhug.rs", lozinka: "Menadzer123!", uloga: "MENADZER" },
  { ime: "Kaća", prezime: "Kupac", email: "kupac@interhug.rs", lozinka: "Kupac123!", uloga: "KUPAC" },
];

// Demo kuponi (zadatak 23). Kupci ih upisuju u korpi ili na plaćanju.
export const kuponi = [
  {
    kod: "DOBRODOSLI10",
    opis: "Dobrodošlica za nove kupce",
    tip: "PROCENAT",
    vrednost: 10,
    minIznosPorudzbine: 0,
    vaziDo: null,
    maxKoriscenja: null,
    maxPoKorisniku: 1,
  },
  {
    kod: "STUDENT15",
    opis: "Studentski kupon iz newslettera",
    tip: "PROCENAT",
    vrednost: 15,
    minIznosPorudzbine: 2000,
    vaziDo: null,
    maxKoriscenja: null,
    maxPoKorisniku: 1,
  },
  {
    kod: "ZIMA500",
    opis: "Zimska kampanja 2026/27",
    tip: "IZNOS",
    vrednost: 500,
    minIznosPorudzbine: 3000,
    vaziDo: "2027-03-01T23:59:59",
    maxKoriscenja: 200,
    maxPoKorisniku: 2,
  },
  {
    kod: "DOSTAVA",
    opis: "Promocija na društvenim mrežama",
    tip: "BESPLATNA_DOSTAVA",
    vrednost: 0,
    minIznosPorudzbine: 0,
    vaziDo: null,
    maxKoriscenja: null,
    maxPoKorisniku: null,
  },
] as const;

// Demo recenzije (zadatak 25). Recenziju sme da ostavi samo kupac koji je poručio proizvod, pa seed
// za test kupca pravi i jednu isporučenu demo porudžbinu sa ovim proizvodima (broj IH-DEMO-000001).
export const DEMO_PORUDZBINA = "IH-DEMO-000001";
export const demoRecenzije = [
  {
    slug: "hde-01-voli-me-ne-voli-me",
    ocena: 5,
    komentar: "Duks je debeo i mekan, a štampa je ostala ista i posle nekoliko pranja. Uzela sam M i lepo pada.",
  },
  {
    slug: "tee-01-mamina-ljubav",
    ocena: 4,
    komentar: "Kupila sam je mami za rođendan i oduševila se. Majica je malo šira, pa uzmite broj manje ako volite uže.",
  },
  {
    slug: "mug-01-ti-plus-ja",
    ocena: 5,
    komentar: null,
  },
] as const;
