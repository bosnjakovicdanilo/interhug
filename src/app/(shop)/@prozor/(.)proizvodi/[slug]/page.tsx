import { Suspense } from "react";
import { KosturProizvoda } from "@/components/proizvod/KosturProizvoda";
import { Proizvod } from "@/components/proizvod/Proizvod";

// Naslov u kartici browsera je isti kao kad se proizvod otvori direktno.
export { generateMetadata, generateStaticParams } from "../../../proizvodi/[slug]/page";

// Klik na proizvod sa bilo koje stranice prodavnice otvara ga ovde, preko te stranice.
// Ista adresa otvorena direktno (deljenje, Google, osvežavanje) prikazuje celu stranicu, app/(shop)/proizvodi/[slug].
export default function ProizvodUProzoru({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<KosturProizvoda />}>
      <Proizvod params={params} uProzoru />
    </Suspense>
  );
}
