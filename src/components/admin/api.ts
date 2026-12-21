// Pozivi admin API-ja iz browsera. Greška sa servera postaje Error sa porukom za prikaz.

export class GreskaApi extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function adminApi<T>(url: string, metod: string, telo?: unknown): Promise<T> {
  let odgovor: Response;
  try {
    odgovor = await fetch(url, {
      method: metod,
      credentials: "same-origin",
      ...(telo instanceof FormData
        ? { body: telo }
        : telo !== undefined
          ? { body: JSON.stringify(telo), headers: { "Content-Type": "application/json" } }
          : {}),
    });
  } catch {
    throw new GreskaApi("MREZA", "Nema veze sa serverom. Pokušaj ponovo.");
  }
  const json = await odgovor.json().catch(() => null);
  if (!odgovor.ok) {
    throw new GreskaApi(json?.error?.code ?? "SERVER_ERROR", json?.error?.message ?? "Došlo je do greške. Pokušaj ponovo.");
  }
  return json?.data as T;
}

export const porukaGreske = (g: unknown) => (g instanceof Error ? g.message : "Došlo je do greške.");
