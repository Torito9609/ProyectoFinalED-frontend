import { useEffect, useState } from 'react'
import * as api from '../api/cliente'
import type { Catalogo } from '../api/tipos'

/** Cada cuánto se reintenta si el backend no respondió (ms). */
const REINTENTO_MS = 2000

/** El catálogo de materiales, piezas y productos. No cambia durante la partida: se pide una vez. */
export function useCatalogo() {
  const [catalogo, setCatalogo] = useState<Catalogo | null>(null)

  useEffect(() => {
    let activo = true
    let temporizador: number | undefined

    async function pedir() {
      try {
        const nuevo = await api.obtenerCatalogo()
        if (activo) setCatalogo(nuevo)
      } catch {
        // El error de conexión ya lo muestra el sondeo de la planta; aquí solo se reintenta.
        if (activo) temporizador = window.setTimeout(pedir, REINTENTO_MS)
      }
    }

    pedir()
    return () => {
      activo = false
      window.clearTimeout(temporizador)
    }
  }, [])

  return catalogo
}
