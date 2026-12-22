// Kolekcija Zima 2026/27 kao pet zagrljaja. Svaki ima svoju priču, krupan kadar i komade koji joj pripadaju.
export type Zagrljaj = {
  naslov: string;
  tekst: string;
  kadar: { slika: string; opis: string; polozaj?: string; uvecanje?: number }; // koji deo fotografije se vidi
  podloga: string;
  komadi: string[]; // slug proizvoda, prvi je onaj iz krupnog kadra
};

export const ZAGRLJAJI: Zagrljaj[] = [
  {
    naslov: "Mamin zagrljaj",
    tekst: "Prvi koji smo upoznali. Stara fotografija iz porodičnog albuma i jedna rečenica za koju svi znamo da je istinita.",
    kadar: { slika: "/images/pocetna/polaroid-mamina-ljubav.jpg", opis: "Porodična fotografija i crveni rukopis Mamina ljubav je neprevaziđena" },
    podloga: "mreza",
    komadi: ["tee-01-mamina-ljubav", "sock-01-srce"],
  },
  {
    naslov: "Prva simpatija",
    tekst: "Igra iz detinjstva: kidaš latice i čekaš odgovor. Uvek negde juriš, a zapravo žuriš samo kod onih koje voliš.",
    kadar: { slika: "/images/proizvodi/hde-01-voli-me-ne-voli-me.jpg", opis: "Crveni cvet između natpisa Voli me i Ne voli me", polozaj: "50% 56%", uvecanje: 1.55 },
    podloga: "bg-paper-dark",
    komadi: ["hde-01-voli-me-ne-voli-me", "sock-02-zurim-da-volim", "mug-01-ti-plus-ja"],
  },
  {
    naslov: "Zagrljaj u\u00a0dvoje",
    tekst: "Reč LJUBAV preko celih leđa, a između slova dvoje u zagrljaju. Pored nje as srce, za one koji se grle i posle mnogo zajedničkih godina.",
    kadar: { slika: "/images/proizvodi/tee-02-ljubav.jpg", opis: "Silueta zagrljaja između slova reči LJUBAV", polozaj: "50% 62%", uvecanje: 1.75 },
    podloga: "bg-wine text-snow",
    komadi: ["tee-02-ljubav", "bag-01-ti-i-ja-zauvek", "box-01-ljubav"],
  },
  {
    naslov: "Naši ljudi",
    tekst: "Za one kojima ne moraš mnogo da kažeš da bi se znalo kome pripadaš. Ljubi, voli, grli, ceni, i poneko „bre“.",
    kadar: { slika: "/images/proizvodi/tee-03-ljubi-voli-grli-ceni.jpg", opis: "Reči ljubi, voli, grli, ceni, a „grli“ je zaokruženo", polozaj: "50% 50%", uvecanje: 1.6 },
    podloga: "bg-carbon text-snow",
    komadi: ["tee-03-ljubi-voli-grli-ceni", "hde-02-planeta", "cap-01-bre-volim-te"],
  },
  {
    naslov: "Zagrljaj bez kraja",
    tekst: "Prsten iz našeg znaka grli planetu i nikad je ne pušta. Toliko je velik da sa grudi prelazi na rukav.",
    kadar: { slika: "/images/proizvodi/hde-03-beskraj.jpg", opis: "Linijski Interhug znak preko grudi i rukava duksa Beskraj", polozaj: "50% 48%", uvecanje: 1.5 },
    podloga: "mreza",
    komadi: ["hde-03-beskraj"],
  },
];
