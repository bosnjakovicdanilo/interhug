// Tri newslettera, po jedan za svaku ciljnu grupu (zadatak 34).
// Mejl programi ne podržavaju moderan CSS, pa je raspored u tabelama, a stilovi su uz svaki element.
import { formatCena } from "../lib/format";
import { proizvodi } from "../db/seed-podaci";
import type { Grupa } from "../lib/crm";

export type Adrese = { sajt: string; slike: string };

export type Newsletter = {
  grupa: Grupa;
  naslov: string; // naslov mejla (subject)
  pregled: string; // tekst koji se vidi pored naslova u sandučetu
  html: (a: Adrese) => string;
};

const WINE = "#7f1416";
const CARBON = "#171717";
const SNOW = "#fafafa";
const PAPER = "#efe8dc";
const FONT = "font-family:Satoshi,'Helvetica Neue',Helvetica,Arial,sans-serif";

const link = (a: Adrese, kampanja: string, putanja: string, sadrzaj?: string) => {
  const url = new URL(putanja, a.sajt);
  url.searchParams.set("utm_source", "newsletter");
  url.searchParams.set("utm_medium", "email");
  url.searchParams.set("utm_campaign", kampanja);
  if (sadrzaj) url.searchParams.set("utm_content", sadrzaj);
  return url.toString().replaceAll("&", "&amp;");
};

const red = (sadrzaj: string, stil = "padding:0 32px 32px") => `<tr><td align="center" style="${stil}">${sadrzaj}</td></tr>`;

const naslov = (tekst: string, boja = CARBON) =>
  `<h1 style="margin:0;${FONT};font-size:40px;line-height:40px;font-weight:900;letter-spacing:-1px;text-transform:uppercase;color:${boja}">${tekst}</h1>`;

const podnaslov = (tekst: string) =>
  `<h2 style="margin:0;${FONT};font-size:26px;line-height:28px;font-weight:900;text-transform:uppercase;color:${CARBON}">${tekst}</h2>`;

const pasus = (tekst: string, boja = CARBON) =>
  `<p style="margin:0 auto;max-width:440px;${FONT};font-size:17px;line-height:26px;color:${boja}">${tekst}</p>`;

const dugme = (tekst: string, href: string, pozadina = WINE, boja = SNOW) =>
  `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="${pozadina}" style="border-radius:99px"><a href="${href}" style="display:inline-block;padding:16px 30px;${FONT};font-size:14px;font-weight:700;letter-spacing:1px;text-transform:uppercase;text-decoration:none;color:${boja}">${tekst}</a></td></tr></table>`;

const slika = (a: Adrese, fajl: string, alt: string, sirina: number, stil = "") =>
  `<img src="${a.slike}/${fajl}" alt="${alt}" width="${sirina}" style="display:block;width:100%;max-width:${sirina}px;height:auto;border:0;${stil}">`;

function komadi(a: Adrese, kampanja: string, slugovi: string[]) {
  const celije = slugovi.map((slug) => {
    const p = proizvodi.find((x) => x.slug === slug);
    if (!p) throw new Error(`Nema proizvoda „${slug}“.`);
    return `<td width="${Math.floor(100 / slugovi.length)}%" valign="top" align="center" style="padding:0 6px"><a href="${link(a, kampanja, `/proizvodi/${slug}`)}" style="text-decoration:none;color:${CARBON}">${slika(a, `${slug}.jpg`, p.naziv, 260, "border-radius:12px")}<span style="display:block;padding-top:12px;${FONT};font-size:14px;line-height:18px;font-weight:900;text-transform:uppercase;color:${CARBON}">${p.naziv}</span><span style="display:block;padding-top:2px;${FONT};font-size:14px;line-height:20px;color:#5c5852">${formatCena(p.cena)}</span></a></td>`;
  });
  return red(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${celije.join("")}</tr></table>`, "padding:0 26px 36px");
}

function kupon(kod: string, opis: string) {
  return red(
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${WINE}" style="border-radius:20px;padding:30px 24px"><p style="margin:0;${FONT};font-size:34px;line-height:38px;font-weight:900;letter-spacing:2px;color:${SNOW}">${kod}</p><p style="margin:10px 0 0;${FONT};font-size:16px;line-height:24px;color:${SNOW}">${opis}</p></td></tr></table>`,
  );
}

function okvir(a: Adrese, kampanja: string, n: { naslov: string; pregled: string }, sadrzaj: string) {
  return `<!DOCTYPE html>
<html lang="sr-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${n.naslov}</title>
</head>
<body style="margin:0;padding:0;background-color:${PAPER}">
<div style="display:none;max-height:0;overflow:hidden">${n.pregled}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${PAPER}"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
${red(`<a href="${link(a, kampanja, "/")}">${slika(a, "logo.png", "Interhug", 170)}</a>`, "padding:28px 32px")}
${sadrzaj}
<tr><td align="center" bgcolor="${CARBON}" style="padding:36px 32px">
${slika(a, "znak-beli.png", "", 72, "margin:0 auto")}
<p style="margin:18px 0 0;${FONT};font-size:14px;line-height:22px;color:#c9c6c1">Dobijaš ovaj mejl jer si se prijavio ili prijavila na Interhug newsletter.<br><a href="{$unsubscribe}" style="color:${SNOW}">Odjavi se</a></p>
</td></tr>
</table>
</td></tr></table>
</body>
</html>
`;
}

const studenti = { naslov: "Nova kolekcija i 15% za studente", pregled: "Zima 2026/27 je stigla, a kod STUDENT15 je tvoj." };
const zaposleni = { naslov: "Koga ćeš prvo zagrliti?", pregled: "Izaberi jednu osobu i komad koji je na nju podseća." };
const kupci = { naslov: "Ti biraš šta crtamo sledeće", pregled: "Dva dizajna, jedan tvoj klik. I kupon koji te čeka na nalogu." };

export const NEWSLETTERI: Newsletter[] = [
  {
    grupa: "studenti",
    ...studenti,
    html: (a) =>
      okvir(
        a,
        "studenti",
        studenti,
        [
          red(naslov("Zagrljaj koji se nosi"), "padding:8px 32px 18px"),
          red(pasus("Kolekcija Zima 2026/27 je tu: majice, duksevi i sitnice za predavanja, ispitni rok i sve između.")),
          red(slika(a, "zagrljaj.jpg", "Dva bordo Interhug duksa u zagrljaju", 600), "padding:0 0 36px"),
          kupon("STUDENT15", "15% popusta za porudžbine od 2.000 RSD.<br>Kod upiši u korpi, važi jednom."),
          komadi(a, "studenti", ["hde-02-planeta", "tee-03-ljubi-voli-grli-ceni", "mug-01-ti-plus-ja"]),
          red(dugme("Pogledaj kolekciju", link(a, "studenti", "/kolekcije")), "padding:0 32px 48px"),
        ].join("\n"),
      ),
  },
  {
    grupa: "zaposleni",
    ...zaposleni,
    html: (a) =>
      okvir(
        a,
        "koga-ces-prvo-zagrliti",
        zaposleni,
        [
          red(naslov("Koga ćeš prvo zagrliti?"), "padding:8px 32px 18px"),
          red(pasus("Neko ti je sada pao na pamet. Mama, prijateljica iz detinjstva, osoba sa kojom deliš jutarnju kafu. Pošalji joj zagrljaj koji može da obuče.")),
          red(
            `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="50%" style="padding:0 8px 0 0"><a href="${link(a, "koga-ces-prvo-zagrliti", "/proizvodi/tee-01-mamina-ljubav")}">${slika(a, "polaroid-mamina-ljubav.jpg", "Majica Mamina ljubav", 300, "border:10px solid #ffffff;box-sizing:border-box")}</a></td><td width="50%" style="padding:0 0 0 8px"><a href="${link(a, "koga-ces-prvo-zagrliti", "/proizvodi/bag-01-ti-i-ja-zauvek")}">${slika(a, "polaroid-ti-i-ja.jpg", "Ceger Ti i ja, zauvek", 300, "border:10px solid #ffffff;box-sizing:border-box")}</a></td></tr></table>`,
          ),
          red(podnaslov("Male serije"), "padding:4px 32px 12px"),
          red(pasus("Svaki komad radimo u ograničenoj količini. Kad se veličina rasproda, ne obećavamo da će se vratiti.")),
          komadi(a, "koga-ces-prvo-zagrliti", ["hde-03-beskraj", "tee-02-ljubav", "sock-01-srce"]),
          kupon("ZIMA500", "500 RSD manje za porudžbine od 3.000 RSD.<br>Važi do 1. marta 2027."),
          red(dugme("Pronađi poklon", link(a, "koga-ces-prvo-zagrliti", "/prodavnica")), "padding:0 32px 48px"),
        ].join("\n"),
      ),
  },
  {
    grupa: "kupci",
    ...kupci,
    html: (a) => {
      // Glasa se klikom: MailerLite u izveštaju broji klikove na svaki link posebno.
      const glas = (dizajn: string, naziv: string, opis: string, pozadina: string) =>
        `<td width="50%" valign="top" style="padding:0 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${pozadina}" style="border-radius:20px;padding:34px 14px"><p style="margin:0;${FONT};font-size:26px;line-height:28px;font-weight:900;text-transform:uppercase;color:${SNOW}">${naziv}</p><p style="margin:8px 0 22px;${FONT};font-size:15px;line-height:22px;color:${SNOW}">${opis}</p>${dugme("Glasam", link(a, "glasanje", "/kolekcije", `glas-${dizajn}`), SNOW, CARBON)}</td></tr></table></td>`;
      return okvir(
        a,
        "glasanje",
        kupci,
        [
          red(naslov("Ti biraš šta crtamo sledeće"), "padding:8px 32px 18px"),
          red(pasus("Već nosiš Interhug, pa imaš prvu reč. Klikni na dizajn koji bi obukao ili obukla, a onaj sa više glasova ide u izradu.")),
          red(
            `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${glas("zagrli-se", "Zagrli se", "duks", WINE)}${glas("ja-u-sebi", "Ja u sebi", "majica", CARBON)}</tr></table>`,
            "padding:0 26px 40px",
          ),
          red(podnaslov("Kupon posle svake kupovine"), "padding:0 32px 12px"),
          red(pasus("Kad poručiš sa svog naloga, dobijaš lični kupon od 10%. Važi 60 dana i čeka te u delu „Moji kuponi“."), "padding:0 32px 22px"),
          red(dugme("Moji kuponi", link(a, "glasanje", "/nalog/kuponi"))),
          red(podnaslov("Prvi vidiš novo"), "padding:12px 32px 12px"),
          red(pasus("Sledeću kolekciju prvo šaljemo ovoj listi, pa tek onda objavljujemo na mrežama."), "padding:0 32px 48px"),
        ].join("\n"),
      );
    },
  },
];
