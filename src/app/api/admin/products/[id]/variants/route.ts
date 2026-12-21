import { fail, ok } from "@/lib/api";
import { citajJson, dodajVarijantu, odgovorNaGresku } from "@/lib/admin-katalog";
import { requireRole } from "@/lib/auth";
import { jeUuid, proveriNovuVarijantu } from "@/lib/validacija-katalog";

// POST /api/admin/products/[id]/variants: nova varijanta { velicina, boja, zaliha }.
// SKU se pravi sam od šifre proizvoda, veličine i boje.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return fail("NOT_FOUND", "Proizvod nije pronađen.", 404);

  const provera = proveriNovuVarijantu(await citajJson(request));
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  try {
    return ok(await dodajVarijantu(id, provera.podaci), { status: 201 });
  } catch (g) {
    return odgovorNaGresku(g, "nova varijanta");
  }
}
