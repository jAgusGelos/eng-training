---
session_id: 06-react
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/06xx-*.html
  - reference/react.html
  - research/manifest-react.json
  - research/resources-react.md
  - learning-records/react-0001-*.md
---

# Sesión 06-react: convertir el corpus de React en lecciones

## Antes de empezar

Trabajás en `/home/agus/Escritorio/eng-training/interview-prep`. No dependés de ninguna otra
sesión: arrancá de una. Hay **otras siete sesiones corriendo en paralelo** sobre el mismo
workspace, así que el aislamiento de archivos de la sección "Alcance" no es una sugerencia.

Leé, en este orden, antes de escribir una sola línea:

1. **`TEACHING.md`**: la metodología. Es obligatorio y define todo: la anatomía de una lección,
   el formato de "respuesta de corrido", la regla de verificar todo dato, la lista de tics de
   escritura prohibidos, y qué componentes reusar.
2. **`MISSION.md`**: por qué Agus estudia esto. Todo se justifica contra eso.
3. **`lessons/0003-leer-explain-analyze.html`** y **`lessons/0001-fases-event-loop-node.html`**:
   son la referencia viva de calidad. Mirá cómo están construidas, no solo qué dicen.
4. **`NOTES.md`**: preferencias de cómo enseñarle, y la tabla de tics que ya rechazó.

## Objetivo

Convertir las 20 preguntas de **React** (`content/react-a.json` y `content/react-b.json`) en
**6 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

Las lecciones **0005** y **0006** ya cubren refs contra state y props (`react-08`), y Context con su costo de re-render (`react-09`, y buena parte de `react-14`). **No las repitas.** Enlazalas y construí encima.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0601` | **Fiber y reconciliación** | `react-01` | Qué hace el algoritmo de diffing, qué cambió Fiber (trabajo interrumpible), las dos fases render y commit, y para qué sirve `key` de verdad. |
| `0602` | **setState, batching y stale closures** | `react-02, react-04` | Qué pasa realmente al llamar al setter, por qué React agrupa updates, el state como snapshot, y el problema del closure viejo con sus tres soluciones. |
| `0603` | **useEffect: cuándo sí y cuándo no** | `react-03, react-10` | El caso de uso legítimo (sincronizar con un sistema externo) contra los cuatro antipatrones, cleanup, y qué pasa si no limpiás. |
| `0604` | **Memoización y listas grandes** | `react-05, react-16` | Cuándo useMemo, useCallback y memo ayudan de verdad y cuándo son ruido, y cómo se arregla una lista de 10.000 filas (virtualización). |
| `0605` | **Hooks por dentro** | `react-06, react-07` | Por qué no se pueden llamar condicionalmente (la lista enlazada), y qué hace bueno a un custom hook. |
| `0606` | **React moderno** | `react-11, react-12, react-13, react-19` | Rendering concurrente con useTransition y useDeferredValue, cómo funciona Suspense, Server Components, y qué cambió en React 19. |

## Verificá todo lo que afirmes

Verificá contra **react.dev**, que es la fuente. Si citás una regla, citá la página. Para los ejemplos de re-render conviene un sandbox mínimo con Vite en tu scratchpad y el React DevTools Profiler, o al menos un `console.count()` en el render para mostrar el número real de renders. No afirmes cuántas veces renderiza algo sin haberlo contado.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

react.dev (docs nuevas, no las legacy), el blog de Mark Erikson para rendering behavior, y los RFCs de React para lo nuevo. `react-15`, `react-17`, `react-18` y `react-20` (forms, error boundaries, testing, micro-frontends) van a la referencia del tema si no entran en una lección.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-react.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/06xx-<slug>.html`, tus 6 lecciones, numeradas dentro de tu rango
- `reference/react.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-react.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-react.md`, las fuentes usadas
- `learning-records/react-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/react-*.css` y `assets/react-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `06xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 6 lecciones en `lessons/06xx-*.html`, cada una completable en 12 a 20 minutos
- [ ] Cada lección tiene: masthead, gancho, recall inicial, conocimiento, parte interactiva,
      quiz, respuesta de corrido con beat-index, tabla de "no repetir", fuente primaria,
      recordatorio al profesor y docnav
- [ ] **Todas las opciones de cada quiz tienen exactamente la misma cantidad de palabras**
      (verificalo contando, no a ojo)
- [ ] Todo número o salida que aparezca fue medido en esta máquina, y la lección dice con qué
      versión de qué
- [ ] Cero em-dashes (—) en todo lo que escribas. Cero tics de la tabla de `NOTES.md`
- [ ] Al menos un momento de riesgo de autor por tema: una opinión discutible, un tradeoff
      incómodo o un experimento que no salió
- [ ] `reference/react.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-react.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/06-react`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
