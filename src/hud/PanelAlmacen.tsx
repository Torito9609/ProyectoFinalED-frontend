import { useState } from 'react'
import type { Catalogo, Material } from '../api/tipos'
import { COLOR_MATERIAL } from '../colores'
import { dinero } from '../formato'

interface PropsPanelAlmacen {
  catalogo: Catalogo
  material: Material
  existencias: number
  caja: number
  bloqueada: boolean
  cerrar: () => void
  comprar: (cantidad: number) => void
}

/**
 * El almacén de un material: existencias, tope, precio, la compra y las piezas que lo usan. Comprar se
 * cobra de la caja y no se deshace. El botón se deshabilita si la compra no cabe o no alcanza la caja,
 * los mismos casos en que el backend respondería 409.
 */
export function PanelAlmacen(props: PropsPanelAlmacen) {
  const { catalogo, material, existencias, caja, bloqueada } = props
  const datos = catalogo.materiales.find((m) => m.codigo === material)
  const espacio = catalogo.topeMaterial - existencias
  const [cantidad, setCantidad] = useState(Math.min(10, Math.max(1, espacio)))
  const precio = datos?.precio ?? 0
  const costo = precio * cantidad
  const usan = catalogo.piezas.filter((p) => p.materiales[material] !== undefined)

  const motivo =
    espacio <= 0
      ? 'El almacén está lleno'
      : cantidad > espacio
        ? `Solo caben ${espacio}`
        : costo > caja
          ? 'No alcanza la caja'
          : undefined

  return (
    <div className="panel panel-maquina">
      <div className="encabezado">
        <span>
          <span style={{ color: COLOR_MATERIAL[material] }}>■</span> Almacén de {datos?.descripcion}
        </span>
        <button className="cerrar" onClick={props.cerrar} title="Cerrar">
          ✕
        </button>
      </div>
      <dl className="datos">
        <dt>Existencias</dt>
        <dd>
          {existencias} / {catalogo.topeMaterial}
        </dd>
        <dt>Precio por unidad</dt>
        <dd>{dinero(precio)}</dd>
      </dl>

      <div className="seccion">Comprar</div>
      <div className="fila">
        <input
          type="number"
          min={1}
          max={Math.max(1, espacio)}
          value={cantidad}
          onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))}
        />
        <span className="valor">{dinero(costo)}</span>
        <button disabled={bloqueada || motivo !== undefined} title={motivo} onClick={() => props.comprar(cantidad)}>
          Comprar
        </button>
      </div>

      <div className="seccion">Piezas que lo usan</div>
      {usan.map((pieza) => (
        <div key={pieza.codigo}>
          {pieza.descripcion}: {pieza.materiales[material]} por pieza
        </div>
      ))}
    </div>
  )
}
