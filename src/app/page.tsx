"use client"

import { useEffect, useState } from "react"
import HeroCarousel from "@/components/HeroCarousel"
import ProductList, { Producto } from "@/components/ProductList"
import { createClient } from "@/utils/supabase/client"

export default function Home() {
  const [productos, setProductos] = useState<Producto[]>([])
  const [cargando, setCargando] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function obtenerProductos() {
      try {
        const { data, error } = await supabase.from('products').select('*')
        if (error) throw error
        if (data) setProductos(data)
      } catch (error) {
        console.error("Error al cargar productos:", error)
      } finally {
        setCargando(false)
      }
    }

    obtenerProductos()
  }, [])

  return (
    <div className="w-full pb-20">
      {/* Carrusel de Anuncios */}
      <HeroCarousel />
      
      {/* Catálogo de Productos con los datos reales */}
      {cargando ? (
        <div className="text-center py-20 text-gray-400 font-medium">Cargando catálogo...</div>
      ) : (
        <ProductList productosReales={productos} />
      )}
    </div>
  )
}