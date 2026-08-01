---
session_id: 04-nosql
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/04xx-*.html
  - reference/nosql.html
  - research/manifest-nosql.json
  - research/resources-nosql.md
  - learning-records/nosql-0001-*.md
---

# Sesión 04-nosql: convertir el corpus de NoSQL en lecciones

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

Convertir las 20 preguntas de **NoSQL** (`content/nosql-a.json` y `content/nosql-b.json`) en
**6 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

No hay lecciones previas de NoSQL. Arrancás de cero en el rango 04xx.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0401` | **Las familias y cómo se elige** | `nosql-01, nosql-04` | Documento, clave-valor, wide-column, grafo y search: qué problema resuelve cada una, y el criterio real para elegir entre SQL y NoSQL (que casi nunca es 'escala'). |
| `0402` | **CAP, PACELC y consistencia** | `nosql-02, nosql-03` | Por qué CAP se cita mal casi siempre, qué agrega PACELC, y el espectro de modelos de consistencia con lo que significa cada uno para el usuario final. |
| `0403` | **Modelar documentos** | `nosql-05, nosql-08, nosql-09, nosql-10` | Embeber contra referenciar y el límite de 16 MB, índices en Mongo, el aggregation pipeline, y qué garantizan (y qué no) las transacciones multi-documento. |
| `0404` | **Distribuir: sharding y replicación** | `nosql-06, nosql-07, nosql-15` | Elección de shard key y el hot partition, replica sets y read preference, y el modelo wide-column de Cassandra con su clave de partición. |
| `0405` | **Redis en serio** | `nosql-11, nosql-12, nosql-13, nosql-16` | Las estructuras más allá de string, RDB contra AOF y qué se pierde en cada una, cache-aside contra write-through, y locks distribuidos con su letra chica. |
| `0406` | **Los especializados** | `nosql-14, nosql-17, nosql-18, nosql-19, nosql-20` | El modelo de acceso de DynamoDB, cuándo un grafo gana de verdad, búsqueda vectorial, motores de búsqueda, y el patrón outbox para dual writes. |

## Verificá todo lo que afirmes

**Levantá Mongo y Redis de verdad** con containers propios:
```bash
docker run --detach --rm --name teach-mongo --network host mongo:7   # 27017
docker run --detach --rm --name teach-redis --network host redis:7   # 6379
```
Si esos puertos están tomados, cambialos. Los `explain()` de Mongo, los tiempos de un pipeline y el comportamiento de las estructuras de Redis van medidos, no de memoria. Bajá los containers al terminar.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

Docs oficiales de MongoDB y Redis, el paper de Dynamo para DynamoDB, y 'Designing Data-Intensive Applications' de Kleppmann para consistencia (está extraído en /home/agus/Escritorio/Yo/reader/coding/books/).

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-nosql.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/04xx-<slug>.html`, tus 6 lecciones, numeradas dentro de tu rango
- `reference/nosql.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-nosql.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-nosql.md`, las fuentes usadas
- `learning-records/nosql-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/nosql-*.css` y `assets/nosql-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `04xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 6 lecciones en `lessons/04xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/nosql.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-nosql.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/04-nosql`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
