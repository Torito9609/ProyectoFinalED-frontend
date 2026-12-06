import type { Catalogo, LineaEnsamble, TipoPieza, TipoProducto } from '../api/tipos'
import * as api from '../api/cliente'
import { COLOR_PIEZA, colorCompania } from '../colores'
import { useCatalogo } from '../estado/useCatalogo'
import { useEnsambladora } from '../estado/useEnsambladora'
import { dinero } from '../formato'

interface PropsVistaEnsambladora {
  /** Muestra el mensaje de una acción rechazada (por ejemplo un 409). */
  avisar: (mensaje: string) => void
}

/** Texto corto de la receta de un producto: "1 Carcasa + 1 Eje + 1 Placa". */
function receta(catalogo: Catalogo, codigo: TipoProducto): string {
  const producto = catalogo.productos.find((p) => p.codigo === codigo)
  if (!producto) return ''
  return Object.entries(producto.piezas)
    .map(([pieza, cantidad]) => `${cantidad} ${catalogo.piezas.find((p) => p.codigo === pieza)?.descripcion}`)
    .join(' + ')
}

/**
 * Una tarjeta por compañía: su línea en la ensambladora. Arriba el producto que arma (lo elige el
 * jugador), en el medio la estación con su barra de avance, y abajo las piezas que le trajeron los
 * camiones (un `EnumMap` en el backend) y lo que lleva vendido. Cada venta entra a la caja de la compañía.
 */
function TarjetaLinea({ linea, catalogo, cambiar }: { linea: LineaEnsamble; catalogo: Catalogo; cambiar: (p: TipoProducto | null) => void }) {
  const enCurso = catalogo.productos.find((p) => p.codigo === linea.enCurso)
  const avance = enCurso && enCurso.ticks > 0 ? (enCurso.ticks - linea.ticksRestantes) / enCurso.ticks : 0
  const totalVendido = catalogo.productos.reduce((suma, p) => suma + p.precio * (linea.vendidos[p.codigo] ?? 0), 0)

  return (
    <div className="panel tarjeta">
      <div className="encabezado">
        <span>
          <span style={{ color: colorCompania(linea.idCompania) }}>■</span> {linea.nombre}
        </span>
        <span className="suave">vendido {dinero(totalVendido)}</span>
      </div>

      <div className="fila">
        <select
          value={linea.productoSeleccionado ?? ''}
          onChange={(e) => cambiar(e.target.value === '' ? null : (e.target.value as TipoProducto))}
        >
          <option value="">Ningún producto</option>
          {catalogo.productos.map((p) => (
            <option key={p.codigo} value={p.codigo}>
              {p.descripcion} · {dinero(p.precio)}
            </option>
          ))}
        </select>
      </div>
      {linea.productoSeleccionado && (
        <div className="suave">
          Pide: {receta(catalogo, linea.productoSeleccionado)} · {catalogo.productos.find((p) => p.codigo === linea.productoSeleccionado)?.ticks} ticks
        </div>
      )}

      <div className="seccion-tarjeta">Estación</div>
      {enCurso ? (
        <>
          <div>
            {enCurso.descripcion} · faltan {linea.ticksRestantes} ticks
          </div>
          <div className="barra-avance">
            <span style={{ width: `${Math.round(avance * 100)}%` }} />
          </div>
        </>
      ) : (
        <div className="suave">Libre{linea.productoSeleccionado ? ': esperando piezas' : ''}</div>
      )}

      <div className="seccion-tarjeta">Piezas recibidas</div>
      <div className="fichas-piezas">
        {(Object.entries(linea.inventario) as [TipoPieza, number][]).map(([pieza, cantidad]) => (
          <span key={pieza} className={cantidad === 0 ? 'suave' : ''}>
            <span style={{ color: COLOR_PIEZA[pieza] }}>■</span> {catalogo.piezas.find((p) => p.codigo === pieza)?.descripcion}{' '}
            {cantidad}
          </span>
        ))}
      </div>

      <div className="seccion-tarjeta">Vendidos</div>
      <dl className="datos">
        {catalogo.productos.map((p) => (
          <div key={p.codigo} style={{ display: 'contents' }}>
            <dt>{p.descripcion}</dt>
            <dd>{linea.vendidos[p.codigo] ?? 0}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/**
 * La pestaña de la ensambladora: un solo edificio con una línea por compañía (un `ArrayList` con índice =
 * id en el backend). Sondea solo mientras está abierta.
 */
export function VistaEnsambladora({ avisar }: PropsVistaEnsambladora) {
  const { ensambladora, actualizar } = useEnsambladora()
  const catalogo = useCatalogo()

  async function cambiar(idCompania: number, producto: TipoProducto | null) {
    try {
      actualizar(await api.cambiarProducto(idCompania, producto))
    } catch (e) {
      avisar(e instanceof Error ? e.message : String(e))
    }
  }

  if (!ensambladora || !catalogo) return null
  return (
    <div className="dashboard">
      <div className="panel">
        <div className="encabezado">Ensambladora</div>
        <div className="suave">
          Los camiones descargan aquí las piezas de su compañía. Cada línea arma el producto elegido, uno a la
          vez, y lo vende al terminar: el precio entra a la caja de esa compañía.
        </div>
      </div>
      <div className="tarjetas">
        {ensambladora.lineas.map((linea) => (
          <TarjetaLinea
            key={linea.idCompania}
            linea={linea}
            catalogo={catalogo}
            cambiar={(producto) => cambiar(linea.idCompania, producto)}
          />
        ))}
      </div>
    </div>
  )
}
