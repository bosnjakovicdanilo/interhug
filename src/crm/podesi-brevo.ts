// Priprema Brevo nalog: atributi, tri liste i tri newslettera kao nacrti (zadaci 33 i 34).
// Pokretanje: npm run brevo:podesi. Ništa ne šalje kontaktima. Može više puta: što već postoji, ne pravi ponovo.
import "dotenv/config";
import { brevo, GreskaCrm, LISTE, type Grupa } from "../lib/crm";
import { ADRESA_SAJTA } from "../lib/seo";
import { NEWSLETTERI } from "./newsletteri";
import { ADRESA_SLIKA } from "./slike";

const FOLDER = "Interhug";
const ATRIBUTI = ["GODINE", "INTERESOVANJA"];

type Stavka = { id: number; name: string };

async function napraviAtribute() {
  const postojeci = (await brevo<{ attributes: { name: string }[] }>("GET", "/contacts/attributes"))?.attributes ?? [];
  for (const ime of ATRIBUTI) {
    if (postojeci.some((a) => a.name === ime)) continue;
    await brevo("POST", `/contacts/attributes/normal/${ime}`, { type: "text" });
    console.log(`Napravljen atribut ${ime}`);
  }
}

async function napraviListe() {
  const liste = (await brevo<{ lists?: Stavka[] }>("GET", "/contacts/lists?limit=50"))?.lists ?? [];
  const folderi = (await brevo<{ folders?: Stavka[] }>("GET", "/contacts/folders?limit=50&offset=0"))?.folders ?? [];
  let folderId = folderi.find((f) => f.name === FOLDER)?.id;

  const id = {} as Record<Grupa, number>;
  for (const grupa of Object.keys(LISTE) as Grupa[]) {
    const { naziv } = LISTE[grupa];
    const postojeca = liste.find((l) => l.name === naziv);
    if (postojeca) {
      id[grupa] = postojeca.id;
      continue;
    }
    folderId ??= (await brevo<{ id: number }>("POST", "/contacts/folders", { name: FOLDER }))!.id;
    id[grupa] = (await brevo<{ id: number }>("POST", "/contacts/lists", { name: naziv, folderId }))!.id;
    console.log(`Napravljena lista „${naziv}“`);
  }
  return id;
}

async function napraviNacrte(liste: Record<Grupa, number>) {
  const posiljalac = process.env.BREVO_POSILJALAC;
  if (!posiljalac) {
    console.log("BREVO_POSILJALAC nije upisan, pa newsletteri nisu napravljeni.");
    return;
  }
  const kampanje = (await brevo<{ campaigns?: Stavka[] }>("GET", "/emailCampaigns?limit=50&excludeHtmlContent=true"))?.campaigns ?? [];
  for (const n of NEWSLETTERI) {
    const ime = `Interhug: ${LISTE[n.grupa].naziv}`;
    if (kampanje.some((k) => k.name === ime)) {
      console.log(`Newsletter „${ime}“ već postoji. Za novu verziju prvo obriši nacrt u Brevo-u.`);
      continue;
    }
    // Bez scheduledAt kampanja ostaje nacrt.
    await brevo("POST", "/emailCampaigns", {
      name: ime,
      subject: n.naslov,
      previewText: n.pregled,
      sender: { name: "Interhug", email: posiljalac },
      htmlContent: n.html({ sajt: ADRESA_SAJTA, slike: ADRESA_SLIKA }),
      recipients: { listIds: [liste[n.grupa]] },
    });
    console.log(`Napravljen nacrt „${ime}“`);
  }
}

async function main() {
  await napraviAtribute();
  const liste = await napraviListe();
  console.log("\nUpiši u .env:");
  for (const grupa of Object.keys(LISTE) as Grupa[]) console.log(`${LISTE[grupa].env}=${liste[grupa]}`);
  console.log("");
  await napraviNacrte(liste);
}

main().catch((greska) => {
  console.error(greska instanceof GreskaCrm ? `Brevo (${greska.status}): ${greska.message}` : greska);
  process.exit(1);
});
