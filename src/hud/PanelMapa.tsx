import type { Mapa } from '../api/tipos'
import { NOMBRE_ESTADO_CAMION, colorCompania, colorEvento } from '../colores'

/**
 * Las cifras exactas del mapa (regla 7): el tamaño del grafo, cada evento de tráfico activo (la calle,
 * sus dos nodos, cuánto cuesta ahora y cuántos ticks le quedan) y cada camión con la ruta que calculó
 * Dijkstra.
 */
export function PanelMapa({ mapa }: { mapa: Mapa }) {
  const nodos = mapa.lado * mapa.lado
  const conEvento = mapa.calles.filter((calle) => calle.extraEvento > 0)
  return (
    <div className="panel panel-mapa">
      <div className="encabezado">Mapa: grafo de calles</div>
      <div className="vacio">
        {nodos} intersecciones · {mapa.calles.length} calles · costo sin evento 2
      </div>
      <div className="encabezado">Camiones (ruta de Dijkstra)</div>
      {mapa.camiones.map((camion) => (
        <div key={camion.idCompania}>
          <span style={{ color: colorCompania(camion.idCompania) }}>■</span> {mapa.fabricas[camion.idCompania]?.nombre}:{' '}
          {NOMBRE_ESTADO_CAMION[camion.estado]}
          {camion.estado !== 'EN_FABRICA' &&
            ` · ${camion.carga.length} piezas · ${camion.ruta.length > 0 ? camion.ruta.join('→') : 'llegando'}${
              camion.calleActual >= 0 ? ` · calle ${camion.calleActual}, faltan ${camion.ticksRestantes} t` : ''
            }`}
          {camion.estado === 'EN_FABRICA' && ` · umbral ${camion.umbral} · entregó ${camion.piezasEntregadas}`}
        </div>
      ))}
      <div className="encabezado">Eventos de tráfico</div>
      {conEvento.length === 0 ? (
        <div className="vacio">Sin eventos de tráfico</div>
      ) : (
        conEvento.map((calle) => (
          <div key={calle.id}>
            <span style={{ color: colorEvento(calle.extraEvento) }}>■</span> Calle {calle.id} ({calle.nodoA}–
            {calle.nodoB}): costo {calle.costo} = 2 + {calle.extraEvento}, quedan {calle.ticksEvento} ticks
          </div>
        ))
      )}
    </div>
  )
}
