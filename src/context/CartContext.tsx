"use client"
import { createContext, useContext, useState, useEffect, ReactNode } from "react"

interface CartItem {
  id: string
  nombre: string
  precio: number
  marca: string
  talla: string
  imagen: string
  codigo: string
}

interface CartContextType {
  cart: CartItem[]
  isCartOpen: boolean
  setIsCartOpen: (val: boolean) => void
  addToCart: (item: CartItem) => void
  removeFromCart: (index: number) => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setIsCartOpen] = useState(false)

  // Cargar carrito de localStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem("zIndexCart")
    if (savedCart) setCart(JSON.parse(savedCart))
  }, [])

  // Guardar en localStorage cada vez que el carrito cambia
  useEffect(() => {
    localStorage.setItem("zIndexCart", JSON.stringify(cart))
  }, [cart])

  const addToCart = (item: CartItem) => {
    setCart(prev => [...prev, item])
  }

  const removeFromCart = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <CartContext.Provider value={{ cart, isCartOpen, setIsCartOpen, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) throw new Error("useCart debe usarse dentro de un CartProvider")
  return context
}