import { fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { proveriKorpu, proveriTeloKorpe } from "@/lib/korpa";
import { GreskaKupona, opisPopusta, proveriKupon } from "@/lib/kuponi";
import { CENA_DOSTAVE } from "@/lib/placanje";
import { jeIspravanEmail, tekst } from "@/lib/validacija";

// POST /api/kuponi/provera  telo: { kod, stavke: [{ varijantaId, kolicina }], email? }
// Kaže da li kupon važi za ovu korpu i koliki je popust. Ništa ne troši: kupon se
// ponovo proverava i beleži tek pri slanju porudžbine.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  const t = (telo ?? {}) as Record<string, unknown>;
  const kod = tekst(t.kod);
  if (!kod || kod.length > 40) return fail("VALIDATION_ERROR", "Upišite kod kupona.");
  const korpa = proveriTeloKorpe(telo);
  if (!korpa.ok) return fail("VALIDATION_ERROR", korpa.poruka);
  const email = tekst(t.email)?.toLowerCase() ?? null;

  try {
    const korisnik = await getCurrentUser();
    // Cene iz baze, samo dostupne stavke.
    const medjuzbir = (await proveriKorpu(korpa.podaci))
      .filter((s) => s.dostupno && s.cena !== null)
      .reduce((zbir, s) => zbir + s.cena! * s.kolicina, 0);

    const r = await proveriKupon({
      kod,
      medjuzbir,
      dostava: CENA_DOSTAVE,
      korisnikId: korisnik?.id ?? null,
      email: korisnik?.email ?? (email && jeIspravanEmail(email) ? email : null),
    });
    return ok({
      kod: r.kupon.kod,
      opis: opisPopusta(r.kupon),
      tip: r.kupon.tip,
      medjuzbir,
      popust: r.popust,
      dostava: r.dostava,
      ukupno: Math.max(0, medjuzbir - r.popust) + r.dostava,
    });
  } catch (greska) {
    if (greska instanceof GreskaKupona) return fail(greska.code, greska.message, 400);
    console.error("Greška pri proveri kupona:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
