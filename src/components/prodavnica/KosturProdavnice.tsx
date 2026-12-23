import { KosturMreze } from "@/components/shop/MrezaProizvoda";

// Prikazuje se dok se proizvodi učitavaju. Raspored je isti kao na gotovoj stranici, da ništa ne poskoči.
export function KosturProdavnice({ naslov }: { naslov?: string }) {
  const blok = "animate-pulse bg-paper-dark";
  return (
    <div role="status" aria-label="Učitavanje proizvoda">
      <div className="flex flex-col items-center gap-6">
        {naslov ? (
          <h1 className="text-[2.6rem] font-black uppercase leading-[0.9] min-[360px]:text-5xl sm:text-7xl">{naslov}</h1>
        ) : (
          <div className={`h-[43px] w-64 rounded-2xl sm:h-[65px] lg:w-96 ${blok}`} />
        )}
        <div className={`-mt-3 h-6 w-56 rounded-full ${blok}`} />
        <div className={`h-[43px] w-72 rounded-full ${blok}`} />
      </div>
      <div className="pt-8">
        <div className={`mb-5 hidden h-[262px] rounded-2xl lg:block xl:h-[130px] ${blok}`} />
        <div className={`mb-6 h-[82px] rounded-xl sm:h-[50px] ${blok}`} />
        <KosturMreze broj={8} />
      </div>
    </div>
  );
}
