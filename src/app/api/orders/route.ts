import { after } from "next/server";
import { fail, ok } from "@/lib/api";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { crmJePodesen, dodajKupca } from "@/lib/crm";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { GreskaKupona } from "@/lib/kuponi";
import { kreirajPorudzbinu, NemaNaStanju, porudzbineKorisnika } from "@/lib/porudzbine";
import { stripeJePodesen } from "@/lib/stripe";
import { proveriPorudzbinu } from "@/lib/validacija";

// POST /api/orders: nova porudžbina (gost ili prijavljen kupac).
// Telo: { kupac: { email, ime, prezime, telefon, adresa, grad, postanskiBroj, napomena? },
//         metodPlacanja: "POUZECEM" | "KARTICA" | "UPLATNICA", stavke: [{ varijantaId, kolicina }], kuponKod?, newsletter?: true }
// Cene i zalihe se proveravaju na serveru; cene iz tela se ignorišu.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }

  const provera = proveriPorudzbinu(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  if (provera.podaci.metodPlacanja === "KARTICA" && !stripeJePodesen()) {
    return fail("KARTICA_NIJE_PODESENA", "Plaćanje karticom trenutno nije podešeno.", 503);
  }

  try {
    const korisnik = await getCurrentUser();
    if (!korisnik && !provera.podaci.kupac.email) {
      return fail("VALIDATION_ERROR", "Email je obavezan.");
    }
    const nova = await kreirajPorudzbinu(provera.podaci, korisnik);
    osveziKatalog(); // zalihe su manje

    // Samo kupac koji je to štiklirao ide u grupu „Postojeći kupci“. Greška u MailerLite-u ne utiče na porudžbinu.
    if ((telo as { newsletter?: unknown }).newsletter === true && crmJePodesen()) {
      const { ime, prezime } = provera.podaci.kupac;
      const email = provera.podaci.kupac.email ?? korisnik!.email;
      after(() => dodajKupca({ email, ime, prezime }).catch((greska) => console.error("Kupac nije dodat u MailerLite:", greska)));
    }
    return ok(nova, { status: 201 });
  } catch (greska) {
    if (greska instanceof GreskaKupona) return fail(greska.code, greska.message, 400);
    if (greska instanceof NemaNaStanju) {
      return Response.json(
        { error: { code: "NEMA_NA_STANJU", message: greska.message, stavke: greska.problemi } },
        { status: 409 },
      );
    }
    console.error("Greška pri kreiranju porudžbine:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}

// GET /api/orders: porudžbine prijavljenog korisnika sa stavkama, najnovije prve.
export async function GET() {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  try {
    const lista = await porudzbineKorisnika(r.korisnik.id);
    return ok(lista, undefined, { total: lista.length });
  } catch (greska) {
    console.error("Greška pri čitanju porudžbina:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
