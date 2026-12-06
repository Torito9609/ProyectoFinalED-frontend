import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import type { Calle, Mapa } from '../api/tipos'
import { COLOR_CALLE, COLOR_ENSAMBLADORA, COLOR_FABRICA, colorEvento } from '../colores'
import { CapaEtiquetas } from './capaEtiquetas'
import { Etiqueta } from './Etiqueta'
import './escena.css'

/** Distancia entre dos intersecciones vecinas. */
const SEPARACION = 4
/** Ancho de una calle. */
const ANCHO_CALLE = 0.7
/** Cuánto se separa una fábrica de su intersección, hacia afuera de la ciudad. */
const RETIRO_FABRICA = 1.9

/** Posición en el piso del nodo `nodo`: fila `nodo / lado`, columna `nodo % lado`, centrado en el origen. */
function posicionNodo(nodo: number, lado: number): [number, number] {
  const mitad = (lado - 1) / 2
  const fila = Math.floor(nodo / lado)
  const columna = nodo % lado
  return [(columna - mitad) * SEPARACION, (fila - mitad) * SEPARACION]
}

/**
 * Hacia dónde queda "afuera" de la ciudad desde un nodo del borde: -1, 0 o 1 en cada eje. En una
 * esquina son los dos ejes; en el resto del borde, solo uno.
 */
function haciaAfuera(nodo: number, lado: number): [number, number] {
  const fila = Math.floor(nodo / lado)
  const columna = nodo % lado
  const dx = columna === 0 ? -1 : columna === lado - 1 ? 1 : 0
  const dz = fila === 0 ? -1 : fila === lado - 1 ? 1 : 0
  return [dx, dz]
}

/** Una calle: una losa entre sus dos nodos, gris o del color de su evento de tráfico. */
function CalleModelo({ calle, lado }: { calle: Calle; lado: number }) {
  const [xa, za] = posicionNodo(calle.nodoA, lado)
  const [xb, zb] = posicionNodo(calle.nodoB, lado)
  const horizontal = za === zb
  const conEvento = calle.extraEvento > 0
  const color = conEvento ? colorEvento(calle.extraEvento) : COLOR_CALLE
  const centro: [number, number, number] = [(xa + xb) / 2, 0.03, (za + zb) / 2]
  return (
    <>
      <mesh position={centro} receiveShadow>
        <boxGeometry args={horizontal ? [SEPARACION, 0.06, ANCHO_CALLE] : [ANCHO_CALLE, 0.06, SEPARACION]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {conEvento && (
        <Etiqueta posicion={[centro[0], 0.5, centro[2]]} className="etiqueta etiqueta-evento">
          {calle.costo}
        </Etiqueta>
      )}
    </>
  )
}

/** Una fábrica: nave con chimenea, retirada hacia afuera de su intersección y unida a ella por una entrada. */
function FabricaModelo({ nodo, lado, nombre }: { nodo: number; lado: number; nombre: string }) {
  const [x, z] = posicionNodo(nodo, lado)
  const [dx, dz] = haciaAfuera(nodo, lado)
  const fx = x + dx * RETIRO_FABRICA
  const fz = z + dz * RETIRO_FABRICA
  return (
    <>
      {/* Entrada: de la intersección a la fábrica */}
      <mesh position={[(x + fx) / 2, 0.02, (z + fz) / 2]} receiveShadow>
        <boxGeometry args={[Math.abs(fx - x) + ANCHO_CALLE, 0.04, Math.abs(fz - z) + ANCHO_CALLE]} />
        <meshStandardMaterial color={COLOR_CALLE} />
      </mesh>
      <mesh position={[fx, 0.6, fz]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.2, 1.6]} />
        <meshStandardMaterial color={COLOR_FABRICA} />
      </mesh>
      <mesh position={[fx + 0.45, 1.5, fz - 0.45]} castShadow>
        <cylinderGeometry args={[0.15, 0.2, 0.9, 10]} />
        <meshStandardMaterial color="#8b95a5" />
      </mesh>
      <Etiqueta posicion={[fx, 2.3, fz]} className="etiqueta etiqueta-caja">
        {nombre}
      </Etiqueta>
    </>
  )
}

/**
 * La ciudad en 3D: el grafo del mapa dibujado como calles en cuadrícula. Cada intersección es un nodo y
 * cada calle una arista; las calles con evento de tráfico se pintan de amarillo a rojo según cuánto suman,
 * con su costo encima. La ensambladora está en el nodo central y las fábricas en el borde, cada una con
 * su nombre.
 *
 * Los edificios grises de las manzanas son decoración: el backend no los manda. Cámara isométrica fija,
 * como el diorama de la compañía.
 */
export function Ciudad({ mapa }: { mapa: Mapa }) {
  const { lado } = mapa
  const capaEtiquetas = useRef<HTMLDivElement>(null)
  const tamano = (lado - 1) * SEPARACION + 2 * RETIRO_FABRICA + 4
  const [xEnsambladora, zEnsambladora] = posicionNodo(mapa.nodoEnsambladora, lado)

  // Una manzana entre cada cuatro intersecciones, con una altura que solo depende de su posición.
  const manzanas: { x: number; z: number; alto: number }[] = []
  for (let f = 0; f < lado - 1; f++) {
    for (let c = 0; c < lado - 1; c++) {
      const [x, z] = posicionNodo(f * lado + c, lado)
      manzanas.push({ x: x + SEPARACION / 2, z: z + SEPARACION / 2, alto: 0.3 + ((f * 3 + c * 5) % 4) * 0.22 })
    }
  }

  return (
    <div ref={capaEtiquetas} className="escena">
      <CapaEtiquetas.Provider value={capaEtiquetas}>
        <Canvas shadows orthographic camera={{ position: [20, 20, 20], zoom: 34 }}>
          <color attach="background" args={['#1e2530']} />
          <ambientLight intensity={0.6} />
          <directionalLight
            position={[8, 14, 5]}
            intensity={1.6}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-16}
            shadow-camera-right={16}
            shadow-camera-top={16}
            shadow-camera-bottom={-16}
          />
          <group position={[1.5, 0, 1.5]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[tamano, tamano]} />
              <meshStandardMaterial color="#2a3240" />
            </mesh>
            {manzanas.map((m) => (
              <mesh key={`${m.x},${m.z}`} position={[m.x, m.alto / 2, m.z]} castShadow receiveShadow>
                <boxGeometry args={[2, m.alto, 2]} />
                <meshStandardMaterial color="#3d4757" />
              </mesh>
            ))}
            {mapa.calles.map((calle) => (
              <CalleModelo key={calle.id} calle={calle} lado={lado} />
            ))}
            {/* Intersecciones: los nodos del grafo */}
            {Array.from({ length: lado * lado }, (_, nodo) => {
              const [x, z] = posicionNodo(nodo, lado)
              return (
                <mesh key={nodo} position={[x, 0.05, z]} receiveShadow>
                  <cylinderGeometry args={[0.5, 0.5, 0.1, 16]} />
                  <meshStandardMaterial color="#5b6575" />
                </mesh>
              )
            })}
            <mesh position={[xEnsambladora, 0.8, zEnsambladora]} castShadow receiveShadow>
              <boxGeometry args={[2, 1.6, 2]} />
              <meshStandardMaterial color={COLOR_ENSAMBLADORA} />
            </mesh>
            <Etiqueta posicion={[xEnsambladora, 2.4, zEnsambladora]} className="etiqueta etiqueta-caja">
              Ensambladora
            </Etiqueta>
            {mapa.fabricas.map((fabrica) => (
              <FabricaModelo key={fabrica.idCompania} nodo={fabrica.nodo} lado={lado} nombre={fabrica.nombre} />
            ))}
          </group>
        </Canvas>
      </CapaEtiquetas.Provider>
    </div>
  )
}
