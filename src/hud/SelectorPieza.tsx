import { useState } from 'react'
import type { Catalogo, TipoPieza } from '../api/tipos'
import { COLOR_MATERIAL, COLOR_PIEZA } from '../colores'

interface PropsSelectorPieza {
  catalogo: Catalogo
  /** Pieza que fabrica la compañía, o `null`. */
  seleccionada: TipoPieza | null
  bloqueada: boolean
  cambiarPieza: (tipo: TipoPieza | null) => void
}

/** Un cuadro del color de la pieza: su "imagen" en el HUD. */
function Muestra({ color }: { color: string }) {
  return <span className="muestra" style={{ background: color }} />
}

/**
 * Selector de la pieza que fabrica la compañía, arriba a la izquierda. Muestra la pieza actual y, al
 * abrirlo, la lista desplazable de piezas con su receta y su ruta de máquinas, más "Ninguna" (no entran
 * piezas nuevas; las que están adentro terminan). Cambiar la pieza se puede deshacer.
 */
export function SelectorPieza({ catalogo, seleccionada, bloqueada, cambiarPieza }: PropsSelectorPieza) {
  const [abierto, setAbierto] = useState(false)
  const actual = catalogo.piezas.find((p) => p.codigo === seleccionada)

  function elegir(tipo: TipoPieza | null) {
    setAbierto(false)
    if (tipo !== seleccionada) cambiarPieza(tipo)
  }

  return (
    <div className="panel selector-pieza">
      <button className="actual" disabled={bloqueada} onClick={() => setAbierto(!abierto)}>
        <Muestra color={actual ? COLOR_PIEZA[actual.codigo] : 'transparent'} />
        <span>
          <span className="suave">Fabrica:</span> <b>{actual ? actual.descripcion : 'Ninguna'}</b>
        </span>
        <span className="suave">{abierto ? '▲' : '▼'}</span>
      </button>
      {abierto && (
        <div className="lista">
          <button className={seleccionada === null ? 'activa' : ''} onClick={() => elegir(null)}>
            <Muestra color="transparent" />
            <span>
              <b>Ninguna</b>
              <div className="suave">No entran piezas nuevas; las que están adentro terminan</div>
            </span>
          </button>
          {catalogo.piezas.map((pieza) => (
            <button
              key={pieza.codigo}
              className={pieza.codigo === seleccionada ? 'activa' : ''}
              onClick={() => elegir(pieza.codigo)}
            >
              <Muestra color={COLOR_PIEZA[pieza.codigo]} />
              <span>
                <b>{pieza.descripcion}</b>
                <div>
                  {Object.entries(pieza.materiales).map(([material, cantidad]) => (
                    <span key={material} className="material">
                      <span style={{ color: COLOR_MATERIAL[material as keyof typeof COLOR_MATERIAL] }}>■</span>{' '}
                      {cantidad} {catalogo.materiales.find((m) => m.codigo === material)?.descripcion}
                    </span>
                  ))}
                </div>
                <div className="suave">
                  {pieza.ruta.map((etapa) => `${etapa.tipoMaquina} (${etapa.carga} %, ${etapa.ticks} t)`).join(' → ')}
                </div>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
