// Slike u mejlu moraju biti na javnoj adresi. Dok sajt nije na internetu, čitaju se iz GitHub repoa (grana main).
export const ADRESA_SLIKA =
  process.env.NEWSLETTER_SLIKE || "https://raw.githubusercontent.com/bosnjakovicdanilo/interhug/main/public/images/newsletter";
