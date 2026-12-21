import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { KodZauzet, listaKupona, napraviKupon, proveriKuponAdmin, type VrstaKupona } from "@/lib/admin-kuponi";
import { requireRole } from "@/lib/auth";

// Kuponi u admin panelu (zadatak 23): samo ADMIN i MENADZER.

// GET /api/admin/kuponi?vrsta=opsti|licni|svi&q=
export async function GET(request: NextRequest) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  const params = request.nextUrl.searchParams;
  const vrsta = (params.get("vrsta") ?? "opsti") as VrstaKupona;
  if (!["opsti", "licni", "svi"].includes(vrsta)) {
    return fail("VALIDATION_ERROR", "Vrsta mora biti opsti, licni ili svi.");
  }
  try {
    const lista = await listaKupona({ vrsta, q: params.get("q")?.trim().slice(0, 40) || undefined });
    return ok(lista, undefined, { total: lista.length });
  } catch (g) {
    console.error("Greška pri čitanju kupona:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}

// POST /api/admin/kuponi: nov kupon.
// Telo: { kod, opis?, tip, vrednost?, minIznosPorudzbine?, vaziOd?, vaziDo? (YYYY-MM-DD), maxKoriscenja?, maxPoKorisniku?, aktivan? }
export async function POST(request: Request) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriKuponAdmin(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    return ok(await napraviKupon(provera.podaci, r.korisnik.id), { status: 201 });
  } catch (g) {
    if (g instanceof KodZauzet) return fail("KOD_ZAUZET", g.message, 409);
    console.error("Greška pri pravljenju kupona:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
