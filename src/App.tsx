import { useState } from 'react'
import type { Material, TipoPieza } from './api/tipos'
import { Escena } from './escena/Escena'
import { VistaMapa } from './escena/VistaMapa'
import { useCatalogo } from './estado/useCatalogo'
import { usePlanta } from './estado/usePlanta'
import { Bitacora } from './hud/Bitacora'
import { Dashboard } from './hud/Dashboard'
import { Hud } from './hud/Hud'
import type { Vista } from './hud/Hud'
import { PanelAlmacen } from './hud/PanelAlmacen'
import { PanelBodega } from './hud/PanelBodega'
import { PanelJuego } from './hud/PanelJuego'
import { PanelMaquina } from './hud/PanelMaquina'
import { ResumenPartida } from './hud/ResumenPartida'
import { SelectorPieza } from './hud/SelectorPieza'
import { VistaEnsambladora } from './hud/VistaEnsambladora'
import './hud/hud.css'

/** Raíz de la aplicación: la escena 3D de la compañía seleccionada de fondo y el HUD encima. */
function App() {
  const [idCompania, setIdCompania] = useState(0)
  /** Índice de la máquina seleccionada en el inventario, o `null`. */
  const [seleccionada, setSeleccionada] = useState<number | null>(null)
  /** Sensor que se dibuja en la cola circular de la máquina seleccionada. */
  const [sensorVista, setSensorVista] = useState(0)
  const [vista, setVista] = useState<Vista>('COMPANIA')
  /** Panel abierto que no es de una máquina: el almacén de un material o la bodega. */
  const [panelExtra, setPanelExtra] = useState<Material | 'BODEGA' | null>(null)
  const estado = usePlanta(idCompania)
  const catalogo = useCatalogo()
  const { planta } = estado

  const maquina = seleccionada === null ? undefined : planta?.maquinas[seleccionada]
  const piezaEnMaquina = maquina && planta?.piezasEnProceso.find((p) => p.indiceMaquina === maquina.indice)
  const nombrePieza = (tipo: TipoPieza) => catalogo?.piezas.find((p) => p.codigo === tipo)?.descripcion ?? tipo

  function seleccionarCompania(id: number) {
    setIdCompania(id)
    setSeleccionada(null)
    setPanelExtra(null)
  }

  /** Abre el panel de un almacén o de la bodega; se cierra el de la máquina. */
  function abrirPanelExtra(panel: Material | 'BODEGA') {
    setSeleccionada(null)
    setPanelExtra(panel)
  }

  /** Desde el dashboard: abre una compañía en el diorama. */
  function abrirCompania(id: number) {
    seleccionarCompania(id)
    setVista('COMPANIA')
  }

  /** Cada máquina tiene sus propios sensores: al cambiar de máquina se vuelve al primero. */
  function seleccionarMaquina(indice: number | null) {
    setSeleccionada(indice)
    setSensorVista(0)
    setPanelExtra(null)
  }

  return (
    <>
      {vista === 'COMPANIA' && (
        <Escena
          maquinas={planta?.maquinas ?? []}
          eventos={planta?.eventos ?? []}
          colaPrioridad={planta?.colaPrioridad ?? null}
          tecnicos={planta?.tecnicos ?? []}
          tecnicosLibres={planta?.tecnicosLibres ?? { MECANICO: [], ELECTRICO: [] }}
          pilaDeshacer={planta?.pilaDeshacer ?? []}
          seleccionada={seleccionada}
          seleccionar={seleccionarMaquina}
          sensorVista={sensorVista}
          almacen={planta?.almacen ?? null}
          topeMaterial={catalogo?.topeMaterial ?? 50}
          piezasEnProceso={planta?.piezasEnProceso ?? []}
          bodega={planta?.bodega ?? []}
          topeBodega={catalogo?.topeBodega ?? 60}
          nombrePieza={nombrePieza}
          seleccionarMaterial={abrirPanelExtra}
          abrirBodega={() => abrirPanelExtra('BODEGA')}
          camion={planta?.camion ?? null}
        />
      )}
      {vista === 'MAPA' && <VistaMapa />}
      {vista === 'ENSAMBLADORA' && <VistaEnsambladora avisar={estado.avisar} />}
      {vista === 'SUPERUSUARIO' && (
        <Dashboard
          abrirCompania={abrirCompania}
          companiaCreada={estado.recargarCompanias}
          avisar={estado.avisar}
          simulacion={estado.simulacion}
        />
      )}
      <Hud
        planta={planta}
        simulacion={estado.simulacion}
        companias={estado.companias}
        idCompania={idCompania}
        seleccionarCompania={seleccionarCompania}
        error={estado.error}
        aviso={estado.aviso}
        iniciar={estado.iniciar}
        pausar={estado.pausar}
        paso={estado.paso}
        reiniciar={estado.reiniciar}
        deshacer={estado.deshacer}
        cambiarModo={estado.cambiarModo}
        verResumen={estado.verResumen}
        vista={vista}
        cambiarVista={setVista}
        debajo={
          planta &&
          catalogo && (
            <SelectorPieza
              catalogo={catalogo}
              seleccionada={planta.piezaSeleccionada}
              bloqueada={planta.enQuiebra}
              cambiarPieza={estado.cambiarPieza}
            />
          )
        }
      />
      {vista === 'COMPANIA' && planta && maquina && (
        <PanelMaquina
          key={`${planta.idCompania}-${maquina.indice}`}
          maquina={maquina}
          bloqueada={planta.enQuiebra}
          cerrar={() => seleccionarMaquina(null)}
          sensorVista={sensorVista}
          seleccionarSensor={setSensorVista}
          inyectarFallo={(sensor, magnitud) => estado.inyectarFallo(maquina.indice, sensor, magnitud)}
          pararOArrancar={() => estado.pararOArrancar(maquina.indice)}
          pieza={piezaEnMaquina}
          nombrePieza={piezaEnMaquina && nombrePieza(piezaEnMaquina.tipo)}
          aprobarOverhaul={() => estado.aprobarOverhaul(maquina.indice)}
          reemplazar={() => estado.reemplazar(maquina.indice)}
        />
      )}
      {vista === 'COMPANIA' && planta && catalogo && panelExtra === 'BODEGA' && (
        <PanelBodega
          key={planta.idCompania}
          catalogo={catalogo}
          bodega={planta.bodega}
          camion={planta.camion}
          bloqueada={planta.enQuiebra}
          cambiarUmbral={estado.cambiarUmbralCamion}
          cerrar={() => setPanelExtra(null)}
        />
      )}
      {vista === 'COMPANIA' && planta && catalogo && panelExtra !== null && panelExtra !== 'BODEGA' && (
        <PanelAlmacen
          key={`${planta.idCompania}-${panelExtra}`}
          catalogo={catalogo}
          material={panelExtra}
          existencias={planta.almacen[panelExtra]}
          caja={planta.caja}
          bloqueada={planta.enQuiebra}
          cerrar={() => setPanelExtra(null)}
          comprar={(cantidad) => estado.comprarMaterial(panelExtra, cantidad)}
        />
      )}
      {vista === 'COMPANIA' && planta && <Bitacora lineas={planta.bitacora} />}
      {vista === 'COMPANIA' && planta && (
        <PanelJuego
          planta={planta}
          clasificarSiguiente={estado.clasificarSiguiente}
          asignarSiguiente={estado.asignarSiguiente}
        />
      )}
      {estado.resumen && (
        <ResumenPartida
          resumen={estado.resumen}
          cerrar={estado.cerrarResumen}
          reiniciar={() => {
            estado.cerrarResumen()
            estado.reiniciar()
          }}
        />
      )}
    </>
  )
}

export default App
