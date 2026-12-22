import type { StatusPorudzbine } from "@/db/schema";
import { fail, ok } from "@/lib/api";
import { GreskaPorudzbine, porudzbinaZaAdmina, promeniStatus, STATUSI } from "@/lib/admin-porudzbine";
import { requireRole } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { jeUuid } from "@/lib/validacija-katalog";

type Kontekst = { params: Promise<{ id: string }> };

const NEMA = () => fail("NOT_FOUND", "Porudžbina nije pronađena.", 404);

// GET /api/admin/orders/[id]: porudžbina sa stavkama i statusima u koje sme da pređe.
export async function GET(_request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();
  try {
    const p = await porudzbinaZaAdmina(id.toLowerCase());
    return p ? ok(p) : NEMA();
  } catch (g) {
    console.error("Greška pri čitanju porudžbine:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}

// PATCH /api/admin/orders/[id]: { status }. Otkazivanje vraća komade na zalihu.
export async function PATCH(request: Request, { params }: Kontekst) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!jeUuid(id)) return NEMA();

  let telo: unknown;
  try {
    telo = await request.json();
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.", 400);
  }
  const status = (telo as { status?: unknown } | null)?.status;
  if (typeof status !== "string" || !(STATUSI as readonly string[]).includes(status)) {
    return fail("VALIDATION_ERROR", `Status mora biti jedan od: ${STATUSI.join(", ")}.`, 400);
  }

  try {
    const rezultat = await promeniStatus(id.toLowerCase(), status as StatusPorudzbine);
    osveziKatalog();
    return ok(rezultat);
  } catch (g) {
    if (g instanceof GreskaPorudzbine) return fail(g.code, g.message, g.status);
    console.error("Greška pri promeni statusa:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
