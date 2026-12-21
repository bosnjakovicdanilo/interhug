import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { dodajNaListu, GreskaListe, listaZelja } from "@/lib/listaZelja";

// Lista želja (zadatak 24). Samo za prijavljenog korisnika.

// GET /api/lista-zelja: moja lista, najnovije prvo, sa podacima o proizvodu i varijantama.
export async function GET() {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  try {
    const lista = await listaZelja(r.korisnik.id);
    return ok(lista, undefined, { total: lista.length });
  } catch (g) {
    console.error("Greška pri čitanju liste želja:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}

// POST /api/lista-zelja  telo: { proizvodId } ili { slug }
// Idempotentno: ako je proizvod već na listi, vraća 200, a ako je tek dodat 201.
export async function POST(request: Request) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;

  let telo: { proizvodId?: unknown; slug?: unknown } | null;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const kljuc = telo?.proizvodId ?? telo?.slug;
  if (typeof kljuc !== "string" || !kljuc) return fail("VALIDATION_ERROR", "Pošaljite proizvodId ili slug.");

  try {
    const rez = await dodajNaListu(r.korisnik.id, kljuc);
    return ok({ proizvodId: rez.proizvodId, slug: rez.slug }, { status: rez.novo ? 201 : 200 });
  } catch (g) {
    if (g instanceof GreskaListe) return fail(g.code, g.message, g.status);
    console.error("Greška pri dodavanju na listu želja:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
