import { fail, ok } from "@/lib/api";
import { citajJson, odgovorNaGresku, postaviVeze } from "@/lib/admin-katalog";
import { requireRole } from "@/lib/auth";
import { jeUuid, proveriVeze } from "@/lib/validacija-katalog";

// PUT /api/admin/products/[id]/links: { upsell: [id], crossSell: [id] }
// Zamenjuje sve povezane proizvode novim spiskom (upsell = skuplja alternativa, cross-sell = dopuna).
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);

  const provera = proveriVeze(await citajJson(request));
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  try {
    return ok(await postaviVeze(id, provera.podaci));
  } catch (g) {
    return odgovorNaGresku(g, "veze");
  }
}
