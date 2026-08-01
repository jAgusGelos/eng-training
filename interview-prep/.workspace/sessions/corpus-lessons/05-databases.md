---
session_id: 05-databases
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/05xx-*.html
  - reference/databases.html
  - research/manifest-databases.json
  - research/resources-databases.md
  - learning-records/databases-0001-*.md
---

# Sesión 05-databases: convertir el corpus de Databases en lecciones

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

Convertir las 20 preguntas de **Databases** (`content/databases-a.json` y `content/databases-b.json`) en
**6 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

No hay lecciones previas de este tema. Es el más conceptual de los ocho y el que más se parece a una entrevista de **system design**, así que las preguntas y los ejercicios tienen que tener esa forma: escenarios con requisitos y trade-offs, no definiciones.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0501` | **Escalar una base** | `databases-01, databases-02, databases-04, databases-06` | Vertical contra horizontal, réplicas de lectura y su lag, pooling de conexiones (y por qué se agota), y hashing consistente. |
| `0502` | **Que no se caiga y que se pueda recuperar** | `databases-03, databases-11` | Failover, split brain y quórum; backups completos contra incrementales, PITR, y el número que importa que es el RTO/RPO. |
| `0503` | **Cómo guarda los bytes** | `databases-07, databases-09, databases-12` | B-tree contra LSM-tree y qué carga favorece cada uno, series de tiempo, y OLTP contra OLAP con el porqué del columnar. |
| `0504` | **Modelar** | `databases-08, databases-10, databases-19` | Diseño de esquema, las tres estrategias de multi-tenancy con sus costos reales, y modelado orientado a las queries. |
| `0505` | **Cuando ya no entra en una sola base** | `databases-05, databases-13, databases-14, databases-15` | ACID contra BASE, sagas y 2PC, event sourcing y CQRS (con su costo, que es alto), y colas de mensajes con entrega at-least-once. |
| `0506` | **Operar** | `databases-16, databases-17, databases-18, databases-20` | Migrar entre motores sin downtime, qué métricas mirar, cifrado en reposo y en tránsito, y el árbol de decisión para elegir base. |

## Verificá todo lo que afirmes

Este tema es más conceptual, pero **lo que se pueda medir, se mide**. Levantá Postgres en el puerto 54333 (`--name teach-pg-databases`) para mostrar lag de réplica, agotamiento de pool, o el costo real de un índice en escrituras. Un número medido vale más que tres párrafos. Bajá el container al terminar.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

'Designing Data-Intensive Applications' (Kleppmann) y 'Distributed Systems' (Tanenbaum) están extraídos en /home/agus/Escritorio/Yo/reader/coding/books/ y son la fuente preferida acá. Citá capítulo y archivo real.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-databases.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/05xx-<slug>.html`, tus 6 lecciones, numeradas dentro de tu rango
- `reference/databases.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-databases.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-databases.md`, las fuentes usadas
- `learning-records/databases-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/databases-*.css` y `assets/databases-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `05xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 6 lecciones en `lessons/05xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/databases.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-databases.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/05-databases`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
