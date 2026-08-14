import { CartProvider } from "@/components/public/cart-provider";
import Footer from "@/components/public/footer";
import Navbar from "@/components/public/navbar";
import { getSessionUser } from "@/lib/publicApi";

export default async function PublicLayout({ children }) {
  const user = await getSessionUser();

  return (
    <CartProvider>
      <div className="public-scheme flex min-h-screen flex-col bg-background text-foreground">
        <Navbar user={user} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </CartProvider>
  );
}
