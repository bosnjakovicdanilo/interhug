import { NavNaloga } from "@/components/nalog/NavNaloga";

// Nalog kupca (zadatak 26) kao fascikla sa jezičcima. Svaka stranica sama proverava prijavu (zahtevajUlogu).
export default function NalogLayout({ children }: LayoutProps<"/nalog">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl grow flex-col px-3 pb-6 pt-6 sm:px-6 sm:pt-10 lg:px-10">
      <NavNaloga />
      <div className="papir relative flex min-w-0 grow flex-col gap-7 rounded-[18px] bg-list px-5 py-8 shadow-[0_1px_2px_rgb(23_23_23/0.15),0_24px_40px_-28px_rgb(23_23_23/0.5)] sm:px-10 sm:py-10">
        {children}
      </div>
    </main>
  );
}
