import { readFile } from "node:fs/promises";
import path from "node:path";

// GET /uploads/[ime]: slike proizvoda koje je admin okačio (zadatak 20).
// Ne stoje u public/, jer Next posle builda služi samo fajlove koji su tamo bili u vreme builda.

const FOLDER_SLIKA = path.join(process.cwd(), "uploads");
const IME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;
const TIPOVI = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;

export async function GET(_request: Request, { params }: { params: Promise<{ ime: string }> }) {
  const { ime } = await params;
  // Samo imena koja pravi upload, pa niko ne može da pročita drugi fajl sa servera (npr. ../.env).
  const poklapanje = IME.exec(ime);
  if (!poklapanje) return new Response("Nije pronađeno", { status: 404 });

  try {
    const bajtovi = await readFile(path.join(FOLDER_SLIKA, ime));
    return new Response(new Uint8Array(bajtovi), {
      headers: {
        "Content-Type": TIPOVI[poklapanje[1] as keyof typeof TIPOVI],
        // Ime je nasumično i fajl se nikad ne menja, pa browser sme dugo da ga čuva.
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Nije pronađeno", { status: 404 });
  }
}
