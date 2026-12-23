import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { GreskaRecenzije, izmeniRecenziju, obrisiRecenziju, proveriRecenziju } from "@/lib/recenzije";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Ctx = { params: Promise<{ id: string }> };

function greska(g: unknown) {
  if (g instanceof GreskaRecenzije) return fail(g.code, g.message, g.status);
  console.error("Greška pri izmeni recenzije:", g);
  return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
}

// PATCH /api/recenzije/[id]  telo: { ocena, komentar? }: izmena svoje recenzije.
export async function PATCH(request: Request, { params }: Ctx) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Recenzija nije pronađena.", 404);

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriRecenziju(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    const rezultat = await izmeniRecenziju(r.korisnik.id, id.toLowerCase(), provera.podaci);
    osveziKatalog();
    return ok(rezultat);
  } catch (g) {
    return greska(g);
  }
}

// DELETE /api/recenzije/[id]: brisanje svoje recenzije.
export async function DELETE(_request: Request, { params }: Ctx) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Recenzija nije pronađena.", 404);
  try {
    await obrisiRecenziju(r.korisnik.id, id.toLowerCase());
    osveziKatalog();
    return ok({ obrisano: true });
  } catch (g) {
    return greska(g);
  }
}
