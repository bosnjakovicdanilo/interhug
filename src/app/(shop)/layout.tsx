import { Chatbot } from "@/components/chatbot/Chatbot";
import { ListanjeProizvoda } from "@/components/proizvod/ListanjeProizvoda";
import { Footer } from "@/components/shop/Footer";
import { Header } from "@/components/shop/Header";

// prozor: proizvod otvoren preko stranice na kojoj je posetilac bio (@prozor/(.)proizvodi)
export default function ShopLayout({ children, prozor }: LayoutProps<"/">) {
  return (
    <ListanjeProizvoda>
      <Header />
      {/* Svaka stranica zauzme ceo prvi ekran, footer se vidi tek kad se skroluje */}
      <div className="flex min-h-[calc(100svh-var(--visina-headera))] shrink-0 grow flex-col">{children}</div>
      <Footer />
      {prozor}
      <Chatbot />
    </ListanjeProizvoda>
  );
}
