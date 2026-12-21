// Zajedničko za pretragu u headeru i stranicu /pretraga (zadatak 16). Bez baze, sme i u klijentske komponente.
export const MAKS_PRETRAGA = 100; // isto ograničenje kao u parsirajFiltere()

export function linkPretrage(q: string, strana = 1) {
  const params = new URLSearchParams({ q });
  if (strana > 1) params.set("page", String(strana));
  return `/pretraga?${params}`;
}
