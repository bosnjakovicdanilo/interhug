import { ButtonLink } from "@/components/ui";

type StraneProps = {
  strana: number;
  ukupnoStrana: number;
  link: (strana: number) => string;
};

export function StraneAdmina({ strana, ukupnoStrana, link }: StraneProps) {
  if (ukupnoStrana <= 1) return null;

  return (
    <nav aria-label="Strane" className="flex items-center justify-center gap-3 text-sm font-bold">
      {strana > 1 && (
        <ButtonLink href={link(strana - 1)} varijanta="secondary" velicina="sm">
          Prethodna
        </ButtonLink>
      )}
      <span className="text-carbon/60">
        Strana {strana} od {ukupnoStrana}
      </span>
      {strana < ukupnoStrana && (
        <ButtonLink href={link(strana + 1)} varijanta="secondary" velicina="sm">
          Sledeća
        </ButtonLink>
      )}
    </nav>
  );
}
