---
session_id: 03-sql
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/03xx-*.html
  - reference/sql.html
  - research/manifest-sql.json
  - research/resources-sql.md
  - learning-records/sql-0001-*.md
---

# Sesión 03-sql: convertir el corpus de SQL en lecciones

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

Convertir las 20 preguntas de **SQL** (`content/sql-a.json` y `content/sql-b.json`) en
**5 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

Las lecciones **0003** y **0004** ya cubren `EXPLAIN ANALYZE` (`sql-02`) y el orden lógico de evaluación (`sql-05` parcial, `sql-17` sargabilidad). **No las repitas.** Enlazalas y construí encima: podés asumir que ya sabe leer un plan.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0301` | **Índices: la estructura y cuándo duelen** | `sql-01, sql-10` | Cómo es un B-tree por dentro, qué cuesta mantener un índice en escrituras, índices compuestos y el orden de las columnas, covering index con INCLUDE. |
| `0302` | **Los tres algoritmos de join** | `sql-03` | Nested loop, hash join y merge join: cuándo elige cada uno el planner, con qué cardinalidades, y cómo se ve en el plan. |
| `0303` | **Transacciones, aislamiento y locks** | `sql-06, sql-07, sql-08` | ACID de verdad (qué NO garantiza cada letra), los niveles de aislamiento con las anomalías que previene cada uno, y cómo nacen los deadlocks. |
| `0304` | **Agregación, ventanas y NULL** | `sql-04, sql-05, sql-11, sql-12, sql-13` | Window functions contra GROUP BY, CTEs recursivas, IN contra EXISTS contra JOIN, y la semántica de NULL con el bug de NOT IN. |
| `0305` | **SQL a escala** | `sql-09, sql-14, sql-15, sql-16, sql-18, sql-19, sql-20` | N+1 en ORMs, paginación keyset, normalización y cuándo desnormalizar, upserts concurrentes, vistas materializadas, particionado y migraciones sin downtime. |

## Verificá todo lo que afirmes

**Levantá Postgres y capturá planes reales.** Usá tu propio container y puerto:
```bash
docker run --detach --rm --name teach-pg-sql --network host \
  --env POSTGRES_DB=teachdb --env POSTGRES_USER=teach --env POSTGRES_PASSWORD=teach \
  --env PGPORT=54331 postgres:16-alpine
```
Para los locks y deadlocks abrí **dos sesiones de psql** y provocá el deadlock de verdad: el mensaje de error de Postgres en la lección tiene que ser el que salió. Usá el componente `plan-explorer` para los planes (mirá cómo lo hace la 0003). Bajá el container al terminar.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

Documentación oficial de PostgreSQL (es la fuente, no un blog), use-the-index-luke.com para índices, y pgMustard para el diccionario de nodos.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-sql.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/03xx-<slug>.html`, tus 5 lecciones, numeradas dentro de tu rango
- `reference/sql.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-sql.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-sql.md`, las fuentes usadas
- `learning-records/sql-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/sql-*.css` y `assets/sql-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `03xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 5 lecciones en `lessons/03xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/sql.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-sql.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/03-sql`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
