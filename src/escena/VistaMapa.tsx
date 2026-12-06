import { useMapa } from '../estado/useMapa'
import { PanelMapa } from '../hud/PanelMapa'
import { Ciudad } from './Ciudad'

/** La pestaña del mapa: la ciudad en 3D y el panel con sus cifras. Sondea solo mientras está abierta. */
export function VistaMapa() {
  const mapa = useMapa()
  if (!mapa) return null
  return (
    <>
      <Ciudad mapa={mapa} />
      <PanelMapa mapa={mapa} />
    </>
  )
}
