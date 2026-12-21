import type { Metadata } from "next";
import localFont from "next/font/local";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CartProvider } from "@/components/korpa/CartProvider";
import { ListaZeljaProvider } from "@/components/listaZelja/ListaZeljaProvider";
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

export const metadata: Metadata = {
  title: "Interhug",
  description: "Interhug, veb prodavnica brenda Interhug.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sr" className={`${satoshi.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <CartProvider>
            <ListaZeljaProvider>{children}</ListaZeljaProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
