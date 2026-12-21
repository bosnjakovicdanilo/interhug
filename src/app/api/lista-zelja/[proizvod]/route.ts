import { fail, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { ukloniSaListe } from "@/lib/listaZelja";

// DELETE /api/lista-zelja/[proizvod]: uklanja proizvod (ID ili slug) sa moje liste želja.
export async function DELETE(_request: Request, { params }: { params: Promise<{ proizvod: string }> }) {
  const r = await requireUser();
  if (r.odgovor) return r.odgovor;
  const { proizvod } = await params;
  try {
    if (!(await ukloniSaListe(r.korisnik.id, proizvod))) {
      return fail("NOT_FOUND", "Proizvod nije na listi želja.", 404);
    }
    return ok({ uklonjeno: true });
  } catch (g) {
    console.error("Greška pri uklanjanju sa liste želja:", g);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
