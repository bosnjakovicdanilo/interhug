// Pravi HTML tri newslettera u docs/newsletter, za pregled u browseru ili ručni unos u MailerLite.
// Pokretanje: npm run newsletter:pregled
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { ADRESA_SAJTA } from "../lib/seo";
import { NEWSLETTERI } from "./newsletteri";
import { ADRESA_SLIKA } from "./slike";

mkdirSync("docs/newsletter", { recursive: true });
for (const n of NEWSLETTERI) {
  const fajl = `docs/newsletter/${n.grupa}.html`;
  writeFileSync(fajl, n.html({ sajt: ADRESA_SAJTA, slike: ADRESA_SLIKA }));
  console.log(`${fajl}: „${n.naslov}“`);
}
