// Mere za tabelu veličina (zadatak 17), u centimetrima, na odeći položenoj na ravno.
// M je iz prototipa, ostale su procena: zameniti pravim merama kad stignu od proizvođača.
export type RedTabele = { velicina: string; sirina: number; duzina: number };

const TABELE: Record<string, RedTabele[]> = {
  majice: [
    { velicina: "XS", sirina: 52, duzina: 68 },
    { velicina: "S", sirina: 55, duzina: 70 },
    { velicina: "M", sirina: 58, duzina: 72 },
    { velicina: "L", sirina: 61, duzina: 74 },
    { velicina: "XL", sirina: 64, duzina: 76 },
    { velicina: "2XL", sirina: 67, duzina: 78 },
  ],
  duksevi: [
    { velicina: "XS", sirina: 56, duzina: 66 },
    { velicina: "S", sirina: 59, duzina: 68 },
    { velicina: "M", sirina: 62, duzina: 70 },
    { velicina: "L", sirina: 65, duzina: 72 },
    { velicina: "XL", sirina: 68, duzina: 74 },
    { velicina: "2XL", sirina: 71, duzina: 76 },
  ],
};

// Dodaci nemaju tabelu (undefined).
export function tabelaVelicina(slugKategorije: string): RedTabele[] | undefined {
  return TABELE[slugKategorije];
}
