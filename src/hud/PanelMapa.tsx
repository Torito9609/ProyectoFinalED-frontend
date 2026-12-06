import type { Mapa } from '../api/tipos'
import { colorEvento } from '../colores'

/**
 * Las cifras exactas del mapa (regla 7): el tamaño del grafo y cada evento de tráfico activo, con la
 * calle, sus dos nodos, cuánto cuesta ahora y cuántos ticks le quedan.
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
