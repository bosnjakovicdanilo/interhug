import type { StatusPorudzbine, MetodPlacanja } from "@/db/schema/porudzbine";

// Nazivi i boje statusa porudžbine, isto svuda u admin panelu (i u analitici, zadatak 30).
export const STATUS_INFO: Record<StatusPorudzbine, { naziv: string; klase: string; akcija: string }> = {
  NOVA: { naziv: "Nova", klase: "bg-tangerine text-carbon", akcija: "Vrati na novu" },
  PLACENA: { naziv: "Plaćena", klase: "bg-pacific-cyan text-snow", akcija: "Označi kao plaćenu" },
  POSLATA: { naziv: "Poslata", klase: "bg-velvet-orchid text-snow", akcija: "Označi kao poslatu" },
  ISPORUCENA: { naziv: "Isporučena", klase: "bg-sea-green text-snow", akcija: "Označi kao isporučenu" },
  OTKAZANA: { naziv: "Otkazana", klase: "bg-carbon/15 text-carbon", akcija: "Otkaži porudžbinu" },
};

export const METOD_PLACANJA: Record<MetodPlacanja, string> = {
  POUZECEM: "Pouzećem",
  KARTICA: "Karticom",
  UPLATNICA: "Uplatnicom",
};

// 21.12.2026. 20:15 (uvek po beogradskom vremenu, i na serveru)
export function formatDatum(d: Date | string) {
  return new Intl.DateTimeFormat("sr-Latn-RS", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Belgrade",
  }).format(new Date(d));
}
