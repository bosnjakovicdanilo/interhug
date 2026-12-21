import { ButtonLink } from "@/components/ui";
import { adresaZaUgradnju, INSTAGRAM_OBJAVA, INSTAGRAM_PROFIL } from "@/lib/drustvene-mreze";

// Ugrađena Instagram objava (zadatak 38). Učitava se tek kad posetilac dođe do nje, da ne usporava početnu.
export function InstagramObjava({ className = "" }: { className?: string }) {
  const adresa = adresaZaUgradnju(INSTAGRAM_OBJAVA);
  if (!adresa) return null;

  return (
    <section className={`grid items-center gap-8 md:grid-cols-2 ${className}`}>
      <div className="flex flex-col items-start gap-5">
        <h2 className="text-4xl font-black uppercase leading-none sm:text-6xl">Vidimo se na Instagramu</h2>
        <p className="max-w-md text-lg text-carbon/80">Nove komade, priče iza njih i ljude koji ih nose prvo delimo na Instagramu.</p>
        {INSTAGRAM_PROFIL && (
          <ButtonLink href={INSTAGRAM_PROFIL} varijanta="secondary" target="_blank" rel="noopener noreferrer">
            Zaprati nas
          </ButtonLink>
        )}
      </div>
      <iframe
        src={adresa}
        title="Instagram objava brenda Interhug"
        loading="lazy"
        className="mx-auto h-[640px] w-full max-w-[420px] rounded-3xl border-0 bg-snow"
      />
    </section>
  );
}
