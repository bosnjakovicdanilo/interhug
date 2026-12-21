// Pravljenje sluga i SKU-a. Bez zavisnosti, pa može i u browseru (admin forme).

// „Voli me, ne voli me“ -> „voli-me-ne-voli-me“
export function napraviSlug(tekstUnosa: string) {
  return tekstUnosa
    .toLowerCase()
    .replace(/dž/g, "dz")
    .replace(/đ/g, "dj")
    .replace(/[čć]/g, "c")
    .replace(/š/g, "s")
    .replace(/ž/g, "z")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

// „TEE 01“, „M“, „Bež“ -> „TEE01-M-BEZ“
export function napraviSku(sifra: string, velicina: string, boja: string) {
  return `${sifra.replace(/\s+/g, "")}-${velicina}-${napraviSlug(boja).replace(/-/g, "")}`.toUpperCase();
}
