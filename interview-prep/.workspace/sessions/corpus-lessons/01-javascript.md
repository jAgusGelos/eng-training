---
session_id: 01-javascript
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/01xx-*.html
  - reference/javascript.html
  - research/manifest-javascript.json
  - research/resources-javascript.md
  - learning-records/javascript-0001-*.md
---

# Sesión 01-javascript: convertir el corpus de JavaScript en lecciones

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

Convertir las 20 preguntas de **JavaScript** (`content/javascript-a.json` y `content/javascript-b.json`) en
**5 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

Las lecciones **0001** y **0002** ya cubren el event loop (`javascript-01`) a fondo, incluidas las fases de Node, el `await` en un `for`, la starvation y el thread pool. **No lo repitas.** Enlazá a esas lecciones cuando haga falta y usá el resto de las preguntas.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0101` | **Closures y el modelo de scope** | `javascript-02, javascript-05` | Qué captura un closure y cómo está implementado, hoisting, TDZ, var/let/const, y las fugas de memoria por closures. |
| `0102` | **Prototypes y `this`** | `javascript-03, javascript-04` | La cadena de prototipos, cómo se relaciona con `class`, y las cuatro reglas de binding de `this` con el bug clásico del callback. |
| `0103` | **Coerción e igualdad** | `javascript-06` | Las reglas reales de `==`, cuándo se justifica sobre `===`, y las trampas (`null`, `NaN`, objetos, arrays). |
| `0104` | **Promesas y async/await** | `javascript-07, javascript-08` | all / allSettled / race / any y el manejo de fallo parcial, en qué se transpila async/await, y el error de performance más común. |
| `0105` | **Copias, control de frecuencia e iteradores** | `javascript-09, javascript-10, javascript-11` | Shallow vs deep copy y qué rompe cada opción, debounce contra throttle implementados a mano, y los dos protocolos de iteración. |

## Verificá todo lo que afirmes

**Node está instalado** (v25.1.0). Escribí cada snippet a un archivo y corrélo de verdad: los órdenes de salida, los tiempos y los resultados de coerción van medidos, no de memoria. Para las fugas por closures podés usar `node --expose-gc` y `process.memoryUsage()`.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

MDN, la spec de ECMAScript cuando hay discusión, y para el modelo de ejecución las charlas de Jake Archibald. Verificá cada URL antes de citarla.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-javascript.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/01xx-<slug>.html`, tus 5 lecciones, numeradas dentro de tu rango
- `reference/javascript.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-javascript.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-javascript.md`, las fuentes usadas
- `learning-records/javascript-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/javascript-*.css` y `assets/javascript-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `01xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 5 lecciones en `lessons/01xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/javascript.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-javascript.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/01-javascript`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
