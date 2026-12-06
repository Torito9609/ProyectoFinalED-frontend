# Frontend del Simulador de Planta

Vista web del proyecto del curso **Estructuras de Datos** (UNAL), equipo Cristian Robayo y Kevin Toro.
El diseño completo y las decisiones del proyecto están en el `CLAUDE.md` del **backend**
(`../untitled/CLAUDE.md`, repositorio `Torito9609/ProyectoFinalED`), secciones 9, 16 y 18. Este archivo solo
recoge lo propio del frontend.

## Qué evalúa el profesor
Que las estructuras de datos queden muy claras (por qué, cómo se usan, cómo están implementadas). La vista
**suma mucho**: por eso el frontend es un juego con cámara fija. El framework no suma ni resta.

## Stack
- React 19 + TypeScript + Vite, React Three Fiber + drei (`three`).
- Sin librerías de estado, de estilos ni de pruebas por ahora. **No agregar dependencias sin proponerlo.**

## Reglas
1. **Solo `src/api/cliente.ts` conoce URLs y rutas.** El resto de la app llama a sus funciones. Así el
   cambio de rutas del commit 19 del backend (`/api/planta` → `/api/companias/{id}`) toca un solo archivo.
2. **Los tipos de `src/api/tipos.ts` copian `docs/API.md` del backend.** Si el contrato cambia, se cambia
   allá primero y luego aquí.
3. **El frontend no tiene lógica de simulación.** Solo dibuja el estado que devuelve la API y dispara
   acciones. Nunca decide qué elemento sale de una estructura: eso lo decide el backend.
4. **Sondeo:** `GET` del estado cada 500 ms (la compañía) o cada segundo (el dashboard), siempre (también
   en pausa), con `setTimeout` encadenado para que nunca haya dos peticiones a la vez. Sin WebSockets.
5. **Cámara fija** isométrica (sin `OrbitControls`).
6. **No dibujar estado interno que la estructura no expone** (por ejemplo, la capacidad de un `ArrayList`).
7. **HUD en HTML sobre el canvas**, con las cifras exactas (índices, `frente` y `final`, ticks restantes).
   El mundo 3D muestra el comportamiento; el HUD, los números.
8. **Los botones se deshabilitan** en los casos en que el backend respondería 409, para que el usuario vea por
   qué no puede usarlos; aun así, la regla la aplica el backend. Las reglas que se repiten van en
   `src/reglas.ts`.

## Cada estructura es un objeto del mundo
| Estructura (backend) | Objeto en la escena |
|---|---|
| Inventario (`ArrayList`) | Las máquinas en el piso, en orden de índice |
| Cola circular de lecturas | Tablero en anillo junto a cada máquina, con `frente` y `final` |
| Cola de eventos (FIFO) | Banda transportadora |
| Cola con prioridad P1–P4 | Tablero de 4 carriles (rojo, naranja, amarillo, azul) |
| Cola de técnicos (FIFO) | Banca donde hacen fila; caminan a la máquina |
| Pila de deshacer | Montón de carpetas, la cima arriba |
| Ranking (`TreeSet`, árbol rojo-negro) | Tabla del dashboard en el orden del backend; "solo candidatas" es la consulta por rango |
| Montículo de overhauls (`PriorityQueue`) | Panel del dashboard: la cima y el orden de salida, **nunca el árbol** (no se expone) |
| Técnicos del fabricante (FIFO) | Fila en el panel de overhauls; camión junto a la máquina `EN_OVERHAUL` |
| Árbol de segmentos (historial) | Gráfica SVG con la ventana [a, b]; el total y el pico los da el backend |
| Almacén de materiales (`EnumMap`, Entrega 3) | Tres depósitos junto a la fábrica, uno por material, que se llenan según las existencias; clic: panel con la compra |
| Ruta de cada pieza (cola FIFO de etapas) | Un cubo del color de la pieza sobre su máquina, con los ticks que le quedan; se desliza a la máquina siguiente |
| Bodega (cola FIFO con tope) | Un cuadro con una casilla por lugar; las piezas se acomodan en orden de llegada desde la salida |
| Grafo del mapa (Entrega 3) | Pestaña **Mapa**: la ciudad en cuadrícula; cada intersección es un nodo y cada calle una arista, de amarillo a rojo si tiene evento, con su costo encima |
| Ensambladora (`ArrayList` de líneas, índice = id; `EnumMap` de piezas y ventas) | Pestaña **Ensambladora**: una tarjeta por compañía con el producto elegido, la estación con su barra de avance, las piezas recibidas y lo vendido |
| Dijkstra del camión (Entrega 3) | Cada camión, del color de su compañía, avanza por las calles con su ruta punteada hasta el destino; la ruta cambia cuando llega a una intersección y otro camino quedó más barato |

## Convenciones
- Identificadores en español, sin tildes ni ñ (`usePlanta`, `MaquinaModelo`, `tamano`). Comentarios en
  español con tildes. Componentes en PascalCase, un componente por archivo.
- Colores de estados y prioridades en un solo lugar (`src/colores.ts`).

## Forma de trabajo (igual que el backend)
- Commits pequeños. Antes de cada uno: `npm run build` y `npm run lint`, resumir el diff, pedir permiso y
  esperar la revisión del equipo. **No hacer `commit` ni `push` sin permiso.**
- Mantenerlo simple: el equipo debe poder explicar todo el código en clase.
- Los commits hechos con Claude Code llevan la línea `Co-Authored-By` (registro del uso de IA).

## Plan
**Hito 1 (10 de noviembre):** proyecto Vite con React Three Fiber, tipos y cliente de la API, sondeo y HUD de
control con bitácora, escena isométrica con las máquinas, y rutas por compañía con pestañas.

**Hito 2 (10 y 12 de noviembre), terminado:**

| # | Commit | Contenido |
|---|---|---|
| F1 | `feat: tipos y cliente al día con la API de la Entrega 2` | Todos los DTOs y endpoints |
| F2 | `feat: seleccionar una máquina y acciones del operador` | Panel de máquina, deshacer y avisos |
| F3 | `feat: tablero en anillo de la cola circular` | Anillo en el piso y en el HUD |
| F4 | `feat: banda de eventos y tablero P1–P4` | Banda FIFO y 4 carriles |
| F5 | `feat: técnicos por especialidad y pila de carpetas` | Bancas FIFO y carpetas |
| F6 | `feat: modo manual y economía` | Modo, clasificar y asignar, caja, quiebra y resumen |
| F7 | `feat: vista del superusuario` | Dashboard, ranking y formularios de creación |
| F8 | `feat: overhauls y reemplazo` | Montículo, técnicos del fabricante, aprobar, reemplazar y camión |
| F9 | `feat: gráfica del historial por ventana de ticks` | Total y pico del árbol de segmentos |
| F10 | `docs: README y estado del frontend` | Este archivo y el README |

**Entrega 3** (sigue los hitos de la sección 19 del `CLAUDE.md` del backend; la numeración sigue en F11):

| # | Commit | Hito del backend | Contenido |
|---|---|---|---|
| F11 | `feat: pestaña del mapa de la ciudad` | 1 | `GET /api/mapa`: calles con evento, ensambladora, fábricas y el panel de eventos |
| F12 | `feat: piezas, almacenes y bodega` | 2 | Selector de pieza, almacenes con compra, piezas sobre las máquinas y bodega; se quita el control de carga |
| F13 | `feat: camiones con su ruta de Dijkstra` | 3 | Camiones moviéndose en el mapa con su ruta, panel de camiones, camión estacionado junto a la bodega y umbral de envío |
| F14 | `feat: pestaña de la ensambladora` | 4 | Una tarjeta por línea con el selector de producto, la estación y lo vendido; los vendidos en la etiqueta del mapa |
| F15 | `feat: costo de la fábrica nueva` | 5 | El formulario de crear compañía muestra el costo, que se duplica, y se deshabilita cuando ya no alcanza |
| F16 | `docs: README de la Entrega 3` | 6 | Las cuatro vistas, las estructuras nuevas y la captura del mapa |
| F17 | `fix: etiqueta del camión encimada en el mapa` | — | Cerca de la ensambladora o de su fábrica el camión no muestra etiqueta; alturas escalonadas por compañía |

**Pendiente (opcional, proponer antes de empezar):**
- Modelos 3D por tipo de máquina hechos en código (hoy todas son la misma caja con baliza).
- Técnicos con modelos `.glb` de un pack libre, y bloom en las balizas (necesita
  `@react-three/postprocessing`, una dependencia nueva).
- La dificultad al reiniciar, cuando el backend la retome (commit 14c, pospuesto).
- Manual de usuario y video de la Entrega 2, con capturas de este frontend.
