import { fail, ok } from "@/lib/api";
import { proizvodPoSlugu } from "@/lib/katalog";

// GET /api/products/[slug]: jedan aktivan proizvod sa opisom, materijalom i svim varijantama
// (veličina, boja, zaliha, SKU). Povezani proizvodi su na /api/products/[slug]/related (zadatak 18).
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-z0-9-]{1,160}$/.test(slug)) {
    return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);
  }

  try {
    const p = await proizvodPoSlugu(slug);
    if (!p) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);
    return ok(p);
  } catch (greska) {
    console.error("Greška pri čitanju proizvoda:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
