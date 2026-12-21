import { fail, ok } from "@/lib/api";
import { GreskaKorisnika, izmeniKorisnika, korisnikZaAdmin, proveriIzmenu } from "@/lib/admin-korisnici";
import { requireRole } from "@/lib/auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// GET /api/admin/korisnici/[id]  (samo ADMIN)
export async function GET(_: Request, { params }: RouteContext<"/api/admin/korisnici/[id]">) {
  const r = await requireRole("ADMIN");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  const k = UUID.test(id) ? await korisnikZaAdmin(id) : null;
  return k ? ok(k) : fail("NOT_FOUND", "Korisnik nije pronađen.", 404);
}

// PATCH /api/admin/korisnici/[id]  telo: { uloga?: "ADMIN"|"MENADZER"|"KUPAC", aktivan?: boolean }  (samo ADMIN)
export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/korisnici/[id]">) {
  const r = await requireRole("ADMIN");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Korisnik nije pronađen.", 404);

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriIzmenu(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    return ok(await izmeniKorisnika(id, provera.podaci, r.korisnik.id));
  } catch (g) {
    if (g instanceof GreskaKorisnika) return fail(g.code, g.message, g.status);
    console.error("Greška pri izmeni korisnika:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
