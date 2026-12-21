import type { Metadata } from "next";
import { Prikaz } from "./Prikaz";

// Pregled UI komponenti (zadatak 6), za proveru izgleda i snimke za dokumentaciju
export const metadata: Metadata = {
  title: "Komponente | Interhug",
  robots: { index: false },
};

export default function KomponentePage() {
  return <Prikaz />;
}
