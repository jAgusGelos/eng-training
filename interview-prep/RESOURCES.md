# Resources

Fuentes de alta confianza para fundamentar las lecciones. Prioridad: documentación oficial
primero, después autores con reputación verificable, después blogs.

Leyenda de confianza: **A** = fuente primaria oficial · **B** = autor reconocido, verificable ·
**C** = útil pero verificar contra A.

---

## Event loop (Node y browser)

| # | Recurso | Tipo | Confianza | Para qué sirve |
|---|---------|------|-----------|----------------|
| R1 | [Node.js · The Event Loop, Timers, and process.nextTick()](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick) | Doc oficial | A | Las seis fases, en orden y con la definición canónica. La fuente de verdad para "cuáles son las fases". Incluye el ejemplo `setTimeout` vs `setImmediate` dentro de I/O y la advertencia de starvation con `nextTick` recursivo. |
| R2 | [Node.js · Don't Block the Event Loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop) | Doc oficial | A | Por qué bloquear importa, y el thread pool de libuv (qué usa el pool y qué no). |
| R3 | [Jake Archibald · In The Loop (JSConf.Asia)](https://www.youtube.com/watch?v=cCOL7MC4Pl0) | Charla | B | **Primaria recomendada para el modelo mental.** Visualiza el loop, las tasks, las microtasks y el rendering. 35 min. Es de browser, no de Node, pero es el mejor material que existe para *ver* el loop. |
| R4 | [Jake Archibald · Tasks, microtasks, queues and schedules](https://jakearchibald.com/2015/tasks-microtasks-queues-and-schedules/) | Artículo | B | La versión escrita de R3, con el ejemplo paso a paso que es el estándar de facto. |
| R5 | [HTML Standard · Event loops](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops) | Spec | A | La definición formal de "microtask checkpoint". Para cuando hay que zanjar una discusión. |
| R6 | [Deepal Jayasekara · Changes to timers and microtasks in Node v11](https://dev.to/deepal/changes-to-the-timers-and-microtasks-in-node-v11-0-0-and-above-43aa) | Artículo | B | El cambio de Node 11: las microtasks pasaron a drenarse después de **cada** callback, no al final de la fase. Explica por qué ejemplos viejos de internet dan otro resultado. |
| R7 | [libuv · Design overview](https://docs.libuv.org/en/v1.x/design.html) | Doc oficial | A | Qué hace libuv por debajo, el thread pool y el cálculo del timeout del poll. |

## PostgreSQL: planes de ejecución

| # | Recurso | Tipo | Confianza | Para qué sirve |
|---|---------|------|-----------|----------------|
| R8 | [PostgreSQL · Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) | Doc oficial | A | **Primaria recomendada.** Explica `cost`, `actual time`, `loops` (y que hay que multiplicar), `Rows Removed by Filter`, y el consejo de `BEGIN; … ROLLBACK;` para queries que escriben. |
| R9 | [PostgreSQL · EXPLAIN (referencia del comando)](https://www.postgresql.org/docs/current/sql-explain.html) | Doc oficial | A | Todas las opciones: `ANALYZE`, `BUFFERS`, `VERBOSE`, `SETTINGS`, `WAL`, `FORMAT`. |
| R10 | [pgMustard · EXPLAIN glossary](https://www.pgmustard.com/docs/explain) | Referencia | B | Diccionario de **cada tipo de nodo** y cada línea extra del plan. Cuando aparece algo que no reconocés en un plan, se busca acá. |
| R11 | [explain.dalibo.com](https://explain.dalibo.com/) · [explain.depesz.com](https://explain.depesz.com/) | Herramienta | B | Pegás el plan y te lo dibuja como árbol, marcando el nodo caro y las malas estimaciones. Usar siempre para planes de más de 15 líneas. |
| R12 | [PostgreSQL · auto_explain](https://www.postgresql.org/docs/current/auto-explain.html) | Doc oficial | A | Capturar planes reales de producción sin poder reproducir la query. |
| R13 | [PostgreSQL · pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html) | Doc oficial | A | Decidir **qué** query optimizar (por tiempo total acumulado), antes de mirar un plan. |
| R14 | [Use The Index, Luke!](https://use-the-index-luke.com/) | Libro online | B | Todo sobre índices y sargabilidad, agnóstico de motor. El capítulo de índices compuestos y el de paginación por keyset son los más útiles acá. |

## React

| # | Recurso | Tipo | Confianza | Para qué sirve |
|---|---------|------|-----------|----------------|
| R15 | [react.dev · Referencing Values with Refs](https://react.dev/learn/referencing-values-with-refs) | Doc oficial | A | **Primaria recomendada para refs.** Trae la tabla refs vs state y la regla de no leer/escribir `current` durante el render. |
| R16 | [react.dev · Manipulating the DOM with Refs](https://react.dev/learn/manipulating-the-dom-with-refs) | Doc oficial | A | El otro uso del ref: nodos del DOM, callback refs, `useImperativeHandle`. |
| R17 | [react.dev · Passing Data Deeply with Context](https://react.dev/learn/passing-data-deeply-with-context) | Doc oficial | A | **Primaria recomendada para Context.** La sección "Before you use context" y los casos de uso legítimos. |
| R18 | [react.dev · State as a Snapshot](https://react.dev/learn/state-as-a-snapshot) | Doc oficial | A | Por qué el state está congelado dentro de un render. Es la mitad de la diferencia con `ref`. |
| R19 | [Mark Erikson · Blogged Answers: A (Mostly) Complete Guide to React Rendering Behavior](https://blog.isquaredsoftware.com/2020/05/blogged-answers-a-mostly-complete-guide-to-react-rendering-behavior/) | Artículo | B | Mantenedor de Redux. La mejor explicación del costo de re-render de Context y de por qué `memo` no salva al consumidor. |
| R20 | [react.dev · Scaling Up with Reducer and Context](https://react.dev/learn/scaling-up-with-reducer-and-context) | Doc oficial | A | El patrón oficial de partir el context en state + dispatch. |

---

## Comunidades

Para la parte de **wisdom**: probar las respuestas con gente real, no solo con el material.

| Comunidad | Dónde | Para qué |
|-----------|-------|----------|
| **Silver.dev** (Discord + Interview Ready) | [docs.silver.dev](https://docs.silver.dev/interview-ready/) | Comunidad argentina/LatAm enfocada exactamente en esto: entrevistas técnicas para empresas de afuera. Ya usás su quiz como referencia en `README.md`. Es la de mayor encaje con la misión. |
| **r/ExperiencedDevs** | [reddit.com/r/ExperiencedDevs](https://www.reddit.com/r/ExperiencedDevs/) | Señal alta sobre qué se pregunta de verdad en niveles senior/staff, y sobre cómo se evalúa la comunicación. |
| **Postgres Slack / r/PostgreSQL** | [postgresteam.slack.com](https://postgres-slack.herokuapp.com/) · [r/PostgreSQL](https://www.reddit.com/r/PostgreSQL/) | Pegar un plan real y pedir lectura. Es la forma más rápida de calibrar si estás leyendo bien un `EXPLAIN`. |

> Si preferís no sumarte a ninguna, decilo y dejo de proponerlas. Pero al menos para SQL
> conviene: leer planes ajenos es lo que más rápido construye el ojo.

---

## Pendiente de conseguir

- [ ] Un recurso de referencia sobre **concurrencia acotada** en JS (semáforos, `p-limit`) que
      no sea el README de la librería.
- [ ] Algo bueno y corto sobre `EXPLAIN` en **MySQL/InnoDB**, por si la entrevista no es Postgres.

---

# Fuentes por tema

Las juntó cada sesión al armar su tema. Formato y calificación de confianza igual que arriba.


---

## Databases

Nivel de confianza: **A** = doc oficial o código fuente · **B** = autor reconocido ·
**C** = verificar antes de repetir.

Todo lo que en las lecciones aparece como número medido se generó en esta máquina y está
en la sección final de este archivo, no viene de ninguna de estas fuentes.

## A · Doc oficial y código fuente

| Fuente | Para qué se usó | Lección |
|---|---|---|
| [PostgreSQL 16 · Connection Settings](https://www.postgresql.org/docs/16/runtime-config-connection.html) | `max_connections`, `superuser_reserved_connections`, modelo de proceso por conexión | 0501 |
| [PostgreSQL 16 · Log-Shipping Standby Servers](https://www.postgresql.org/docs/16/warm-standby.html) | Replicación streaming, `primary_conninfo`, `hot_standby` | 0501, 0502 |
| [PostgreSQL 16 · Continuous Archiving and PITR](https://www.postgresql.org/docs/16/continuous-archiving.html) | Base backup + archivado de WAL, recovery target | 0502 |
| [PostgreSQL 16 · Replication Slots](https://www.postgresql.org/docs/16/warm-standby.html#STREAMING-REPLICATION-SLOTS) | Por qué sin slot el primario recicla WAL que la standby necesita | 0502 |
| [PostgreSQL 16 · Row Security Policies](https://www.postgresql.org/docs/16/ddl-rowsecurity.html) | La única fuente que dice con todas las letras que el owner bypassea sin `FORCE` y que superuser y `BYPASSRLS` bypassean siempre | 0504 |
| [PostgreSQL 16 · Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html) | `CHECK`, `EXCLUDE`, índices únicos parciales | 0504 |
| [PostgreSQL 16 · btree_gist](https://www.postgresql.org/docs/16/btree-gist.html) | La extensión que falta en el código del corpus para el `EXCLUDE` mixto | 0504 |
| [PostgreSQL 16 · Monitoring Database Activity](https://www.postgresql.org/docs/16/monitoring-stats.html) | `pg_stat_activity`, `pg_stat_replication`, `pg_stat_statements`, `pg_buffercache` | 0501, 0506 |
| [PostgreSQL 16 · Routine Vacuuming](https://www.postgresql.org/docs/16/routine-vacuuming.html) | Transaction ID wraparound y el modo de falla | 0506 |
| [PostgreSQL 16 · Table Partitioning](https://www.postgresql.org/docs/16/ddl-partitioning.html) | Partition pruning, `DROP` de partición | 0503 |
| `src/backend/storage/buffer/freelist.c` (fuente de PostgreSQL 16) | Tamaño real del ring buffer `BAS_BULKREAD`. Es la única forma de confirmar los 256 kB que medí, porque la doc de usuario no lo documenta como número | 0503 |
| [PostgreSQL 16 · pgbench](https://www.postgresql.org/docs/16/pgbench.html) | Semántica del flag `-C` (reconecta por transacción), que es lo que hace medible el costo del handshake | 0501 |
| [PgBouncer · Features](https://www.pgbouncer.org/features.html) | Los tres modos de pooling y qué rompe transaction mode | 0501 |

## B · Autores reconocidos

| Fuente | Para qué | Lección |
|---|---|---|
| **DDIA** (Kleppmann), cap. 3 *Storage and Retrieval* · `reader/coding/books/designing-data-intensive-applications-the-big-ideas-behind-r/chapters/` | B-tree contra LSM derivados desde cero, y column-oriented storage. Fuente primaria de la 0503 | 0503 |
| **DDIA**, cap. 5 *Replication* | Síncrono contra asíncrono planteado desde el problema, no desde la config | 0501, 0502 |
| **DDIA**, cap. 1 *Reliable, Scalable and Maintainable* | Distinción fault contra failure, y el argumento de que el error humano domina las caídas | 0502 |
| **DDIA**, cap. 9 *Consistency and Consensus* | Por qué 2PC bloquea, de dónde salen las garantías de entrega | 0505 |
| **DDIA**, cap. 11 *Stream Processing* | Logs contra colas, exactly-once y su frontera real | 0505 |
| **Distributed Systems** (Tanenbaum y van Steen) · `reader/coding/books/distributed-systems-principles-and-paradigms/chapters/` | Tratamiento formal de commit protocols. Más árido, y es donde está la prueba de por qué el problema es difícil | 0505 |
| **Learning Domain-Driven Design** (Khononov) · `reader/coding/books/learning-domain-driven-design/chapters/` | Value objects y aggregates: por qué el invariante vive con el dato | 0504 |
| **Fundamentals of Software Architecture** (Richards y Ford) · `reader/coding/books/fundamentals-of-software-architecture/chapters/` | Architecture characteristics, para justificar elección de datastore por atributos de calidad | 0506 |
| [Dynamo paper (Amazon, 2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) | Hashing consistente con virtual nodes tal como se usa en producción | 0501 |

## C · Verificar antes de repetir

| Afirmación | Estado |
|---|---|
| "Abrir una conexión cuesta de 20 a 50 ms" (corpus `databases-04`) | **Depende del contexto.** Medí 3,97 ms sobre loopback sin TLS. El rango del corpus aplica a red real con handshake TLS. En la lección se dice así |
| "Pasado el core count, más conexiones reducen el throughput total" (corpus `databases-04`) | **Parcialmente falso.** En 16 cores el throughput siguió subiendo hasta 256 clientes y recién bajó en 400. Lo que sí ocurre desde ~2x cores es que la latencia crece linealmente sin ganancia de throughput |
| "El backup físico es mucho más rápido en las dos direcciones" (corpus `databases-11`) | **Solo en el restore.** Sacar el backup empató (16,13 s contra 15,75 s). El restore fue 24x |
| "Un scan analítico desaloja el working set del buffer cache" (corpus `databases-12`) | **Falso para sequential scans en Postgres.** Ring buffer de 256 kB. Es cierto para accesos por índice sobre muchas filas |
| "El lag en tiempo se ve perfecto en un sistema ocioso y salta bajo carga" (corpus `databases-17`) | **Al revés de lo medido.** En reposo `replay_lag` reportó 0,213 s con 48 bytes pendientes; bajo carga reportó 0,010 s con 181 kB pendientes. La conclusión del corpus (medir en bytes) sigue siendo correcta, el razonamiento no |
| Código del `EXCLUDE USING gist` (corpus `databases-19`) | **No compila** sin `CREATE EXTENSION btree_gist`. Corregido en la lección |
| "Compresión de 10 a 20 veces en TimescaleDB" (corpus `databases-09`) | **No verificado.** No levanté TimescaleDB. En la lección se presenta como característica del producto, sin número propio |
| Ratios de compresión columnar en general | **No verificado directamente.** Lo que sí medí es el efecto de proyección (12,3x menos bloques leyendo 4 columnas en vez de 23), que es una parte del beneficio, no todo |

## Lo que se midió acá, y con qué

Entorno: **PostgreSQL 16.13** (imagen `postgres:16-alpine`, container `teach-pg-databases`,
puerto 54333), 16 cores, 31 GB de RAM, **Node v25.1.0**. Réplica de streaming levantada como
segunda instancia dentro del mismo container, en el puerto 54334.

Herramientas usadas: `pgbench` 16.13, `pg_basebackup`, `pg_dump`, y las extensiones
`pg_stat_statements`, `pg_buffercache`, `pg_prewarm`, `pgstattuple`, `pgcrypto`, `btree_gist`.

- Barrido de throughput y latencia contra cantidad de clientes (`pgbench -c`, 12 s por punto)
- Costo del handshake (`pgbench -C` contra conexión persistente)
- Memoria por conexión inactiva (memoria del container con 1 backend contra 96)
- Agotamiento de `max_connections` y el mensaje `FATAL` real
- Remapeo de claves con módulo contra ring, 200.000 claves, en Node
- `pg_dump` y `pg_basebackup` con sus dos restores, sobre una base de 3251 MB
- Réplica de streaming: fallo sin slot, funcionamiento con slot, lag en bytes contra segundos,
  y el intento fallido de reproducir una lectura vieja
- UUIDv4 contra UUIDv7 contra bigserial: tamaño, densidad de hoja (`pgstatindex`) y buffers
  tocados por lote de inserts
- `DELETE` contra `DROP` de partición sobre 10 M de filas, con espacio y dead tuples
- Partition pruning contra tabla plana con índice, ambas en caliente
- Tabla de 23 columnas contra tabla de 4, bloques y tiempo del mismo reporte
- Contenido del buffer cache antes y después de un seq scan y de un index scan (`pg_buffercache`)
- Matriz de RLS con cuatro combinaciones de rol y `FORCE`
- Constraints: `CHECK` de dos lados, índice único parcial, `EXCLUDE` con y sin `btree_gist`
- Event sourcing: violación de PK compuesta, replay completo contra replay desde snapshot
- Dedupe con `ON CONFLICT DO NOTHING RETURNING`
- Privilegio mínimo: los tres errores de DDL del rol de la app
- Inyección: el mismo input como parámetro y concatenado
- `pg_stat_statements` ordenado por media contra por total

---

## Fundamentals

Nivel de confianza:

- **A** = documentación oficial del que hace la cosa (MDN, web.dev, Node, V8, la spec).
- **B** = autor o institución reconocida, sin ser la fuente normativa.
- **C** = hay que verificarlo antes de repetirlo.

Todas las URLs se verificaron con `curl` el **2026-07-31**: las 20 devolvieron `200`.

---

## Fuentes primarias, una por lección

| Lección | Fuente | Nivel | Por qué esa |
|---|---|---|---|
| 0801 | [V8 · Elements kinds in JavaScript](https://v8.dev/blog/elements-kinds) | A | Explica lo que ninguna tabla de complejidad dice: un array de JS es un objeto con un backing store que V8 elige entre varias representaciones, y se degrada a modo diccionario con huecos o tipos mezclados. Es lo que explica por qué mis mediciones contradijeron la teoría |
| 0802 | [Sedgewick y Wayne · Algorithms, cap. 4: Graphs](https://algs4.cs.princeton.edu/40graphs/) | B | Trae la traza paso a paso de cada recorrido sobre un grafo concreto. Es el material que convierte «pila contra cola» en algo que se ve |
| 0803 | [MDN · `Array.prototype.reduce()`, *When to not use reduce()*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce#when_to_not_use_reduce) | A | Doc oficial contradiciendo el dogma: documenta el `O(N^2)` del spread en el acumulador, recomienda mutarlo cuando es local, y cita un caso real (TanStack Table) |
| 0804 | [web.dev · Web Vitals](https://web.dev/articles/vitals) | A | Define las métricas y sus umbrales. De ahí salen los tres números y el detalle del percentil 75 |
| 0805 | [OWASP · XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) | A | Está organizada por **contexto de salida**, con una regla por contexto. Es lo que convierte «escapá el input» en algo accionable |
| 0806 | [MDN · HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) | A | La única de las cinco piezas de la lección con una spec pública, y desarma con ejemplos las cuatro confusiones (`no-cache` contra `no-store`, `private`, `s-maxage`, `Vary`) |

---

## Todas las fuentes, por tema

### Complejidad y estructuras de datos

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [V8 · Elements kinds in JavaScript](https://v8.dev/blog/elements-kinds) | A | Por qué un array de JS no es un array; modo diccionario |
| [MDN · `Map`, sección *Objects vs. Maps*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map) | A | Comparación oficial `Map` contra objeto. Nota: la comparación oficial **no** usa el argumento de performance, que es lo que mis mediciones desmienten |
| [Node · `--stack-size`](https://nodejs.org/api/cli.html#--stack-size-size) | A | Confirma que el límite de recursión es un tamaño en KB, no una cantidad de llamadas |

### Grafos

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [Sedgewick y Wayne · Algorithms, cap. 4](https://algs4.cs.princeton.edu/40graphs/) | B | Recorridos, detección de ciclos, orden topológico, representaciones |

### Estilos de programación

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [MDN · `reduce()`, *When to not use reduce()*](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce#when_to_not_use_reduce) | A | El `O(N^2)` del spread en el acumulador y el caso de TanStack Table |
| [MDN · `structuredClone()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone) | A | Qué clona y qué no (ciclos, `Map`, `Set`, `Date`; falla con funciones) |

### Performance

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [web.dev · Web Vitals](https://web.dev/articles/vitals) | A | Umbrales de LCP, INP y CLS, y el percentil 75 |
| [web.dev · LCP](https://web.dev/articles/lcp) | A | Qué cuenta como elemento LCP |
| [web.dev · INP](https://web.dev/articles/inp) | A | Reemplazo de FID y definición de la métrica |
| [web.dev · CLS](https://web.dev/articles/cls) | A | Cómo se calcula el puntaje de shift |
| [web.dev · Optimize INP](https://web.dev/articles/optimize-inp) | A | Cortar tareas largas, `scheduler.yield()` |
| [Google SRE Book · Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) | A | Los cuatro golden signals |
| [Node · `perf_hooks.monitorEventLoopDelay`](https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions) | A | La API con la que medí el delay del event loop |

### Seguridad

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [OWASP · XSS Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html) | A | Codificación por contexto de salida; allowlist contra blocklist |
| [OWASP · CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) | A | Qué cubre y qué no cubre `SameSite`; patrones de token |
| [MDN · CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) | A | Lista exacta de pedidos simples; preflight; `Vary: Origin` |
| [MDN · `Set-Cookie`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie) | A | Semántica de `SameSite` Lax, Strict y None. **La afirmación sobre navegaciones top-level con Lax viene de acá, no de mi medición** (ver el learning record) |
| [MDN · Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) | A | Directivas y semántica de Report-Only |
| [Google · Strict CSP](https://csp.withgoogle.com/docs/strict-csp.html) | A | Plan de adopción con nonce y `strict-dynamic`, escrito por quienes lo diseñaron |

### Infraestructura

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [MDN · HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) | A | Frescura contra validación, las cuatro directivas confundibles, `Vary` |
| [Amazon Builders' Library · Timeouts, retries and backoff with jitter](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/) | B | Timeouts, reintentos acotados, jitter, cascada de fallas |
| [Google Cloud · Reliability framework](https://cloud.google.com/architecture/framework/reliability) | B | Health checks, liveness contra readiness, degradación gradual |
| [graphql.org · Best practices](https://graphql.org/learn/best-practices/) | B | N+1 en resolvers, límites de complejidad de query |

### Alcance del temario

| Fuente | Nivel | Para qué se usó |
|---|---|---|
| [Silver.dev · Technical fundamentals quizzes](https://docs.silver.dev/interview-ready/technical-fundamentals/quizzes) | B | Marca qué se pregunta de verdad en estas entrevistas. Es el quiz que Agus usa de referencia |

---

## Mediciones propias (todo lo que dice un número en las lecciones)

Ninguna de estas cifras salió de una fuente externa: todas se corrieron en esta máquina mientras
se escribían las lecciones. Los scripts quedaron en el scratchpad de la sesión.

| Script | Qué mide | Aparece en |
|---|---|---|
| `bench-complejidad.mjs` | push/unshift, includes/Set, bucle escondido, shift/pop, crecimiento | 0801 |
| `bench-n-chico.mjs` | Array contra `Set` con n chico, y el costo de construir el `Set` | 0801 |
| `bench-hash.mjs` | `Map` contra objeto, picos de resize, búsqueda binaria, early exit en microsegundos | 0801, 0803 |
| `proto.mjs` | Prototype pollution: asignación directa contra merge recursivo | 0801 |
| `bench-grafos.mjs` | Profundidad de stack, pico DFS/BFS, ciclos, marcar al encolar, path contra padres | 0802 |
| `bench-funcional.mjs` | Cadena de métodos contra `for`, heap asignado, spread en `reduce`, aliasing | 0803 |
| `vitals-lab.mjs` | LCP, CLS y long tasks sobre dos versiones de la misma página (5 corridas cada una) | 0804 |
| `bench-servidor.mjs` | Event loop delay, percentiles contra media, N+1, timeout | 0804 |
| `xss-lab.mjs` | El mismo payload en cuatro contextos de salida | 0805 |
| `csrf-lab.mjs` | `SameSite` con banco y atacante en sites distintos | 0805 |
| `cors-lab.mjs` | Tres corridas: sin CORS, con origen, con preflight completo. Log del servidor | 0805 |
| `csp-lab.mjs` | Sin CSP, Report-Only y estricta con nonce, sobre la misma página | 0805 |
| `bench-infra.mjs` | Rate limiting (los tres algoritmos), hashing consistente, réplicas virtuales | 0806 |
| `bench-lb.mjs` | Round robin contra least connections, con percentiles | 0806 |
| `rest-gql.mjs` | Bytes, viajes, revalidación condicional y N+1 de resolvers | 0806 |
| `curl -I` a jsDelivr, unpkg, MDN y web.dev | Headers de caché reales de producción | 0806 |

**Entorno:** Node v25.1.0, Google Chrome 151.0.7922.71, curl 8.5.0, Linux 7.0.0-28-generic.
Puertos usados (todos liberados al terminar): 54380 a 54389.

---

## Javascript

Nivel de confianza: **A** = doc oficial o especificación · **B** = autor reconocido ·
**C** = verificar antes de repetir.

Todas las URLs se chequearon con una request real el 2026-07-31 y devolvieron 200.

## A · Doc oficial y especificación

| Fuente | URL | Dónde se usa |
|---|---|---|
| MDN · Closures | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures | Fuente primaria de la 0101. Es la única explicación corta que trata el caso de closures hermanas compartiendo scope |
| MDN · `let` | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let | TDZ y binding por iteración en el `for`, 0101 |
| MDN · Inheritance and the prototype chain | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain | Fuente primaria de la 0102. La distinción `.prototype` contra `[[Prototype]]` |
| MDN · `this` | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this | Las cuatro reglas y los casos de callbacks, 0102 |
| MDN · Equality comparisons and sameness | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness | Fuente primaria de la 0103. Es la que compara los **cuatro** mecanismos incluido SameValueZero |
| TC39 · IsLooselyEqual (ECMA-262) | https://tc39.es/ecma262/multipage/abstract-operations.html#sec-islooselyequal | Los doce pasos de `==`, de donde salen las cinco reglas resumidas en la 0103 |
| MDN · `structuredClone` | https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone | Lista de tipos soportados y `DataCloneError`, 0103. Verifiqué el texto exacto: *"DataCloneError DOMException: Thrown if any part of the input value is not serializable"* |
| MDN · `Promise` | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise | Tabla de combinadores y condiciones de asentamiento, 0104 |
| MDN · `AbortController` | https://developer.mozilla.org/en-US/docs/Web/API/AbortController | Cancelación real contra `race`, 0104 |
| MDN · `WeakMap` | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/WeakMap | Semántica de claves débiles, 0101 |
| MDN · Iteration protocols | https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols | Fuente primaria de la 0105. Separa iterable de iterator antes de mostrar `function*` |
| Node.js · Don't Block the Event Loop (or the Worker Pool) | https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop | Fuente primaria de la 0104. La única que trata el hilo de JS y el pool de cuatro en el mismo texto |
| Node.js · `worker_threads` | https://nodejs.org/api/worker_threads.html | API de hilos, 0104 |
| Node.js · CLI y variables de entorno | https://nodejs.org/api/cli.html | `UV_THREADPOOL_SIZE`, `--expose-gc` |
| Chrome DevTools · Fix memory problems | https://developer.chrome.com/docs/devtools/memory-problems/ | Método de los dos snapshots y shallow contra retained size, 0101 |

## B · Autor reconocido

| Fuente | URL | Dónde se usa | Nota |
|---|---|---|---|
| v8.dev · Fast properties in V8 | https://v8.dev/blog/fast-properties | Hidden classes y dictionary mode, 0102 | Es el blog del equipo de V8. Lo cito como contexto del experimento de `setPrototypeOf`, **no** como respaldo del claim del corpus, que no pude reproducir |
| David Corbacho · Debouncing and Throttling Explained Through Examples | https://css-tricks.com/debouncing-throttling-explained-examples/ | Fuente primaria de la 0105 para frecuencia | Tiene demos interactivas: se ve la diferencia en vez de leerla |
| Lodash · documentación de `debounce` y `throttle` | https://lodash.com/docs/ | `maxWait`, leading y trailing, 0105 | Vale leer el código: `throttle` ahí es `debounce` con `maxWait` |
| Jake Archibald · In The Loop (JSConf.Asia) | https://www.youtube.com/watch?v=cCOL7MC4Pl0 | Modelo mental del loop | Ya citada en la lección 0001. No la repito como fuente primaria en 01xx para no duplicar |
| Kyle Simpson · You Don't Know JS, capítulo de `this` | (libro) | Las cuatro reglas con ese orden de precedencia, 0102 | Es la exposición canónica de esa formulación. Sin URL: es libro |

## C · Verificar antes de repetir

Estas no las cité en las lecciones. Las anoto porque aparecen primeras al buscar y **contradicen
lo que medí**, así que si más adelante alguien las encuentra, que sepa que ya se chequearon.

| Claim que circula | Estado | Qué medí |
|---|---|---|
| "Mutar el prototipo tira el objeto a dictionary mode y lo hace órdenes de magnitud más lento" | **No reproducido** | Acceso a propiedad propia: 10,2 ms contra 10,2 ms, sin cambio. Acceso a propiedad heredada: 10,4 contra 14,2 ms, un 37% |
| "Las promesas perdedoras de un `Promise.all` generan unhandled rejections" | **Falso** | `all` se suscribe a todas: cero warnings. El warning sale con promesas que armás y no le pasás |
| "Al extraer un método se pierde `super`" | **Falso** | `[[HomeObject]]` es un slot de la función y viaja con ella. Lo que se pierde es `this` |
| "`structuredClone` es nativo, así que es la opción rápida" | **Falso** | 40,08 ms contra 19,81 ms del round-trip de JSON sobre 50.000 objetos. Es la opción **correcta**, no la rápida |
| "CommonJS no puede requerir ESM" | **Vencido** | En Node v25.1.0 `require()` de un ESM sincrónico funciona. Falla con `ERR_REQUIRE_ASYNC_MODULE` solo si hay top-level await |
| "Las funciones curried son más lentas" | **No reproducido** | 0,4 ms contra 0,4 ms por millón de llamadas. El costo real es el stack trace y la inferencia de TypeScript |
| "`Object.freeze` cuesta performance en producción" | **Impreciso** | Leer no cuesta nada medible. Cuesta congelar, y sobre todo cuesta cuando algo intenta escribir: 3.789 ms contra 0,42 ms por millón de escrituras |

## Entorno de las mediciones

- Node **v25.1.0**, Linux 7.0.0-28-generic, Intel i7-11800H, 16 núcleos lógicos.
- Fecha: **2026-07-31**.
- Los experimentos de memoria corrieron con `node --expose-gc`, cada variante en su
  **propio proceso**, forzando tres GC antes de leer `process.memoryUsage().heapUsed`.
- Los micro-benchmarks calientan la función antes de medir y reportan el promedio.
- **Advertencia honesta**: la máquina tenía otras siete sesiones de este mismo curso corriendo en
  paralelo. Los números de latencia con paralelismo alto (el intento con `UV_THREADPOOL_SIZE=8`)
  están contaminados y así quedó dicho en la lección 0104. Los números que dependen de conteos
  (cuántas veces corrió un debounce, cuántos requests hizo un generador, cuánta memoria quedó
  retenida) no dependen de la carga de la máquina y son reproducibles.

---

## Nestjs

Nivel de confianza: **A** = doc oficial · **B** = autor reconocido o estándar de la industria ·
**C** = verificar antes de repetir.

Todo lo que en las lecciones aparece como número o como salida de consola **no viene de acá**:
se midió en esta máquina. Las fuentes de abajo se usaron para el modelo conceptual, para las
citas textuales y para confirmar URLs.

## Documentación oficial de NestJS (A)

Versión contra la que se verificó: **Nest 11.1.28**. Las páginas del sitio son una SPA, así que
el texto se leyó del markdown fuente en
`github.com/nestjs/docs.nestjs.com/tree/master/content`, que es lo que el sitio publica.

| URL | Para qué se usó | Citas que salieron de acá |
|---|---|---|
| [faq/request-lifecycle](https://docs.nestjs.com/faq/request-lifecycle) | El orden numerado de las 10 etapas, lección 07.3 y referencia | *"they will run in the order of the last parameter with a pipe to the first"*; *"first in last out"* para los interceptors |
| [fundamentals/injection-scopes](https://docs.nestjs.com/fundamentals/injection-scopes) | Los tres scopes, el contagio y los durable providers, lección 07.2 | *"The `REQUEST` scope bubbles up the injection chain. A controller that depends on a request-scoped provider will, itself, be request-scoped."* · *"a properly designed application that leverages request-scoped providers should not slow down by more than ~5% latency-wise"* |
| [fundamentals/custom-providers](https://docs.nestjs.com/fundamentals/custom-providers) | Las cuatro formas de bindear, sección *DI fundamentals*, lección 07.1 y 07.2 | Fuente primaria recomendada de la 07.1 |
| [fundamentals/circular-dependency](https://docs.nestjs.com/fundamentals/circular-dependency) | `forwardRef`, lección 07.1 | *"The order of instantiation is indeterminate"*, y la advertencia sobre ciclos con `Scope.REQUEST` que terminan en dependencias undefined |
| [techniques/validation](https://docs.nestjs.com/techniques/validation) | `ValidationPipe`, `whitelist`, `forbidNonWhitelisted`, lección 07.4 | Fuente primaria recomendada de la 07.4 |
| [techniques/configuration](https://docs.nestjs.com/techniques/configuration) | `ConfigModule`, `validate`, `registerAs`, lección 07.4 | |
| [fundamentals/dynamic-modules](https://docs.nestjs.com/fundamentals/dynamic-modules) | `forRoot` / `forFeature` / `forRootAsync` y `ConfigurableModuleBuilder`, lección 07.4 | |
| [fundamentals/testing](https://docs.nestjs.com/fundamentals/testing) | `Test.createTestingModule`, `overrideProvider`, y sobre todo *Overriding globally registered enhancers*, lección 07.5 | Fuente primaria recomendada de la 07.5. Es la sección que lleva a la idea de registrar los globales con `APP_PIPE` |
| [techniques/performance](https://docs.nestjs.com/techniques/performance) | El adapter de Fastify, lección 07.6 | *"fastify is much **faster** than Express, achieving almost two times better benchmarks results"*. Es el origen del "2x" que la lección matiza con la medición propia |
| [microservices/basics](https://docs.nestjs.com/microservices/basics) | Transportes y el modelo de `@MessagePattern` / `@EventPattern`, lección 07.6 | Fuente primaria recomendada de la 07.6 |
| [techniques/queues](https://docs.nestjs.com/techniques/queues) | BullMQ contra Bull, lección 07.6 | Confirma que Bull está en modo mantenimiento y BullMQ es el que se desarrolla |
| [websockets/gateways](https://docs.nestjs.com/websockets/gateways) | Gateways, lección 07.6 | |
| [graphql/quick-start](https://docs.nestjs.com/graphql/quick-start) | Code-first contra schema-first, lección 07.6 | |

Todas las URLs de la tabla se verificaron con `curl` y devuelven 200 al 2026-07-31.

## Documentación de otras piezas del stack (A)

| URL | Para qué |
|---|---|
| [TypeScript · `emitDecoratorMetadata`](https://www.typescriptlang.org/tsconfig/#emitDecoratorMetadata) | El mecanismo real de la inyección. Segunda fuente de la lección 07.1: la doc de Nest lo da por sabido |
| [Node · `AsyncLocalStorage`](https://nodejs.org/api/async_context.html) | La alternativa al scope REQUEST, y qué pasa al llamar `getStore()` fuera de un `run()`. Lección 07.2 |
| [Node · `monitorEventLoopDelay`](https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions) | La métrica de lag del event loop. Segunda fuente de la lección 07.6 |

## Estándares y patrones (B)

| URL | Para qué |
|---|---|
| [microservices.io · Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) | El patrón de outbox de la lección 07.5. Chris Richardson, referencia canónica |

## Corpus propio (C, se auditó)

`content/nestjs-a.json` y `content/nestjs-b.json`, 20 preguntas. Materia prima escrita para un
video y **no auditada**. Se verificaron sus afirmaciones una por una contra la doc y contra
mediciones. Las correcciones están en
[`learning-records/nestjs-0001-lo-que-revelo-medirlo.md`](../learning-records/nestjs-0001-lo-que-revelo-medirlo.md).

## Lo que se midió, y con qué

Laboratorio en un scratchpad, fuera del repo. Versiones exactas:

```
Nest 11.1.28 · @nestjs/schedule 6.1.3 · express 5.2.1 · fastify 5.10.0
class-validator 0.15.1 · class-transformer 0.5.1 · rxjs 7.8.2 · zod 4.4.3
Node v25.1.0 · TypeScript 7.0.2
```

| Experimento | Qué produjo | Aparece en |
|---|---|---|
| App con `console.log` en cada etapa del pipeline | El orden real de las 10 etapas, y el orden inverso de los pipes de parámetro | 07.3, componente `nestjs-lifecycle` |
| Guard que rechaza más body inválido | `HTTP 401`, con el pipe sin ejecutar | 07.3 |
| `tap` / `catchError` / `finalize` en un interceptor, con y sin excepción | `tap` no corre en el error; `finalize` corre siempre | 07.3 |
| `getAllAndOverride` contra `getAllAndMerge` sobre el mismo metadata | `true` contra `[true,false]`, que es truthy siempre | 07.3 |
| `Reflect.getMetadata('design:paramtypes')` sobre cuatro clases | La metadata literal: interface como `Object`, sin decorador array vacío | 07.1, referencia |
| Provider no exportado, ciclo en dos archivos, ciclo en un archivo | Tres mensajes de error distintos y el criterio para distinguirlos | 07.1, árbol `nest-di-error` |
| `forwardRef` en ambos lados del ciclo | Bootea y la inyección queda bien | 07.1 |
| Cadena de 4 providers, singleton contra hoja REQUEST, 9.000 requests | 4 instancias contra 37.212, y +26,1% de latencia | 07.2, barra `scopes` |
| Factory async que rechaza | El arranque muere con el `ECONNREFUSED` propagado | 07.2, 07.4 |
| Matriz de 3 configuraciones de `ValidationPipe` por 3 bodies | El anidado llega `{}` con 201; la conversión implícita debilita los validadores de tipo | 07.4 |
| Schema de Zod contra 5 valores de `DATABASE_URL` | `z.url()` acepta `localhost:5432` y `javascript:alert(1)` | 07.4 |
| `createNestApplication` con y sin replicar `main.ts`, y con `APP_PIPE` | 201 contra 400 con el mismo body | 07.5, referencia |
| autocannon sobre Nest/Express contra Nest/Fastify, 3 rutas | 1,54x / 1,35x / 1,10x, y el serializer costando 4x | 07.6, barra `fastify` |
| Endpoint barato con y sin un `pbkdf2Sync` concurrente | p50 de 0,7 ms a 145,9 ms, lag p99 del loop de 11 a 159,3 ms | 07.6, barra `bloqueo` |
| 3 instancias con el mismo `@Cron` por segundo | 9 ejecuciones donde debía haber 3 | 07.6, referencia |

---

## Nosql

Nivel de confianza: **A** = documentación oficial del proyecto · **B** = autor reconocido o paper
· **C** = verificar antes de citar.

---

## Fuentes primarias por lección

| Lección | Fuente primaria | Nivel | Por qué esa |
|---|---|---|---|
| 0401 | [Martin Fowler · PolyglotPersistence](https://martinfowler.com/bliki/PolyglotPersistence.html) y [DatabaseThaw](https://martinfowler.com/bliki/DatabaseThaw.html) | B | El contenido es una decisión de arquitectura. La doc de cada motor está escrita para convencerte de usar ese motor. |
| 0402 | [Eric Brewer · CAP Twelve Years Later (InfoQ, 2012)](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/) | B | Es el autor del teorema desarmando personalmente la lectura de "elegí dos". Citar que Brewer la desautorizó cierra la discusión. |
| 0403 | [MongoDB · Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) y [Design Patterns](https://www.mongodb.com/docs/manual/data-modeling/design-patterns/) | A | Los patrones tienen nombre canónico (extended reference, subset) y conviene usar ese nombre en la entrevista. |
| 0404 | [MongoDB · The ESR Guideline](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) | A | La sigla ESR se pregunta por su nombre; conviene haber leído la fuente de la que salió el nombre. |
| 0405 | [MongoDB · Choose a Shard Key](https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/) | A | Enumera los criterios con el vocabulario que usa el entrevistador (cardinalidad, frecuencia, monotonicidad) sin vender hashed ni ranged. |
| 0406 | [Martin Kleppmann · How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) | B | La doc de Redis explica cómo usar el lock; este artículo explica qué **no** garantiza, que es la parte que se pregunta. De acá sale el fencing token. |
| 0407 | [Chris Richardson · Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) | B | Es el único de los cinco temas donde hay una respuesta correcta y la mayoría llega con una incorrecta. Enuncia problema, solución y consecuencias en una lectura corta. |

---

## Documentación oficial (nivel A)

### MongoDB
- [Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) · embeber contra referenciar.
- [Design Patterns](https://www.mongodb.com/docs/manual/data-modeling/design-patterns/) · extended reference, subset, bucket.
- [ESR Guideline](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) · el orden de campos en índices compuestos.
- [Explain Results](https://www.mongodb.com/docs/manual/reference/explain-results/) · cada campo del plan, incluidos `usedDisk` y `spills`.
- [Aggregation Pipeline Optimization](https://www.mongodb.com/docs/manual/core/aggregation-pipeline-optimization/) · **qué reordenamientos hace el optimizer y bajo qué condiciones**. Fuente de la corrección sobre `$match`.
- [Sort Operations / memory limits](https://www.mongodb.com/docs/manual/reference/method/cursor.sort/#sort-and-index-use) · el límite de memoria del sort bloqueante.
- [Choose a Shard Key](https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/)
- [Replica Set Write Concern](https://www.mongodb.com/docs/manual/reference/write-concern/) · incluye que el default es `majority` desde la 5.0.
- [Read Preference](https://www.mongodb.com/docs/manual/core/read-preference/)
- [Transactions](https://www.mongodb.com/docs/manual/core/transactions/) · `withTransaction` y el reintento de transitorios.
- [TTL Indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)

### Redis
- [Data types](https://redis.io/docs/latest/develop/data-types/) · las estructuras y su complejidad.
- [Persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) · RDB, AOF, fork y copy-on-write.
- [Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) · cada política de `maxmemory-policy`; confirma que el default es `noeviction`.
- [HyperLogLog](https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/) · el 0,81% es error **estándar**, no una cota.
- [SET (opciones NX / PX)](https://redis.io/docs/latest/commands/set/)
- [Distributed locks / Redlock](https://redis.io/docs/latest/develop/use-cases/patterns/distributed-locks/) · leer **junto con** el artículo de Kleppmann, que discute sus límites.

### PostgreSQL y pgvector
- [pgvector · README (HNSW e IVFFlat)](https://github.com/pgvector/pgvector#hnsw) · documenta `hnsw.ef_search` y advierte sobre el filtrado. De acá salió el experimento de recall de la 0407.
- [PostgreSQL · SELECT ... FOR UPDATE SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)
- [PostgreSQL · JSON Functions and Operators](https://www.postgresql.org/docs/current/functions-json.html)

### Cassandra y DynamoDB
- [Cassandra · Data Modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html) · arranca explícitamente por "empezá por las consultas".
- [AWS · NoSQL Design for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html) · single-table design y dónde no conviene.
- [AWS · Designing partition keys to distribute load](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-uniform-load.html) · hot partitions y write sharding.

---

## Libros (nivel B)

Extraídos en `/home/agus/Escritorio/Yo/reader/coding/books/`.

| Libro | Capítulos usados | Para qué |
|---|---|---|
| `designing-data-intensive-applications-the-big-ideas-behind-r` | cap. 2 (Data Models and Query Languages) | La mejor comparación entre relacional, documento y grafo, con la historia de por qué el relacional ganó la primera vez. Lección 0401. |
| idem | cap. 3 (Storage and Retrieval) | Índice invertido, LSM-trees contra B-trees. Sostiene por qué las escrituras de Cassandra son baratas (0405) y qué hay debajo de un motor de búsqueda (0407). |
| idem | cap. 5 (Replication) | Por qué el failover es difícil de verdad, y el lag de replicación como métrica operativa. Lecciones 0402 y 0405. |
| idem | cap. 6 (Partitioning) | Hot spots, rebalanceo, y particionado por rango contra por hash. Lección 0405. |
| idem | cap. 9 (Consistency and Consensus) | Linearizabilidad, por qué es cara, y por qué causal suele alcanzar. Lección 0402. |
| idem | cap. 11 (Stream Processing) | Change data capture y el log como fuente de verdad. Sostiene la variante CDC del outbox en 0407. |
| `learning-domain-driven-design` | capítulos de agregados | El agregado de DDD y el documento de Mongo son la misma idea vista desde dos lados. Sostiene la 0403. |
| `distributed-systems-principles-and-paradigms` | capítulos de consistencia y replicación | Vocabulario formal de los modelos de consistencia detrás de las garantías de sesión de la 0402. |

- [Daniel Abadi · PACELC (paper)](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf) · **B**. Ocho páginas, se lee en una sentada.

---

## Verificado en esta máquina (nivel A, medición propia)

Todo número que aparece en las lecciones salió de acá. Containers propios del tema, bajados al
terminar.

| Motor | Versión | Container / puerto |
|---|---|---|
| MongoDB | 7.0.39 | `teach-mongo-nosql`, puerto 27417, replica set `rs0` de un nodo |
| Redis | 7.4.10 | `teach-redis-nosql`, puerto 6479 |
| PostgreSQL + pgvector | 16.14 | `teach-pg-nosql`, puerto 54334, imagen `pgvector/pgvector:pg16` |

El replica set de un solo nodo fue necesario para transacciones multi-documento, write concern
`majority` y `rs.status()`: un `mongod` standalone no los soporta. Eso implica que los números de
write concern son un **piso**: en un replica set real de tres nodos repartidos entre regiones,
`majority` suma además la ida y vuelta entre máquinas.

---

## Marcadas como C (verificar antes de citar)

- **"El 0,81% de error del HyperLogLog"**: la cifra es correcta como *error estándar* (una sigma),
  y se cita mal como si fuera una cota superior. Mi medición de 100.000 elementos dio 1,512%, que
  está dentro de dos sigmas. Si lo vas a decir, decilo como error estándar.
- **"pgvector resuelve el filtrado por metadata"**: aparece en varios artículos y en material de
  marketing. Lo reproduje y **no es exacto**: pgvector sufre el mismo post-filtrado de cualquier
  índice ANN. Lo que gana es visibilidad (`EXPLAIN`) y la opción de caer a un scan exacto.
- **Cualquier artículo de blog sobre límites de MongoDB anterior a 2022**: los límites de memoria
  del sort y el comportamiento de volcado a disco cambiaron en la 4.4 y en la 6.0. Verificá el
  parámetro contra tu servidor con `db.adminCommand({getParameter: 1, <nombre>: 1})` antes de
  repetir un número.

---

## React

Nivel de confianza: **A** = doc oficial · **B** = autor reconocido · **C** = verificar antes de usar.

Todas las páginas de react.dev se consultaron el **2026-07-31**. Cuando una lección cita algo
entre comillas, la cita sale de la página que figura acá.

---

## A · Documentación oficial

| Fuente | Para qué se usó | Dónde aparece |
|---|---|---|
| [react.dev · Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state) | Estado atado a la posición del árbol; mismo componente en la misma posición conserva estado; cambio de tipo lo destruye; `key` como reseteo explícito | 0601 (fuente primaria) |
| [legacy.reactjs.org · Reconciliation](https://legacy.reactjs.org/docs/reconciliation.html) | El O(n³) y las dos heurísticas. **react.dev no reemplazó esta página**, así que sigue siendo la fuente del dato | 0601, referencia |
| [react.dev · Render and Commit](https://react.dev/learn/render-and-commit) | Las tres etapas; *"Rendering is React calling your components"*; *"React only changes the DOM nodes if there's a difference between renders"*; la pureza del render | 0601 |
| [react.dev · State as a Snapshot](https://react.dev/learn/state-as-a-snapshot) | El modelo de render como foto congelada | 0602 (fuente primaria) |
| [react.dev · Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates) | La cola de updates y la forma funcional | 0602 |
| [react.dev · `useState`](https://react.dev/reference/react/useState) | El bailout por `Object.is`, con la salvedad de que *"in some cases React may still need to call your component before skipping the children"* | 0602 |
| [react.dev · Blog: React v18](https://react.dev/blog/2022/03/29/react-v18) | Batching automático (comparación explícita con React 17); *"Concurrency is not a feature, per se"*; *"rendering is interruptible"* | 0602, 0606 |
| [react.dev · You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) | Los dos casos donde no hace falta un effect y el render extra que cuesta el estado derivado | 0603 (fuente primaria) |
| [react.dev · Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects) | *"You can't 'choose' your dependencies"*; el encuadre de empezar y parar una sincronización; el cleanup entre re-ejecuciones | 0603 |
| [react.dev · `StrictMode`](https://react.dev/reference/react/StrictMode) | El ciclo setup → cleanup → setup y que es solo de desarrollo | 0603 |
| [react.dev · `useMemo`](https://react.dev/reference/react/useMemo) | La sección *"Should you add useMemo everywhere?"*, el umbral de **1 ms**, y la frase *"There is no significant harm to doing that either"* | 0604 (fuente primaria) |
| [react.dev · React Compiler (introduction)](https://react.dev/learn/react-compiler/introduction) | Estado estable; soporta React 17, 18 y 19; es un plugin de build aparte; recomienda **dejar** la memoización existente | 0604, 0606 |
| [react.dev · Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks) | La lista completa, incluidos `try`/`catch`/`finally` y el early return. **No explica el porqué** | 0605 (fuente primaria) |
| [react.dev · Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks) | Qué extraer, el prefijo `use`, estado aislado por llamada | 0605 |
| [react.dev · `useRef`](https://react.dev/reference/react/useRef) | *"Do not write or read `ref.current` during rendering, except for initialization"* y la init perezosa | 0605, referencia |
| [react.dev · `useTransition`](https://react.dev/reference/react/useTransition) | Responsividad y no velocidad; interrumpible; los tres caveats (inputs de texto, callback inmediato, acceso al setter) | 0606 |
| [react.dev · `useDeferredValue`](https://react.dev/reference/react/useDeferredValue) | Los dos renders, el render de fondo interrumpible, que **no evita requests**, y la diferencia con debounce | 0606 |
| [react.dev · `Suspense`](https://react.dev/reference/react/Suspense) | La lista de qué lo activa y la frase *"Suspense does not detect when data is fetched inside an Effect or event handler"* | 0606 (clave), referencia |
| [react.dev · Server Components](https://react.dev/reference/rsc/server-components) | *"render ahead of time, before bundling"*; build time o por request; la distinción con SSR; la composición por children | 0606 |
| [react.dev · Blog: React v19](https://react.dev/blog/2024/12/05/react-19) | Qué shipeó de verdad; `useFormStatus` se importa de `react-dom`; *"we will deprecate and remove `forwardRef`"*; **el compilador no figura** | 0606 (fuente primaria) |
| [react.dev · `Component`](https://react.dev/reference/react/Component) | Error boundaries siguen siendo clases; qué no atrapan; la excepción de `startTransition`; recomienda `react-error-boundary` | referencia |
| [react.dev · `createRoot`](https://react.dev/reference/react-dom/client/createRoot) | Las opciones `onUncaughtError`, `onCaughtError` y `onRecoverableError` de React 19 | referencia |

## B · Autores reconocidos

| Fuente | Para qué | Nota |
|---|---|---|
| [acdlite/react-fiber-architecture](https://github.com/acdlite/react-fiber-architecture) | Fiber como unidad de trabajo, punteros `child` / `sibling` / `return`, *"a virtual stack frame"* | Lo escribió Andrew Clark, del equipo de React. Es un documento viejo y sigue siendo la mejor explicación pública del modelo |
| [Mark Erikson · A (Mostly) Complete Guide to React Rendering Behavior](https://blog.isquaredsoftware.com/2020/05/blogged-answers-a-mostly-complete-guide-to-react-rendering-behavior/) | Por qué `memo` no salva al consumidor de un context | Ya citado en la lección 06. Mantenedor de Redux |

## C · Verificar antes de repetir

| Afirmación | Estado | Qué hice |
|---|---|---|
| TanStack Virtual es la opción por defecto para virtualizar | **C** | Es lo que dice el corpus y coincide con lo que veo, pero no lo verifiqué contra una fuente A ni lo corrí. En la lección aparece como recomendación, no como dato medido |
| `content-visibility: auto` como atajo antes de virtualizar | **C** | Es CSS estándar y está bien documentado en MDN, pero **no lo medí acá**. Aparece como "vale probarla", sin número |
| Que las transiciones descartan trabajo parcial | **C para mí** | Está en la doc (A), pero **no lo pude reproducir** con mi harness porque `act()` fuerza flush sincrónico. Lo digo así en la 0606 |
| React Hook Form rinde mejor en formularios grandes | **C** | Del corpus. Es plausible y consistente con el mecanismo, pero no lo medí. En la referencia aparece como criterio, sin número |
| MSW / Testing Library como práctica recomendada | **C** | react.dev ya no tiene documentación de testing, así que no hay fuente A. Queda en la referencia como criterio de la comunidad |

---

## Mediciones propias

Ninguna de estas salió de una fuente: se corrieron en esta máquina el 2026-07-31.

- **Entorno:** Linux 7.0.0-28-generic · Node **v25.1.0** · React y react-dom **19.2.8** · jsdom **29.1.1** ·
  Google Chrome **151.0.7922.71** (headless).
- **Conteos de render, orden de effects y lista de hooks:** Node + jsdom + `react-dom/client` con
  `act()`. Build de desarrollo de React (sin `NODE_ENV`), que hace verificaciones extra.
- **Nodos del DOM, layout y virtualización:** app bundleada con esbuild
  (`NODE_ENV=production`) y corrida en Chrome headless, midiendo con `performance.now()` y
  forzando layout con `scrollHeight` + `getBoundingClientRect()`.
- **Costo de `useMemo`:** medianas de 15 muestras alternadas de 20.000 renders cada una, con el
  resultado mandado a un acumulador para que V8 no elimine el cálculo. La primera versión de este
  experimento estaba mal y se documenta en el learning record.

Los scripts (`exp1` a `exp6`, `harness.mjs`, el bundle del browser y las suites de validación)
quedaron en el scratchpad de la sesión, no en el repo.

### Limitaciones que conviene tener presentes

- Los tiempos absolutos de jsdom (16 µs por render) **están inflados**: no hay layout ni paint, y
  es el build de desarrollo. Lo transportable son las proporciones y los conteos, no los
  milisegundos.
- El costo por hook de `useMemo` (0,47 µs) está cerca del piso de ruido de la medición (27 a 31%
  de dispersión entre muestras). Solo la mediana de muchas muestras alternadas lo hace legible, y
  aun así el orden de magnitud es lo único que defiendo.
- El benchmark de `data-dombench` corre en la máquina del que lee, así que sus números no son los
  de la lección y no tienen por qué coincidir.

---

## Sql

Nivel de confianza: **A** = documentación oficial · **B** = autor reconocido · **C** = verificar
antes de repetir.

## A · Documentación oficial de PostgreSQL

Toda la doc citada es de la rama **16**, que es la versión contra la que se midió todo
(PostgreSQL 16.13). Cuando un comportamiento cambió entre versiones, está anotado.

| URL | Para qué se usó | Lección |
|---|---|---|
| https://www.postgresql.org/docs/16/indexes-types.html | Tipos de índice: B-tree, GIN, BRIN, y para qué sirve cada uno | 0301 |
| https://www.postgresql.org/docs/16/indexes-index-only-scans.html | Covering index, `INCLUDE`, y la dependencia del visibility map | 0301 |
| https://www.postgresql.org/docs/16/pageinspect.html | `bt_metap` y `bt_page_stats`, que es con lo que conté los niveles y las claves por página | 0301 |
| https://www.postgresql.org/docs/16/sql-createindex.html | `CONCURRENTLY`, índices parciales, índices de expresión, y qué pasa si falla | 0301, 0305 |
| https://www.postgresql.org/docs/16/planner-optimizer.html | Cómo elige el planner entre los tres algoritmos de join | 0302 |
| https://www.postgresql.org/docs/16/runtime-config-query.html | `work_mem`, `random_page_cost`, `join_collapse_limit`, `geqo_threshold` y sus defaults | 0302 |
| https://www.postgresql.org/docs/16/transaction-iso.html | Los cuatro niveles, qué anomalía previene cada uno, y dónde Postgres se aparta del estándar | 0303 |
| https://www.postgresql.org/docs/16/explicit-locking.html | Modos de lock, qué toma cada comando, la matriz de conflictos | 0303 |
| https://www.postgresql.org/docs/16/routine-vacuuming.html | Por qué una transacción vieja frena la limpieza de tuplas muertas | 0303 |
| https://www.postgresql.org/docs/16/errcodes-appendix.html | `40001` serialization_failure y `40P01` deadlock_detected | 0303 |
| https://www.postgresql.org/docs/16/tutorial-window.html | Modelo mental de window functions | 0304 |
| https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS | **El default del frame es `RANGE`**, que es la trampa del tema y casi ningún tutorial la menciona | 0304 |
| https://www.postgresql.org/docs/16/queries-with.html | CTEs, el inlining desde la 12, `MATERIALIZED`, recursivas y el riesgo de ciclos | 0304 |
| https://www.postgresql.org/docs/16/functions-comparison.html | `IS DISTINCT FROM` y la lógica de tres valores | 0304 |
| https://www.postgresql.org/docs/16/sql-insert.html#SQL-ON-CONFLICT | `ON CONFLICT`, `EXCLUDED`, y que `DO NOTHING` no devuelve filas | 0305 |
| https://www.postgresql.org/docs/16/sql-creatematerializedview.html | `WITH NO DATA` | 0305 |
| https://www.postgresql.org/docs/16/sql-refreshmaterializedview.html | `CONCURRENTLY` y el requisito del índice único | 0305 |
| https://www.postgresql.org/docs/16/ddl-partitioning.html | Particionado declarativo, pruning, y la restricción de la clave en la primary key | 0305 |
| https://www.postgresql.org/docs/16/sql-altertable.html | La sección **Notes**, que dice qué lock toma cada variante y qué cambió en PG11 con `ADD COLUMN … DEFAULT` | 0305 |

## B · Autores reconocidos

| Fuente | Autor | Para qué | Confianza |
|---|---|---|---|
| https://use-the-index-luke.com/sql/anatomy | Markus Winand | Anatomía de un índice y cómo pensar con la estructura en la cabeza. Es la fuente primaria de la 0301 porque enseña a razonar, no a recitar | A- (libro completo, gratis, agnóstico de motor) |
| https://use-the-index-luke.com/sql/partial-results/fetch-next-page | Markus Winand | Paginación keyset, y por qué la comparación de tuplas rinde mejor que la forma expandida | B |
| https://modern-sql.com/concept/three-valued-logic | Markus Winand | Lógica de tres valores explicada corto | B |
| https://www.pgmustard.com/docs/explain | pgMustard | Diccionario de nodos de EXPLAIN, una entrada por tipo | B |
| *Designing Data-Intensive Applications*, cap. 7 | Martin Kleppmann | Write skew, niveles de aislamiento, y por qué serializable es caro. El mejor texto que existe sobre esto | B |
| https://github.com/ankane/strong_migrations | Andrew Kane | Lista de operaciones de migración peligrosas con su alternativa segura, una por una. Es una gema de Rails y el README se lee bien desde cualquier stack | B |

## C · Cosas que circulan y hay que verificar antes de repetir

Estas son afirmaciones que encontré repetidas en blogs o en el propio corpus del video, que
**medí y no se sostuvieron tal cual están escritas**. El detalle de cada una está en
`learning-records/sql-0001-lo-que-revelo-medirlo.md`.

| Afirmación que circula | Qué pasó al medirla | Confianza |
|---|---|---|
| "Una sesión `idle in transaction` bloatea la tabla" | Solo si retiene un snapshot o un XID. En Read Committed sin escribir, la tabla no creció ni un byte | C |
| "Arriba de 12 tablas Postgres usa un algoritmo genético" | Cierto como default de `geqo_threshold`, pero el límite con el que te chocás primero es `join_collapse_limit = 8` | C |
| "Nested loop con lado externo grande es un desastre" | Forzado sobre 99.850 filas ganó: 106 ms contra 198 del hash join, porque la tabla interna entra en `shared_buffers` | C |
| "El índice conviene si el filtro deja pasar menos del 5%" | Buena guía, pero predice filas procesadas, no disco leído: el caso del 5% tocó 16.802 de 16.850 bloques | C |
| "`REFRESH CONCURRENTLY` es más lento" | Acá quedó dentro del ruido (383 contra 397 ms). Lo que comprás no es velocidad, es no bloquear | C |
| "`Index Cond` bueno, `Filter` malo" | `Index Cond` también aparece sobre columnas que no acotan la entrada del índice. Hay que mirar los bloques | C |
| "Particionar hace las lecturas más rápidas" | Empató con la tabla plana indexada y planificó 5 veces más lento. El win es el mantenimiento | C |
| "La window function es la forma de hacer top N por grupo" | Es la canónica. Con el índice adecuado, un `LATERAL` con `LIMIT` la ganó casi por el doble | C |

## Herramientas usadas para medir

- **Contenedor**: `postgres:16-alpine`, `--network host`, `PGPORT=54331`, nombre
  `teach-pg-sql`. Bajado al terminar.
- **`pageinspect`**: extensión oficial, para contar niveles y claves por página del B-tree.
- **`EXPLAIN (ANALYZE, BUFFERS, WAL)`**: `BUFFERS` para los bloques (los milisegundos dependen
  del cache, los bloques no) y `WAL` para el costo de replicación de las escrituras.
- **Dos y tres sesiones de `psql` sincronizadas por FIFOs**: para provocar de verdad el deadlock,
  el write skew, la lectura no repetible, el bloqueo de lectores durante un `REFRESH`, y la cola
  de locks detrás de un `ALTER TABLE`. Los mensajes de error que aparecen en las lecciones son
  los que tiró el servidor, con su SQLSTATE.

---

## Typescript

Todas verificadas con `curl` el 2026-07-31: las URLs devuelven 200 y las secciones que se citan
existen en la página. Nivel de confianza: **A** = documentación oficial, **B** = autor reconocido
o repo del proyecto, **C** = verificar antes de citar.

## A · Documentación oficial

| Fuente | URL | Para qué se usó |
|---|---|---|
| Handbook · Type Compatibility | https://www.typescriptlang.org/docs/handbook/type-compatibility.html | Fuente primaria de la 0201. Regla estructural, sección *Function Parameter Bivariance*, y por qué los miembros `private` rompen la compatibilidad |
| Handbook · Narrowing | https://www.typescriptlang.org/docs/handbook/2/narrowing.html | Fuente primaria de la 0202. Control flow analysis, *Using type predicates*, *Assertion functions*, *Discriminated unions*, *Exhaustiveness checking* (anclas `#discriminated-unions` y `#exhaustiveness-checking` verificadas) |
| Handbook · Declaration Merging | https://www.typescriptlang.org/docs/handbook/declaration-merging.html | Fuente primaria de la 0203. Qué se fusiona con qué, y *Module Augmentation* con la regla del archivo que tiene que ser módulo |
| Handbook · Utility Types | https://www.typescriptlang.org/docs/handbook/utility-types.html | Lista completa de los utility types de la standard library |
| Handbook · Conditional Types | https://www.typescriptlang.org/docs/handbook/2/conditional-types.html | Fuente primaria de la 0204. Distribución sobre uniones e `infer` |
| Handbook · Mapped Types | https://www.typescriptlang.org/docs/handbook/2/mapped-types.html | Modificadores `+` y `-`, key remapping con `as` |
| Handbook · Template Literal Types | https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html | Producto cruzado de uniones y los cuatro intrínsecos de string |
| Handbook · Release notes 3.0 | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-0.html | Introducción de `unknown` y qué operaciones quedan permitidas sobre él |
| Handbook · Release notes 4.9 | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html | Motivación de `satisfies`, con el ejemplo de la paleta de colores |
| Handbook · Release notes 5.5 | https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html | Inferencia automática de type predicates y sus condiciones |
| Referencia de tsconfig | https://www.typescriptlang.org/tsconfig/ | Fuente primaria de la 0206. Qué incluye `strict` y qué queda afuera, una página por flag |
| `lib.es5.d.ts` de la instalación local | `node_modules/typescript/lib/lib.es5.d.ts` | Las implementaciones reales de `Pick`, `Omit`, `Exclude`, `Record`, `ReturnType` |

## B · Repo del proyecto y autores reconocidos

| Fuente | URL | Para qué se usó |
|---|---|---|
| Wiki de microsoft/TypeScript · FAQ | https://github.com/microsoft/TypeScript/wiki/FAQ | Que la bivarianza de parámetros de método es deliberada y no un descuido, dicho por el equipo |
| Wiki de microsoft/TypeScript · Performance | https://github.com/microsoft/TypeScript/wiki/Performance | Cómo medir el costo de compilación (`--extendedDiagnostics`, conteo de instanciaciones). De acá salió la metodología de las mediciones, no las conclusiones |
| Alexis King · *Parse, don't validate* | https://lexi-lambda.github.io/blog/2019/11/05/parse-don-t-validate/ | El texto fundacional del principio que estructura la 0206. Es de 2019 y está en Haskell; se lee igual sin saber Haskell |
| Zod | https://zod.dev/ | API de la versión 4 para los ejemplos de validación (`z.uuid()`, `z.email()`, `z.iso.datetime()`, `z.infer`, `safeParse`) |
| Standard Schema | https://standardschema.dev/ | La interfaz común que implementan Zod, Valibot y ArkType |
| Are the types wrong? | https://arethetypeswrong.github.io/ | Diagnóstico de exports duales ESM/CJS mal declarados |

## Mediciones propias

Nada de lo que aparece como número o salida de compilador en las lecciones sale de estas fuentes:
se midió en esta máquina. El sandbox quedó en el scratchpad de la sesión, con un archivo por
snippet, nombrado igual que los archivos que aparecen en los mensajes de error de las lecciones.

| Herramienta | Versión |
|---|---|
| TypeScript | **7.0.2** (cross-check de todos los resultados clave en **5.9.3**: salida idéntica) |
| Node | v25.1.0 |
| esbuild | 0.28.1 |
| zod | 4.4.3 |

Comandos base:

```bash
npx tsc --noEmit --strict --target ES2022 --lib ES2022 archivo.ts
npx tsc --noEmit --strict --target ES2022 --lib ES2022 --extendedDiagnostics archivo.ts
npx esbuild archivo.ts --format=esm
```

## Descartadas

- **Blogs sobre `type` contra `interface`.** Hay decenas y casi todos repiten la misma lista de
  ocho diferencias sin distinguir cuáles cambian algo. Las dos que importan salen del Handbook y
  del comportamiento del compilador; el resto se verificó midiendo.
- **La afirmación de que las interfaces cachean mejor que las intersecciones.** Aparece citada en
  todos lados apuntando a la guía de Performance del repo. La guía lo menciona pero no da escala,
  y midiéndolo no se reproduce a tamaño normal (ver la 0203). Queda registrado como medición
  propia, no como fuente.
