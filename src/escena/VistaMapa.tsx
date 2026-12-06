import { useEnsambladora } from '../estado/useEnsambladora'
import { useMapa } from '../estado/useMapa'
import { PanelMapa } from '../hud/PanelMapa'
import { Ciudad } from './Ciudad'

/** La pestaña del mapa: la ciudad en 3D y el panel con sus cifras. Sondea solo mientras está abierta. */
export function VistaMapa() {
  const mapa = useMapa()
  const { ensambladora } = useEnsambladora()
  if (!mapa) return null
  // Productos vendidos por todas las líneas, para la etiqueta del edificio.
  const vendidos = (ensambladora?.lineas ?? []).reduce(
    (suma, linea) => suma + Object.values(linea.vendidos).reduce((a, b) => a + b, 0),
    0,
  )
  return (
    <>
      <Ciudad mapa={mapa} vendidos={vendidos} />
      <PanelMapa mapa={mapa} />
    </>
  )
}
