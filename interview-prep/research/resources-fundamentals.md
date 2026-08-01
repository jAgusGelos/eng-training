# Fuentes usadas · Fundamentals (lecciones 0801 a 0806)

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
