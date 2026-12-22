import { fail, ok } from "@/lib/api";
import {
  citajJson,
  izmeniProizvod,
  obrisiProizvod,
  odgovorNaGresku,
  proizvodZaAdmin,
} from "@/lib/admin-katalog";
import { requireRole } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { jeUuid, proveriProizvod } from "@/lib/validacija-katalog";

type Kontekst = { params: Promise<{ id: string }> };

const NEMA = () => fail("NOT_FOUND", "Proizvod nije pronađen.", 404);

// GET /api/admin/products/[id]: proizvod sa varijantama i vezama (i kad je sakriven).
export async function GET(_request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();
  try {
    const p = await proizvodZaAdmin(id);
    return p ? ok(p) : NEMA();
  } catch (g) {
    return odgovorNaGresku(g, "čitanje");
  }
}

// PUT /api/admin/products/[id]: izmena svih podataka proizvoda (isti oblik kao POST).
export async function PUT(request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();

  const provera = proveriProizvod(await citajJson(request));
  if (!provera.ok) return fail("VALIDATION_ERROR", provera.poruka, 400);
  try {
    const rezultat = await izmeniProizvod(id, provera.podaci);
    osveziKatalog();
    return ok(rezultat);
  } catch (g) {
    return odgovorNaGresku(g, "izmena");
  }
}

// DELETE /api/admin/products/[id]: trajno brisanje, sa varijantama i vezama.
// Proizvod koji je prodat (kad stignu porudžbine) ne može da se obriše, samo da se sakrije.
export async function DELETE(_request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();
  try {
    await obrisiProizvod(id);
    osveziKatalog();
    return ok({ id });
  } catch (g) {
    return odgovorNaGresku(g, "brisanje");
  }
}
