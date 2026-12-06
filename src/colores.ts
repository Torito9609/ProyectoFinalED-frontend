import type { EstadoCamion, EstadoMaquina, Material, Modo, Prioridad, Recomendacion, Sensor, TipoFallo, TipoPieza } from './api/tipos'

/**
 * Paleta única del frontend. Ningún componente escribe un color de estado o de prioridad a mano:
 * todos lo toman de aquí.
 */

/** Color de la baliza de una máquina según su estado. */
export const COLOR_ESTADO: Record<EstadoMaquina, string> = {
  OPERANDO: '#3ccf6e',
  EN_ALARMA: '#f5a524',
  DETENIDA: '#e5484d',
  EN_MANTENIMIENTO: '#3b8eea',
  PARADA_MANUAL: '#8b95a5',
  EN_OVERHAUL: '#a371f7',
}

/** Texto corto de cada estado, para las etiquetas. */
export const NOMBRE_ESTADO: Record<EstadoMaquina, string> = {
  OPERANDO: 'Operando',
  EN_ALARMA: 'En alarma',
  DETENIDA: 'Detenida',
  EN_MANTENIMIENTO: 'En mantenimiento',
  PARADA_MANUAL: 'Parada manual',
  EN_OVERHAUL: 'En overhaul',
}

/** Color de cada carril de la cola con prioridad (P1 rojo, P2 naranja, P3 amarillo, P4 azul). */
export const COLOR_PRIORIDAD: Record<Prioridad, string> = {
  P1: '#e5484d',
  P2: '#f76b15',
  P3: '#f5d90a',
  P4: '#3b8eea',
}

/** Color de un valor normal, por debajo del umbral de advertencia. */
const COLOR_NORMAL = '#3ccf6e'

/**
 * Color de un valor leído según la zona de umbrales de su sensor, con los mismos colores de la
 * prioridad que le daría el clasificador: ≥ crítico P1, ≥ alto P2, ≥ advertencia P3; debajo, normal.
 */
export function colorLectura(valor: number, sensor: Sensor): string {
  if (valor >= sensor.umbralCritico) return COLOR_PRIORIDAD.P1
  if (valor >= sensor.umbralAlto) return COLOR_PRIORIDAD.P2
  if (valor >= sensor.umbralAdvertencia) return COLOR_PRIORIDAD.P3
  return COLOR_NORMAL
}

/** Texto de cada modo de la simulación. */
export const NOMBRE_MODO: Record<Modo, string> = {
  AUTOMATICO: 'Automático',
  MANUAL: 'Manual',
}

/** Texto de cada tipo de fallo, que es también la especialidad de un técnico. */
export const NOMBRE_TIPO_FALLO: Record<TipoFallo, string> = {
  MECANICO: 'Mecánico',
  ELECTRICO: 'Eléctrico',
}

/** Celda vacía de la cola circular. */
export const COLOR_CELDA_VACIA = '#2c3644'
/** Puntero `frente` de la cola circular: la lectura más antigua, la que se sobrescribe al llenarse. */
export const COLOR_FRENTE = '#ffffff'
/** Puntero `final` de la cola circular: la celda donde se escribirá la próxima lectura. */
export const COLOR_FINAL = '#22d3ee'

/** Color de cada especialidad, para las figuras de los técnicos. */
export const COLOR_ESPECIALIDAD: Record<TipoFallo, string> = {
  MECANICO: '#d6a26b',
  ELECTRICO: '#5eead4',
}

/** Color de cada recomendación del ranking. */
export const COLOR_RECOMENDACION: Record<Recomendacion, string> = {
  NINGUNA: '#566173',
  OVERHAUL: '#f5a524',
  REEMPLAZO: '#e5484d',
}

/** Color de una calle sin evento de tráfico. */
export const COLOR_CALLE = '#4a5568'

/**
 * Color de una calle con evento, según cuánto suma a su costo (1 a 10): de amarillo a rojo, con los
 * colores de P3, P2 y P1, para que "más caro" se lea igual que "más urgente".
 */
export function colorEvento(extra: number): string {
  if (extra >= 7) return COLOR_PRIORIDAD.P1
  if (extra >= 4) return COLOR_PRIORIDAD.P2
  return COLOR_PRIORIDAD.P3
}

/** Color de los edificios del mapa: las fábricas y la ensambladora. */
export const COLOR_FABRICA = '#3b8eea'
export const COLOR_ENSAMBLADORA = '#a371f7'

/** Color de cada material: su almacén en el diorama y su marca en los paneles (Entrega 3). */
export const COLOR_MATERIAL: Record<Material, string> = {
  METAL: '#a7b1bd',
  POLIMERO: '#56b6c2',
  ELECTRONICO: '#98c379',
}

/** Nombre corto de cada material, para las etiquetas del diorama. */
export const NOMBRE_MATERIAL: Record<Material, string> = {
  METAL: 'Metal',
  POLIMERO: 'Polímero',
  ELECTRONICO: 'Electrónico',
}

/** Color de cada pieza: el cubo sobre su máquina, en la bodega y en el selector (Entrega 3). */
export const COLOR_PIEZA: Record<TipoPieza, string> = {
  TORNILLO: '#8b95a5',
  EJE: '#d4a373',
  CARCASA: '#56b6c2',
  PLACA: '#c678dd',
  ROTOR: '#e5c07b',
}

/** Color de cada compañía, por id: su camión y su ruta en el mapa. Se repiten si hay más compañías. */
const COLORES_COMPANIA = ['#e5484d', '#3ccf6e', '#f5a524', '#3b8eea', '#a371f7', '#56b6c2', '#e5c07b', '#c678dd']

export function colorCompania(idCompania: number): string {
  return COLORES_COMPANIA[idCompania % COLORES_COMPANIA.length]
}

/** Texto de cada estado del camión. */
export const NOMBRE_ESTADO_CAMION: Record<EstadoCamion, string> = {
  EN_FABRICA: 'En la fábrica',
  DE_IDA: 'De ida',
  DE_REGRESO: 'De regreso',
}
