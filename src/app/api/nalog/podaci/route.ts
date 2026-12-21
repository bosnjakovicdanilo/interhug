import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { GreskaNaloga, izmeniPodatke, proveriPodatkeNaloga } from "@/lib/nalog";

// PATCH /api/nalog/podaci  telo: { ime, prezime, email, lozinka? }
// Lozinka (trenutna) je obavezna samo kad se menja email.
export async function PATCH(request: Request) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriPodatkeNaloga(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    return ok({ korisnik: await izmeniPodatke(r.korisnik, provera.podaci) });
  } catch (g) {
    if (g instanceof GreskaNaloga) return fail(g.code, g.message, g.status);
    console.error("Greška pri izmeni naloga:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
