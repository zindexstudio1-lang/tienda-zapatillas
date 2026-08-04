"use client"

import { useState } from "react"
import { products } from "@/data/products"
import Link from "next/link"

export default function ProductList() {
  // Estas son las categorías de prueba para los filtros
  const categories = ["Todas", "Lanzamientos", "Urbanas", "Running", "Basketball"]
  const [activeCategory, setActiveCategory] = useState("Todas")

  return (
    <div className="px-4 py-8 max-w-7xl mx-auto">
      
      {/* Sección de Título y Filtros Rápidos */}
      <div className="mb-6">
        <h2 className="text-2xl font-black uppercase tracking-tight dark:text-white mb-4">
          Lo Más Nuevo
        </h2>
        
        {/* Chips de filtro: Deslizables en celular */}
        <div className="flex overflow-x-auto gap-2 pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat 
                  ? "bg-black text-white dark:bg-white dark:text-black" 
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-zinc-800 dark:text-gray-400 dark:hover:bg-zinc-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Cuadrícula de Zapatillas (2 columnas en móvil, 4 en PC) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {products.map(product => (
          <Link href={`/producto/${product.id}`} key={product.id} className="group cursor-pointer block">
            
            {/* Contenedor de la foto de la zapatilla */}
            <div className="relative aspect-square bg-[#f6f6f6] dark:bg-zinc-900 rounded-xl overflow-hidden mb-3">
              {/* Etiqueta de "Nuevo" (Renderizado condicional) */}
              {product.isNew && (
                <span className="absolute top-2 left-2 bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold px-2 py-1 rounded-sm z-10">
                  NUEVO
                </span>
              )}
              
              {/* Imagen: Con efecto de zoom suave al pasar el mouse en PC */}
              <img 
                src={product.images[0]} 
                alt={product.name}
                // mix-blend-multiply hace que el fondo blanco de las fotos se fusione con el gris del contenedor
                className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Información del precio y modelo */}
            <div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">
                {product.brand}
              </p>
              <h3 className="text-sm md:text-base font-bold text-black dark:text-white leading-tight mt-1 mb-1 line-clamp-1">
                {product.name}
              </h3>
              <div className="flex items-center gap-2">
                <p className="text-sm md:text-base font-black">
                  S/ {product.price.toFixed(2)}
                </p>
                {/* Precio original tachado si hay descuento */}
                {product.originalPrice && (
                  <p className="text-xs text-gray-400 line-through">
                    S/ {product.originalPrice.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
            
          </Link>
        ))}
      </div>

    </div>
  )
}