import { fail, ok } from "@/lib/api";
import { proveriKorpu, proveriTeloKorpe } from "@/lib/korpa";

// POST /api/korpa/provera: { stavke: [{ varijantaId, kolicina }] }
// Vraća trenutnu cenu, zalihu i dostupnost za svaku stavku korpe. Javna ruta, ništa ne menja.
export async function POST(request: Request) {
  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }

  const provera = proveriTeloKorpe(telo);
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka);

  try {
    return ok({ stavke: await proveriKorpu(provera.podaci) });
  } catch (greska) {
    console.error("Greška pri proveri korpe:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
