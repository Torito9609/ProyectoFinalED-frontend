import { useEffect, useState } from 'react'
import * as api from '../api/cliente'
import type { Mapa } from '../api/tipos'

/** Cada cuánto se pide el mapa (ms): igual que la compañía, para ver los eventos tick a tick. */
const INTERVALO_SONDEO_MS = 500

/**
 * Sondea `GET /api/mapa` mientras la pestaña del mapa está montada, con `setTimeout` encadenado para
 * que nunca haya dos peticiones a la vez (regla 4).
 */
export function useMapa() {
  const [mapa, setMapa] = useState<Mapa | null>(null)

  useEffect(() => {
    let activo = true
    let temporizador: number | undefined

    async function ciclo() {
      try {
        const nuevo = await api.obtenerMapa()
        if (activo) setMapa(nuevo)
      } catch {
        // El error de conexión ya lo muestra el sondeo de la planta; aquí solo se reintenta.
      }
      if (activo) temporizador = window.setTimeout(ciclo, INTERVALO_SONDEO_MS)
    }

    ciclo()
    return () => {
      activo = false
      window.clearTimeout(temporizador)
    }
  }, [])

  return mapa
}
