// Gde se na fotografiji nalazi sam komad: [levo, gore, desno, dole] u pikselima, na slici 1200 × 1600.
// Fotografije se ne menjaju, a pomoću ovoga svaki komad stoji tačno na sredini kartice i približno je iste veličine.
// Slika koje nema na spisku (npr. okačena iz admin panela) prikazuje se preko celog okvira.
type Okvir = [number, number, number, number];

const SIRINA_SLIKE = 1200;

const OKVIRI: Record<string, Okvir> = {
  "/images/proizvodi/tee-01-mamina-ljubav.jpg": [34, 256, 1149, 1356],
  "/images/proizvodi/tee-02-ljubav.jpg": [76, 329, 1125, 1458],
  "/images/proizvodi/tee-03-ljubi-voli-grli-ceni.jpg": [57, 319, 1143, 1285],
  "/images/proizvodi/hde-01-voli-me-ne-voli-me.jpg": [56, 254, 1143, 1347],
  "/images/proizvodi/hde-02-planeta.jpg": [69, 149, 1129, 1453],
  "/images/proizvodi/hde-03-beskraj.jpg": [118, 261, 1080, 1346],
  "/images/proizvodi/cap-01-bre-volim-te.jpg": [77, 270, 1130, 1357],
  "/images/proizvodi/bag-01-ti-i-ja-zauvek.jpg": [179, 70, 1017, 1498],
  "/images/proizvodi/mug-01-ti-plus-ja.jpg": [215, 442, 1157, 1235],
  "/images/proizvodi/sock-01-srce.jpg": [218, 56, 980, 1545],
  "/images/proizvodi/sock-02-zurim-da-volim.jpg": [218, 58, 982, 1543],
  "/images/proizvodi/box-01-ljubav.jpg": [201, 682, 909, 1194],
};

const DODATAK = /\/(cap|bag|mug|sock|box)-/;

// Položaj slike u okviru sa zadatim odnosom širine i visine (npr. 4 / 5), u procentima okvira.
export function polozajSlike(slika: string, odnos: number) {
  const okvir = OKVIRI[slika];
  if (!okvir) return null;

  const [levo, gore, desno, dole] = okvir;
  const visina = 1 / odnos; // širina okvira je 1
  const najvise = 0.84; // koliko okvira komad sme da zauzme
  const razmera = Math.min((DODATAK.test(slika) ? 0.72 : najvise) / (desno - levo), (najvise * visina) / (dole - gore));

  return {
    width: `${SIRINA_SLIKE * razmera * 100}%`,
    left: `${(0.5 - ((levo + desno) / 2) * razmera) * 100}%`,
    top: `${((visina / 2 - ((gore + dole) / 2) * razmera) / visina) * 100}%`,
  };
}
