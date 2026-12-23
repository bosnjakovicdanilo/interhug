import { NavNaloga } from "@/components/nalog/NavNaloga";

// Nalog kupca (zadatak 26) ima iste kartice na svakoj strani. Svaka stranica sama proverava prijavu (zahtevajUlogu).
export default function NalogLayout({ children }: LayoutProps<"/nalog">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl grow flex-col px-3 pb-6 pt-6 sm:px-6 sm:pt-10 lg:px-10">
      <NavNaloga />
      <div className="kartica mt-5 flex min-w-0 flex-col gap-7 px-5 py-7 sm:px-9 sm:py-9">
        {children}
      </div>
    </main>
  );
}
