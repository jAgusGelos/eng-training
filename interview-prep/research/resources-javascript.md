# Fuentes usadas · JavaScript (lecciones 01xx)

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
