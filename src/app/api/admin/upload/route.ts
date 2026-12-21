import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fail, ok } from "@/lib/api";
import { requireRole } from "@/lib/auth";

// POST /api/admin/upload: slika proizvoda (multipart polje „slika“), JPG, PNG ili WebP do 5 MB.
// Čuva se u folderu uploads/ u korenu projekta (nije u gitu), a prikazuje preko /uploads/[ime].
// Odgovor: { data: { putanja: "/uploads/....jpg" } }

const FOLDER_SLIKA = path.join(process.cwd(), "uploads");
const MAKS_BAJTOVA = 5 * 1024 * 1024;

// Vrsta fajla se proverava po prvim bajtovima, ne po imenu, da se ne bi podmetnulo nešto drugo.
function vrstaSlike(b: Buffer): "jpg" | "png" | "webp" | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function POST(request: Request) {
  const r = await requireRole("ADMIN", "MENADZER");
  if (r.odgovor) return r.odgovor;

  let fajl: FormDataEntryValue | null;
  try {
    fajl = (await request.formData()).get("slika");
  } catch {
    return fail("VALIDATION_ERROR", "Pošalji sliku kao multipart/form-data, u polju „slika“.", 400);
  }
  if (!(fajl instanceof File)) return fail("VALIDATION_ERROR", "Nije poslata slika.", 400);
  if (fajl.size === 0) return fail("VALIDATION_ERROR", "Fajl je prazan.", 400);
  if (fajl.size > MAKS_BAJTOVA) return fail("VALIDATION_ERROR", "Slika može imati najviše 5 MB.", 400);

  const bajtovi = Buffer.from(await fajl.arrayBuffer());
  const vrsta = vrstaSlike(bajtovi);
  if (!vrsta) return fail("VALIDATION_ERROR", "Dozvoljene su samo JPG, PNG i WebP slike.", 400);

  try {
    await mkdir(FOLDER_SLIKA, { recursive: true });
    const ime = `${randomUUID()}.${vrsta}`;
    await writeFile(path.join(FOLDER_SLIKA, ime), bajtovi);
    return ok({ putanja: `/uploads/${ime}` }, { status: 201 });
  } catch (g) {
    console.error("Greška pri čuvanju slike:", g);
    return fail("SERVER_ERROR", "Slika nije sačuvana. Pokušaj ponovo.", 500);
  }
}
