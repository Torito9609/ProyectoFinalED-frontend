import { useState } from 'react'
import type { Camion, Catalogo, TipoPieza } from '../api/tipos'
import { COLOR_PIEZA, NOMBRE_ESTADO_CAMION } from '../colores'

interface PropsPanelBodega {
  catalogo: Catalogo
  /** La cola FIFO: la primera es la más antigua. */
  bodega: TipoPieza[]
  camion: Camion
  bloqueada: boolean
  cambiarUmbral: (umbral: number) => void
  cerrar: () => void
}

/** Capacidad del camión: el umbral va de 0 a este valor (`ConfiguracionPlanta.CAPACIDAD_CAMION`). */
const CAPACIDAD_CAMION = 10

/**
 * La bodega de piezas terminadas: una cola FIFO con tope. Muestra cuántas hay de cada pieza y la fila en
 * orden de llegada: la primera es la que se lleva primero el camión. Si llega una pieza con la bodega
 * llena, se pierde.
 *
 * Abajo, el camión: dónde está y su umbral de envío (sale cuando la bodega tiene al menos esas piezas;
 * con 0 no sale nunca). Cambiar el umbral no se deshace.
 */
export function PanelBodega({ catalogo, bodega, camion, bloqueada, cambiarUmbral, cerrar }: PropsPanelBodega) {
  const [umbral, setUmbral] = useState(camion.umbral)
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
      <div className="seccion">Camión</div>
      <dl className="datos">
        <dt>Estado</dt>
        <dd>
          {NOMBRE_ESTADO_CAMION[camion.estado]}
          {camion.estado !== 'EN_FABRICA' && ` · ${camion.carga.length} piezas`}
        </dd>
        <dt>Piezas entregadas</dt>
        <dd>{camion.piezasEntregadas}</dd>
      </dl>
      <div className="fila">
        <span>Umbral de envío</span>
        <input
          type="number"
          min={0}
          max={CAPACIDAD_CAMION}
          value={umbral}
          onChange={(e) => setUmbral(Math.min(CAPACIDAD_CAMION, Math.max(0, Number(e.target.value))))}
        />
        <button disabled={bloqueada || umbral === camion.umbral} onClick={() => cambiarUmbral(umbral)}>
          Aplicar
        </button>
      </div>
      <div className="suave">{umbral === 0 ? 'Con 0 el camión no sale nunca' : `Sale cuando haya ${umbral} piezas`}</div>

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
