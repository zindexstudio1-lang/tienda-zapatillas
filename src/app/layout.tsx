import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import CartSidebar from "@/components/CartSidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tienda de Zapatillas",
  description: "La mejor tienda de sneakers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${inter.className} bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 ease-in-out min-h-screen`}>
        {/* El CartProvider envuelve la app para que el estado del carrito sea global */}
        <CartProvider>
          <ThemeProvider>
            <Navbar />
            <CartSidebar /> {/* El carrito lateral vive aquí, invisible hasta que se abre */}
            <main>{children}</main>
          </ThemeProvider>
        </CartProvider>
      </body>
    </html>
  );
}
