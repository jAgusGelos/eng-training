---
session_id: 08-fundamentals
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/08xx-*.html
  - reference/fundamentals.html
  - research/manifest-fundamentals.json
  - research/resources-fundamentals.md
  - learning-records/fundamentals-0001-*.md
---

# Sesión 08-fundamentals: convertir el corpus de Fundamentals & Systems en lecciones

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

Convertir las 20 preguntas de **Fundamentals & Systems** (`content/fundamentals-a.json` y `content/fundamentals-b.json`) en
**6 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

No hay lecciones previas de este tema. Cubre los huecos del quiz técnico de Silver.dev (https://docs.silver.dev/interview-ready/technical-fundamentals/quizzes), que es el que Agus usa como referencia.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0801` | **Complejidad de verdad** | `fundamentals-01, fundamentals-02, fundamentals-03` | Big O sin la ceremonia, el costo real de cada operación de array, y por qué un hash es O(1) amortizado con lo que pasa cuando no lo es. |
| `0802` | **Árboles y grafos** | `fundamentals-04, fundamentals-05` | Los tres recorridos de árbol y cuándo cada uno, BFS contra DFS, y cómo se detecta un ciclo. |
| `0803` | **Funcional contra imperativo** | `fundamentals-06, fundamentals-07` | Inmutabilidad, funciones puras y efectos, con el costo real en performance y cuándo conviene cada estilo. |
| `0804` | **Que la página cargue rápido** | `fundamentals-08, fundamentals-09, fundamentals-10` | Web Vitals (LCP, INP, CLS) y qué mueve cada uno, performance de cliente, y del lado del servidor. |
| `0805` | **Seguridad web** | `fundamentals-11, fundamentals-12, fundamentals-13, fundamentals-14, fundamentals-15` | XSS y sus tres tipos, CSRF y por qué SameSite ayuda, CORS (que es lo que MÁS se explica mal), CSP, y mitigación de DDoS. |
| `0806` | **La infraestructura entre el usuario y vos** | `fundamentals-16, fundamentals-17, fundamentals-18, fundamentals-19, fundamentals-20` | Load balancers L4 contra L7 y algoritmos, CDN y estrategias de invalidación, REST contra GraphQL, caché HTTP (los headers que importan), y rate limiting con sus algoritmos. |

## Verificá todo lo que afirmes

Lo que se pueda medir, medilo. Para complejidad, un benchmark real en Node con tamaños crecientes vale más que la tabla teórica: mostrá los milisegundos. Para CORS, levantá dos puertos y provocá el error real del browser (el mensaje exacto de la consola es oro didáctico). Para caché HTTP, `curl -I` contra un sitio real y pegá los headers.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

MDN para web y seguridad, OWASP para XSS/CSRF/CSP, web.dev para Vitals. El quiz de Silver.dev marca el alcance de lo que se pregunta.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-fundamentals.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/08xx-<slug>.html`, tus 6 lecciones, numeradas dentro de tu rango
- `reference/fundamentals.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-fundamentals.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-fundamentals.md`, las fuentes usadas
- `learning-records/fundamentals-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/fundamentals-*.css` y `assets/fundamentals-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `08xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 6 lecciones en `lessons/08xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/fundamentals.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-fundamentals.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/08-fundamentals`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
