"use client"

export default function HeroCarousel() {
  const banners = [
    {
      id: 1,
      imageDesktop: "/banners/pcnike.png",      
      imageMobile: "/banners/mobilenike.png",  
      alt: "Nike Air Force 1 - Clásico Imbatible",
    }
  ]

  return (
    <div className="relative w-full bg-[#f6f6f6] dark:bg-zinc-900 border-b dark:border-zinc-800">
      <div 
        className="flex overflow-x-auto snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {banners.map((banner) => (
          <div 
            key={banner.id} 
            // ¡Aquí está la magia! 
            // aspect-square = 1:1 (Celular) | aspect-video = 16:9 (PC)
            className="min-w-full flex-shrink-0 snap-center relative aspect-square md:aspect-video w-full"
          >
            {/* 1. IMAGEN PARA CELULAR */}
            <img 
              src={banner.imageMobile} 
              alt={banner.alt}
              className="block md:hidden w-full h-full object-cover"
            />

            {/* 2. IMAGEN PARA PC */}
            <img 
              src={banner.imageDesktop} 
              alt={banner.alt}
              className="hidden md:block w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )
}