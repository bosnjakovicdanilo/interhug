import { NavNaloga } from "@/components/nalog/NavNaloga";

// Nalog kupca (zadatak 26). Svaka stranica sama proverava prijavu (zahtevajUlogu).
export default function NalogLayout({ children }: LayoutProps<"/nalog">) {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-[minmax(0,1fr)] content-start gap-6 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12 lg:px-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-3 hidden text-xs font-bold uppercase tracking-[0.18em] text-carbon/50 lg:block">Moj nalog</p>
        <NavNaloga />
      </aside>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </main>
  );
}
