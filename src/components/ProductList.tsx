"use client"

import { useState } from "react"
import Link from "next/link"

export interface Producto {
  id: string | number;
  es_nuevo?: boolean;
  imagenes?: string[];
  nombre: string;
  marca: string;
  precio: number;
  descripcion?: string;
  tallas?: string[];
  material?: string;
  genero?: string;
  ajuste?: string;
  estilo?: string;
}

// Recibimos los productos reales mediante props
export default function ProductList({ productosReales = [] }: { productosReales: Producto[] }) {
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

      {/* Validamos si hay zapatillas guardadas en la BD */}
      {productosReales.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-gray-200 dark:border-zinc-800">
          <p className="text-gray-500 font-medium">No hay zapatillas registradas todavía.</p>
          <p className="text-xs text-gray-400 mt-1">Sube tu primer modelo desde el Panel de Administración.</p>
        </div>
      ) : (
        /* Cuadrícula de Zapatillas (2 columnas en móvil, 4 en PC) */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {productosReales.map(product => (
            <Link href={`/producto/${product.id}`} key={product.id} className="group cursor-pointer block">
              
              {/* Contenedor de la foto de la zapatilla */}
              <div className="relative aspect-square bg-[#f6f6f6] dark:bg-zinc-900 rounded-xl overflow-hidden mb-3">
                {/* Etiqueta de "Nuevo" usando la columna de Supabase */}
                {product.es_nuevo && (
                  <span className="absolute top-2 left-2 bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold px-2 py-1 rounded-sm z-10">
                    NUEVO
                  </span>
                )}
                
                {/* Imagen real desde Supabase Storage */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={product.imagenes && product.imagenes.length > 0 ? product.imagenes[0] : "/placeholder.png"} 
                  alt={product.nombre}
                  className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Información del precio y modelo en español */}
              <div>
                <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">
                  {product.marca}
                </p>
                <h3 className="text-sm md:text-base font-bold text-black dark:text-white leading-tight mt-1 mb-1 line-clamp-1">
                  {product.nombre}
                </h3>
                <div className="flex items-center gap-2">
                  <p className="text-sm md:text-base font-black">
                    S/ {Number(product.precio).toFixed(2)}
                  </p>
                </div>
              </div>
              
            </Link>
          ))}
        </div>
      )}

    </div>
  )
}