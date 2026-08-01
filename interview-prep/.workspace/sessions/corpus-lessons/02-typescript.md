---
session_id: 02-typescript
feature: corpus-lessons
depends_on: []
outputs:
  - lessons/02xx-*.html
  - reference/typescript.html
  - research/manifest-typescript.json
  - research/resources-typescript.md
  - learning-records/typescript-0001-*.md
---

# Sesión 02-typescript: convertir el corpus de TypeScript en lecciones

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

Convertir las 20 preguntas de **TypeScript** (`content/typescript-a.json` y `content/typescript-b.json`) en
**5 lecciones HTML** interactivas más **una hoja de referencia** del tema, con la misma calidad
que las lecciones 0001 a 0006.

No hay lecciones previas de TypeScript. Arrancás de cero en el rango 02xx.

## Agrupación sugerida

Es un punto de partida, no una orden. Si al leer el corpus ves un corte mejor, tomalo y explicá
por qué en tu learning record. Lo que **no** es negociable es que cada lección sea corta (12 a 20
minutos) y tenga un win concreto.

| # | Lección | Corpus | Qué cubre |
|---|---|---|---|
| `0201` | **Tipado estructural y el piso del sistema** | `typescript-01, typescript-02, typescript-08` | Por qué TS compara formas y no nombres, `any` contra `unknown` contra `never`, y cómo funciona el narrowing (type guards, `in`, `typeof`, predicados). |
| `0202` | **`type` contra `interface`, y los utility types** | `typescript-03, typescript-10, typescript-11` | Cuándo cada uno de verdad (no la lista de diferencias de blog), declaration merging, y los utility types que más se usan con su implementación real. |
| `0203` | **Genéricos, varianza y tipos condicionales** | `typescript-04, typescript-05, typescript-06, typescript-09` | Constraints e inferencia, covarianza y contravarianza con el caso de las funciones, `infer`, y mapped types. |
| `0204` | **Modelar con el sistema de tipos** | `typescript-07, typescript-12, typescript-13, typescript-17, typescript-18` | Uniones discriminadas y exhaustividad, `satisfies` contra la anotación, `as const`, template literal types y branded types. |
| `0205` | **El borde: config, runtime y declaraciones** | `typescript-14, typescript-15, typescript-16, typescript-19, typescript-20` | Los flags de strictness que importan, por qué los enums son problemáticos, decorators, archivos `.d.ts`, y por qué los tipos no validan nada en runtime (Zod y compañía). |

## Verificá todo lo que afirmes

**Verificá cada ejemplo compilándolo.** Creá un sandbox en tu scratchpad con `npm i -D typescript` y corré `npx tsc --noEmit --strict archivo.ts`. Los errores que cites tienen que ser el mensaje real del compilador, con su número (`TS2345`). Reportá la versión de TS que usaste.

**Si un dato del JSON del corpus está mal, arreglalo en la lección y anotalo en tu learning
record.** Ese JSON se escribió para un video y no fue auditado. No lo copies de fe.

Si un experimento no te da lo que esperabas, decilo en la lección. Es más valioso que maquillarlo.

## Fuentes

El TypeScript Handbook oficial, el release notes por versión, y para varianza y casos raros el repo de microsoft/TypeScript. Nada de blogs sin verificar.

Cada lección lleva **una fuente primaria recomendada** en un bloque `.source`, con el porqué de
esa y no otra. Anotá todas las que uses en `research/resources-typescript.md`, con su nivel de
confianza (A = doc oficial, B = autor reconocido, C = verificar).

## Alcance

**Escribís únicamente estos archivos:**

- `lessons/02xx-<slug>.html`, tus 5 lecciones, numeradas dentro de tu rango
- `reference/typescript.html`, la hoja de consulta densa e imprimible del tema
- `research/manifest-typescript.json`, **obligatorio**, con el formato que está en `TEACHING.md` §7
- `research/resources-typescript.md`, las fuentes usadas
- `learning-records/typescript-0001-<slug>.md`, qué aprendiste armando el tema, qué datos del corpus
  estaban mal, y qué le conviene estudiar después
- `assets/typescript-*.css` y `assets/typescript-*.js`, **solo si** necesitás un componente nuevo

**No tocás, bajo ninguna circunstancia** (los edita el orquestador al final, y hay siete sesiones
más en el mismo repo):

- `index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`
- cualquier archivo de `assets/` que ya exista (`course.css`, `course.js`, `event-loop-sim.*`,
  `plan-explorer.*`, `decision-tree.js`)
- las lecciones `0001` a `0006` y las referencias que ya existen
- `content/*.json` (es el insumo, se lee)
- cualquier archivo de otro rango que no sea `02xx`

Si necesitás un cambio en un asset compartido, **no lo hagas**: dejalo anotado en
`notas_para_el_orquestador` dentro de tu manifest.

## Criterios de done

- [ ] 5 lecciones en `lessons/02xx-*.html`, cada una completable en 12 a 20 minutos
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
- [ ] `reference/typescript.html` existe, es densa y se imprime bien
- [ ] Las páginas renderizan: verificalo con
      `google-chrome --headless=new --disable-gpu --no-sandbox --virtual-time-budget=4000 --dump-dom <archivo>`
      y confirmá que los componentes montados por JS aparecen en el DOM
- [ ] Cero enlaces internos rotos
- [ ] `research/manifest-typescript.json` completo y válido
- [ ] Los containers que hayas levantado están bajados

## Al terminar

Ejecutá `/session-sync done corpus-lessons/02-typescript`, declarando en `outputs` los archivos que produjiste
(la lista real, no el glob) y en `notes` una línea con lo esencial: cuántas lecciones, qué datos
del corpus estaban mal, y si dejaste algo pedido para el orquestador.

Si no pudiste terminar, señalá con `--failed` y explicá por qué en `notes`. Una sesión que muere
en silencio deja el índice del curso incompleto sin que nadie se entere.
