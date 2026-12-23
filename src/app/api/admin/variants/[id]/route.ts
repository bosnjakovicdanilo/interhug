import { fail, ok } from "@/lib/api";
import { citajJson, izmeniZalihu, obrisiVarijantu, odgovorNaGresku } from "@/lib/admin-katalog";
import { requireRole } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { jeUuid, proveriIzmenuZalihe } from "@/lib/validacija-katalog";

type Kontekst = { params: Promise<{ id: string }> };

const NEMA = () => fail("NOT_FOUND", "Varijanta nije pronađena.", 404);

// PATCH /api/admin/variants/[id]: izmena zalihe { zaliha }.
export async function PATCH(request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();

  const provera = proveriIzmenuZalihe(await citajJson(request));
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  try {
    const rezultat = await izmeniZalihu(id, provera.podaci.zaliha);
    osveziKatalog();
    return ok(rezultat);
  } catch (g) {
    return odgovorNaGresku(g, "zaliha");
  }
}

// DELETE /api/admin/variants/[id]
export async function DELETE(_request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();
  try {
    await obrisiVarijantu(id);
    osveziKatalog();
    return ok({ id });
  } catch (g) {
    return odgovorNaGresku(g, "brisanje varijante");
  }
}
