import { NextResponse } from "next/server";

// Jedinstven format odgovora za sve REST rute:
// uspeh  -> { data, meta? }
// greška -> { error: { code, message } }

export function ok<T>(data: T, init?: ResponseInit, meta?: Record<string, unknown>) {
  return NextResponse.json(meta ? { data, meta } : { data }, init);
}

export function fail(code: string, message: string, status = 400) {
  return NextResponse.json({ error: { code, message } }, { status });
}
