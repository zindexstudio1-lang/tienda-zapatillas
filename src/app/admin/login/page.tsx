"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { Lock, Mail, Loader2 } from "lucide-react"

export default function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  const router = useRouter()
  // Llamamos a nuestro cliente de Supabase que configuramos antes
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // Función nativa de Supabase para iniciar sesión
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError("Credenciales incorrectas. Intenta nuevamente.")
      setIsLoading(false)
      return
    }

    // Si el login es exitoso, lo mandamos al panel de control (que crearemos en el siguiente paso)
    if (data.session) {
      router.push("/admin/dashboard")
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f6f6] dark:bg-zinc-950 flex flex-col justify-center items-center p-4">
      
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-zinc-800">
        <div className="p-8 md:p-10 flex flex-col items-center">
          
          {/* Logo o Título */}
          <div className="w-16 h-16 bg-black dark:bg-white rounded-full flex items-center justify-center mb-6">
            <Lock className="text-white dark:text-black" size={32} />
          </div>
          
          <h1 className="text-2xl font-black uppercase tracking-tight text-center mb-2">
            Acceso Restringido
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-8">
            Panel de administración de inventario.
          </p>

          <form onSubmit={handleLogin} className="w-full space-y-5">
            {/* Input Correo */}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo electrónico"
                required
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors"
              />
            </div>

            {/* Input Contraseña */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Contraseña"
                required
                className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl outline-none focus:border-black dark:focus:border-white transition-colors"
              />
            </div>

            {/* Mensaje de Error */}
            {error && (
              <p className="text-red-500 text-sm font-medium text-center bg-red-50 dark:bg-red-950/30 py-2 rounded-lg">
                {error}
              </p>
            )}

            {/* Botón de Enviar */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 py-3 bg-black text-white dark:bg-white dark:text-black rounded-xl font-bold hover:scale-[1.02] transition-transform disabled:opacity-70 disabled:hover:scale-100 mt-4"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Ingresar al Panel"}
            </button>
          </form>

        </div>
      </div>
      
      {/* Botón para volver a la tienda pública */}
      <button 
        onClick={() => router.push("/")}
        className="mt-8 text-sm text-gray-500 hover:text-black dark:hover:text-white transition-colors underline"
      >
        ← Volver a la tienda
      </button>

    </div>
  )
}