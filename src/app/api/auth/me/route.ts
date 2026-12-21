import { connection } from "next/server";
import { fail, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

// GET /api/auth/me: trenutno prijavljeni korisnik ili null.
export async function GET() {
  // Odgovor zavisi od kolačića: ruta se ne prerenderuje pri buildu
  // (inače bi catch ispod uhvatio prekid prerendera i ispisao lažnu grešku).
  await connection();
  try {
    const k = await getCurrentUser();
    if (!k) return ok({ korisnik: null });
    return ok({
      korisnik: {
        id: k.id,
        ime: k.ime,
        prezime: k.prezime,
        email: k.email,
        uloga: k.uloga,
        datumKreiranja: k.datumKreiranja,
      },
    });
  } catch (greska) {
    console.error("Greška pri čitanju sesije:", greska);
    return fail("SERVER_ERROR", "Došlo je do greške na serveru.", 500);
  }
}
