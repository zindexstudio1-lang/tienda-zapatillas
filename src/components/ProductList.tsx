"use client"

import { useState } from "react"
import Link from "next/link"
import { MapPin, SlidersHorizontal, ChevronDown, Heart, ShoppingCart, Star } from "lucide-react"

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
  tipo?: string;
  disciplina?: string;
  llega_manana?: boolean | string;
  retira_hoy?: boolean | string;
}

export default function ProductList({ productosReales = [] }: { productosReales: Producto[] }) {
  // ESTADOS DE LOS FILTROS
  const [marcaActiva, setMarcaActiva] = useState<string>("Todas")
  const [tallaFiltro, setTallaFiltro] = useState<string>("")
  const [tipoFiltro, setTipoFiltro] = useState<string>("")
  const [soloRetiraHoy, setSoloRetiraHoy] = useState(false)
  const [soloLlegaManana, setSoloLlegaManana] = useState(false)

  const marcas = ["Todas", "Nike", "Adidas", "Puma", "Jordan", "New Balance"]

  // LÓGICA DE FILTRADO MÚLTIPLE
  let productosFiltrados = productosReales;

  if (marcaActiva !== "Todas") {
    productosFiltrados = productosFiltrados.filter(p => p.marca.toLowerCase() === marcaActiva.toLowerCase())
  }
  if (tallaFiltro !== "") {
    productosFiltrados = productosFiltrados.filter(p => p.tallas?.includes(tallaFiltro))
  }
  if (tipoFiltro !== "") {
    productosFiltrados = productosFiltrados.filter(p => p.tipo === tipoFiltro)
  }
  if (soloRetiraHoy) {
    // Validación estricta para evitar que lea "false" (string) como verdadero
    productosFiltrados = productosFiltrados.filter(p => p.retira_hoy === true || p.retira_hoy === "true")
  }
  if (soloLlegaManana) {
    productosFiltrados = productosFiltrados.filter(p => p.llega_manana === true || p.llega_manana === "true")
  }

  // Contar cuántos filtros activos hay
  const filtrosActivos = (tallaFiltro ? 1 : 0) + (tipoFiltro ? 1 : 0) + (soloRetiraHoy ? 1 : 0) + (soloLlegaManana ? 1 : 0)

  return (
    <div className="bg-white dark:bg-zinc-950 min-h-screen pb-20 font-sans text-black dark:text-white transition-colors">
      
      {/* Ubicación de Entrega */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-zinc-800 text-sm font-medium text-gray-700 dark:text-gray-300">
        <MapPin size={16} className="text-gray-400 dark:text-gray-500" />
        Entrega en San Martín de Porres
      </div>

      {/* Carrusel de Marcas (Filtro visual) */}
      <div className="px-4 py-6 border-b border-gray-100 dark:border-zinc-800">
        <div className="flex overflow-x-auto gap-4 pb-2 snap-x" style={{ scrollbarWidth: 'none' }}>
          {marcas.map(marca => (
            <button
              key={marca}
              onClick={() => setMarcaActiva(marca)}
              className="flex flex-col items-center gap-2 min-w-[72px] snap-center group"
            >
              <div className={`w-16 h-16 rounded-full flex items-center justify-center border transition-all ${
                marcaActiva === marca 
                  ? 'border-black dark:border-white border-2 shadow-sm bg-gray-50 dark:bg-zinc-800' 
                  : 'border-gray-200 dark:border-zinc-800 group-hover:border-gray-400 dark:group-hover:border-gray-600 bg-white dark:bg-zinc-900'
              }`}>
                <span className="font-black text-xs uppercase tracking-tighter">
                  {marca === "Todas" ? "ALL" : marca.slice(0, 4)}
                </span>
              </div>
              <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{marca}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Título y Filtros Interactivos */}
      <div className="px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Catálogo</h2>
          <span className="text-sm text-gray-500 font-medium">Resultados ({productosFiltrados.length})</span>
        </div>
        
        {/* FILA 1: FILTROS PRINCIPALES */}
        <div className="flex overflow-x-auto gap-2 pb-2" style={{ scrollbarWidth: 'none' }}>
          <button className={`flex items-center gap-2 border rounded-lg px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${
            filtrosActivos > 0 
            ? "border-black bg-black text-white dark:bg-white dark:text-black dark:border-white" 
            : "border-gray-400 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          }`}>
            <SlidersHorizontal size={14} /> ({filtrosActivos})
          </button>
          
          <div className="relative">
            <select 
              value={tallaFiltro}
              onChange={(e) => setTallaFiltro(e.target.value)}
              className={`appearance-none flex items-center gap-1 border rounded-lg pl-3 pr-8 py-1.5 text-sm font-bold whitespace-nowrap outline-none cursor-pointer transition-colors ${
                tallaFiltro 
                ? "border-black bg-gray-100 text-black dark:bg-zinc-800 dark:border-white dark:text-white" 
                : "border-gray-400 dark:border-zinc-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-zinc-900"
              }`}
            >
              <option value="">Talla</option>
              {["36", "37", "38", "39", "40", "41", "42", "43", "44"].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={tipoFiltro}
              onChange={(e) => setTipoFiltro(e.target.value)}
              className={`appearance-none flex items-center gap-1 border rounded-lg pl-3 pr-8 py-1.5 text-sm font-bold whitespace-nowrap outline-none cursor-pointer transition-colors ${
                tipoFiltro 
                ? "border-black bg-gray-100 text-black dark:bg-zinc-800 dark:border-white dark:text-white" 
                : "border-gray-400 dark:border-zinc-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-zinc-900"
              }`}
            >
              <option value="">Tipo</option>
              <option value="Zapatilla">Zapatilla</option>
              <option value="Ropa">Ropa</option>
              <option value="Accesorio">Accesorio</option>
            </select>
            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>
        
        {/* FILA 2: FILTROS DE ENVÍO RÁPIDO */}
        <div className="flex overflow-x-auto gap-2 mt-2 pb-2" style={{ scrollbarWidth: 'none' }}>
          <button 
            onClick={() => setSoloRetiraHoy(!soloRetiraHoy)}
            className={`border rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap flex items-center gap-1 transition-colors ${
              soloRetiraHoy 
                ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 dark:border-green-600" 
                : "border-gray-400 dark:border-zinc-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-zinc-900"
            }`}
          >
            <span className="text-yellow-500">⚡</span> Retira hoy
          </button>
          
          <button 
            onClick={() => setSoloLlegaManana(!soloLlegaManana)}
            className={`border rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
              soloLlegaManana 
                ? "border-green-600 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 dark:border-green-600" 
                : "border-gray-400 dark:border-zinc-700 text-gray-700 dark:text-gray-300 bg-white dark:bg-zinc-900"
            }`}
          >
            Llega mañana
          </button>
        </div>
      </div>

      {productosReales.length === 0 ? (
        <div className="text-center py-20 px-4">
          <div className="bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-gray-200 dark:border-zinc-800 p-8">
            <p className="text-gray-500 dark:text-gray-400 font-medium">No hay zapatillas registradas todavía.</p>
            <p className="text-xs text-gray-400 mt-1">Sube tu primer modelo desde el Panel de Administración.</p>
          </div>
        </div>
      ) : productosFiltrados.length === 0 ? (
        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
          <p className="font-bold text-lg mb-2">¡Oops!</p>
          <p className="text-sm">No encontramos productos con esos filtros.</p>
          <button 
            onClick={() => {
              setMarcaActiva("Todas");
              setTallaFiltro("");
              setTipoFiltro("");
              setSoloLlegaManana(false);
              setSoloRetiraHoy(false);
            }}
            className="mt-4 px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg text-sm font-bold"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="px-2 md:px-4 max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
            {productosFiltrados.map(product => (
              <div key={product.id} className="border border-gray-200 dark:border-zinc-800 rounded-md bg-white dark:bg-zinc-900 overflow-hidden flex flex-col relative group transition-colors">
                
                {/* Icono de Favoritos (Fuera del Link para que no interfiera) */}
                <button className="absolute top-2 right-2 z-20 p-1 bg-transparent rounded-full">
                  <Heart size={20} className="text-gray-400 hover:text-red-500 transition-colors" />
                </button>

                {/* Todo el contenido envuelto en el Link para que sea 100% clickeable */}
                <Link href={`/producto/${product.id}`} className="flex-1 flex flex-col w-full h-full">
                  
                  <div className="aspect-square p-4 bg-[#f6f6f6] dark:bg-zinc-800 flex items-center justify-center relative">
                    <img 
                      src={product.imagenes?.[0] || "/placeholder.png"} 
                      alt={product.nombre}
                      className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-2 right-2 flex gap-1">
                      <span className="w-3 h-1.5 bg-gray-800 dark:bg-gray-200 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-600 rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 dark:bg-gray-600 rounded-full"></span>
                    </div>
                  </div>

                  <div className="p-3 flex flex-col flex-1 border-t border-gray-100 dark:border-zinc-800">
                    <p className="text-[10px] md:text-xs font-medium text-gray-500 uppercase tracking-wide">{product.marca}</p>
                    <h3 className="text-xs md:text-sm font-normal leading-tight mt-1 line-clamp-2 h-8 md:h-10">{product.nombre}</h3>
                    <p className="text-[10px] md:text-xs text-gray-500 mt-1">Por <span className="font-bold uppercase">Z-Index Studio</span></p>
                    
                    <div className="mt-2 mb-2">
                      <p className="text-base md:text-lg font-black">S/ {Number(product.precio).toFixed(2)}</p>
                    </div>

                    <div className="mt-auto space-y-2">
                      <div className="flex flex-col gap-1 items-start">
                        {/* VALIDACIÓN ESTRICTA DE BOOLEANOS PARA LAS ETIQUETAS */}
                        {(product.llega_manana === true || product.llega_manana === "true") && (
                          <span className="text-[9px] md:text-[10px] font-bold text-green-700 dark:text-green-400 bg-white dark:bg-transparent border border-green-700 dark:border-green-400 px-1.5 py-0.5 rounded-sm">Llega mañana</span>
                        )}
                        {(product.retira_hoy === true || product.retira_hoy === "true") && (
                          <span className="text-[9px] md:text-[10px] font-bold text-green-700 dark:text-green-400 bg-white dark:bg-transparent border border-green-700 dark:border-green-400 px-1.5 py-0.5 rounded-sm">Retira hoy</span>
                        )}
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} size={10} className="fill-yellow-400 text-yellow-400" />
                        ))}
                        <span className="text-[10px] text-gray-400 ml-1">(24)</span>
                      </div>
                    </div>
                  </div>

                  {/* Botón Agregar (Convertido a div para que todo el enlace sea clickeable) */}
                  <div className="p-3 pt-0 mt-auto">
                    <div className="w-full bg-[#39424c] dark:bg-zinc-800 hover:bg-[#2c333a] dark:hover:bg-zinc-700 text-white font-bold text-sm py-2 rounded-full flex items-center justify-center gap-2 transition-colors">
                      Agregar <ShoppingCart size={16} />
                    </div>
                  </div>

                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}