// Nalozi brenda na društvenim mrežama (zadatak 38). Sve se menja samo ovde.
// Ako je neka adresa prazna, footer vodi na početnu te mreže, a objava na početnoj strani se ne prikazuje.
export const INSTAGRAM_PROFIL = "https://www.instagram.com/interhug.co/";
export const TIKTOK_PROFIL = "https://www.tiktok.com/@bosnjakovicdanilo";
export const INSTAGRAM_OBJAVA = "https://www.instagram.com/p/DcBjQpkCpx7/";

// Za strukturirane podatke (sameAs): samo pravi profili.
export const PROFILI: string[] = [INSTAGRAM_PROFIL, TIKTOK_PROFIL].filter(Boolean);

// Od adrese objave ili rilsa pravi adresu za ugradnju, ili null ako adresa nije ispravna.
export function adresaZaUgradnju(objava: string) {
  const deo = objava.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel)\/([\w-]+)/);
  return deo ? `https://www.instagram.com/${deo[1]}/${deo[2]}/embed/` : null;
}
