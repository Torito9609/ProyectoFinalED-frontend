import { Line } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import type { Calle, Camion as CamionApi, Mapa } from '../api/tipos'
import { COLOR_CALLE, COLOR_ENSAMBLADORA, COLOR_FABRICA, colorCompania, colorEvento } from '../colores'
import { Camion } from './Camion'
import { CapaEtiquetas } from './capaEtiquetas'
import { Etiqueta } from './Etiqueta'
import './escena.css'

/** Distancia entre dos intersecciones vecinas. */
const SEPARACION = 4
/** Ancho de una calle. */
const ANCHO_CALLE = 0.7
/** Cuánto se separa una fábrica de su intersección, hacia afuera de la ciudad. */
const RETIRO_FABRICA = 1.9
/**
 * Distancia a la ensambladora o a su fábrica por debajo de la cual el camión no muestra su etiqueta:
 * en la vista isométrica se encimaría con la etiqueta del edificio. El camión se reconoce por su color,
 * y el panel del mapa sigue dando sus cifras.
 */
const DISTANCIA_SIN_ETIQUETA = 2.6
/** Diferencia de altura entre las etiquetas de camiones de compañías distintas, para que no se tapen. */
const ESCALON_ETIQUETA = 0.45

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

/** Dónde queda la fábrica de un nodo del borde: retirada hacia afuera de su intersección. */
function posicionFabrica(nodo: number, lado: number): [number, number] {
  const [x, z] = posicionNodo(nodo, lado)
  const [dx, dz] = haciaAfuera(nodo, lado)
  return [x + dx * RETIRO_FABRICA, z + dz * RETIRO_FABRICA]
}

/**
 * Dónde dibujar un camión y hacia dónde mira. En la fábrica, en su entrada. En una calle, en medio de sus
 * dos nodos según lo recorrido: `1 − ticksRestantes / costo` (acotado, porque un evento posterior puede
 * cambiar el costo). En una intersección, sobre ella.
 */
function ubicacionCamion(camion: CamionApi, mapa: Mapa, nodoFabrica: number): { x: number; z: number; giro: number } {
  const { lado } = mapa
  if (camion.estado === 'EN_FABRICA' || camion.nodoActual < 0) {
    const [x, z] = posicionNodo(nodoFabrica, lado)
    const [fx, fz] = posicionFabrica(nodoFabrica, lado)
    return { x: (x + fx) / 2, z: (z + fz) / 2, giro: Math.atan2(x - fx, z - fz) }
  }
  const [xa, za] = posicionNodo(camion.nodoActual, lado)
  if (camion.calleActual < 0) return { x: xa, z: za, giro: 0 }
  const [xb, zb] = posicionNodo(camion.nodoSiguiente, lado)
  const costo = mapa.calles[camion.calleActual]?.costo ?? 1
  const recorrido = Math.min(1, Math.max(0, 1 - camion.ticksRestantes / costo))
  return { x: xa + (xb - xa) * recorrido, z: za + (zb - za) * recorrido, giro: Math.atan2(xb - xa, zb - za) }
}

/**
 * El camión de una compañía en la ciudad, del color de su compañía, con la ruta que calculó Dijkstra
 * dibujada como una línea desde donde está hasta su destino. La ruta cambia cuando el camión llega a una
 * intersección y un evento volvió más barato otro camino.
 */
function CamionCiudad({ camion, mapa, nodoFabrica, nombre }: { camion: CamionApi; mapa: Mapa; nodoFabrica: number; nombre: string }) {
  const { x, z, giro } = ubicacionCamion(camion, mapa, nodoFabrica)
  const color = colorCompania(camion.idCompania)
  const [xEnsambladora, zEnsambladora] = posicionNodo(mapa.nodoEnsambladora, mapa.lado)
  const [xFabrica, zFabrica] = posicionFabrica(nodoFabrica, mapa.lado)
  const cercaDeUnEdificio =
    Math.hypot(x - xEnsambladora, z - zEnsambladora) < DISTANCIA_SIN_ETIQUETA ||
    Math.hypot(x - xFabrica, z - zFabrica) < DISTANCIA_SIN_ETIQUETA
  const alturaEtiqueta = 1.2 + (camion.idCompania % 3) * ESCALON_ETIQUETA
  // La ruta parte del nodo donde se calculó; el primer tramo empieza donde está el camión ahora.
  const puntos: [number, number, number][] = [[x, 0.15, z]]
  for (const nodo of camion.ruta.slice(1)) {
    const [px, pz] = posicionNodo(nodo, mapa.lado)
    puntos.push([px, 0.15, pz])
  }
  return (
    <>
      {camion.estado !== 'EN_FABRICA' && puntos.length > 1 && (
        <Line points={puntos} color={color} lineWidth={4} dashed dashSize={0.4} gapSize={0.25} />
      )}
      <Camion destino={[x, 0, z]} origen={[x, 0, z]} color={color} rotacion={giro} escala={0.55} />
      {camion.estado !== 'EN_FABRICA' && !cercaDeUnEdificio && (
        <Etiqueta posicion={[x, alturaEtiqueta, z]} className="etiqueta etiqueta-caja">
          {nombre} · {camion.carga.length > 0 ? `${camion.carga.length} piezas` : 'vacío'}
        </Etiqueta>
      )}
    </>
  )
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
  const [fx, fz] = posicionFabrica(nodo, lado)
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
 * Cada camión se mueve por las calles con la ruta de Dijkstra dibujada hasta su destino (ver `CamionCiudad`).
 *
 * Los edificios grises de las manzanas son decoración: el backend no los manda. Cámara isométrica fija,
 * como el diorama de la compañía.
 */
export function Ciudad({ mapa, vendidos }: { mapa: Mapa; vendidos: number }) {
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
              Ensambladora · {vendidos} vendidos
            </Etiqueta>
            {mapa.fabricas.map((fabrica) => (
              <FabricaModelo key={fabrica.idCompania} nodo={fabrica.nodo} lado={lado} nombre={fabrica.nombre} />
            ))}
            {mapa.camiones.map((camion) => {
              const fabrica = mapa.fabricas[camion.idCompania]
              return (
                <CamionCiudad
                  key={camion.idCompania}
                  camion={camion}
                  mapa={mapa}
                  nodoFabrica={fabrica.nodo}
                  nombre={fabrica.nombre}
                />
              )
            })}
          </group>
        </Canvas>
      </CapaEtiquetas.Provider>
    </div>
  )
}
