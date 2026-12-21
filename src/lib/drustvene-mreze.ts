// Nalozi brenda na društvenim mrežama (zadatak 38). Sve se menja samo ovde.
// TODO: upisati prave adrese kad nalozi budu otvoreni. Dok su prazne, footer vodi na početnu mreže,
// a objava na početnoj strani se ne prikazuje.
export const INSTAGRAM_PROFIL = ""; // npr. "https://www.instagram.com/naziv_naloga/"
export const TIKTOK_PROFIL = ""; // npr. "https://www.tiktok.com/@naziv_naloga"
export const INSTAGRAM_OBJAVA = ""; // npr. "https://www.instagram.com/p/ABC123/"

// Za strukturirane podatke (sameAs): samo pravi profili.
export const PROFILI: string[] = [INSTAGRAM_PROFIL, TIKTOK_PROFIL].filter(Boolean);

// Od adrese objave ili rilsa pravi adresu za ugradnju, ili null ako adresa nije ispravna.
export function adresaZaUgradnju(objava: string) {
  const deo = objava.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel)\/([\w-]+)/);
  return deo ? `https://www.instagram.com/${deo[1]}/${deo[2]}/embed/` : null;
}
