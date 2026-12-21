import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { mojiKuponi } from "@/lib/nalog";

// GET /api/nalog/kuponi: moji lični kuponi (npr. nagrade za lojalnost) sa stanjem VAZI/ISKORISCEN/ISTEKAO/ISKLJUCEN.
export async function GET() {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  try {
    const lista = await mojiKuponi(r.korisnik.id);
    return ok(lista, undefined, { total: lista.length });
  } catch (g) {
    console.error("Greška pri čitanju kupona:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
