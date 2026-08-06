"use client"

import { useState, useEffect, useRef } from "react"
import { LogOut, PackagePlus, LayoutDashboard, Sun, Moon, UploadCloud, Trash2, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { useTheme } from "next-themes"
import { Toaster, toast } from "react-hot-toast"

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("resumen") // Cambiado a resumen por defecto

  // ESTADOS DEL FORMULARIO
  const [nombre, setNombre] = useState("")
  const [marca, setMarca] = useState("")
  const [precio, setPrecio] = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [material, setMaterial] = useState("")
  const [genero, setGenero] = useState("Unisex")
  const [ajuste, setAjuste] = useState("Cordones")
  const [estilo, setEstilo] = useState("Urbano")
  const [tallasSeleccionadas, setTallasSeleccionadas] = useState<string[]>([])
  const todasLasTallas = ["36", "37", "38", "39", "40", "41", "42", "43", "44"]
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [archivosImagenes, setArchivosImagenes] = useState<File[]>([])
  const [previsualizaciones, setPrevisualizaciones] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  // NUEVOS ESTADOS PARA FILTROS
  const [tipo, setTipo] = useState("Zapatilla")
  const [disciplina, setDisciplina] = useState("Urbano")
  const [llegaManana, setLlegaManana] = useState(true)
  const [retiraHoy, setRetiraHoy] = useState(true)

  // ESTADOS DE LA TABLA DE GESTIÓN
  const [totalProductos, setTotalProductos] = useState(0)
  // eslint-disable-next-line
  const [listaProductos, setListaProductos] = useState<any[]>([])
  const [cargandoLista, setCargandoLista] = useState(false)

  // OBTENER PRODUCTOS PARA LA TABLA
  const obtenerProductosBD = async () => {
    setCargandoLista(true)
    try {
      const { data, count, error } = await supabase
        .from('products')
        .select('*', { count: 'exact' })
        .order('creado_en', { ascending: false }) // Trae los más nuevos primero

      if (error) throw error
      if (data) setListaProductos(data)
      if (count !== null) setTotalProductos(count)
    } catch (error) {
      console.error("Error al cargar productos", error)
      toast.error("Error al cargar la tabla")
    } finally {
      setCargandoLista(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true)
    if (activeTab === "resumen") {
      obtenerProductosBD()
    }
  }, [activeTab])

  // ELIMINAR PRODUCTO (MODAL MODERNO)
  const handleEliminarProducto = (id: string, nombre: string) => {
    toast.custom((t) => (
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
        <h3 className="font-black text-lg mb-2 text-black dark:text-white">¿Eliminar producto?</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Estás a punto de borrar permanentemente la zapatilla <b>&quot;{nombre}&quot;</b>. Esta acción no se puede deshacer.
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-4 py-2 rounded-xl font-bold text-sm bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id) // Cerramos el modal primero
              
              // Empezamos la lógica de borrado
              const toastId = toast.loading("Eliminando producto...", {
                style: { background: resolvedTheme === 'dark' ? '#27272a' : '#fff', color: resolvedTheme === 'dark' ? '#fff' : '#000' }
              })

              try {
                const { error } = await supabase.from('products').delete().eq('id', id)
                if (error) throw error

                toast.success("Producto eliminado", { id: toastId, style: { background: '#10b981', color: '#fff' } })
                setListaProductos(prev => prev.filter(p => p.id !== id))
                setTotalProductos(prev => prev - 1)
              } catch (err: unknown) {
                const error = err as Error;
                toast.error(error.message || "Error al eliminar", { id: toastId, style: { background: '#ef4444', color: '#fff' } })
              }
            }}
            className="px-4 py-2 rounded-xl font-bold text-sm bg-red-500 text-white hover:bg-red-600 transition-colors shadow-sm"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    ), { duration: Infinity, position: "top-center" })
  }

  const handleCambioImagenes = (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = Array.from(e.target.files || [])
    if (archivos.length === 0) return

    if (archivosImagenes.length + archivos.length > 5) {
      toast.error("Solo puedes subir un máximo de 5 imágenes.", {
        style: { background: resolvedTheme === 'dark' ? '#333' : '#fff', color: resolvedTheme === 'dark' ? '#fff' : '#000' }
      })
      return
    }

    setArchivosImagenes(prev => [...prev, ...archivos])
    const nuevasPreviews = archivos.map(archivo => URL.createObjectURL(archivo))
    setPrevisualizaciones(prev => [...prev, ...nuevasPreviews])
  }

  const eliminarImagen = (indexAEliminar: number) => {
    setArchivosImagenes(prev => prev.filter((_, index) => index !== indexAEliminar))
    setPrevisualizaciones(prev => {
      URL.revokeObjectURL(prev[indexAEliminar])
      return prev.filter((_, index) => index !== indexAEliminar)
    })
  }

  const toggleTalla = (talla: string) => {
    setTallasSeleccionadas(prev => prev.includes(talla) ? prev.filter(t => t !== talla) : [...prev, talla])
  }

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (archivosImagenes.length === 0) {
      toast.error("Debes subir al menos una imagen.", { style: { background: resolvedTheme === 'dark' ? '#333' : '#fff', color: resolvedTheme === 'dark' ? '#fff' : '#000' } })
      return
    }

    if (tallasSeleccionadas.length === 0) {
      toast.error("Selecciona al menos una talla.", { style: { background: resolvedTheme === 'dark' ? '#333' : '#fff', color: resolvedTheme === 'dark' ? '#fff' : '#000' } })
      return
    }

    setEnviando(true)
    const toastCarga = toast.loading("Subiendo producto a la nube...", {
      style: { background: resolvedTheme === 'dark' ? '#27272a' : '#fff', color: resolvedTheme === 'dark' ? '#fff' : '#000' }
    })

    try {
      const urlsImagenes = []
      for (const archivo of archivosImagenes) {
        const extension = archivo.name.split('.').pop()
        const nombreArchivo = `${Date.now()}-${Math.random().toString(36).substring(2)}.${extension}`
        const rutaArchivo = `public/${nombreArchivo}`

        const { error: errorSubida } = await supabase.storage.from('zapatillas-imagenes').upload(rutaArchivo, archivo)
        if (errorSubida) throw new Error("Error al subir imagen: " + errorSubida.message)

        const { data: datosUrl } = supabase.storage.from('zapatillas-imagenes').getPublicUrl(rutaArchivo)
        urlsImagenes.push(datosUrl.publicUrl)
      }

      const { error: errorInsercion } = await supabase.from('products').insert([{
        nombre,
        marca,
        precio: parseFloat(precio),
        tipo,
        disciplina,
        llega_manana: llegaManana,
        retira_hoy: retiraHoy,
        descripcion,
        material,
        genero,
        ajuste,
        estilo,
        tallas: tallasSeleccionadas,
        imagenes: urlsImagenes,
        es_nuevo: true
      }])

      if (errorInsercion) throw new Error("Error BD: " + errorInsercion.message)

      toast.success("¡Zapatilla guardada con éxito!", { 
        id: toastCarga,
        style: { background: '#10b981', color: '#fff' }
      })

      setNombre(""); setMarca(""); setPrecio(""); setDescripcion(""); setMaterial("")
      setGenero("Unisex"); setAjuste("Cordones"); setEstilo("Urbano")
      setTipo("Zapatilla"); setDisciplina("Urbano"); setLlegaManana(true); setRetiraHoy(true)
      setTallasSeleccionadas([]); setArchivosImagenes([]); setPrevisualizaciones([])
      setActiveTab("resumen")

    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error.message || "Error inesperado", { id: toastCarga, style: { background: '#ef4444', color: '#fff' } })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] dark:bg-zinc-950 text-black dark:text-white flex flex-col md:flex-row">
      
      <Toaster position="bottom-right" reverseOrder={false} />

      {/* ASIDE RESPONSIVO */}
      <aside className="w-full md:w-64 bg-white dark:bg-zinc-900 border-b md:border-b-0 md:border-r border-gray-200 dark:border-zinc-800 flex flex-col justify-between flex-shrink-0 md:sticky md:top-0 md:h-screen z-50">
        <div>
            <div className="p-4 md:p-6 border-b border-gray-100 dark:border-zinc-800 flex justify-between items-center">
              <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">Z-Index</h2>
                  <p className="text-xs text-gray-500 font-medium">Admin Panel</p>
              </div>
              <div className="flex items-center gap-2">
                {mounted && (
                  <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors">
                    {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
                )}
                <button onClick={handleCerrarSesion} className="md:hidden p-2 text-red-500 rounded-lg bg-red-50 dark:bg-red-500/10 hover:bg-red-100">
                  <LogOut size={18} />
                </button>
              </div>
            </div>

            <nav className="flex md:flex-col overflow-x-auto px-4 py-3 md:py-4 gap-2 border-b border-gray-100 dark:border-zinc-800 md:border-none" style={{ scrollbarWidth: 'none' }}>
              <button onClick={() => setActiveTab("resumen")} className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 md:py-3 rounded-xl font-bold text-sm transition-colors ${activeTab === "resumen" ? "bg-black text-white dark:bg-white dark:text-black shadow-md" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800"}`}>
                <LayoutDashboard size={18} /> Resumen
              </button>
              <button onClick={() => setActiveTab("nuevo")} className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 md:py-3 rounded-xl font-bold text-sm transition-colors ${activeTab === "nuevo" ? "bg-black text-white dark:bg-white dark:text-black shadow-md" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800"}`}>
                <PackagePlus size={18} /> Nuevo Producto
              </button>
            </nav>
        </div>

        <div className="hidden md:block p-4 border-t border-gray-100 dark:border-zinc-800">
            <button onClick={handleCerrarSesion} className="w-full flex items-center justify-center gap-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 px-4 py-3 rounded-xl font-bold text-sm transition-colors">
              <LogOut size={18} /> Cerrar Sesión
            </button>
        </div>
      </aside>

      {/* MAIN RESPONSIVO */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto h-auto md:h-screen">
        
        {/* PESTAÑA RESUMEN CON TABLA DE GESTIÓN */}
        {activeTab === "resumen" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto md:mx-0 pt-2 md:pt-0 pb-20">
                <h1 className="text-2xl md:text-3xl font-black mb-2">Panel de Control</h1>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mb-8">Bienvenido al sistema. Aquí gestionarás tu catálogo de zapatillas.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm flex flex-col items-center sm:items-start">
                    <p className="text-sm text-gray-500 font-medium mb-1">Total Productos</p>
                    <p className="text-4xl font-black">{totalProductos}</p>
                  </div>
                </div>

                {/* TABLA DE PRODUCTOS */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                   <div className="p-4 md:p-6 border-b border-gray-100 dark:border-zinc-800 flex justify-between items-center bg-gray-50/50 dark:bg-zinc-900/50">
                     <h3 className="font-bold text-lg">Inventario Actual</h3>
                     <button onClick={obtenerProductosBD} className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-black dark:hover:text-white transition-colors">
                       <RefreshCw size={14} className={cargandoLista ? "animate-spin" : ""} /> Actualizar
                     </button>
                   </div>
                   
                   <div className="overflow-x-auto">
                     <table className="w-full text-left text-sm whitespace-nowrap">
                       <thead className="bg-gray-50 dark:bg-zinc-950/50 text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-zinc-800">
                         <tr>
                           <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Producto</th>
                           <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Marca</th>
                           <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs">Precio</th>
                           <th className="px-6 py-4 font-bold uppercase tracking-wider text-xs text-right">Acción</th>
                         </tr>
                       </thead>
                       <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                         {cargandoLista ? (
                           <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-500 font-medium">Cargando inventario...</td></tr>
                         ) : listaProductos.length === 0 ? (
                           <tr>
                             <td colSpan={4} className="px-6 py-12 text-center">
                               <p className="text-gray-500 font-medium">No tienes zapatillas registradas.</p>
                               <button onClick={() => setActiveTab("nuevo")} className="mt-2 text-blue-600 dark:text-blue-400 font-bold hover:underline">Agregar mi primer producto</button>
                             </td>
                           </tr>
                         ) : (
                           listaProductos.map(prod => (
                             <tr key={prod.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors group">
                               <td className="px-6 py-4 flex items-center gap-4 min-w-[250px]">
                                 <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-zinc-800 flex-shrink-0 border border-gray-200 dark:border-zinc-700 overflow-hidden">
                                   <img src={prod.imagenes?.[0] || "/placeholder.png"} alt={prod.nombre} className="w-full h-full object-cover mix-blend-multiply dark:mix-blend-normal" />
                                 </div>
                                 <span className="font-bold text-base truncate">{prod.nombre}</span>
                               </td>
                               <td className="px-6 py-4 uppercase text-xs font-bold text-gray-500">{prod.marca}</td>
                               <td className="px-6 py-4 font-black text-base">S/ {Number(prod.precio).toFixed(2)}</td>
                               <td className="px-6 py-4 text-right">
                                 <button onClick={() => handleEliminarProducto(prod.id, prod.nombre)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100" title="Eliminar Zapatilla">
                                   <Trash2 size={20} />
                                 </button>
                               </td>
                             </tr>
                           ))
                         )}
                       </tbody>
                     </table>
                   </div>
                </div>
            </div>
        )}

        {/* PESTAÑA NUEVO PRODUCTO */}
        {activeTab === "nuevo" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl pb-20 mx-auto md:mx-0 pt-2 md:pt-0">
                <h1 className="text-2xl md:text-3xl font-black mb-2">Agregar Zapatilla</h1>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400 mb-6 md:mb-8">Completa todos los datos técnicos y visuales para subir un nuevo modelo a la tienda.</p>
                
                <form onSubmit={handleSubmit} className="space-y-6 md:space-y-8">
                  
                  <div className="bg-white dark:bg-zinc-900 p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-base md:text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Información Principal</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca (Ej. NIKE)</label>
                        <input type="text" value={marca} onChange={e => setMarca(e.target.value)} required className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors uppercase text-sm md:text-base" placeholder="NIKE" />
                      </div>
                      <div>
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio (S/)</label>
                        <input type="number" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} required className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm md:text-base" placeholder="350.00" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de la Zapatilla</label>
                        <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} required className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm md:text-base" placeholder="Nike Air Force 1 '07" />
                      </div>
                    </div>
                  </div>

                  {/* AQUÍ ESTÁ EL BLOQUE ACTUALIZADO DE DETALLES Y LOGÍSTICA */}
                  <div className="bg-white dark:bg-zinc-900 p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-base md:text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Detalles y Logística</h3>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-4">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Material</label>
                        <input type="text" value={material} onChange={e => setMaterial(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm" placeholder="Cuero" />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Género</label>
                        <select value={genero} onChange={e => setGenero(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm">
                          <option>Unisex</option>
                          <option>Hombre</option>
                          <option>Mujer</option>
                          <option>Niños</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ajuste</label>
                        <input type="text" value={ajuste} onChange={e => setAjuste(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm" placeholder="Cordones" />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estilo</label>
                        <input type="text" value={estilo} onChange={e => setEstilo(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm" placeholder="Urbano" />
                      </div>

                      <div className="col-span-2 sm:col-span-2">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Producto</label>
                        <select value={tipo} onChange={e => setTipo(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm">
                          <option>Zapatilla</option>
                          <option>Ropa</option>
                          <option>Accesorio</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-2">
                        <label className="block text-xs md:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Disciplina / Uso</label>
                        <select value={disciplina} onChange={e => setDisciplina(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors text-sm">
                          <option>Urbano</option>
                          <option>Running</option>
                          <option>Basketball</option>
                          <option>Fútbol</option>
                          <option>Training</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" checked={llegaManana} onChange={e => setLlegaManana(e.target.checked)} className="w-5 h-5 accent-black dark:accent-white cursor-pointer" />
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white transition-colors">⚡ Llega mañana</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" checked={retiraHoy} onChange={e => setRetiraHoy(e.target.checked)} className="w-5 h-5 accent-black dark:accent-white cursor-pointer" />
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300 group-hover:text-black dark:group-hover:text-white transition-colors">🏪 Retira hoy</span>
                      </label>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-base md:text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Tallas Disponibles</h3>
                    <div className="flex flex-wrap gap-2 md:gap-3">
                      {todasLasTallas.map(talla => (
                        <button
                          key={talla}
                          type="button"
                          onClick={() => toggleTalla(talla)}
                          className={`w-12 h-10 md:w-14 md:h-12 rounded-xl border-2 font-bold transition-all text-sm md:text-base ${
                            tallasSeleccionadas.includes(talla)
                              ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black md:scale-105"
                              : "border-gray-200 dark:border-zinc-800 text-gray-500 hover:border-gray-400"
                          }`}
                        >
                          {talla}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-base md:text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Información Adicional</h3>
                    <textarea 
                      rows={4} 
                      value={descripcion} 
                      onChange={e => setDescripcion(e.target.value)} 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors resize-none text-sm md:text-base" 
                      placeholder="Descripción detallada para la página del producto..." 
                    />
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-4 md:p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-base md:text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Galería (Máx. 5)</h3>
                    
                    <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleCambioImagenes} />

                    {archivosImagenes.length < 5 && (
                      <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl p-6 md:p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors group mb-4">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3 md:mb-4 group-hover:scale-110 transition-transform">
                          <UploadCloud size={24} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <p className="font-bold text-sm md:text-lg mb-1">Toca para subir fotos</p>
                        <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">Puedes seleccionar varias (PNG, JPG)</p>
                      </div>
                    )}

                    {previsualizaciones.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
                        {previsualizaciones.map((preview, index) => (
                          <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-700 group bg-gray-50 dark:bg-zinc-800">
                            <img src={preview} alt={`Previsualización ${index + 1}`} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => eliminarImagen(index)} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md">
                              <Trash2 size={14} />
                            </button>
                            {index === 0 && <span className="absolute bottom-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-md">PRINCIPAL</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-6 md:pt-8 pb-4 mt-2 md:mt-4 border-t border-gray-200 dark:border-zinc-800">
                    <button 
                      type="submit" 
                      disabled={enviando}
                      className="w-full md:w-auto px-6 md:px-10 py-4 bg-black text-white dark:bg-white dark:text-black rounded-xl font-black uppercase tracking-wide hover:scale-[1.02] transition-transform shadow-xl disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2 text-sm md:text-base"
                    >
                      {enviando ? "GUARDANDO..." : "GUARDAR EN LA TIENDA"}
                    </button>
                  </div>

                </form>
            </div>
        )}

      </main>

    </div>
  )
}