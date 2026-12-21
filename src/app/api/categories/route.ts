import { fail, ok } from "@/lib/api";
import { sveKategorije } from "@/lib/katalog";

// GET /api/categories: sve kategorije sa brojem aktivnih proizvoda.
// Odgovor: { data: [{ id, slug, naziv, brojProizvoda }] }
export async function GET() {
  try {
    return ok(await sveKategorije());
  } catch (greska) {
    console.error("Greška pri čitanju kategorija:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
