"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { stavkeNaloga } from "@/components/auth/MeniNaloga";
import { Drawer } from "@/components/ui/Drawer";
import { SACUVANO } from "@/lib/uloge";
import { navigacija } from "./Navigacija";

type MobilniMeniProps = {
  otvoren: boolean;
  onClose: () => void;
};

export function MobilniMeni({ otvoren, onClose }: MobilniMeniProps) {
  const { korisnik, odjava } = useAuth();
  const router = useRouter();
  // Stavke naloga zavise od toga ko je prijavljen (zadatak 12).
  const nalogStavke = korisnik
    ? stavkeNaloga(korisnik.uloga)
    : [
        { href: SACUVANO, naziv: "Sačuvano" },
        { href: "/prijava", naziv: "Prijava" },
      ];

  return (
    <Drawer otvoren={otvoren} onClose={onClose} naslov="Meni" strana="levo">
      <nav aria-label="Mobilna navigacija">
        <ul className="flex flex-col text-2xl font-black uppercase">
          {[...navigacija, ...nalogStavke].map((stavka) => (
            <li key={stavka.href} className="border-b border-carbon/10">
              <Link href={stavka.href} onClick={onClose} className="block py-4 hover:text-wine">
                {stavka.naziv}
              </Link>
            </li>
          ))}
          {korisnik && (
            <li className="border-b border-carbon/10">
              <button
                type="button"
                className="block w-full py-4 text-left uppercase hover:text-wine"
                onClick={async () => {
                  onClose();
                  await odjava();
                  router.replace("/");
                  router.refresh();
                }}
              >
                Odjavi se
              </button>
            </li>
          )}
        </ul>
      </nav>
    </Drawer>
  );
}
