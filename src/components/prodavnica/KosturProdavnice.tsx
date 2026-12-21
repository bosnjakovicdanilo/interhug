// Prikazuje se dok se proizvodi učitavaju. Raspored je isti kao na gotovoj stranici, da ništa ne poskoči.
export function KosturProdavnice({ naslov }: { naslov?: string }) {
  const blok = "animate-pulse bg-paper-dark";
  return (
    <div role="status" aria-label="Učitavanje proizvoda">
      <div className="flex flex-col gap-6">
        <div className={`h-5 w-40 rounded-full ${blok}`} />
        {naslov ? (
          <h1 className="text-[2.6rem] min-[360px]:text-5xl font-black uppercase leading-[0.9] sm:text-7xl lg:text-8xl">{naslov}</h1>
        ) : (
          <div className={`h-[43px] w-64 rounded-2xl sm:h-[65px] lg:h-[86px] lg:w-96 ${blok}`} />
        )}
        <div className={`h-[43px] w-72 rounded-full ${blok}`} />
      </div>
      <div className="grid gap-10 pt-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className={`hidden h-96 rounded-2xl lg:block ${blok}`} />
        <div>
          <div className={`mb-5 h-[50px] rounded-xl ${blok}`} />
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={`aspect-[4/5] rounded-2xl ${blok}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
