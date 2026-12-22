// Da li je posetilac prijavljen, zapisano u browseru. Služi samo za izgled (srce se ne vidi gostu),
// da ništa ne trepne dok stigne odgovor sa /api/auth/me. Pristup i dalje proverava server.
const KLJUC = "interhug-prijavljen";

// Izvršava se u <head>, pre prvog prikaza stranice
export const SKRIPTA_OZNAKE = `try{if(localStorage.getItem("${KLJUC}"))document.documentElement.dataset.prijavljen=""}catch{}`;

export function zapisiPrijavu(prijavljen: boolean) {
  document.documentElement.toggleAttribute("data-prijavljen", prijavljen);
  try {
    if (prijavljen) localStorage.setItem(KLJUC, "1");
    else localStorage.removeItem(KLJUC);
  } catch {
    // bez localStorage srce se pojavi tek kad stigne odgovor servera
  }
}
