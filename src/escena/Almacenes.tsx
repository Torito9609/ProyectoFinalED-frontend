import type { ThreeEvent } from '@react-three/fiber'
import type { Material } from '../api/tipos'
import { COLOR_MATERIAL, NOMBRE_MATERIAL } from '../colores'
import { Etiqueta } from './Etiqueta'

interface PropsAlmacenes {
  almacen: Record<Material, number>
  tope: number
  /** Dónde va el primer almacén; los demás siguen hacia la derecha. */
  posicion: [number, number, number]
  seleccionar: (material: Material) => void
}

/** Separación entre dos almacenes vecinos. */
const SEPARACION = 1.7
/** Altura del almacén lleno. */
const ALTO_MAXIMO = 1.6

/**
 * Los almacenes de material: un depósito por material, con un bloque de su color que sube según las
 * existencias (lleno, toca el techo del depósito). Al hacer clic se abre su panel con la compra.
 */
export function Almacenes({ almacen, tope, posicion, seleccionar }: PropsAlmacenes) {
  const materiales = Object.keys(almacen) as Material[]
  return (
    <group position={posicion}>
      {materiales.map((material, i) => {
        const alto = Math.max(0.02, (almacen[material] / tope) * ALTO_MAXIMO)
        function alHacerClic(evento: ThreeEvent<MouseEvent>) {
          evento.stopPropagation()
          seleccionar(material)
        }
        return (
          <group
            key={material}
            position={[i * SEPARACION, 0, 0]}
            onClick={alHacerClic}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = 'auto')}
          >
            {/* Base del depósito */}
            <mesh position={[0, 0.05, 0]} receiveShadow>
              <boxGeometry args={[1.3, 0.1, 1.3]} />
              <meshStandardMaterial color="#3a4452" />
            </mesh>
            {/* Contenido: sube con las existencias */}
            <mesh position={[0, 0.1 + alto / 2, 0]} castShadow>
              <boxGeometry args={[1, alto, 1]} />
              <meshStandardMaterial color={COLOR_MATERIAL[material]} />
            </mesh>
            {/* Techo: marca el tope */}
            <mesh position={[0, 0.1 + ALTO_MAXIMO + 0.03, 0]}>
              <boxGeometry args={[1.2, 0.06, 1.2]} />
              <meshStandardMaterial color="#5b6575" transparent opacity={0.6} />
            </mesh>
            <Etiqueta posicion={[0, ALTO_MAXIMO + 0.6, 0]}>
              {NOMBRE_MATERIAL[material]} {almacen[material]}/{tope}
            </Etiqueta>
          </group>
        )
      })}
    </group>
  )
}
