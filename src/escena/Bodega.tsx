import type { ThreeEvent } from '@react-three/fiber'
import type { TipoPieza } from '../api/tipos'
import { COLOR_PIEZA } from '../colores'
import { Etiqueta } from './Etiqueta'

interface PropsBodega {
  /** La cola FIFO: la primera es la más antigua. */
  bodega: TipoPieza[]
  tope: number
  posicion: [number, number, number]
  abrir: () => void
}

/** Columnas de la cuadrícula de casillas. */
const COLUMNAS = 10
/** Lado de una casilla. */
const CASILLA = 0.32

/**
 * La bodega: un cuadro junto a la fábrica con una casilla por lugar (el tope). Las piezas se acomodan en
 * orden de llegada, desde la esquina de la salida: la primera casilla es el frente de la cola FIFO, la que
 * se lleva primero el camión. Al hacer clic se abre su panel.
 */
export function Bodega({ bodega, tope, posicion, abrir }: PropsBodega) {
  const filas = Math.ceil(tope / COLUMNAS)
  const ancho = COLUMNAS * CASILLA
  const fondo = filas * CASILLA

  function alHacerClic(evento: ThreeEvent<MouseEvent>) {
    evento.stopPropagation()
    abrir()
  }

  return (
    <group
      position={posicion}
      onClick={alHacerClic}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = 'auto')}
    >
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[ancho + 0.3, 0.08, fondo + 0.3]} />
        <meshStandardMaterial color="#3a4452" />
      </mesh>
      {bodega.map((tipo, i) => {
        const x = -ancho / 2 + CASILLA / 2 + (i % COLUMNAS) * CASILLA
        const z = fondo / 2 - CASILLA / 2 - Math.floor(i / COLUMNAS) * CASILLA
        return (
          <mesh key={i} position={[x, 0.2, z]} castShadow>
            <boxGeometry args={[CASILLA * 0.8, 0.24, CASILLA * 0.8]} />
            <meshStandardMaterial color={COLOR_PIEZA[tipo]} />
          </mesh>
        )
      })}
      <Etiqueta posicion={[0, 0.9, 0]}>
        Bodega · {bodega.length}/{tope}
      </Etiqueta>
    </group>
  )
}
