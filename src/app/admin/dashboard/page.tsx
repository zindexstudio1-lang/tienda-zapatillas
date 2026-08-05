"use client"

import { useState, useEffect, useRef } from "react"
import { LogOut, PackagePlus, LayoutDashboard, Sun, Moon, UploadCloud, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { useTheme } from "next-themes"
import { Toaster, toast } from "react-hot-toast"

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = createClient()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState("nuevo")

  // ESTADOS DEL FORMULARIO EN ESPAÑOL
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
  const [totalProductos, setTotalProductos] = useState(0)

  // OBTENER TOTAL DE PRODUCTOS PARA EL RESUMEN
  const obtenerTotalProductos = async () => {
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
    if (count !== null) setTotalProductos(count)
  }

 useEffect(() => {
    // eslint-disable-next-line
    setMounted(true)
    obtenerTotalProductos()
  }, [activeTab])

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

  // ENVÍO DE DATOS A SUPABASE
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
      // 1. Subir imágenes al Storage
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

      // 2. Guardar en la nueva tabla en español
      const { error: errorInsercion } = await supabase.from('products').insert([{
        nombre,
        marca,
        precio: parseFloat(precio),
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

      // 3. Éxito y Limpieza
      toast.success("¡Zapatilla guardada con éxito!", { 
        id: toastCarga,
        style: { background: '#10b981', color: '#fff' }
      })

      setNombre(""); setMarca(""); setPrecio(""); setDescripcion(""); setMaterial("")
      setGenero("Unisex"); setAjuste("Cordones"); setEstilo("Urbano")
      setTallasSeleccionadas([]); setArchivosImagenes([]); setPrevisualizaciones([])
      setActiveTab("resumen")

        } catch (err: unknown) {
      const error = err as Error;
      console.error(error)
      toast.error(error.message || "Error inesperado", { id: toastCarga, style: { background: '#ef4444', color: '#fff' } })
    } finally {
      setEnviando(false)
    }
    
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] dark:bg-zinc-950 text-black dark:text-white flex">
      
      <Toaster position="bottom-right" reverseOrder={false} />

      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col justify-between flex-shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div>
            <div className="p-6 mb-4 border-b border-gray-100 dark:border-zinc-800 flex justify-between items-center">
              <div>
                  <h2 className="text-xl font-black uppercase tracking-tight">Z-Index</h2>
                  <p className="text-xs text-gray-500 font-medium">Admin Panel</p>
              </div>
              {mounted && (
                <button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")} className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 transition-colors">
                  {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              )}
            </div>

            <nav className="px-4 space-y-2">
              <button onClick={() => setActiveTab("resumen")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-colors ${activeTab === "resumen" ? "bg-black text-white dark:bg-white dark:text-black shadow-md" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800"}`}>
                <LayoutDashboard size={18} /> Resumen
              </button>
              <button onClick={() => setActiveTab("nuevo")} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-colors ${activeTab === "nuevo" ? "bg-black text-white dark:bg-white dark:text-black shadow-md" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-800"}`}>
                <PackagePlus size={18} /> Nuevo Producto
              </button>
            </nav>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-zinc-800">
            <button onClick={handleCerrarSesion} className="w-full flex items-center justify-center gap-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 px-4 py-3 rounded-xl font-bold text-sm transition-colors">
              <LogOut size={18} /> Cerrar Sesión
            </button>
        </div>
      </aside>

      <main className="flex-1 p-10 overflow-y-auto h-screen">
        
        {activeTab === "resumen" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl">
                <h1 className="text-3xl font-black mb-2">Panel de Control</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">Bienvenido al sistema. Aquí gestionarás tu catálogo de zapatillas.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <p className="text-sm text-gray-500 font-medium mb-1">Total Productos</p>
                    <p className="text-3xl font-black">{totalProductos}</p>
                  </div>
                </div>
            </div>
        )}

        {activeTab === "nuevo" && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl pb-20">
                <h1 className="text-3xl font-black mb-2">Agregar Zapatilla</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">Completa todos los datos técnicos y visuales para subir un nuevo modelo a la tienda.</p>
                
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Información Principal</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca (Ej. NIKE, ADIDAS)</label>
                        <input type="text" value={marca} onChange={e => setMarca(e.target.value)} required className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors uppercase" placeholder="NIKE" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio (S/)</label>
                        <input type="number" step="0.01" value={precio} onChange={e => setPrecio(e.target.value)} required className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors" placeholder="350.00" />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de la Zapatilla</label>
                        <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} required className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors" placeholder="Nike Air Force 1 '07" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Detalles y Logística</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Material</label>
                        <input type="text" value={material} onChange={e => setMaterial(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors" placeholder="Cuero / Sintético" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Género</label>
                        <select value={genero} onChange={e => setGenero(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors">
                          <option>Unisex</option>
                          <option>Hombre</option>
                          <option>Mujer</option>
                          <option>Niños</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ajuste</label>
                        <input type="text" value={ajuste} onChange={e => setAjuste(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors" placeholder="Cordones" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estilo</label>
                        <input type="text" value={estilo} onChange={e => setEstilo(e.target.value)} className="w-full px-4 py-2 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors" placeholder="Urbano" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Tallas Disponibles en Stock</h3>
                    <div className="flex flex-wrap gap-3">
                      {todasLasTallas.map(talla => (
                        <button
                          key={talla}
                          type="button"
                          onClick={() => toggleTalla(talla)}
                          className={`w-14 h-12 rounded-xl border-2 font-bold transition-all ${
                            tallasSeleccionadas.includes(talla)
                              ? "border-black bg-black text-white dark:border-white dark:bg-white dark:text-black scale-105"
                              : "border-gray-200 dark:border-zinc-800 text-gray-500 hover:border-gray-400"
                          }`}
                        >
                          {talla}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Información Adicional</h3>
                    <textarea 
                      rows={4} 
                      value={descripcion} 
                      onChange={e => setDescripcion(e.target.value)} 
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors resize-none" 
                      placeholder="Descripción detallada para la página del producto..." 
                    />
                  </div>

                  <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 border-b border-gray-100 dark:border-zinc-800 pb-2">Galería de Imágenes (Máx. 5)</h3>
                    
                    <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleCambioImagenes} />

                    {archivosImagenes.length < 5 && (
                      <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-900/50 transition-colors group mb-4">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                          <UploadCloud size={32} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <p className="font-bold text-lg mb-1">Haz clic para buscar fotos en tu PC</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Puedes seleccionar varias a la vez (PNG, JPG, WebP)</p>
                      </div>
                    )}

                    {previsualizaciones.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                        {previsualizaciones.map((preview, index) => (
                          <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-700 group bg-gray-50 dark:bg-zinc-800">
                            <img src={preview} alt={`Previsualización ${index + 1}`} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => eliminarImagen(index)} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md" title="Borrar imagen">
                              <Trash2 size={16} />
                            </button>
                            {index === 0 && <span className="absolute bottom-2 left-2 bg-black text-white text-[10px] font-bold px-2 py-1 rounded-md">PRINCIPAL</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-8 pb-4 mt-4 border-t border-gray-200 dark:border-zinc-800">
                    <button 
                      type="submit" 
                      disabled={enviando}
                      className="w-full md:w-auto px-10 py-4 bg-black text-white dark:bg-white dark:text-black rounded-xl font-black uppercase tracking-wide hover:scale-[1.02] transition-transform shadow-xl disabled:opacity-70 disabled:hover:scale-100 flex items-center justify-center gap-2"
                    >
                      {enviando ? "GUARDANDO EN SUPABASE..." : "GUARDAR PRODUCTO EN LA TIENDA"}
                    </button>
                  </div>

                </form>
            </div>
        )}

      </main>

    </div>
  )
}