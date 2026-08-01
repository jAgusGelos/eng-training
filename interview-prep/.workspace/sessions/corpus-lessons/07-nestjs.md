---
session_id: 07-nestjs
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/07xx-*.html
  - reference/nestjs.html
  - research/manifest-nestjs.json
  - research/resources-nestjs.md
  - learning-records/nestjs-0001-*.md
---

# Sesión 07-nestjs: convertir el corpus de NestJS en lecciones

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

Convertir las 20 preguntas de **NestJS** (`content/nestjs-a.json` y `content/nestjs-b.json`) en
**6 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

No hay lecciones previas de NestJS. Arrancás de cero en el rango 07xx.

Ojo con el encuadre: Nest es el framework que Agus usa en el trabajo, así que las lecciones tienen que sonar a decisiones de arquitectura reales, no a tour por la documentación.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0701` | **Módulos e inyección de dependencias** | `nestjs-01, nestjs-02, nestjs-03, nestjs-04, nestjs-06` | El contenedor de DI y cómo resuelve, providers custom (useClass, useFactory, useValue), los tres scopes y por qué REQUEST es caro, y cómo se rompen las dependencias circulares. |
| `0702` | **El ciclo de vida de un request** | `nestjs-07, nestjs-08, nestjs-09, nestjs-10, nestjs-11` | El orden exacto: middleware, guards, interceptors, pipes, handler, interceptors de salida, filtros. Validación con class-validator, autorización, y manejo de errores. |
| `0703` | **Módulos dinámicos y configuración** | `nestjs-05, nestjs-12` | forRoot y forRootAsync, cómo se escribe un módulo configurable, y config tipada con validación al arrancar. |
| `0704` | **Persistencia y testing** | `nestjs-13, nestjs-14` | TypeORM contra Prisma en el contexto de Nest, repositorios y transacciones, y cómo se testea con el módulo de test (qué mockear y qué no). |
| `0705` | **Más allá del REST** | `nestjs-15, nestjs-16, nestjs-17, nestjs-18` | Microservicios y transportes, jobs en background con BullMQ, GraphQL code-first, y WebSockets con gateways. |
| `0706` | **Performance y estructura** | `nestjs-19, nestjs-20` | Dónde se va el tiempo en una app Nest, Fastify contra Express, y cómo estructurar un proyecto que crece (por feature, no por capa técnica). |

## Verificá todo lo que afirmes

**Armá una app Nest mínima en tu scratchpad** (`npx @nestjs/cli new`) y verificá lo que afirmes. El orden del ciclo de vida se demuestra con un `console.log` en cada etapa y la salida real pegada en la lección: es el ejemplo más valioso que podés dar de este tema. No lo escribas de memoria.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

docs.nestjs.com es la fuente. Verificá contra la versión actual del framework y decí cuál usaste.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-nestjs.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/07xx-<slug>.html`, tus 6 lecciones, numeradas dentro de tu rango
- `reference/nestjs.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-nestjs.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-nestjs.md`, las fuentes usadas
- `learning-records/nestjs-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/nestjs-*.css` y `assets/nestjs-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `07xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 6 lecciones en `lessons/07xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/nestjs.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-nestjs.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/07-nestjs`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
