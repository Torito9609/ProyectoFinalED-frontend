import { useCallback, useEffect, useState } from 'react'
import * as api from '../api/cliente'
import type { Ensambladora } from '../api/tipos'

/** Cada cuánto se pide la ensambladora (ms), igual que la compañía. */
const INTERVALO_SONDEO_MS = 500

/**
 * Sondea `GET /api/ensambladora` mientras la vista que lo usa está montada, con `setTimeout` encadenado
 * (regla 4). `actualizar` deja dibujar de inmediato la respuesta de una acción.
 */
export function useEnsambladora() {
  const [ensambladora, setEnsambladora] = useState<Ensambladora | null>(null)

  useEffect(() => {
    let activo = true
    let temporizador: number | undefined

    async function ciclo() {
      try {
        const nueva = await api.obtenerEnsambladora()
        if (activo) setEnsambladora(nueva)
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

  const actualizar = useCallback((nueva: Ensambladora) => setEnsambladora(nueva), [])
  return { ensambladora, actualizar }
}
