# Cómo se escribe una lección en este workspace

Esta es la metodología del curso. Si estás por escribir una lección, leela entera antes de
abrir un archivo. Las lecciones `0001` a `0006` son la referencia viva: cuando algo acá no
alcance, mirá cómo lo resolvieron ellas.

---

## 1. La misión manda

Leé `MISSION.md` antes que nada. Todo lo que escribas se justifica contra eso: Agus da
entrevistas técnicas senior/staff y necesita **poder contestar en voz alta, ordenado y con
confianza**. No busca aprender el tema de cero.

Su problema nunca fue el conocimiento. Fue el **orden** al hablar. Por eso el material apunta a
memorizar la secuencia de beats, no el texto.

---

## 2. Anatomía de una lección

Una lección es **un archivo HTML autosuficiente** en `lessons/`, corto, con un win concreto.
Doce a veinte minutos. Si te pasás de eso, partila en dos.

El orden de las secciones no es negociable, porque está diseñado para producir retención:

1. **Masthead**: eyebrow (`Lección NN · Tema`), `h1`, standfirst de 2 o 3 líneas, meta-row con
   duración, id del corpus (`react-08`) y prerequisitos.
2. **El gancho**: por qué esta lección existe. Arrancá por el **problema**, nunca por la
   definición. Si hay un dato de su historial (una nota en `notes/practica.md`, un error que ya
   cometió), usalo.
3. **Recall inicial** (`.recall`): una pregunta que tiene que contestar **antes** de leer nada.
   Esto es lo que más rinde de toda la lección y casi nadie lo hace. Intentar recuperar algo
   antes de estudiarlo mejora la retención incluso cuando el intento falla.
4. **El conocimiento**: solo lo necesario para la habilidad que estás enseñando. Nada más.
5. **La parte interactiva**: simulador, explorador, árbol de decisión o tabla comparativa.
6. **Quiz** (`.quiz`): 2 o 3 preguntas de recuperación con feedback inmediato.
7. **La respuesta, de corrido**: el bloque más valioso de todos. Ver §3.
8. **No repetir**: tabla de dos columnas, "No digas" contra "Decí".
9. **Fuente primaria** (`.source`): la mejor fuente que encontraste, con por qué esa.
10. **Recordatorio al profesor** (`.ask-teacher`): que puede preguntarme.
11. **`.docnav`**: links a índice, lección anterior y siguiente, y su referencia.

---

## 3. La respuesta de corrido: el formato que funciona

Feedback textual de Agus (2026-07-29): *"este tipo de respuesta es el que quiero para todos, me
gusta cómo está organizada, se me hace mucho más fácil entenderla y después poder repetirla"*.

Se escribe así:

- Un `<ol class="beat-index">` con los **6 o 7 beats** en orden, que funciona como índice.
- Después un `<div class="answer">` con un párrafo por beat, cada uno abriendo con el nombre del
  beat en `<b>`.
- **Prosa hablada, de corrido.** Nada de bullets sueltos. Tiene que poder leerse en voz alta y
  sonar a una persona contestando en una entrevista, no a un documento.
- Teniendo los 6 títulos en orden, el contenido de cada uno ya lo sabe decir. Esa es toda la idea.

---

## 4. Verificá todo lo que afirmes

**Regla dura: si una lección dice un número, ese número se midió en esta máquina.**

Nada de datos de memoria, nada de ejemplos plausibles. Las lecciones existentes tienen tiempos
reales de Node v25.1.0 y planes reales de PostgreSQL 16.13 que se capturaron corriendo el código.

- ¿JavaScript o Node? Escribí el snippet, corrélo, pegá la salida real.
- ¿SQL? Levantá Postgres y capturá el plan de verdad:
  ```bash
  docker run --detach --rm --name teach-pg-<TEMA> --network host \
    --env POSTGRES_DB=teachdb --env POSTGRES_USER=teach --env POSTGRES_PASSWORD=teach \
    --env PGPORT=<PUERTO PROPIO> postgres:16-alpine
  ```
  Usá un **puerto distinto por sesión** (54330, 54331, …) y un nombre de container propio, que
  hay otras siete sesiones corriendo en paralelo. Bajalo cuando termines.
- ¿Doc oficial? Buscala y citá la URL real. No inventes secciones.
- Si un experimento **no** te da lo que esperabas, **decilo en la lección**. Vale más que
  maquillarlo. La 0003 tiene un ejemplo de esto y es de lo mejor que tiene.

---

## 5. Escribí como una persona

Agus rechazó la primera versión de este material por "mucho AI slop". Estos son los tics que
aparecieron, con su frecuencia real. No los repitas:

| Tic | Qué hacer |
|---|---|
| "No es X. Es Y." (negation pivot) | El tell número uno. Decí Y directo. Uno por documento como máximo |
| "Esa es toda la definición y de ahí sale todo lo demás" | Fórmula. Una vez en todo el curso, o ninguna |
| "X separa a quien A de quien B" | Idem |
| "Y acá está el/la…" | Emphasis frame. Andá al punto |
| "un detalle que…" / "casi nadie…" | Fórmula de dato exclusivo |
| "justamente" / "exactamente" | Muletillas, salvo cuando la precisión importa de verdad |
| "el más X de todos", "lo más importante es" | Inflan sin agregar información |
| Em-dashes (—) | **Prohibidos.** Regla global suya. Usá coma, punto, dos puntos o paréntesis |

Y lo que sí tiene que estar:

- **Riesgo de autor.** Una opinión discutible, un error propio, un tradeoff incómodo. Si nada en
  la lección puede estar equivocado, la lección no dice nada.
- **Tradeoffs reales.** Toda técnica que recomiendes tiene un costo. Nombralo.
- **Registro rioplatense informal**: voseo, "fijate", "andá", "mirá", "te va a pasar". Segunda
  persona directa. Sin adorno ni épica.
- **Ritmo variado.** Oraciones de tres palabras al lado de otras de treinta.
- Español para todo, **términos técnicos en inglés** sin traducir (event loop, thread pool,
  stale closure, prop drilling). Así los va a decir en la entrevista.

---

## 6. Componentes: reusar, no duplicar

En `assets/` ya está todo lo compartido. **Enlazalos, no los copies.**

| Archivo | Qué da |
|---|---|
| `course.css` | Tokens, tipografía, layout con sidenotes, callouts, quiz, recall, beat-index, tablas, árbol de decisión, print. Tema oscuro por defecto |
| `course.js` | Toggle de tema, quizzes con feedback, tarjetas de recall. Se activa solo por `data-*` |
| `event-loop-sim.{css,js}` | Simulador del event loop de Node, con 5 escenarios |
| `plan-explorer.{css,js}` | Visor de planes de EXPLAIN anotados línea por línea |
| `decision-tree.js` | Árboles de decisión (`data-dtree`) |

**Regla de oro para trabajo en paralelo: no edites ningún archivo de `assets/` que ya exista.**
Hay otras siete sesiones corriendo. Si necesitás un componente nuevo, creá archivos propios con
el prefijo de tu tema: `assets/<tema>-<componente>.css` y `.js`. Si tu componente le sirve a
todos, dejalo anotado en tu manifest y yo lo promuevo después.

Marcado de referencia (mirá cualquier lección para el detalle):

```html
<div class="quiz" data-quiz data-note="nota opcional al pie del feedback">
  <p class="quiz-kicker">Pregunta 1 de 3</p>
  <p class="q">¿La pregunta?</p>
  <div class="opts">
    <button class="opt" data-correct data-explain="por qué es esta">Opción</button>
    <button class="opt" data-explain="por qué no">Otra opción</button>
  </div>
</div>

<div class="recall" data-recall>
  <p class="prompt">Contestá antes de abrir.</p>
  <button class="reveal-btn">Ya contesté</button>
  <div class="hidden-body">…</div>
</div>
```

**Las opciones de cada quiz tienen que tener exactamente la misma cantidad de palabras.** Si no,
la correcta se detecta por la forma en vez de por saber. Verificalo antes de cerrar.

### Árboles de decisión: escribilos inline

`decision-tree.js` acepta el árbol como JSON adentro del propio div, así que **agregar uno nuevo
ya no obliga a editar ningún asset compartido**:

```html
<div class="dtree" data-dtree><script type="application/json">
{ "title": "¿Qué uso?", "start": "q1", "nodes": {
  "q1": { "q": "¿La pregunta?", "opts": [
      { "label": "Una opción", "hint": "aclaración corta", "to": "veredicto" },
      { "label": "La otra", "to": "q2" } ] },
  "veredicto": { "verdict": "lo que sea", "tone": "good",
                 "title": "Título del veredicto", "html": "<p>Por qué.</p>" } } }
</script></div>
```

`tone` acepta `good`, `warn` o `bad`. También existe `window.registerTree(nombre, arbol)` si
preferís armarlo desde JS.

Ocho sesiones escribieron su propio motor de árboles antes de que esto existiera, porque
`decision-tree.js` estaba en la lista de intocables y agregar un árbol requería editarlo. Los
duplicados siguen funcionando y no hace falta migrarlos, pero **para material nuevo usá esta
vía**, no copies otro motor.

---

## 7. Dónde va cada cosa (crítico: 8 sesiones en paralelo)

Cada sesión tiene su **rango de numeración** y **no escribe fuera de él**:

| Tema | Rango | Referencia |
|---|---|---|
| javascript | `lessons/01xx-*.html` | `reference/javascript.html` |
| typescript | `lessons/02xx-*.html` | `reference/typescript.html` |
| sql | `lessons/03xx-*.html` | `reference/sql.html` |
| nosql | `lessons/04xx-*.html` | `reference/nosql.html` |
| databases | `lessons/05xx-*.html` | `reference/databases.html` |
| react | `lessons/06xx-*.html` | `reference/react.html` |
| nestjs | `lessons/07xx-*.html` | `reference/nestjs.html` |
| fundamentals | `lessons/08xx-*.html` | `reference/fundamentals.html` |

**Archivos que NO se tocan** (los edita el orquestador al final, para evitar conflictos):
`index.html`, `MISSION.md`, `NOTES.md`, `RESOURCES.md`, `TEACHING.md`, cualquier `assets/*`
existente, y las lecciones `0001` a `0006`.

**Archivos propios que sí escribís:**

- `lessons/<NNxx>-<slug>.html` (tus 4 a 6 lecciones)
- `reference/<tema>.html` (una hoja de consulta densa e imprimible del tema)
- `learning-records/<tema>-0001-<slug>.md` (qué reveló armar el tema)
- `research/resources-<tema>.md` (las fuentes que usaste, con su calificación de confianza)
- `research/manifest-<tema>.json` (**obligatorio**, ver abajo)

El manifest es lo que me deja regenerar el índice sin pisarnos:

```json
{
  "tema": "react",
  "rango": "06xx",
  "lecciones": [
    { "file": "lessons/0601-fiber-reconciliacion.html",
      "titulo": "Fiber y reconciliación",
      "resumen": "Una línea de qué enseña.",
      "minutos": 15,
      "corpus": ["react-01"] }
  ],
  "referencia": "reference/react.html",
  "componentes_nuevos": [],
  "notas_para_el_orquestador": "cualquier cosa que deba saber"
}
```

---

## 8. Tu insumo

Las 20 preguntas de tu tema están en `content/<tema>-a.json` y `content/<tema>-b.json`. Cada una
trae `question`, `headline`, `points[]` (con `point` y `say`), a veces `code`, y un `tradeoff`.

**Ese JSON es materia prima, no un guión.** Agrupá las 20 preguntas por concepto en 4 a 6
lecciones, elegí qué profundizar y qué dejar para la referencia, y verificá los datos antes de
repetirlos: fueron escritos para un video, no auditados.

Cuando termines: dejá el manifest completo y bajá cualquier container que hayas levantado.
