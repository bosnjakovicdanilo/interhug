import { fail, ok } from "@/lib/api";
import { postaviAktivan } from "@/lib/admin-kuponi";
import { requireRole } from "@/lib/auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PATCH /api/admin/kuponi/[id]  telo: { aktivan: boolean }
// Uključuje ili isključuje kupon. Kupon se ne briše, da ostane u istoriji porudžbina.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Kupon nije pronađen.", 404);
  let aktivan: unknown;
  try {
    aktivan = ((await request.json()) as { aktivan?: unknown } | null)?.aktivan;
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  if (typeof aktivan !== "boolean") return fail("VALIDATION_ERROR", "Polje aktivan mora biti true ili false.");

  try {
    const k = await postaviAktivan(id.toLowerCase(), aktivan);
    if (!k) return fail("NOT_FOUND", "Kupon nije pronađen.", 404);
    return ok(k);
  } catch (g) {
    console.error("Greška pri izmeni kupona:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
