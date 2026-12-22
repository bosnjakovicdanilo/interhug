import { fail, ok } from "@/lib/api";
import { crmJePodesen, GreskaCrm, prijaviNaNewsletter } from "@/lib/crm";
import { proveriPrijavu } from "@/lib/newsletter";

// POST /api/newsletter: { email, godine: "18-24" | "25-30" | "31+", interesovanja?: string[] }
// Dodaje kontakt u Brevo listu njegove ciljne grupe. Odgovor je isti i kad je email već prijavljen.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }

  // Polje „sajt“ ljudi ne vide, pa ga popunjavaju samo botovi.
  if ((telo as { sajt?: unknown } | null)?.sajt) return ok({ prijavljen: true }, { status: 201 });

  const provera = proveriPrijavu(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  if (!crmJePodesen()) {
    return fail("NEWSLETTER_NIJE_PODESEN", "Prijava na newsletter trenutno nije uključena.", 503);
  }

  try {
    await prijaviNaNewsletter(provera.podaci);
    return ok({ prijavljen: true }, { status: 201 });
  } catch (greska) {
    console.error("Greška pri prijavi na newsletter:", greska);
    if (greska instanceof GreskaCrm && greska.status === 400) {
      return fail("PRIJAVA_ODBIJENA", "Ovaj email ne može da se prijavi. Proveri da li je dobro upisan.");
    }
    return fail("CRM_GRESKA", "Prijava trenutno ne radi. Probaj ponovo malo kasnije.", 502);
  }
}
