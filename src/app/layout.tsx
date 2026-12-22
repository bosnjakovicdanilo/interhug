import type { Metadata } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CartProvider } from "@/components/korpa/CartProvider";
import { ListaZeljaProvider } from "@/components/listaZelja/ListaZeljaProvider";
import { Skrol } from "@/components/ui/Skrol";
import { SKRIPTA_OZNAKE } from "@/lib/oznaka-prijave";
import { ADRESA_SAJTA, OPEN_GRAPH, OPIS_SAJTA } from "@/lib/seo";
import "./globals.css";

// Satoshi, brend font iz Brand Guidelines (fajlovi su u public/brand/fonts)
const satoshi = localFont({
  src: [
    { path: "../../public/brand/fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../public/brand/fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "../../public/brand/fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
    { path: "../../public/brand/fonts/Satoshi-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

// Caveat Brush (OFL), rukopis samo za natpise na polaroidima
const rukopis = localFont({
  src: "../../public/brand/fonts/CaveatBrush-Regular.woff2",
  variable: "--font-caveat-brush",
  display: "swap",
  preload: false,
});

// Interhug Rukopis, naš font. Za sada samo na podnaslovu prodavnice.
const interhugRukopis = localFont({
  src: "../../public/brand/fonts/InterhugRukopis.woff2",
  variable: "--font-interhug-rukopis",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(ADRESA_SAJTA),
  title: "Interhug",
  description: OPIS_SAJTA,
  openGraph: OPEN_GRAPH,
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr-Latn" className={`${satoshi.variable} ${rukopis.variable} ${interhugRukopis.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKRIPTA_OZNAKE }} />
      </head>
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <CartProvider>
            <ListaZeljaProvider>{children}</ListaZeljaProvider>
          </CartProvider>
        </AuthProvider>
        <Skrol />
      </body>
    </html>
  );
}
