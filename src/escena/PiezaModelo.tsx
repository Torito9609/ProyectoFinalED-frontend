import type { PiezaEnProceso } from '../api/tipos'
import { COLOR_PIEZA } from '../colores'
import { CajaMovil } from './CajaMovil'
import { Etiqueta } from './Etiqueta'

interface PropsPiezaModelo {
  pieza: PiezaEnProceso
  nombre: string
  /** Posición de la máquina donde está. */
  posicionMaquina: [number, number, number]
}

/**
 * Una pieza en proceso: un cubo de su color sobre la base de su máquina, con los ticks que le quedan. Al
 * pasar a otra máquina se desliza hasta ella. Con 0 ticks terminó su etapa y espera la máquina siguiente.
 *
 * La `key` es el id de la pieza, así React la reconoce al cambiar de máquina y la anima en vez de crear otra.
 */
export function PiezaModelo({ pieza, nombre, posicionMaquina }: PropsPiezaModelo) {
  const [x, , z] = posicionMaquina
  const destino: [number, number, number] = [x + 0.85, 0.5, z + 0.85]
  const esperando = pieza.ticksRestantes === 0
  return (
    <CajaMovil origen={destino} destino={destino}>
      <mesh castShadow>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color={COLOR_PIEZA[pieza.tipo]} />
      </mesh>
      <Etiqueta posicion={[0, 0.5, 0]} className="etiqueta etiqueta-caja">
        {nombre} #{pieza.id} · {esperando ? 'espera' : `${pieza.ticksRestantes} t`}
      </Etiqueta>
    </CajaMovil>
  )
}
