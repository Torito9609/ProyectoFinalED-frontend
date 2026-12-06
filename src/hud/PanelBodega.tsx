import type { Catalogo, TipoPieza } from '../api/tipos'
import { COLOR_PIEZA } from '../colores'

interface PropsPanelBodega {
  catalogo: Catalogo
  /** La cola FIFO: la primera es la más antigua. */
  bodega: TipoPieza[]
  cerrar: () => void
}

/**
 * La bodega de piezas terminadas: una cola FIFO con tope. Muestra cuántas hay de cada pieza y la fila en
 * orden de llegada: la primera es la que se llevará primero el camión (hito 3). Si llega una pieza con la
 * bodega llena, se pierde.
 */
export function PanelBodega({ catalogo, bodega, cerrar }: PropsPanelBodega) {
  const nombre = (tipo: TipoPieza) => catalogo.piezas.find((p) => p.codigo === tipo)?.descripcion ?? tipo
  return (
    <div className="panel panel-maquina">
      <div className="encabezado">
        <span>Bodega de piezas</span>
        <button className="cerrar" onClick={cerrar} title="Cerrar">
          ✕
        </button>
      </div>
      <dl className="datos">
        <dt>Ocupación</dt>
        <dd>
          {bodega.length} / {catalogo.topeBodega}
        </dd>
        {catalogo.piezas.map((pieza) => {
          const cuantas = bodega.filter((t) => t === pieza.codigo).length
          return cuantas === 0 ? null : (
            <div key={pieza.codigo} style={{ display: 'contents' }}>
              <dt>
                <span style={{ color: COLOR_PIEZA[pieza.codigo] }}>■</span> {pieza.descripcion}
              </dt>
              <dd>{cuantas}</dd>
            </div>
          )
        })}
      </dl>
      <div className="seccion">Cola FIFO (sale primero la de arriba)</div>
      {bodega.length === 0 ? (
        <div className="suave">Vacía</div>
      ) : (
        <ol className="lista-bodega">
          {bodega.map((tipo, i) => (
            <li key={i}>
              <span style={{ color: COLOR_PIEZA[tipo] }}>■</span> {nombre(tipo)}
              {i === 0 && <span className="suave"> · frente</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
