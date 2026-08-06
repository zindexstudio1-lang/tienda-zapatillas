/* eslint-disable @next/next/no-img-element */
"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { Producto } from "@/components/ProductList"
import { 
  ChevronLeft, ShoppingBag, Check, ChevronDown, 
  MapPin, Store, Truck, Package 
} from "lucide-react"
import { useCart } from "@/context/CartContext" // <-- Importamos el cerebro del carrito

export default function ProductDetail() {
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()
  
  // Extraemos las funciones del carrito global
  const { addToCart, setIsCartOpen } = useCart()

  const [product, setProduct] = useState<Producto | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [mainImage, setMainImage] = useState<string>("")
  const [isAdded, setIsAdded] = useState(false)
  const [openAccordion, setOpenAccordion] = useState<string | null>("info")

  useEffect(() => {
    async function fetchProductData() {
      if (!id) return
      setLoading(true)

      try {
        const { data: currentProduct, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single()

        if (error || !currentProduct) {
          setProduct(null)
        } else {
          setProduct(currentProduct)
          setMainImage(currentProduct.imagenes?.[0] || "")

          const { data: others } = await supabase
            .from('products')
            .select('*')
            .neq('id', id)
            .limit(6)
          
          if (others) setRelatedProducts(others)
        }
      } catch (err) {
        console.error("Error al cargar detalles:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchProductData()
  }, [id])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh]">
        <p className="text-gray-400 font-bold animate-pulse text-lg">Cargando producto...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h2 className="text-2xl font-black mb-4">Producto no encontrado</h2>
        <Link href="/" className="px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-full font-bold">
          Volver a la tienda
        </Link>
      </div>
    )
  }

  // AHORA SÍ GUARDAMOS EN EL CARRITO REAL
  const handleAddToCart = () => {
    if (!selectedSize || !product) return
    
    addToCart({
      id: String(product.id),
      nombre: product.nombre,
      precio: product.precio,
      marca: product.marca,
      talla: selectedSize,
      imagen: product.imagenes?.[0] || "/placeholder.png",
      codigo: `Z-INDEX-${String(product.id).slice(0, 6).toUpperCase()}`
    })

    setIsAdded(true)
    setTimeout(() => {
      setIsAdded(false)
      setIsCartOpen(true) // Abrimos el carrito lateral automáticamente
    }, 1000)
  }

  const toggleAccordion = (section: string) => {
    setOpenAccordion(openAccordion === section ? null : section)
  }

  // Variable de los acordeones para no repetir código
  const AcordeonesInfo = (
    <>
      <div className="border border-gray-200 dark:border-zinc-800 rounded-xl mb-4 overflow-hidden">
        <button onClick={() => toggleAccordion('info')} className="w-full flex justify-between items-center p-4 bg-gray-50 dark:bg-zinc-900 font-bold">
          Información adicional
          <ChevronDown className={`transition-transform ${openAccordion === 'info' ? 'rotate-180' : ''}`} size={20} />
        </button>
        {openAccordion === 'info' && (
          <div className="p-4 text-sm text-gray-600 dark:text-gray-400 space-y-3">
            <p>{product.descripcion || `Revive el estilo icónico con las zapatillas ${product.nombre}. Un clásico reinventado para quien busca comodidad en su día a día.`}</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Exterior premium que ofrece durabilidad.</li>
              <li>Suela de goma que proporciona tracción y agarre.</li>
              <li>Ajuste con cordones para sujeción personalizada.</li>
            </ul>
          </div>
        )}
      </div>
      
      <div className="border border-gray-200 dark:border-zinc-800 rounded-xl mb-4 overflow-hidden">
        <button onClick={() => toggleAccordion('specs')} className="w-full flex justify-between items-center p-4 bg-gray-50 dark:bg-zinc-900 font-bold">
          Especificaciones
          <ChevronDown className={`transition-transform ${openAccordion === 'specs' ? 'rotate-180' : ''}`} size={20} />
        </button>
        {openAccordion === 'specs' && (
          <div className="p-4 text-sm text-gray-600 dark:text-gray-400">
            <p>Código del producto: Z-INDEX-{`${product.id}`.slice(0, 6).toUpperCase()}</p>
            <p>Garantía: 6 meses por defectos de fábrica.</p>
          </div>
        )}
      </div>
    </>
  )

  return (
    <div className="relative w-full pb-12 min-h-screen bg-white dark:bg-black transition-colors">
      
      {/* Botón flotante móvil (Solo la flecha) */}
      <Link href="/" className="md:hidden absolute top-4 left-4 z-10 bg-white/80 dark:bg-black/80 backdrop-blur-md p-2 rounded-full shadow-sm">
        <ChevronLeft size={24} className="text-black dark:text-white" />
      </Link>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-12">
        
        {/* Breadcrumb PC */}
        <div className="hidden md:flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8">
          <Link href="/" className="hover:text-black dark:hover:text-white transition-colors">Inicio</Link>
          <span>/</span>
          <span className="text-black dark:text-white">{product.nombre}</span>
        </div>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 mb-12 md:mb-16">
          
          {/* LADO IZQUIERDO: IMÁGENES */}
          <div className="w-full lg:w-3/5 flex flex-col">
            
            {/* Galería de Imágenes */}
            <div className="flex flex-col md:flex-row gap-4 md:gap-6">
              
              {/* Miniaturas PC */}
              <div className="hidden md:flex flex-col gap-4 w-20 lg:w-24 flex-shrink-0">
                {product.imagenes?.map((img: string, index: number) => (
                  <button 
                    key={index} 
                    onClick={() => setMainImage(img)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all bg-[#f6f6f6] dark:bg-zinc-900 ${
                      mainImage === img ? "border-black dark:border-white" : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img src={img} alt={`Miniatura`} className="absolute inset-0 w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                  </button>
                ))}
              </div>

              {/* Imagen Principal PC (CORREGIDA CON INSET-0) */}
              <div className="hidden md:block flex-1 relative bg-[#f6f6f6] dark:bg-zinc-900 rounded-2xl overflow-hidden min-h-[500px]">
                <img src={mainImage} alt={product.nombre} className="absolute inset-0 w-full h-full object-contain p-8 mix-blend-multiply dark:mix-blend-normal drop-shadow-2xl transition-all duration-500" />
              </div>

              {/* Galería Móvil (CORREGIDA CON INSET-0 Y ASPECT-SQUARE ESTRICTO) */}
              <div className="md:hidden w-full mt-8 mb-2">
                <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2" style={{ scrollbarWidth: 'none' }}>
                  {product.imagenes?.map((img: string, index: number) => (
                    <div key={index} className="min-w-full flex-shrink-0 snap-center">
                      <div className="relative w-full aspect-square bg-[#f6f6f6] dark:bg-zinc-900 rounded-2xl overflow-hidden border border-gray-100 dark:border-zinc-800">
                        <img 
                          src={img} 
                          alt={`Vista ${index + 1}`} 
                          className="absolute inset-0 w-full h-full object-contain p-6 mix-blend-multiply dark:mix-blend-normal drop-shadow-md" 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Acordeones de Información en PC (Ocultos en móvil) */}
            <div className="hidden md:block w-full border-t border-gray-200 dark:border-zinc-800 pt-6 mt-8">
              {AcordeonesInfo}
            </div>

          </div>

          {/* LADO DERECHO: DETALLES, LOGÍSTICA Y COMPRA */}
          <div className="w-full lg:w-2/5 flex flex-col">
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-2">{product.marca}</p>
            <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-black dark:text-white leading-none mb-4">{product.nombre}</h1>
            <div className="flex items-center gap-3 mb-6">
              <p className="text-3xl font-black">S/ {Number(product.precio).toFixed(2)}</p>
            </div>

            {/* Tallas */}
            <div className="mb-6">
              <div className="flex justify-between items-end mb-4">
                <h3 className="text-sm font-bold uppercase">Selecciona tu talla</h3>
                <span className="text-xs text-gray-500 underline cursor-pointer hover:text-black dark:hover:text-white">Guía de tallas</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-3">
                {product.tallas?.map((size: string) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 rounded-lg border text-sm font-bold transition-all ${
                      selectedSize === size ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black scale-[1.02]" : "border-gray-200 dark:border-zinc-800 hover:border-black"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Botón de Comprar */}
            <div className="w-full mb-8 mt-2">
              <button 
                onClick={handleAddToCart}
                disabled={!selectedSize || isAdded}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl font-black uppercase tracking-wide transition-all duration-300 ${
                  isAdded ? "bg-green-600 text-white" : selectedSize ? "bg-[#333333] text-white hover:bg-black" : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                {isAdded ? <><Check size={22} className="animate-bounce" /> Agregado</> : <><ShoppingBag size={20} /> {selectedSize ? "Agregar a la bolsa" : "Selecciona una talla"}</>}
              </button>
            </div>

            {/* Detalles Rápidos */}
            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300 mb-8 py-6 border-y border-gray-200 dark:border-zinc-800">
              <div className="flex gap-2 items-center"><span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white"></span> <b>Material:</b> {product.material || "Estándar"}</div>
              <div className="flex gap-2 items-center"><span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white"></span> <b>Género:</b> {product.genero || "Unisex"}</div>
              <div className="flex gap-2 items-center"><span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white"></span> <b>Ajuste:</b> {product.ajuste || "Cordones"}</div>
              <div className="flex gap-2 items-center"><span className="w-1.5 h-1.5 rounded-full bg-black dark:bg-white"></span> <b>Estilo:</b> {product.estilo || "Urbano"}</div>
            </div>

            {/* Logística y Entrega */}
            <div className="flex flex-col gap-4 text-sm mb-8">
              <div className="flex items-center gap-2 font-bold mb-2">
                <MapPin size={18} />
                Entrega en <span className="underline cursor-pointer">Lima Metropolitana</span>
              </div>
              
              <div className="flex items-center justify-between border border-gray-200 dark:border-zinc-800 p-3 rounded-lg">
                <div className="flex items-center gap-3">
                  <Store size={20} className="text-gray-500" />
                  <span className="font-medium">Stock en tienda</span>
                </div>
              </div>

              <div className="flex items-center justify-between border border-gray-200 dark:border-zinc-800 p-3 rounded-lg">
                <div className="flex items-center gap-3">
                  <Truck size={20} className="text-gray-500" />
                  <span className="font-medium">Despacho a domicilio</span>
                </div>
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Llega mañana</span>
              </div>

              <div className="flex items-center justify-between border border-gray-200 dark:border-zinc-800 p-3 rounded-lg">
                <div className="flex items-center gap-3">
                  <Package size={20} className="text-gray-500" />
                  <span className="font-medium">Retira tu compra</span>
                </div>
                <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Retira hoy</span>
              </div>
            </div>

            {/* Acordeones de Información en Móvil (Visibles en Móvil abajo de todo) */}
            <div className="block md:hidden w-full border-t border-gray-200 dark:border-zinc-800 pt-6">
              {AcordeonesInfo}
            </div>
            
          </div>
        </div>

        {/* SECCIÓN BOTTOM: PRODUCTOS RELACIONADOS */}
        {relatedProducts.length > 0 && (
          <div className="w-full border-t border-gray-200 dark:border-zinc-800 pt-10 pb-8">
            <h2 className="text-xl md:text-2xl font-black mb-6">Varias personas después miran</h2>
            <div className="flex overflow-x-auto gap-4 md:gap-6 pb-4 snap-x snap-mandatory" style={{ scrollbarWidth: 'none' }}>
              {relatedProducts.map((item) => (
                <Link href={`/producto/${item.id}`} key={item.id} className="w-[160px] md:w-[220px] flex-none snap-start group cursor-pointer">
                  
                  <div className="relative aspect-square bg-[#f6f6f6] dark:bg-zinc-900 rounded-xl overflow-hidden mb-3 border border-gray-100 dark:border-zinc-800">
                    <img 
                      src={item.imagenes?.[0]} 
                      alt={item.nombre}
                      className="absolute inset-0 w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <p className="text-[10px] md:text-xs font-bold text-gray-500 uppercase">{item.marca}</p>
                  <h3 className="text-xs md:text-sm font-bold text-black dark:text-white leading-tight mt-1 line-clamp-2 h-8 md:h-auto md:line-clamp-1">{item.nombre}</h3>
                  <p className="text-sm md:text-base font-black mt-1">S/ {Number(item.precio).toFixed(2)}</p>
                  
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}