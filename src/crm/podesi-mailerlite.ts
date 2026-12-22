// Priprema MailerLite nalog: polja, tri grupe i tri newslettera kao nacrti (zadaci 33 i 34).
// Pokretanje: npm run mailerlite:podesi. Ništa ne šalje. Može više puta: što već postoji, ne pravi ponovo.
import "dotenv/config";
import { GreskaCrm, GRUPE, mailerlite, type Grupa } from "../lib/crm";
import { ADRESA_SAJTA } from "../lib/seo";
import { NEWSLETTERI } from "./newsletteri";
import { ADRESA_SLIKA } from "./slike";

const POLJA = ["godine", "interesovanja"];

type Stavka = { id: string; name: string };

async function napraviPolja() {
  for (const ime of POLJA) {
    const slicna = await mailerlite<{ key: string }[]>("GET", `/fields?limit=100&filter[keyword]=${ime}`);
    if (slicna.some((p) => p.key === ime)) continue;
    await mailerlite("POST", "/fields", { name: ime, type: "text" });
    console.log(`Napravljeno polje ${ime}`);
  }
}

async function napraviGrupe() {
  const id = {} as Record<Grupa, string>;
  for (const grupa of Object.keys(GRUPE) as Grupa[]) {
    const { naziv } = GRUPE[grupa];
    const slicne = await mailerlite<Stavka[]>("GET", `/groups?limit=25&filter[name]=${encodeURIComponent(naziv)}`);
    const postojeca = slicne.find((g) => g.name === naziv);
    id[grupa] = (postojeca ?? (await mailerlite<Stavka>("POST", "/groups", { name: naziv }))).id;
    if (!postojeca) console.log(`Napravljena grupa „${naziv}“`);
  }
  return id;
}

async function napraviNacrte(grupe: Record<Grupa, string>) {
  const posiljalac = process.env.MAILERLITE_POSILJALAC;
  if (!posiljalac) {
    console.log("MAILERLITE_POSILJALAC nije upisan, pa newsletteri nisu napravljeni.");
    return;
  }
  const nacrti = await mailerlite<Stavka[]>("GET", "/campaigns?limit=100&filter[status]=draft");
  for (const n of NEWSLETTERI) {
    const ime = `Interhug: ${GRUPE[n.grupa].naziv}`;
    if (nacrti.some((k) => k.name === ime)) {
      console.log(`Nacrt „${ime}“ već postoji. Za novu verziju prvo ga obriši u MailerLite-u.`);
      continue;
    }
    try {
      // Kampanja ostaje nacrt dok je neko ne zakaže u MailerLite-u.
      await mailerlite("POST", "/campaigns", {
        name: ime,
        type: "regular",
        emails: [
          {
            subject: n.naslov,
            from_name: "Interhug",
            from: posiljalac,
            content: n.html({ sajt: ADRESA_SAJTA, slike: ADRESA_SLIKA }),
          },
        ],
        groups: [grupe[n.grupa]],
      });
      console.log(`Napravljen nacrt „${ime}“`);
    } catch (greska) {
      if (!(greska instanceof GreskaCrm)) throw greska;
      // Besplatan nalog možda ne prima gotov HTML preko API-ja. Tada se nacrt pravi ručno (README, Newsletter).
      console.log(`Nacrt „${ime}“ nije napravljen (${greska.status}): ${greska.message}`);
      console.log(`  Napravi ga ručno: kod je u docs/newsletter/${n.grupa}.html, a naslov je „${n.naslov}“.`);
    }
  }
}

async function main() {
  await napraviPolja();
  const grupe = await napraviGrupe();
  console.log("\nUpiši u .env:");
  for (const grupa of Object.keys(GRUPE) as Grupa[]) console.log(`${GRUPE[grupa].env}=${grupe[grupa]}`);
  console.log("");
  await napraviNacrte(grupe);
}

main().catch((greska) => {
  console.error(greska instanceof GreskaCrm ? `MailerLite (${greska.status}): ${greska.message}` : greska);
  process.exit(1);
});
