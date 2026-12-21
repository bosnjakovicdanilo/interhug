import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { pregledKataloga } from "@/lib/admin-katalog";
import { brojNovihPorudzbina } from "@/lib/admin-porudzbine";
import { zahtevajUlogu } from "@/lib/auth";

export const instant = false;

export default async function AdminPregledPage() {
  const korisnik = await zahtevajUlogu("/admin", "ADMIN", "MENADZER");
  const [p, nove] = await Promise.all([pregledKataloga(), brojNovihPorudzbina()]);

  const kartice = [
    { naziv: "Nove porudžbine", vrednost: nove, opis: "čekaju obradu", href: "/admin/porudzbine?status=NOVA" },
    { naziv: "Aktivnih proizvoda", vrednost: p.aktivnih, opis: `od ukupno ${p.ukupno}`, href: "/admin/proizvodi?status=aktivni" },
    { naziv: "Istaknuto na početnoj", vrednost: p.istaknutih, opis: "aktivni i istaknuti", href: "/admin/proizvodi" },
    { naziv: "Varijanti bez zalihe", vrednost: p.nemaNaStanju, opis: "zaliha je 0", href: "/admin/proizvodi" },
    { naziv: "Pri kraju", vrednost: p.malo, opis: "varijanti sa 1 do 5 komada", href: "/admin/proizvodi" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black uppercase leading-none sm:text-4xl">Zdravo, {korisnik.ime}</h1>
        <p className="mt-2 text-carbon/70">Pregled prodavnice. Kuponi i analitika stižu uskoro.</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {kartice.map((k) => (
          <li key={k.naziv}>
            <Link href={k.href} className="block h-full rounded-2xl bg-snow p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="text-sm font-bold text-carbon/60">{k.naziv}</span>
              <span className="mt-1 block text-4xl font-black text-wine">{k.vrednost}</span>
              <span className="text-sm text-carbon/60">{k.opis}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/admin/proizvodi/novi">Novi proizvod</ButtonLink>
        <ButtonLink href="/admin/proizvodi" varijanta="secondary">
          Svi proizvodi
        </ButtonLink>
      </div>
    </div>
  );
}
