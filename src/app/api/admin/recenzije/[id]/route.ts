import { fail, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";
import { osveziKatalog } from "@/lib/kes-kataloga";
import { postaviStatusRecenzije } from "@/lib/recenzije";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// PATCH /api/admin/recenzije/[id]  telo: { status: "OBJAVLJENA" | "SKRIVENA" } (ADMIN i MENADZER)
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;
  const { id } = await params;
  if (!UUID.test(id)) return fail("NOT_FOUND", "Recenzija nije pronađena.", 404);

  let status: unknown;
  try {
    status = ((await request.json()) as { status?: unknown } | null)?.status;
  } catch {
    return fail("VALIDATION_ERROR", "Telo zahteva mora biti ispravan JSON.");
  }
  if (status !== "OBJAVLJENA" && status !== "SKRIVENA") {
    return fail("VALIDATION_ERROR", "Status mora biti OBJAVLJENA ili SKRIVENA.");
  }
  try {
    const rez = await postaviStatusRecenzije(id.toLowerCase(), status);
    if (!rez) return fail("NOT_FOUND", "Recenzija nije pronađena.", 404);
    osveziKatalog();
    return ok(rez);
  } catch (g) {
    console.error("Greška pri izmeni statusa recenzije:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
