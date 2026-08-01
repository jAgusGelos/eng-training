# Notes

Scratchpad de preferencias y observaciones sobre cómo enseñarle a Agus.

## Preferencias de formato (confirmadas)

- **Respuesta de corrido con beats en negrita.** Cada respuesta va redactada en prosa hablada,
  con los títulos de cada párrafo en negrita funcionando como índice memorizable. Feedback
  literal (2026-07-29): *"este tipo de respuesta es el que quiero para todos, me gusta cómo está
  organizada, se me hace mucho más fácil entenderla y después poder repetirla"*.
- **No listas de bullets sueltos** como respuesta principal. Los bullets sirven para checklists
  de referencia, no para la respuesta que va a decir en voz alta.
- **La claridad manda sobre la duración.** Feedback literal (2026-07-28): *"No importa que el
  material se alargue, lo importante es saber"*. No recortar el porqué ni los ejemplos para
  cumplir un target de minutos o de páginas.
- **Nada de em-dashes** en ningún texto entregable. Es regla global suya, no negociable.
- Arrancar por el **problema**, no por la definición. Analogías concretas. Una idea por oración.
- **Tema oscuro por defecto** en todo el material HTML. Pedido explícito (2026-07-30). El toggle
  de `assets/course.js` permite pasar a claro y lo recuerda en `localStorage`; al **imprimir**
  siempre sale en claro, para no quemar tinta.

## Tics de escritura a vigilar (pasada de humanizer, 2026-07-30)

Agus marcó "mucho AI slop" en la primera versión de las lecciones. Lo que había, medido:

| Tic | Aparecía | Qué hacer |
|---|---|---|
| "No es X. Es Y." (negation pivot) | 4 veces solo en la 0003 | Decir Y directo. Uno por documento como máximo |
| "Esa es toda la definición y de ahí sale todo lo demás" | 3 lecciones distintas | Es una fórmula. Usarla una vez o ninguna |
| "separa a quien X de quien Y" | 3 veces | Idem |
| "Y acá está el/la…" | 3 veces | Emphasis frame: ir al punto |
| "un detalle que…" / "casi nadie…" | 5 veces | Fórmula de dato exclusivo |
| "justamente" / "exactamente" | 14 veces | Muletilla salvo cuando la precisión importa de verdad |
| Superlativos ("el más común de todos") | varios | Inflan sin agregar información |

La burstiness estaba bien (0.64 a 0.93), así que el problema **no era el ritmo de las oraciones
sino el léxico y las fórmulas repetidas**. Lo que faltaba de verdad era **riesgo de autor**: cero
opiniones discutibles, cero errores propios, cero tradeoffs incómodos. Se agregaron: la corrección
de lo que le dije mal sobre `nextTick`, el experimento de correlación que no dio el resultado
esperado, el costo oculto de la paginación keyset, y una posición discutible sobre Context contra
Zustand.

**Nota:** el voice profile de `humanizer/voice-profiles/agustin.md` es su **voz hablada** para
escribir *como* él. Este material se escribe *para* él, en voz de profesor, así que ese perfil no
se aplica acá. Lo que sí se mantiene es el registro: voseo, informal, directo, sin adorno.

## Cómo aprende

- El conocimiento está; lo que falla es la **recuperación bajo presión**. Por eso el diseño
  apunta a storage strength: quiz de recall antes de mostrar la respuesta, no después.
- Le funciona el "no repetir": lista de errores concretos que ya cometió, con la corrección al
  lado. Eso está en `notes/practica.md` y conviene seguir alimentándolo.
- Tiene un corpus propio de 160 Q&A en `content/*.json` con video y PDF generados. Las lecciones
  deben **referenciar el `id` de la pregunta** correspondiente (`javascript-01`, `sql-02`,
  `react-08`, `react-09`) para que el material viejo y el nuevo se enganchen.

## Observaciones sobre el nivel

- Event loop del **browser**: sólido (7.5/10). Sabe macrotask vs microtask, la asimetría "una
  contra todas", que el render va entre macrotasks. Las fases de **Node** eran un bullet suelto
  de "si repreguntan", no conocimiento operativo. Ese era el hueco.
- SQL: no tiene nada trabajado en voz alta todavía. El corpus cubre `sql-02 Query plans` pero
  nunca lo practicó.
- React: nada trabajado en voz alta. Corpus cubre `react-08 Refs` y `react-09 Context`.

## La tanda de 8 sesiones paralelas (2026-07-31)

Ocho sesiones convirtieron los 8 temas del corpus en 47 lecciones. Lo que dejó aprendido:

- **Un `TEACHING.md` en el repo vale más que un prompt largo.** Las 8 sesiones produjeron material
  consistente porque leían el mismo archivo, no porque el prompt lo repitiera.
- **Tres sesiones ajustaron el corte de lecciones que les propuse** (typescript 6 en vez de 5,
  nosql 7 en vez de 6) y las tres lo justificaron citando el límite de 12 a 20 minutos. El brief
  funcionó como brief y no como jaula: conviene decir qué es negociable y qué no.
- **Cinco sesiones llegaron por separado al mismo problema de diseño**: agregar un árbol de
  decisión obligaba a editar un asset compartido que estaba prohibido tocar, así que cada una
  duplicó el motor. Ya está resuelto: `decision-tree.js` ahora lee el árbol de un
  `<script type="application/json">` inline. Los 8 duplicados quedan y funcionan.
- **Una sesión murió sin emitir su señal** (fundamentals). Había terminado todo. La señal la emitió
  el orquestador con `emitted_by` después de verificar los 12 outputs a mano. Si volvés a hacer
  esto, el monitor tiene que vigilar **el proceso de esa pestaña**, no el conteo global de
  procesos de Claude: con otras sesiones abiertas, el conteo global nunca baja.

## El corpus tiene datos incorrectos

Cada sesión que midió encontró errores en `content/*.json`: **más de 35 en total**. Los graves:

- El React Compiler **no** viene con React 19 (aparece mal en `react-05` y `react-19`).
- Memoizar de más **no** es mediblemente más lento (0,47 µs por hook).
- El ejemplo de prototype pollution **no reproduce** el ataque.
- El `EXCLUDE USING gist` de `databases-19` no compila sin `CREATE EXTENSION btree_gist`.
- En SQL, ocho afirmaciones del saber común no sobrevivieron a la medición (el nested loop forzado
  ganó 106 ms contra 198 ms del hash join; particionar no mejoró la lectura; `LATERAL` le ganó a
  la window function en top-N por grupo).

El detalle está en los 8 `learning-records/*-0001-*.md`. **Esos JSON generaron el PDF de 333
páginas y las 4,5 h de video**, así que mientras no se corrijan, el material viejo contradice al
nuevo. Corregir los JSON y volver a correr el pipeline es decisión de Agus.

## AWS: la excepción a la regla de medir (2026-07-31)

El bloque `09xx` (Lambda, ECS, SQS, EventBridge) es el primero que **no cumple** `TEACHING.md` §4,
la regla de que todo número se mide en esta máquina. No hay cuenta de AWS. Propuse medir con
LocalStack lo que sí es reproducible localmente y **Agus decidió que por ahora no hace falta**.

La regla que lo reemplaza: cada número sale de **doc oficial con fecha de consulta**, con el link
en la propia lección, y eso está declarado en tres lugares visibles (masthead de la 0901, callout
del índice, standfirst de `reference/aws.html`). Si un dato viene de un blog, se dice ahí mismo.

También es el primer tema **sin corpus**: las preguntas salieron de research sobre qué se pregunta
hoy, no de `content/*.json`. Detalle útil: los bancos de preguntas repiten números viejos (el
mensaje de SQS de 256 KB aparece en casi todos y hoy es 1 MiB), así que de ellos se tomó la
**forma** de la pregunta y nada más. El detalle está en
`learning-records/aws-0001-el-tema-sin-corpus-ni-mediciones.md`.

## Pendientes / ideas para próximas lecciones

- Interleaving: mezclar una pregunta de event loop dentro de la lección de SQL y viceversa,
  para forzar discriminación entre contextos. La 0901 ya hace algo de esto contra la 0104
  (un proceso Node multiplexa; un entorno de Lambda no), y funciona bien como contraste.
- Spacing: reencontrar las fases del event loop dentro de ~3 días y otra vez a los ~10.
- Falta una lección sobre `pg_stat_statements` (cómo elegir **qué** query optimizar antes de
  mirar el plan). Se menciona en la 0003 pero no se practica.
- ~~Falta bajar a práctica el thread pool de libuv y `UV_THREADPOOL_SIZE`~~. Hecho en la 0104,
  con las dos tandas de cuatro medidas y el experimento de `UV_THREADPOOL_SIZE=8` que no salió.
- Si el objetivo se corre hacia streaming: falta Kinesis y Kafka (MSK), que las `09xx` solo
  mencionan de pasada.
- La 0104 quedó larga: cubre dos preguntas de entrevista con dos respuestas de corrido (11 beats).
  Es la principal candidata a partirse en dos.
