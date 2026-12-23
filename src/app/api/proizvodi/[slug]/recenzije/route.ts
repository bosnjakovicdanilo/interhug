import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import {
  GreskaRecenzije,
  kupioProizvod,
  mojaRecenzija,
  napraviRecenziju,
  proizvodZaRecenzije,
  proveriRecenziju,
  recenzijeProizvoda,
} from "@/lib/recenzije";

type Ctx = { params: Promise<{ slug: string }> };

// GET /api/proizvodi/[slug]/recenzije?page=1&limit=5
// Objavljene recenzije, prosek i broj po ocenama. Prijavljenom korisniku i njegova recenzija
// (i sakrivena) i da li sme da oceni proizvod.
export async function GET(request: NextRequest, { params }: Ctx) {
  const p = await proizvodZaRecenzije((await params).slug);
  if (!p) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);

  const sp = request.nextUrl.searchParams;
  const strana = Math.max(1, Math.floor(Number(sp.get("page")) || 1));
  const poStrani = Math.min(20, Math.max(1, Math.floor(Number(sp.get("limit")) || 5)));
  try {
    const korisnik = await getCurrentUser();
    const [r, moja, kupio] = await Promise.all([
      recenzijeProizvoda(p.id, strana, poStrani),
      korisnik ? mojaRecenzija(korisnik.id, p.id) : null,
      korisnik ? kupioProizvod(korisnik.id, p.id) : false,
    ]);
    return ok(r.lista, undefined, {
      total: r.broj,
      page: strana,
      limit: poStrani,
      totalPages: Math.max(1, Math.ceil(r.broj / poStrani)),
      prosek: r.prosek,
      poOceni: r.poOceni,
      prijavljen: !!korisnik,
      mozeDaOceni: !!korisnik && kupio && !moja,
      moja,
    });
  } catch (g) {
    console.error("Greška pri čitanju recenzija:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}

// POST /api/proizvodi/[slug]/recenzije  telo: { ocena: 1-5, komentar? }
// Samo prijavljen kupac koji je poručio proizvod, jednom po proizvodu.
export async function POST(request: Request, { params }: Ctx) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  const p = await proizvodZaRecenzije((await params).slug);
  if (!p) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const provera = proveriRecenziju(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);
  try {
    const rezultat = await napraviRecenziju(r.korisnik.id, p.id, provera.podaci);
    osveziKatalog();
    return ok(rezultat, { status: 201 });
  } catch (g) {
    if (g instanceof GreskaRecenzije) return fail(g.code, g.message, g.status);
    console.error("Greška pri čuvanju recenzije:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
