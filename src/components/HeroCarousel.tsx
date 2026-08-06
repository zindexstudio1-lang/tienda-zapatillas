"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

export default function HeroCarousel() {
  const banners = [
    {
      id: 1,
      imageDesktop: "/banners/pcnike.png",      
      imageMobile: "/banners/mobilenike.png",  
      alt: "Nike Air Force 1 - Clásico Imbatible",
    },
    {
      id: 2,
      imageDesktop: "/banners/anunciojordan.png",      
      imageMobile: "/banners/anunciojordanM.png",  
      alt: "Air Jordan 1 - Estilo y Prestación",
    }
  ]

  const [currentIndex, setCurrentIndex] = useState(0)

  // 1. Efecto para que pase solo cada 5 segundos (5000 milisegundos)
  useEffect(() => {
    const timer = setInterval(() => {
      siguienteSlide()
    }, 5000)

    // Limpiamos el temporizador si el componente se desmonta
    return () => clearInterval(timer)
  }, [currentIndex]) // Se reinicia el conteo si el usuario cambia de slide manualmente

  // Funciones para las flechas
  const slideAnterior = () => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))
  }

  const siguienteSlide = () => {
    setCurrentIndex((prev) => (prev === 1 ? 0 : prev + 1)) // Si usas más de 2 banners, cambia ese 1 por (banners.length - 1)
  }

  return (
    <div className="relative w-full bg-[#f6f6f6] dark:bg-zinc-900 border-b dark:border-zinc-800 overflow-hidden group">
      
      {/* Contenedor deslizante */}
      <div 
        className="flex transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {banners.map((banner) => (
          <div 
            key={banner.id} 
            className="min-w-full flex-shrink-0 relative aspect-square md:aspect-video w-full"
          >
            {/* IMAGEN PARA CELULAR */}
            <img 
              src={banner.imageMobile} 
              alt={banner.alt}
              className="block md:hidden w-full h-full object-cover"
            />

            {/* IMAGEN PARA PC */}
            <img 
              src={banner.imageDesktop} 
              alt={banner.alt}
              className="hidden md:block w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Flecha Izquierda */}
      <button 
        onClick={slideAnterior}
        className="absolute left-2 md:left-6 top-1/2 -translate-y-1/2 bg-white/80 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-black dark:text-white p-2 rounded-full shadow-lg opacity-80 hover:opacity-100 transition-all z-10"
      >
        <ChevronLeft size={24} />
      </button>

      {/* Flecha Derecha */}
      <button 
        onClick={siguienteSlide}
        className="absolute right-2 md:right-6 top-1/2 -translate-y-1/2 bg-white/80 dark:bg-black/80 hover:bg-white dark:hover:bg-black text-black dark:text-white p-2 rounded-full shadow-lg opacity-80 hover:opacity-100 transition-all z-10"
      >
        <ChevronRight size={24} />
      </button>

      {/* Indicadores (Los puntitos de abajo) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {banners.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`transition-all duration-300 rounded-full ${
              currentIndex === index 
                ? "w-6 h-2 bg-black dark:bg-white" 
                : "w-2 h-2 bg-gray-400 dark:bg-gray-600 hover:bg-gray-600 dark:hover:bg-gray-400"
            }`}
          />
        ))}
      </div>

    </div>
  )
}