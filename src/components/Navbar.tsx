"use client"

import { ShoppingBag, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { usePathname } from "next/navigation" // <-- 1. Importamos el hook de la ruta
import { useCart } from "@/context/CartContext"

export default function Navbar() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const pathname = usePathname() // <-- 2. Obtenemos la URL actual
  const { cart, setIsCartOpen } = useCart()

  // eslint-disable-next-line
  useEffect(() => setMounted(true), [])

  // <-- 3. LA MAGIA: Si la URL empieza con "/admin", ocultamos el Navbar entero
  if (pathname?.startsWith("/admin")) {
    return null
  }

  // Evitamos cargar los íconos hasta que Next.js sepa qué tema usar
  if (!mounted) {
    return <header className="h-16 border-b bg-white dark:bg-black w-full" />
  }

  // Verificamos si realmente el tema activo es el oscuro
  const isDark = resolvedTheme === "dark"

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white dark:bg-black border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="flex h-16 items-center justify-between px-4">
        
        {/* Logo */}
        <div className="text-xl font-black tracking-tighter uppercase dark:text-white">
          SNEAKERS
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-4">
          {/* Botón de Modo Oscuro/Claro */}
          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-800 text-black dark:text-white transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Botón del Carrito */}
          <button onClick={() => setIsCartOpen(true)} className="relative p-2">
          <ShoppingBag size={24} />
          {cart.length > 0 && (
           <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white dark:border-black">
            {cart.length}
          </span>
        )}
       </button>
        </div>
        
      </div>
    </header>
  )
}