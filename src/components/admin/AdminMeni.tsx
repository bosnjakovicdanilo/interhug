"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAktivnaStavka } from "@/components/ui/useAktivnaStavka";
import type { StavkaMenija } from "./meni";

// Bočni meni admin panela. Na telefonu je red dugmića koji se skroluje vodoravno.
export function AdminMeni({ stavke }: { stavke: StavkaMenija[] }) {
  const putanja = usePathname();
  const lista = useAktivnaStavka<HTMLUListElement>(putanja);
  const aktivna = (href: string) => (href === "/admin" ? putanja === href : putanja.startsWith(href));

  return (
    <nav aria-label="Admin navigacija">
      <ul ref={lista} className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
        {stavke.map((s) => (
          <li key={s.href} className="shrink-0">
            {s.gotovo ? (
              <Link
                href={s.href}
                aria-current={aktivna(s.href) ? "page" : undefined}
                className={`block rounded-full px-4 py-2.5 text-sm font-bold transition lg:rounded-xl ${
                  aktivna(s.href) ? "bg-wine text-snow" : "hover:bg-paper-dark"
                }`}
              >
                {s.naziv}
              </Link>
            ) : (
              <span className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-carbon/40">
                {s.naziv}
                <span className="rounded-full bg-paper-dark px-2 py-0.5 text-[10px] uppercase tracking-wider">uskoro</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
