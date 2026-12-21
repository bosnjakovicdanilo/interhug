import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { GreskaNaloga, promeniLozinku, proveriPromenuLozinke } from "@/lib/nalog";

// POST /api/nalog/lozinka  telo: { staraLozinka, novaLozinka, potvrdaLozinke? }
export async function POST(request: Request) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriPromenuLozinke(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    await promeniLozinku(r.korisnik.id, provera.podaci);
    return ok({ promenjena: true });
  } catch (g) {
    if (g instanceof GreskaNaloga) return fail(g.code, g.message, g.status);
    console.error("Greška pri promeni lozinke:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
