"use client"
import { useCart } from "@/context/CartContext"
import { X, Trash2, ShoppingBag, MessageCircle } from "lucide-react"

export default function CartSidebar() {
  const { cart, isCartOpen, setIsCartOpen, removeFromCart } = useCart()

  const total = cart.reduce((acc, item) => acc + Number(item.precio), 0)

  const handleWhatsApp = () => {
    if (cart.length === 0) return

    const numero = "51903128195"
    let mensaje = "¡Hola Z-Index Studio! 👟 Me gustaría comprar los siguientes productos:\n\n"

    cart.forEach((item, index) => {
      mensaje += `${index + 1}. *${item.nombre}*\n`
      mensaje += `   Talla: ${item.talla}\n`
      mensaje += `   Código: ${item.codigo}\n`
      mensaje += `   Precio: S/ ${Number(item.precio).toFixed(2)}\n\n`
    })

    mensaje += `*Total a pagar: S/ ${total.toFixed(2)}*\n\n`
    mensaje += "¿Cuáles son los métodos de pago disponibles?"

    const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
    window.open(url, "_blank")
  }

  return (
    <div className={`fixed inset-0 z-50 transition-opacity ${isCartOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
      {/* Fondo oscuro */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
      
      {/* Panel lateral */}
      <div className={`absolute right-0 top-0 h-full w-full max-w-md bg-white dark:bg-zinc-950 shadow-2xl transition-transform duration-300 ${isCartOpen ? "translate-x-0" : "translate-x-full"} flex flex-col`}>
        
        {/* Cabecera del carrito */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-zinc-800">
          <h2 className="text-xl font-black flex items-center gap-2">
            <ShoppingBag /> Mi Bolsa ({cart.length})
          </h2>
          <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <ShoppingBag size={48} className="mb-4 opacity-20" />
              <p>Tu bolsa está vacía</p>
            </div>
          ) : (
            cart.map((item, index) => (
              <div key={index} className="flex gap-4 border border-gray-100 dark:border-zinc-800 p-3 rounded-xl bg-gray-50 dark:bg-zinc-900/50">
                <div className="w-20 h-20 bg-white dark:bg-zinc-800 rounded-lg flex items-center justify-center p-2 flex-shrink-0">
                  <img src={item.imagen} alt={item.nombre} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm leading-tight line-clamp-1">{item.nombre}</h3>
                    <p className="text-xs text-gray-500 mt-1">Talla: <span className="font-bold">{item.talla}</span></p>
                    <p className="text-[10px] text-gray-400">Cod: {item.codigo}</p>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <p className="font-black text-sm">S/ {Number(item.precio).toFixed(2)}</p>
                    <button onClick={() => removeFromCart(index)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-md transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Resumen y Botón de WhatsApp */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-500 font-bold">Total estimado</span>
              <span className="text-2xl font-black">S/ {total.toFixed(2)}</span>
            </div>
            <button 
              onClick={handleWhatsApp}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-transform hover:scale-[1.02] shadow-xl shadow-green-600/20"
            >
              <MessageCircle size={22} />
              COMPRAR POR WHATSAPP
            </button>
          </div>
        )}
      </div>
    </div>
  )
}