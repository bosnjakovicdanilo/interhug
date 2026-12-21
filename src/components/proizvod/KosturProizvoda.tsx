export function KosturProizvoda() {
  const blok = "animate-pulse bg-paper-dark";
  return (
    <div role="status" aria-label="Učitavanje proizvoda">
      <div className={`mb-6 h-5 w-56 rounded-full ${blok}`} />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
        <div className={`aspect-[4/5] rounded-3xl ${blok}`} />
        <div className="flex flex-col gap-6">
          <div className={`h-28 rounded-2xl ${blok}`} />
          <div className={`h-14 rounded-2xl ${blok}`} />
          <div className={`h-40 rounded-2xl ${blok}`} />
          <div className={`h-12 rounded-full ${blok}`} />
        </div>
      </div>
    </div>
  );
}
