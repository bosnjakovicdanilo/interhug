import { Button } from "@/components/ui";
import { poljeKlase } from "@/components/ui/polje";

type PretragaProps = {
  q: string;
  placeholder: string;
  naziv: string; // za čitače ekrana, npr. „Traži porudžbine“
  filteri?: Record<string, string | undefined>; // izabrani filteri, da ostanu i posle pretrage
};

export function PretragaAdmina({ q, placeholder, naziv, filteri = {} }: PretragaProps) {
  return (
    <form role="search" className="flex w-full max-w-lg gap-2">
      {Object.entries(filteri).map(([ime, vrednost]) => vrednost && <input key={ime} type="hidden" name={ime} value={vrednost} />)}
      <input name="q" type="search" defaultValue={q} placeholder={placeholder} aria-label={naziv} className={poljeKlase()} />
      <Button type="submit" varijanta="secondary" velicina="sm">
        Traži
      </Button>
    </form>
  );
}
