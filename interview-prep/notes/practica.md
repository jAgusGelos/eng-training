# Práctica hablada: respuestas trabajadas

Notas de las sesiones donde respondo las preguntas de `content/*.json` en voz alta y las
corregimos. Cada tema tiene:

- **La respuesta, de corrido**: la respuesta completa en prosa hablada. Los títulos en negrita son
  el índice: teniendo esos 6-7 en orden, el contenido de cada uno ya lo sé decir. No memorizar
  palabra por palabra, memorizar el orden.
- **No repetir**: los errores concretos que ya cometí. Es lo primero que hay que releer.
- **Si repreguntan**: lo que viene después si el entrevistador tira del hilo.
- **Progresión**: la nota de cada intento y qué se arregló.

| Tema | Pregunta | Última nota |
|------|----------|-------------|
| [Event loop](#event-loop) | `javascript-01` | 7.5/10 |
| [Web Workers](#web-workers) | (no está en el material) | n/a |
| [Closures](#closures) | `javascript-02` | 8.5/10 |
| [Prototypes](#prototypes) | `javascript-03` | 8/10 |
| [`this` binding](#this-binding) | `javascript-04` | 8/10 |
| [Scope & hoisting](#scope--hoisting) | `javascript-05` | 9/10 |
| [Coercion](#coercion) | `javascript-06` | 7/10 |
| [Promises](#promises) | `javascript-07` | 7.5/10 |
| [async/await](#asyncawait) | `javascript-08` | 7.5/10 |
| [Debounce & throttle](#debounce--throttle) | `javascript-09` | 7/10 |
| [Copying objects](#copying-objects) | `javascript-10` | 8/10 |
| [Generators & iterators](#generators--iterators) | `javascript-11` | 8/10 |

---

## Event loop

> *Walk me through the event loop. What is the difference between a macrotask and a microtask?*

### La respuesta, de corrido

> **El problema.** JavaScript tiene un solo hilo, una sola fila donde las cosas pasan de a una. Si
> algo bloquea esa fila, se bloquea todo: el click no responde, la pantalla no repinta, las
> animaciones se congelan. Entonces la pregunta es cómo hace un browser para descargar un archivo
> de cinco megas, o esperar dos segundos a un servidor, sin congelarse. Y la respuesta es que no
> espera.
>
> **La analogía.** Pensalo como un mozo, que es tu único hilo. Toma el pedido y camina a la cocina.
> No se queda parado mirando cómo se cocina, porque eso lo bloquearía y todas las demás mesas
> quedarían sin atender. Deja el pedido y sigue. Cuando la comida está lista, la cocina toca una
> campana y deja el plato en un mostrador, y el mozo lo levanta entre mesa y mesa. Nunca está
> ocioso y nunca está bloqueado. Eso es el event loop: tu código corre, lo lento se delega al
> browser o al sistema operativo, y cuando termina su callback va a una cola.
>
> **Qué se delega.** Lo que se manda afuera es la operación lenta: el `fetch`, el timer, el I/O. En
> el browser eso lo maneja el host a través de las Web APIs, en Node es libuv. Ojo con un detalle:
> una Promise en sí misma no se delega a nadie, es puro JavaScript. Lo que se delega es la
> operación de abajo, y cuando termina el host encola el callback.
>
> **Las dos colas.** Y acá está el detalle que hace de esto una pregunta de entrevista: hay dos
> mostradores, no uno. En la cola de macrotasks caen `setTimeout`, `setInterval`, el I/O y los
> eventos de usuario, y de ahí se toma exactamente **una por vuelta** del loop. En la cola de
> microtasks caen los callbacks de promises, o sea cada `.then`, cada `.catch` y cada reanudación
> de un `await`, más `queueMicrotask` y `MutationObserver`, y esa cola se **drena entera** después
> de cada macrotask, hasta quedar vacía. Esa asimetría, una contra todas, es la respuesta que
> buscan.
>
> **Por qué el privilegio.** Las promises tienen su propia cola de alta prioridad porque están
> pensadas para sentirse inmediatas: cuando resolvés una promise querés que el `then` corra ya, no
> después de un timer que se agendó antes que ella.
>
> **Antes que todo eso, el call stack.** Nada de las colas se toca hasta que el stack está vacío,
> porque JavaScript no interrumpe una función a la mitad. No hay preemption: lo que empezó, corre
> hasta el final. Por eso un loop sincrónico de dos segundos congela la página dos segundos, y el
> click del usuario no se pierde, simplemente está esperando en una cola.
>
> **El ordering.** El ejemplo clásico: se imprime uno, después cinco, después tres, después cuatro,
> y recién al final dos. El `setTimeout` con delay cero igual va último, porque cero no significa
> "ahora", significa "poné esto en la cola de macrotasks apenas se pueda", y las microtasks siempre
> se sirven primero.
>
> **El fallo.** Ahora la consecuencia que agarra a la gente: si una microtask, mientras corre,
> encola otra microtask, esa nueva se procesa en el **mismo drenaje**. El motor no dice "esta llegó
> tarde, va para la ronda siguiente", sigue hasta que la cola esté genuinamente vacía. Así que una
> cadena infinita de promises congela la pestaña para siempre: los timers no corren nunca, el
> render no pasa nunca. En cambio una cadena infinita de `setTimeout` no congela nada, porque cada
> una espera su turno y el browser respira en el medio. Mismo loop infinito, resultado opuesto, y
> la única diferencia es en qué cola vive.
>
> **Dónde pinta el browser.** El render pasa **entre** macrotasks, después de que la cola de
> microtasks se vació. El browser quiere repintar unas sesenta veces por segundo pero solo puede
> hacerlo cuando el hilo está libre. Ese es el mecanismo exacto detrás de una interfaz congelada:
> no es que el browser esté confundido, es que nunca recuperó el hilo. Cuando ves una página
> trabada, muchas veces el culpable es una microtask queue que no termina de vaciarse.
>
> **El cierre.** El detalle que separa una respuesta senior: un `await` reanuda como microtask, no
> como macrotask. Por eso la gente escribe un loop sobre cien mil items, le mete un `await` adentro
> pensando que así deja respirar al browser, y no ayuda en absoluto, porque cada reanudación cae en
> la cola prioritaria que se drena entera antes de renderizar. Si de verdad querés cederle el hilo
> al browser necesitás una macrotask real: un `setTimeout` en cero o, mejor, `scheduler.yield()`,
> que existe justamente para esto.

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
console.log('5');

// 1, 5, 3, 4, 2
```

Matiz sobre el cierre, porque son dos casos distintos:

- `await somePromise` sobre algo ya resuelto → **no cede nada**, el browser sigue sin pintar.
- `await new Promise(r => setTimeout(r, 100))` → **sí cede**, porque abajo hay un timer, que es
  macrotask real. Esto sí sirve para espaciar requests.

Para ceder una sola vez no uses `setInterval`, que es recurrente.

### No repetir

- ❌ "JS maneja **multihilos** siendo de un solo hilo" → es **concurrencia sin paralelismo**.
  Multihilo real existe (Web Workers) y es justamente lo que el event loop *no* es.
- ❌ Meter `setTimeout` entre las **microtasks**. Es el ejemplo canónico de **macro**task, y es
  literalmente la mitad de la pregunta.
- ❌ Decir "dos **stacks**". Stack hay uno solo, el call stack. Las tasks viven en **colas**, FIFO.
- ❌ "El render sucede **en** las macrotasks" → sucede **entre** macrotasks, después de drenar
  las microtasks.
- ❌ "Las macrotasks tienen prioridad sobre el código de las mesas" → al revés: el call stack
  siempre gana, ninguna cola se toca hasta que está vacío.
- ❌ "Una **promise** es un proceso largo que se delega" → una Promise es puro JS, no se delega a
  nadie. Se delega la operación de abajo (fetch, timer, I/O).
- ❌ Explicar el comportamiento (una vs todas) sin **nombrar** qué cae en cada cola. La pregunta
  pide la diferencia, hay que listarlas.

### Si repreguntan

- **Node**: mismas dos colas pero organizadas en fases explícitas (timers → pending → poll →
  check/`setImmediate` → close), más `process.nextTick`, que tiene prioridad **incluso sobre** las
  microtasks de promises.

---

## Web Workers

> Surgió de la corrección del event loop: si JS es de un solo hilo, ¿dónde está el paralelismo real?

### La respuesta, de corrido

> **Qué es.** Un Web Worker es la forma en que el browser te da paralelismo real: un hilo del
> sistema operativo, de verdad, con su propio call stack, su propio heap y su propio event loop. No
> es "async más rápido", es otro intérprete corriendo al mismo tiempo en otro core, y adentro
> aplican exactamente las mismas reglas de macrotasks y microtasks.
>
> **El aislamiento.** No tiene `window` ni `document`, así que nunca puede tocar el DOM, y no
> comparte variables con el hilo principal.
>
> **Cómo se comunican.** Por mensajes, con `postMessage` y `onmessage`, y lo que mandás se copia con
> structured clone, no se pasa por referencia. Eso elimina los data races por diseño: no hay memoria
> compartida, así que no hacen falta locks.
>
> **Para qué se usa.** Para trabajo CPU-bound que bloquearía el main thread: parsear un CSV de 40
> MB, `JSON.parse` de una respuesta enorme, criptografía, hashing, procesamiento de imágenes o
> video, diffing pesado, modelos de ML en el browser.
>
> **Para qué no.** No sirve para I/O. Un `fetch` ya es asíncrono y no bloquea nada, moverlo a un
> worker no gana nada: esperar no es lo mismo que trabajar. El matiz fino es que el `fetch` no
> bloquea pero el `JSON.parse` de la respuesta sí, porque es sincrónico. Ahí el worker sirve, y
> sirve por el parseo, no por el request.
>
> **Cuál es el objetivo.** No es repartir carga: es mantener el main thread libre para responder
> input y pintar. El trabajo total es el mismo o más, lo que cambia es que la UI sigue viva.
>
> **El costo.** El structured clone es sincrónico y corre en el hilo que envía, así que si mandás 40
> MB pagás la serialización en el main thread, que es justo lo que querías proteger, y puede salir
> más caro que el trabajo que ahorraste. La salida son los transferables: `postMessage(buf, [buf])`
> mueve un `ArrayBuffer` sin copiar, a cambio de que el emisor pierde el ownership. Y arrancar un
> worker cuesta unos MB de RAM y decenas de ms, así que se usa un pool dimensionado con
> `navigator.hardwareConcurrency`, no uno por tarea.
>
> **El cierre.** Antes de todo esto, medir. En la mayoría de las páginas lentas el culpable no es
> cómputo puro, es demasiado JS enviado, listas sin virtualizar o layout thrashing, y ahí el worker
> no salva nada. El worker es la respuesta cuando el profile muestra una long task de 800ms que es
> honestamente cálculo.

```js
// main.js
const w = new Worker('/heavy.js', { type: 'module' });
w.postMessage({ rows });               // se copia, no se pasa por referencia
w.onmessage = (e) => render(e.data);

// heavy.js
self.onmessage = (e) => {
  const result = crunch(e.data.rows);  // 3 segundos acá no congelan nada
  self.postMessage(result);
};
```

### No repetir

- ❌ "Un `JSON.parse` de un archivo **CSV** de 40 megas" → son dos ejemplos distintos: parsear un
  **CSV**, o `JSON.parse` de una **respuesta JSON**. Elegir uno.
- ❌ Decir "no comparte variables" y frenar ahí. La repregunta inevitable es "¿y cómo le pasás los
  datos?": hay que seguir con `postMessage` + structured clone.
- ❌ "Aliviar la carga del hilo principal" → flojo. Es mantenerlo libre para input y render.
- ❌ Mencionar Web Worker sin decir que el clone tiene costo. Es lo que separa la respuesta de
  manual de la de alguien que lo usó.

### Si repreguntan

- **"¿Y si necesito compartir memoria de verdad?"** → `SharedArrayBuffer` + `Atomics`. Ahí volvés
  a tener concurrencia clásica con todos sus problemas, y requiere headers COOP/COEP.
- **"¿Y un Service Worker?"** → Otra cosa completamente. Es un proxy de red para offline, cache y
  push. No es para cómputo, no lo ofrezcas como solución de performance.
- **Shared Worker** → uno compartido entre varias pestañas del mismo origen. Nicho.
- **En Node** → `worker_threads` es el equivalente. No confundir con `cluster`, que forkea
  procesos para throughput. Workers para CPU, cluster para concurrencia de requests.
- **"¿Puede el worker dibujar?"** → Solo con `OffscreenCanvas`. Layout y paint normales siguen
  siendo del main thread, el worker no arregla ese tipo de jank.

---

## Closures

> *What is a closure, how is it implemented, and how can closures cause memory leaks?*

**Ojo: la pregunta tiene tres partes.** Qué es, **cómo está implementado**, y cómo causa leaks.
La del medio es la que me olvido.

### La respuesta, de corrido

> **Qué es.** Un closure es una función más una referencia viva al scope donde fue definida. Lo
> clave es "viva": captura la variable, no una copia de su valor. Es una ventana, no una foto. Si la
> variable cambia después, el closure ve el valor nuevo. Y se determina por dónde está escrita la
> función, no desde dónde se la llama, que es lo opuesto a `this`. Cada invocación de la función
> externa crea un closure nuevo e independiente: dos contadores no comparten estado.
>
> **El matiz que lo prueba.** El caso clásico es el loop con `var`: hay una sola `i` para las tres
> iteraciones, los tres callbacks capturaron la misma caja, y cuando corren el loop ya terminó y esa
> caja vale 3. Con `let` cada iteración crea un binding nuevo, así que cada callback capturó una
> caja distinta y da 0, 1, 2. Código idéntico, resultado opuesto, y la diferencia es enteramente qué
> capturó el closure.
>
> **Cómo está implementado.** Normalmente las variables locales viven en el stack y se descartan
> apenas la función retorna. Cuando hay un closure, el motor ve que alguien todavía las referencia y
> promueve ese scope al heap, donde puede sobrevivir. Esa promoción es toda la implementación, y
> todo lo demás sale de esa única decisión.
>
> **Para qué sirve.** Privacidad, que antes de los `#privateFields` era la única forma real de tener
> una variable inalcanzable desde afuera. Memoización, con el cache adentro del closure en vez de
> ensuciar el scope externo. Partial application y funciones ya configuradas, tipo un logger que ya
> sabe su módulo. Inicialización once-only. Y del día a día, `debounce` y `throttle` guardan el timer
> id en un closure, y el stale closure de React es exactamente esto: un `useEffect` con deps vacías
> captura el state de ese render y nunca ve el actual.
>
> **Los leaks.** Retener no es leakear: que el scope sobreviva es el feature. Es leak cuando el
> closure vive más de lo que hacía falta, y hay dos patrones. El primero es un callback de vida
> larga: registrás un listener o un `setInterval` que captura algo grande, y mientras siga registrado
> ese objeto es alcanzable, así que el garbage collector no lo puede tocar. El componente se
> desmonta, el usuario ya se fue, pero nadie removió el listener. Y cada vez que se vuelve a montar
> se crea uno nuevo, así que en una SPA se van acumulando hasta que la pestaña se arrastra. El
> segundo es más sutil: en V8, el motor de Chrome y Node, todos los closures creados dentro de la
> misma función comparten un único context object. Entonces un callback chiquito que sobrevive
> retiene variables que él nunca usó, porque las usaba un closure hermano que ya murió. Entre esos
> dos closures no hay ninguna relación aparente en el código: son vecinos en memoria y uno le
> sostiene la puerta al otro.
>
> **Los fixes.** Desuscribirse en el teardown, que es el hábito de mayor valor. Nullear
> explícitamente las capturas grandes cuando terminaste con ellas. Y `WeakMap` para caches con clave
> por objeto, así las entradas desaparecen solas cuando la clave deja de ser alcanzable.
>
> **El cierre.** Cada closure es un objeto asignado en el heap. Si creás miles de instancias
> cargando cada una sus propios closures, son miles de allocations donde un método compartido en el
> prototipo alcanzaba. En la práctica casi nunca es el bottleneck y no sacrificaría claridad por eso,
> pero saber que tienen costo de memoria y poder decir cuándo importa es la diferencia entre usarlos
> por costumbre y usarlos a propósito.

```js
function makeCounter() {
  let count = 0;              // capturado, vive en el heap
  return {
    inc: () => ++count,
    get: () => count,
  };
}
// las dos funciones cierran sobre la MISMA count: una habitación privada con dos puertas
```

### El esqueleto (6 beats, por si me pierdo)

1. **Definición, una frase.** Función más una **referencia viva** al scope donde fue definida.
2. **El matiz que lo prueba.** Captura la variable, no el valor. Ejemplo `var` vs `let`.
3. **Cómo está implementado.** Promoción del scope del stack al heap.
4. **Para qué sirve.** Privacidad, memoización, partial application, debounce/throttle, React.
5. **Los leaks.** Primero "retener no es leakear", después los dos patrones.
6. **Los fixes.** Unsubscribe, nullear, `WeakMap`.

Opcional si hay aire: el trade-off de allocation (closure por instancia vs método en el prototipo).

### El test rápido

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3, 3, 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0, 1, 2
```

**Si mi explicación no alcanza para explicar por qué el primero da 3,3,3, está mal.** Ese es el test:
"guarda los valores" no lo puede explicar, "captura el binding" sí.

El beat 5 (leaks) tiene su propio orden interno de cuatro movimientos, que es donde me trabo:
registrás un listener que captura algo grande → mientras siga registrado el objeto es alcanzable y
el GC no lo toca → el componente se desmonta pero nadie removió el listener → y cada vez que se
vuelve a montar se crea uno nuevo. El movimiento 4 es el que hace que duela: no es *un* objeto
retenido, son N acumulándose.

### No repetir

- ❌ "Se almacenan los **valores** de las variables" → captura el **binding**, no una copia. Ventana
  viva, no foto. Es EL error: invalida la explicación del bug de `var` en el loop.
- ❌ "Los closures **generan memory leaks**" → generan **retención**, que es el feature. Es leak solo
  si el closure sobrevive más de lo necesario. Hay que nombrar los patrones, no acusar al closure.
- ❌ "La función de afuera se define y **se ejecuta**" → el closure se forma en tiempo de
  **definición** (lexical scoping). Y cada ejecución crea uno nuevo e independiente.
- ❌ "El **decorador** `private`" → no es decorador, es un modificador de TS, y es **solo
  compile-time**: desaparece en el JS emitido. La privacidad real en runtime la dan los
  `#privateFields`.
- ❌ Contestar solo "qué es" y "leaks" sin la **implementación** (promoción del scope al heap). La
  pregunta la pide explícitamente.
- ❌ Mencionar privacidad como único uso. Sumar memoization, partial application, debounce, React.
- ❌ "Un closure es una función que **devuelve** otra función" → devolver es el patrón más común, no
  la definición. Un listener o un `setInterval` registrado adentro de otra función también es
  closure y nadie devolvió nada. Definir por lo que **es**, y después mencionar el patrón.
- ❌ "En la **versión 8 de JavaScript**" → **V8 es el motor** de Chrome, Node y Edge, no una versión
  del lenguaje. JavaScript se versiona por spec de ECMAScript (ES2015, ES2020...). Error chico en
  concepto, carísimo en percepción. Decir "en V8, el motor de Chrome y Node".
- ❌ Explicar el patrón 2 como "un objeto que referencia a otro más grande" → eso es alcanzabilidad
  normal del GC, no tiene nada de especial. Lo particular de V8 es el **context compartido**: un
  closure chiquito que sobrevive retiene variables que él nunca usó, porque las usaba un closure
  **hermano** ya muerto. Lo sorprendente es que entre los dos no hay relación aparente en el código.
- ❌ Saltear el ejemplo `var` vs `let` en el beat 2. Cuesta diez segundos, prueba el punto y
  adelanta la repregunta. Explicar el concepto sin aterrizarlo deja la respuesta a medias.
- ❌ Aplanar el beat 5 a "si no se limpian se come la memoria". Genérico, lo dice cualquiera que
  leyó el título. La pregunta pide **cómo** causan leaks: hay que nombrar los dos patrones
  (listener/interval de vida larga, y context compartido de V8) y arrancar con "retener no es
  leakear".
- ⚠️ Vocabulario: se dice **memoización** (no "memorización") y **encapsulamiento** / **privacidad**
  (no "privatización"). En inglés: `memoization`, `encapsulation`. Fijarlo ahora, porque practico
  en español y rindo en inglés.
- ❌ "**Memorizamos** un objeto grande" al explicar el leak → el verbo es **capturar** (o "cerrar
  sobre"). Usar "memorizar" acá choca con **memoización**, que es el uso *bueno* del closure
  nombrado dos beats antes. Misma palabra para dos cosas opuestas confunde al que escucha.
- ❌ "El **JavaScript collector**" → **garbage collector**.

### Progresión

- **Intento 1 (6/10)**: "guarda los valores", "los closures generan memory leaks", sin implementación.
- **Intento 2 (7.5/10)**: arreglada la captura por referencia. Aparecen "devuelve otra función",
  "versión 8 de JavaScript" y el patrón 2 mal explicado.
- **Intento 3 (8.5/10)**: los 4 primeros beats de libro. Faltan el ejemplo `var`/`let` y los dos
  patrones de leak nombrados.

---

## Prototypes

> *Explain prototypal inheritance. How does the prototype chain relate to the `class` keyword?*

**Dos partes, y la segunda (`class`) es la que me olvido entera.**

### La respuesta, de corrido

> **Qué es.** En la mayoría de los lenguajes una clase es un molde: la definís, estampás objetos, y
> cada objeto lleva su propia copia de la estructura. JavaScript no funciona así. Acá un objeto no
> copia nada de ningún lado: lo que tiene es un puntero escondido a otro objeto, el objeto al que
> delega. Y la regla es una sola: si me pedís una propiedad que no tengo, se la pido al objeto al
> que apunto; si él tampoco la tiene, se la pide al que apunta él, y así sucesivamente. Esa cadena
> de punteros es todo el mecanismo de herencia del lenguaje.
>
> **El lookup.** El ejemplo más cotidiano es un array. Cuando escribís `const a = [1,2,3]` nunca le
> dijiste que tuviera un método `map`. `a` no tiene `map`. El motor lo busca en el objeto, no lo
> encuentra, sigue el puntero hasta `Array.prototype` y ahí sí está. Si hubieras pedido
> `hasOwnProperty`, tampoco está en `Array.prototype`, así que sube un eslabón más hasta
> `Object.prototype` y lo encuentra ahí. Un eslabón más arriba la cadena termina en `null`, y cuando
> la búsqueda se agota el acceso te da `undefined`. Ese recorrido pasa en cada acceso a propiedad, y
> por eso la forma de la cadena tiene consecuencias de performance.
>
> **Los dos nombres que se parecen.** El `[[Prototype]]`, que se lee con `Object.getPrototypeOf` y
> cuyo alias viejo es `__proto__`, es el puntero que tiene todo objeto hacia arriba. Y `.prototype`
> es una propiedad que solo tienen las funciones, y no es el prototipo de la función: es el objeto
> que va a ser el `[[Prototype]]` de las instancias que esa función cree. Dicho corto: `.prototype`
> es lo que la función reparte, `[[Prototype]]` es lo que el objeto recibió.
>
> **Qué hace `new`.** Tres pasos: crea un objeto vacío, le apunta el `[[Prototype]]` a
> `Fn.prototype`, y corre el constructor con `this` atado a ese objeto.
>
> **Delegación, no copia.** No se copia nada, nunca. Si tenés cien instancias de una clase, el
> método no está cien veces en memoria, está una sola vez en el prototipo y las cien apuntan ahí. Y
> la contracara: si agregás un método al prototipo después de haber creado esas cien, las cien lo
> tienen al instante, porque nunca tuvieron una copia, solo el puntero.
>
> Eso mismo es lo que hace peligroso tocar los prototipos nativos. Si extendés `Array.prototype`,
> cambiás el comportamiento de todos los arrays del programa, incluido el código de tus dependencias
> que no escribiste y no esperaba ese método. Si dos librerías parchean lo mismo, gana la última en
> cargar, y eso es dificilísimo de debuggear. No es un problema de memoria, es de colisión y
> corrección.
>
> **`class`.** Cuando llegó `class` no cambió nada por debajo: es sintaxis más linda sobre
> exactamente los mismos punteros. Una instancia de `Dog` apunta a `Dog.prototype`, que apunta a
> `Animal.prototype`, que apunta a `Object.prototype`, que apunta a `null`. Y `super` arranca la
> búsqueda deliberadamente un eslabón más arriba.
>
> Pero sí agrega semántica real, cuatro cosas separadas: el cuerpo está siempre en strict mode; los
> métodos son no enumerables, así que no aparecen al iterar las keys; llamar la clase sin `new` tira
> error en vez de correr con `this` apuntando al global; y `extends` cablea las dos cadenas, la de
> instancia y la de estáticos, así que los miembros `static` también se heredan. Con el patrón viejo
> de constructor functions eso último había que hacerlo a mano.
>
> **El cierre.** Como opinión de diseño, las cadenas profundas tienen dos costos: cada miss camina
> más eslabones, y sobre todo acoplan los tipos, porque un cambio tres niveles arriba se propaga a
> todo lo de abajo. JavaScript moderno se movió bastante a composición: funciones chicas, mixins,
> objetos que tienen colaboradores en vez de heredar de ellos. Yo dejaría herencia en uno o dos
> niveles y de ahí en más composición.

En el bolsillo, por si aprietan: **`super` usa `[[HomeObject]]`**, un slot interno que recuerda
dónde se definió el método, y por eso si extraés un método de una clase y lo pegás en otro objeto,
`this` se arregla con `bind` pero `super` no. Y **mutar el `__proto__` después de creado el objeto**
invalida la hidden class de V8 y lo puede tirar a dictionary mode, mucho más lento: definir la forma
una vez, en la construcción, y no tocarla.

### El esqueleto (7 beats)

1. **No hay moldes, hay punteros.** Un objeto no copia, apunta a otro objeto.
2. **La regla del lookup**, en una línea, con el ejemplo de `[].map` subiendo la cadena.
3. **`.prototype` vs `[[Prototype]]`**, la distinción de nombres.
4. **Qué hace `new`**: crea, apunta, corre.
5. **Delegación, no copia**: alcanza a todos los ya creados, y por eso no se tocan los nativos.
6. **`class`**: misma cadena por debajo, pero suma semántica real.
7. **Cierre**: composición sobre cadenas profundas.

### No repetir

- ❌ "Los objetos **pertenecen** a un prototype" → **apuntan** a otro objeto. "Pertenecer" arrastra
  la idea de clase-molde, que es exactamente lo que JS no tiene.
- ❌ "El array **hereda** esos métodos" → **delega** en ellos. Heredar suena a copiar, y no se copia
  nada, nunca.
- ❌ "`.prototype` es lo que **devuelve** la función cuando es instanciada" → no devuelve nada. Es el
  objeto que va a ser el `[[Prototype]]` de las instancias. Reparte, no retorna.
- ❌ No saber qué hace `new`. Son tres pasos: **crea, apunta, corre**.
- ❌ "Extender prototipos ocasiona problemas de **memoria**" → el problema de monkey-patchear
  nativos es de **colisión y corrección**: cambiás el comportamiento de todos los arrays del
  programa, incluido el código de dependencias que no escribiste. Si dos librerías parchean lo
  mismo, gana la última en cargar. El problema de *memoria/performance* es otro: mutar `__proto__`
  después de creado el objeto invalida las hidden classes de V8 y lo tira a *dictionary mode*.
- ❌ Olvidar **toda la parte de `class`**. Es literalmente la mitad del enunciado.
- ❌ "**Stack** mode" → **strict** mode.
- ❌ "Strict mode, **es decir**, que los métodos no son enumerables" → son cosas distintas, no una
  explicando a la otra. Enumerar las cuatro por separado.
- ❌ "La **herencia es estática**" → suena a resuelta en compile time, y es **exactamente al
  revés**: la cadena es 100% dinámica, se resuelve en runtime en cada acceso. Lo correcto es
  "`extends` cablea **las dos cadenas**, la de instancia y la de estáticos".
- ❌ Atribuir el **dictionary mode** a extender `Array.prototype`. Son dos problemas independientes:
  monkey-patchear nativos = **colisión y corrección**; mutar `__proto__` después de creado el objeto
  = **performance** (invalida la hidden class). Extender `Array.prototype` no manda a nadie a
  dictionary mode.
- ❌ "Va a devolver **null** y por lo tanto undefined" → la **cadena termina** en `null` (ese es el
  final del camino), y cuando la búsqueda se agota el **acceso** da `undefined`. Dos cosas en
  lugares distintos.
- ⚠️ "El objeto **padre**" → reintroduce vocabulario de clases justo cuando estás explicando que no
  hay clases. Mejor "el objeto al que **delega**" o "el siguiente de la cadena".

### Progresión

- **Intento 1 (5/10)**: solo el 20% (objetos "pertenecen" a un prototype, "heredan" métodos). Sin
  `new`, sin `class`.
- **Intento 2 (6/10)**: el lookup explicado bien y solo. `new` = "no tengo idea". Monkey-patching
  atribuido a memoria. Sin `class`.
- **Intento 3 (8/10)**: `new`, delegación, colisión de librerías y `.prototype` vs `[[Prototype]]`
  todos correctos. Quedan "stack mode", "herencia estática" y el dictionary mode mal atribuido.

### Si repreguntan

- **`super`** usa `[[HomeObject]]`, un slot interno que recuerda dónde se definió el método
  originalmente. Por eso si extraés un método de una clase y lo pegás en otro objeto, `this` se
  arregla con `bind` pero `super` no: sigue mirando su home original.
- **Performance**: V8 asume que la forma de los objetos es estable (hidden classes). Cambiar el
  prototipo después de la construcción invalida eso. Definir la forma una vez y no tocarla.

---

## `this` binding

> *How is `this` determined in JavaScript? Cover arrow functions and the common bugs.*

### La respuesta, de corrido

> **El contraste.** En la mayoría de los lenguajes `this` es la instancia, y se sabe en tiempo de
> compilación mirando la clase. En JavaScript no: `this` lo determina el call site, cómo fue llamada
> la función, no dónde fue definida. La misma función puede tener cuatro valores distintos de `this`
> según cómo la invoques.
>
> **Las cuatro reglas, en orden de precedencia.** Primero, `new`: si llamás `new Foo()`, `this` es el
> objeto recién creado. Segundo, binding explícito: si usás `call`, `apply` o `bind`, `this` es lo
> que le pasaste como primer argumento. Tercero, binding implícito: si es `obj.method()`, `this` es
> `obj`, lo que está a la izquierda del punto. Y cuarto, si no aplica ninguna, el default:
> `undefined` en strict mode y en módulos ESM, `globalThis` en sloppy mode. Ese orden importa:
> `new` le gana a `bind`.
>
> **Las arrow functions.** Las arrows ignoran las cuatro reglas, porque no tienen `this` propio. No
> es que lo hereden: sencillamente no existe en su scope, así que cuando escribís `this` adentro de
> una arrow el motor lo busca subiendo por el scope chain, exactamente como buscaría cualquier otra
> variable. De ahí se sigue todo lo demás: `call`, `apply` y `bind` no les hacen nada, esos
> argumentos se ignoran, y `new` sobre una arrow tira `TypeError`.
>
> **El bug clásico.** Como la regla implícita depende del call site, extraer un método lo desconecta.
> Si hacés `const f = obj.method` y después `f()`, ya no hay nada a la izquierda del punto, así que
> `this` es `undefined` y explota. Lo mismo pasa cuando pasás un método como callback, que es la
> forma en que uno se lo encuentra en la vida real: `setInterval(t.tick, 100)` pierde el receptor. Y
> lo mismo con destructuring: sacar un método de un objeto es sacarlo de su contexto.
>
> **Las dos soluciones.** O lo envolvés, `setInterval(() => t.tick(), 100)`, que preserva el call
> site adentro de la arrow. O lo definís como class field con arrow, `tick = () => {...}`, que le da
> `this` léxico atado a la instancia desde la construcción.
>
> **El bug inverso, que se ve menos.** Usar una arrow donde sí querías binding dinámico. Un método de
> un objeto literal escrito como arrow no ve al objeto, ve el `this` del scope de afuera, que en un
> módulo es `undefined`. Y en `addEventListener`, una `function` regular recibe el elemento como
> `this`, mientras que una arrow no: ninguna de las dos está mal, pero hay que saber cuál querés. En
> la práctica prefiero `e.currentTarget`, que no depende de cómo escribiste la función.
>
> **El trade-off.** Los class fields con arrow son cómodos pero no son gratis: viven por instancia,
> no en el prototipo, así que mil objetos son mil funciones en memoria en vez de una compartida. Y
> como no están en el prototipo, son más difíciles de espiar o mockear en tests. Para un componente
> con handlers está perfecto; para una clase que instanciás en un loop caliente, no.

### El bug clásico, desarmado

`obj.method()` son **dos operaciones**, no una: buscar la propiedad (devuelve una función) y
llamarla. El `this` sale del **punto**, en el momento de la llamada. La función nunca supo a qué
objeto pertenece: ese vínculo solo existía en la sintaxis de la llamada.

```js
const counter = { count: 0, increment() { this.count++; } };

counter.increment();            // hay punto: this = counter
const inc = counter.increment;  // la MISMA función, sin el punto
inc();                          // this = undefined  💥

setTimeout(counter.increment, 1000);  // igual: extraer + llamar pelada
// por dentro: const cb = counter.increment;  ...  cb();
```

**No arreglás la función, arreglás la llamada**: o el punto está presente cuando se ejecuta
(envolver en arrow), o usás una función que nunca necesitó el punto (class field arrow).

### El orden de precedencia

```
new  >  call/apply/bind  >  punto  >  default
```

Es un **gradiente de cuánto lo estás diciendo vos**: con `new` fabricás el objeto ahí mismo, con
`call`/`bind` lo señalás a mano, con el punto no lo dijiste (sale de la sintaxis), y sin nada el
lenguaje pone un default. El que dice más, gana.

```js
agus.greet.call(juan);   // "Hola Juan": explícito le gana a implícito
const Bound = Person.bind(agus);
new Bound('Juan');       // new le gana a bind: fabrica su propio objeto
```

### No repetir

- ❌ Poner **`new` último** en la precedencia. Va **primero**.
- ❌ Decir que las arrows **heredan** `this`. **No tienen `this` propio**: lo resuelven por scope
  chain como cualquier variable. Ese framing explica gratis por qué `bind` no les hace nada.
- ❌ Quedarse en "depende de dónde se llama" sin dar **las cuatro reglas**. Es vago, y el enunciado
  pide explícitamente los arrows y los bugs.
- ❌ Olvidar el **bug inverso** (arrow donde sí querías binding dinámico). Muestra que entendés las
  dos direcciones, no solo la receta.

### Si repreguntan

- **`bind` es permanente**: un segundo `bind` sobre una función ya bindeada no la cambia.
- **React**: un `.bind(this)` escrito dentro del render crea una función nueva en cada render y
  rompe la memoización de los hijos.
- **`e.currentTarget`** es más robusto que `this` en handlers del DOM: no depende de cómo escribiste
  la función.

---

## Scope & hoisting

> *Explain hoisting and the temporal dead zone. How do var, let and const actually differ?*

### La respuesta, de corrido

> **El modelo mental.** Lo primero es que "hoisting" es un nombre engañoso: **nada se mueve arriba**.
> Lo que pasa es que el motor procesa cada scope en dos fases. Primero, al entrar al scope, registra
> todas las declaraciones que encuentra adentro, sin ejecutar nada. Después ejecuta el código línea
> por línea. Hoisting es simplemente el nombre del efecto observable de esa primera fase, y ocurre en
> cada scope, no una vez al inicio del programa.
>
> **Qué pasa con cada tipo.** Todas las declaraciones se hoistean, pero se inicializan distinto.
> `var` se crea y se inicializa en `undefined`, así que si la leés antes de su línea te da
> `undefined` en vez de explotar. `let` y `const` se crean pero quedan sin inicializar, y tocarlas
> antes de la declaración tira `ReferenceError: cannot access before initialization`. Ese limbo entre
> el inicio del scope y la línea de la declaración es la temporal dead zone. `class` se comporta
> igual que `let`.
>
> **Las declaraciones de función son el caso especial.** Se hoistean enteras, cuerpo incluido, así
> que podés llamarlas antes de escribirlas. Una function expression no: `var fn = function(){}` solo
> hoistea el `var`, así que llamarla antes te da "fn is not a function", que es un error distinto y
> confunde a mucha gente.
>
> **Scoping.** `var` es de función: ignora los bloques, así que un `var` dentro de un `if` sigue vivo
> afuera del `if`. `let` y `const` son de bloque: mueren al cerrar la llave. Y `var` en el top level
> de un script se engancha a `globalThis`, cosa que `let` y `const` no hacen.
>
> **`const` es el que más se malinterpreta.** `const` congela el binding, no el valor. No podés
> reasignar la variable, pero si adentro hay un objeto lo podés mutar tranquilamente. `cfg.retries =
> 5` funciona, `cfg = {}` tira `TypeError`. Si querés inmutabilidad real necesitás `Object.freeze`, y
> aun así es superficial.
>
> **La TDZ es un feature, no un accidente.** Convierte bugs silenciosos de `undefined` en errores
> ruidosos, que es exactamente lo que querés. Y es lo que habilita el binding por iteración en los
> loops: con `let`, cada vuelta del `for` crea un binding nuevo, y por eso los callbacks capturan
> valores distintos. Con `var` hay uno solo para todo el loop, que es el bug clásico de closures.
>
> **La regla práctica.** `const` por defecto, `let` cuando necesitás reasignar, y `var` nunca en
> código nuevo.

```js
console.log(a);  // undefined (hoisted + inicializado)
var a = 1;

console.log(b);  // ReferenceError: Cannot access 'b' before initialization
let b = 2;

const cfg = { retries: 3 };
cfg.retries = 5;  // ok, mutación
cfg = {};         // TypeError, reasignación

function f() {
  if (true) { var a = 1; let b = 2; }
  console.log(a);  // 1, var ignora el bloque
  console.log(b);  // ReferenceError, b murió con el bloque
}
```

### No repetir

- ❌ "**Namespaces**" → JS no tiene namespaces. Son **declaraciones** o **bindings**.
- ❌ "Al comenzar la ejecución **del programa**" → pasa **al entrar a cada scope**, una vez por
  scope, no un evento global al inicio.
- ❌ **El scoping invertido**: `var` es de **función**, `let` y `const` son de **bloque**. `var` no
  es "global"; solo se engancha a `globalThis` si está en el top level de un script.
- ❌ Decir "todo se hoistea" y parar ahí. Lo que importa es **cómo se inicializa cada uno**: `var` a
  `undefined`, `let`/`const` sin inicializar (TDZ), function declarations enteras.
- ❌ Olvidar que **`const` congela el binding, no el valor**. Es el malentendido más común de los
  tres.
- ❌ **No decir las palabras "temporal dead zone"**. Están en el enunciado. Describir el efecto no
  alcanza: si no lo nombro, el entrevistador anota que no lo conozco.
- ❌ Agrupar `let` y `const` como "las otras dos". El enunciado pide **los tres**. En hoisting y
  scope se comportan igual, pero la diferencia entre ellos (binding vs valor) es justo la que se
  malinterpreta.
- ❌ "Declara los nombres de las funciones" → las **function declarations se hoistean enteras**, con
  cuerpo, y se pueden **llamar** antes. Una function expression no, y el error es **distinto**:
  `saludar2 is not a function` en vez de `is not defined`. Distinguir esos dos mensajes muestra que
  entendí qué se hoisteó.
- ⚠️ "Cada vez que entra a una **función**" → cierto para `var`; para `let`/`const` pasa al entrar a
  **cada bloque**. Decir "cada vez que entra a un **scope**".
- ❌ Invertir la definición de la TDZ: es **declarada pero no inicializada**, nunca al revés (no se
  puede inicializar algo que no existe). Tres verbos distintos: **declarar** (crear el binding, pasa
  al entrar al scope, para las tres), **inicializar** (darle valor: `var` acá mismo en `undefined`,
  `let`/`const` recién en su línea) y **asignar**. La TDZ es el hueco entre declarar e inicializar.
  Prueba: el error es `Cannot access 'y' before initialization`, no `y is not defined`. El motor
  sabe que existe. Y se llama **temporal** porque es una zona de tiempo, no de espacio.

### Progresión

- **Intento 1 (4/10)**: "namespaces", "al comenzar el programa", y el scoping **invertido**
  (`let`/`const` de función, `var` global).
- **Intento 2 (7/10)**: scoping correcto y el modelo de dos fases claro. Faltan nombrar la TDZ,
  diferenciar `const` de `let`, y las function declarations.

### Si repreguntan

- **Conexión con Closures**: el binding por iteración de `let` en un `for` es el mismo mecanismo que
  explica `3,3,3` vs `0,1,2`. Si ya salió esa pregunta, referila.
- **`Object.freeze`** es **shallow**: congela el primer nivel, los objetos anidados siguen mutables.
  Y falla distinto según el modo: en sloppy la asignación no hace nada en silencio, en strict (o sea
  en cualquier módulo ESM o cuerpo de clase) tira `TypeError`. Mismo patrón que la TDZ: el lenguaje
  moderno prefiere fallar ruidoso. Para inmutabilidad real la gente no congela, produce copias
  nuevas con structural sharing (Immer).
- **Decir "congela el binding", no "la referencia"**: con primitivos no hay ninguna referencia y
  `const x = 5; x = 6` falla igual. Lo que se protege es la variable, no el objeto.

---

## Coercion

> *Explain type coercion. When would you ever use `==` over `===`, and what are the traps?*

### La respuesta, de corrido

> **Qué es.** Coerción es la conversión automática de tipos que hace JavaScript cuando un operador
> recibe un tipo distinto del que necesita. No es que el lenguaje no conozca el tipo: lo conoce
> perfectamente, lo que pasa es que en vez de tirar un error decide convertir y seguir. Y no adivina:
> hay reglas deterministas en la spec, así que es completamente predecible una vez que las sabés.
>
> **El mecanismo.** Cuando un operador necesita un primitivo y recibe un objeto, llama a
> `ToPrimitive`, que prueba `valueOf` y después `toString` (o `Symbol.toPrimitive` si el objeto lo
> define). Ese es el punto donde `[]` se vuelve `""` y `{}` se vuelve `"[object Object]"`.
>
> **El caso famoso.** `"11" + 1` da `"111"` y `"11" - 1` da `10`. La razón es que `+` es el único
> operador aritmético sobrecargado: sirve para sumar y para concatenar, así que si alguno de los
> operandos es string, concatena. Los demás operadores solo saben hacer números, así que convierten
> sin preguntar. No es que un tipo le gane al otro, son dos operadores con reglas distintas.
>
> **`==` contra `===`.** El estricto compara tipo y valor, sin conversiones. El flojo aplica seis
> reglas de conversión antes de comparar: `null` y `undefined` son iguales entre sí y a nada más;
> `NaN` no es igual a nada, ni a sí mismo; string contra número convierte el string a número; un
> booleano se convierte a número antes que nada, por eso `[] == false` es `true`; y un objeto contra
> un primitivo pasa por `ToPrimitive`.
>
> **Por qué evitar `==`.** El argumento fuerte no es que sea confuso, es que **no es transitivo**:
> `"" == 0` es `true`, `"0" == 0` es `true`, y sin embargo `"" == "0"` es `false`. Una igualdad que
> no es transitiva está rota como relación matemática, y eso es lo que hace imposible razonar sobre
> el código.
>
> **La única excepción.** `x == null`, que en una sola comparación cubre `null` y `undefined`. Es el
> idiom aceptado y es intencional en la spec. Todo lo demás, `===`.
>
> **Coerción a booleano.** Aparte está el caso de los condicionales, donde todo se convierte a
> booleano. Hay exactamente ocho valores falsy: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` y
> `NaN`. Todo lo demás es truthy, incluyendo `[]` y `{}`, que es la trampa típica: un array vacío es
> truthy pero `[] == false` es `true`. Y por eso `if (arr)` no te dice si el array tiene elementos.
>
> **El cierre práctico.** `===` siempre, `x == null` como única excepción, `Number()` o `parseInt`
> con radix cuando querés convertir a propósito, y `Object.is` para los dos casos que `===` no cubre
> bien: distinguir `-0` de `0`, y comparar `NaN` con `NaN`.

### Las seis reglas de `==`

Con estas seis se resuelve cualquier ejercicio de examen:

1. `null == undefined` → `true`, y ninguno de los dos es `==` a nada más.
2. `NaN` no es igual a nada, ni a sí mismo.
3. Number vs String → el **string** se convierte a número.
4. Boolean vs cualquier cosa → el **boolean** se convierte a número primero (`true`→1, `false`→0).
5. Object vs primitivo → el objeto pasa por `ToPrimitive` (`valueOf`, después `toString`).
6. Mismo tipo → se comporta como `===`.

```js
[] == false
// regla 4: [] == 0
// regla 5: "" == 0
// regla 3: 0 == 0   →  true

// y el que prueba que == no es transitivo:
""  == 0     // true
"0" == 0     // true
""  == "0"   // false   ← mismo tipo, comparación directa
```

### No repetir

- ❌ "Convierte una variable que **no conoce su tipo**" → JS **siempre** conoce el tipo del valor. La
  coerción pasa porque un **operador recibió un tipo distinto del que necesita** y el lenguaje
  decidió convertir en vez de fallar. Es una decisión de diseño, no ignorancia.
- ❌ "A un tipo que **supone**" → no supone: hay **reglas deterministas en la spec**. Decirlo así es
  justo lo que el entrevistador mide, si sé las reglas o si estoy describiendo un misterio.
- ❌ Explicar `"11" + 1` vs `"11" - 1` sin decir **por qué**: `+` es el **único operador aritmético
  sobrecargado** (suma y concatena), los demás solo hacen números.
- ❌ Decir que `==` "es confuso" y quedarse ahí. El argumento fuerte es que **no es transitivo**.
- ⚠️ `"11" - 1` da **10**, no 0.

### Si repreguntan

- **`[] == ![]`** es `true`: `![]` es `false` (el array es truthy), y de ahí sale el mismo camino que
  `[] == false`.
- **`Object.is`** es `===` con dos arreglos: `NaN` es igual a `NaN`, y `+0` es distinto de `-0`.
- **`??` y `?.` en vez de `||`** cuando `0` o `""` son valores válidos: `||` se los traga en silencio
  porque son falsy. `??` solo dispara con `null` y `undefined`.

---

## Promises

> *Compare `Promise.all`, `allSettled`, `race` and `any`. How do you handle partial failure?*

### La tabla mental

Son **dos preguntas**, no cuatro definiciones sueltas: ¿espero a todas o a la primera? ¿el error corta?

|  | Espera a todas | Espera a la primera |
|---|---|---|
| **El error corta** | `all` | `race` |
| **El error no corta** | `allSettled` | `any` |

### La respuesta, de corrido

> **El eje.** Los cuatro combinan dos preguntas: si espero a todas o solo a la primera, y si un error
> corta o no. `all` espera a todas y falla rápido. `allSettled` espera a todas y nunca falla. `race`
> toma la primera que termine, sea éxito o error. `any` toma la primera que termine bien.
>
> **`Promise.all`.** Resuelve con un array de valores **en el orden de entrada**, no en el de
> finalización, y rechaza apenas una falle, con el error de esa. Es lo que querés cuando necesitás
> todas las piezas para poder seguir.
>
> **`Promise.allSettled`.** Nunca rechaza. Siempre resuelve con un array donde cada entrada es
> `{status: 'fulfilled', value}` o `{status: 'rejected', reason}`. Es el que usás cuando el éxito
> parcial es un resultado válido: un dashboard con seis widgets donde que fallen dos no debería
> tumbar los otros cuatro.
>
> **`Promise.race`.** Se asienta con la primera que termine, sin importar si fue éxito o error. Si la
> más rápida falla, `race` falla. El uso canónico es el timeout: corrés tu operación contra un timer
> y el que llegue primero define el resultado.
>
> **`Promise.any`.** Resuelve con el primer éxito e ignora los errores. Solo rechaza si fallan todas,
> y ahí lo hace con un `AggregateError` que contiene la lista completa de errores. Sirve para
> fallbacks: tres réplicas y te quedás con la que conteste.
>
> **El fallo parcial, que es lo importante.** Lo primero es que `Promise.all` **no cancela nada**.
> Cuando una rechaza, las otras siguen corriendo hasta el final: sus resultados se descartan, pero
> sus efectos secundarios ocurren igual. Si eran tres escrituras y falló la primera, las otras dos se
> van a escribir de todos modos. Fail-fast en el reporte, no en la ejecución. Si necesitás cancelar
> de verdad, hay que pasar un `AbortController` a cada operación y abortarlo en el catch.
>
> **El riesgo real.** El problema más común con esto no es cuál de los cuatro elegís, es el fan-out
> sin límite: mapear cinco mil items a `Promise.all` dispara cinco mil requests a la vez y te tumba
> el servicio del otro lado, o te comés el rate limit. La solución es un pool de concurrencia, algo
> tipo `p-limit`, que corre de a N. En una entrevista, mencionar `AbortController` y el límite de
> concurrencia es lo que separa una respuesta de manual de una de alguien que lo puso en producción.

### `race` vs `any`, el par que se confunde

```js
const rapida = Promise.reject('boom');   // termina primero, pero falla
const lenta  = new Promise(r => setTimeout(() => r('ok'), 100));

Promise.race([rapida, lenta]);  // rejects: 'boom'   ← la primera en TERMINAR
Promise.any([rapida, lenta]);   // resolves: 'ok'    ← la primera en TERMINAR BIEN
```

```js
// race para timeout, el patrón que siempre se pide
const conTimeout = (p, ms) => Promise.race([
  p,
  new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))
]);
```

### Los casos de uso (es lo que preguntan de verdad)

- **`all`**: cargás varias cosas en paralelo y **las necesitás todas** para renderizar.
- **`allSettled`**: querés **resultados parciales**. Dashboard con seis widgets.
- **`race`**: **timeouts**. El uso canónico.
- **`any`**: **fallbacks**. Tres réplicas o CDNs, el primero que conteste.

### No repetir

- ❌ "`race` toma la primera que **se resuelva**" → toma la primera que **termina, sea éxito o
  error**. Descripto así se vuelve indistinguible de `any`, que es justo el par que se confunde.
- ❌ Describir `any` sin el final: si **todas** fallan rechaza con **`AggregateError`**, que trae la
  lista completa de errores. Es el único de los cuatro con tipo de error propio.
- ❌ Dar las cuatro definiciones sin los **casos de uso**. La pregunta real es cuándo usás cada uno.
- ❌ Olvidar que **`all` no cancela**: las demás siguen corriendo y sus efectos secundarios ocurren
  igual. El enunciado termina en "how do you handle partial failure", así que esto no es opcional.

### Si repreguntan

- **Las promesas arrancan cuando se crean**, no cuando las pasás a `Promise.all`. `all` no lanza
  nada, solo espera. Por eso `await` en un loop es secuencial pero crear todas y después esperarlas
  es paralelo.
- **`all` devuelve el array en orden de entrada**, no de finalización.
- **`AbortController`** para cancelar de verdad, y **pool de concurrencia** (`p-limit`) para el
  fan-out. El material marca los dos como "lo que siempre falta" en las respuestas.

---

## async/await

> *What does async/await actually compile to, and what is the most common performance mistake with it?*

### Ojo: dos bugs distintos que mezclo

| | Cuál es | La solución |
|---|---|---|
| **Starvation** (pregunta 1) | El `await` reanuda como microtask, no le devuelve el hilo al browser para pintar | `scheduler.yield()` o `setTimeout(0)` |
| **Serialización** (esta pregunta) | El `await` en un loop hace las cosas **de a una** cuando podrían ir en paralelo | `Promise.all` |

`setTimeout` **no** arregla el segundo. Esta pregunta es sobre el segundo.

### La respuesta, de corrido

> **En qué se traduce.** `async`/`await` es azúcar sobre promesas: el motor transforma la función en
> una **máquina de estados**. Cada `await` es un punto de suspensión, y el resto de la función queda
> como una continuación que se ejecuta cuando la promesa se asienta. Por eso una función `async`
> **siempre devuelve una promesa**, y un `throw` adentro se convierte en un rejection en vez de
> propagarse sincrónicamente.
>
> **Cómo reanuda.** Cuando la promesa se asienta, la continuación se encola como **microtask**.
> Detalle fino: `await` sobre un valor que **no** es promesa igual suspende la función, nunca es
> completamente sincrónico. Pero cede a la **cola de microtasks**, no una vuelta del event loop: no
> deja correr timers ni deja pintar al browser.
>
> **El error de performance más común.** Awaitear adentro de un loop.
> `for (const id of ids) await fetchUser(id)` serializa trabajo que era independiente: la segunda
> request no empieza hasta que volvió la primera, así que diez llamadas de doscientos milisegundos
> tardan dos segundos en vez de doscientos. La corrección es **arrancar primero y esperar después**:
> `await Promise.all(ids.map(fetchUser))`, porque el `map` dispara las diez de inmediato, ya que las
> promesas empiezan a ejecutarse cuando se crean.
>
> **La versión de producción.** `Promise.all` sobre cinco mil items te dispara cinco mil requests
> simultáneas. La respuesta completa es un pool acotado: corrés de a N, y cada vez que una termina
> entra la siguiente, con un `Promise.race` sobre el conjunto en vuelo.
>
> **Cuándo secuencial es lo correcto.** Y esto es importante decirlo, porque paralelizar por reflejo
> también es un error: si cada llamada depende del resultado de la anterior, o si estás respetando un
> rate limit, o si el orden de escritura importa, la secuencia es lo correcto. Lo que un entrevistador
> quiere escuchar no es "siempre `Promise.all`", es que sé distinguir trabajo independiente de
> trabajo dependiente.
>
> **Errores.** `try/catch` alrededor de un `await` funciona normal, que es la ventaja principal sobre
> los callbacks. La trampa es olvidarse el `await`: si llamás una función async sin awaitear dentro
> de un `try`, el `catch` no la atrapa nunca, porque la función ya retornó cuando el rejection
> ocurre. Y perdés parte del stack trace asincrónico salvo que el runtime soporte zero-cost async
> traces.
>
> **Top-level await.** Existe en módulos ES, y bloquea la evaluación de ese módulo **y la de todos
> los que lo importan**. Es cómodo para inicialización, pero retrasa el arranque de todo el grafo que
> dependa de ese módulo.

```js
// Serial: 10 x 200ms = 2000ms
for (const id of ids) results.push(await fetchUser(id));

// Paralelo: ~200ms
const results = await Promise.all(ids.map(fetchUser));

// Paralelo pero acotado (la respuesta de producción)
async function pool(items, limit, fn) {
  const out = []; const running = new Set();
  for (const it of items) {
    const p = fn(it).then(r => (running.delete(p), r));
    running.add(p); out.push(p);
    if (running.size >= limit) await Promise.race(running);
  }
  return Promise.all(out);
}
```

```js
async function f() { throw new Error('x'); }
f();  // no explota acá: devuelve una promesa rechazada

try {
  doAsyncThing();   // sin await: el catch NO atrapa nada
} catch (e) { /* nunca corre */ }
```

### No repetir

- ❌ Traer el problema de **starvation** a esta pregunta. El bug de acá es **serialización**, y
  `setTimeout` no lo arregla. Ver la tabla de arriba.
- ❌ "Se genera un **conjunto de microtasks resueltas al mismo tiempo**" → es lo contrario: en un
  loop secuencial nunca hay más de **una** operación en vuelo. El problema no es que haya demasiadas
  encoladas, es que hay una sola por vez.
- ❌ Usar "**call stack**" como unidad de tiempo del loop. Las macrotasks se atienden una por
  **vuelta del loop** (tick); las microtasks se drenan cuando el **call stack queda vacío**.
- ❌ "`await` cede un **tick del event loop**" → cede a la **cola de microtasks**. No deja correr
  timers ni pintar. Decirlo mal borra la diferencia con la pregunta 1.
- ❌ Decir el problema sin **la solución**. `Promise.all(ids.map(fn))` y "arrancá primero, esperá
  después" van en la misma respiración.
- ❌ Olvidar el primer beat: una función `async` **siempre devuelve una promesa** y un `throw`
  adentro se vuelve rejection.

### Progresión

- **Intento 1 (5.5/10)**: máquina de estados y reanudación como microtask bien, pero el bug
  identificado mal (starvation en vez de serialización) y "call stack" usado como tick.
- **Intento 2 (7.5/10)**: bug correcto y el matiz de cuándo secuenciar es lo correcto. Faltan "async
  siempre devuelve promesa", la solución concreta, y la frase del `await` sobre no-promesa salió
  torcida.

---

## Debounce & throttle

> *Implement debounce and throttle. When do you use each?*

**Ojo: el enunciado pide código.** No alcanza con definirlos.

### La respuesta, de corrido

> **Debounce.** Cada llamada **reinicia el timer**, y la función solo corre cuando pasaron N ms de
> silencio. Colapsa una ráfaga entera en un solo evento al final. El caso canónico es el buscador:
> esperás a que el usuario termine de tipear antes de disparar la request.
>
> **Throttle.** Ejecuta **como máximo una vez cada N ms**, descartando o fusionando las llamadas del
> medio. Recorta la ráfaga a un evento cada N en vez de colapsarla. El caso canónico es el scroll:
> querés actualizar la barra de progreso mientras el usuario baja, pero no sesenta veces por segundo.
>
> **Cómo elegir.** La pregunta es si te importa **el estado final o el recorrido**. Final es
> debounce, recorrido es throttle.
>
> **Leading vs trailing edge.** Leading ejecuta al principio de la ráfaga y se siente responsivo:
> ideal para un botón, reaccionás al primer click y bloqueás los siguientes. Trailing ejecuta al
> final y garantiza que no perdés el último valor: ideal para el buscador. Poder nombrar los dos
> bordes es señal de haberlo implementado alguna vez.
>
> **Siempre exponer `cancel`.** Un componente se desmonta con el timer corriendo y hay que poder
> limpiarlo, si no el callback corre sobre algo que ya no existe.
>
> **El bug de React.** Una función debounceada **recreada en cada render no debouncea nada**: cada
> render crea un timer nuevo e independiente, así que ninguno cancela al anterior. Hay que
> envolverla en `useMemo` o guardarla en un `useRef`.
>
> **El trade-off.** Debounce puede no ejecutarse **nunca** si el input no para: alguien que escribe
> treinta segundos sin pausar no dispara ninguna búsqueda. La solución es un `maxWait` ("debounceá,
> pero ejecutá sí o sí cada X"), que es lo que hace lodash.
>
> **Para scroll y resize específicamente**, la respuesta moderna no es ninguno de los dos: es
> `requestAnimationFrame`, que se alinea con el ciclo de pintado del browser en vez de pelearse con
> él.

```js
function debounce(fn, wait) {
  let t;
  const d = (...args) => {
    clearTimeout(t);                          // reiniciar el timer ES el debounce
    t = setTimeout(() => fn(...args), wait);
  };
  d.cancel = () => clearTimeout(t);
  return d;
}

function throttle(fn, interval) {
  let last = 0, timer = null, lastArgs;
  return (...args) => {
    lastArgs = args;
    const now = Date.now();
    if (now - last >= interval) {
      last = now;
      fn(...args);                            // leading edge
    } else if (!timer) {
      timer = setTimeout(() => {
        last = Date.now(); timer = null;
        fn(...lastArgs);                      // trailing edge: no perder la última
      }, interval - (now - last));
    }
  };
}
```

### No repetir

- ❌ Justificar throttle con "**no me interesa cuánto scrolleó sino dónde terminó**". Eso es
  **debounce**. Throttle es para actualizar **durante** el recorrido a tasa controlada.
- ❌ Definir sin el mecanismo exacto: debounce **reinicia el timer**, throttle **limita la tasa**.
- ❌ Contestar sin escribir el código. El enunciado empieza con "Implement".

---

## Copying objects

> *Shallow vs deep copy: what are the options in modern JavaScript and what does each one break?*

### La respuesta, de corrido

> **Los tres niveles.** Asignar no copia nada, son dos nombres para el mismo objeto. El spread y
> `Object.assign` copian **un solo nivel**: las propiedades de arriba son nuevas, pero cualquier
> objeto anidado sigue siendo la misma referencia compartida, así que mutarlo toca también al
> original. Y la copia profunda duplica todo el árbol.
>
> **El hack de JSON.** `JSON.parse(JSON.stringify(x))` es profundo pero **con pérdida**. Las `Date`
> se vuelven strings, los `Map` y `Set` quedan como objetos vacíos, `undefined` y las funciones
> desaparecen, `NaN` e `Infinity` se vuelven `null`, y con `BigInt` o con una referencia circular
> directamente tira `TypeError`. Sirve para JSON plano y nada más.
>
> **`structuredClone`.** Es el estándar hoy, nativo en browsers y en Node desde la 17. Maneja ciclos,
> `Date`, `Map`, `Set`, typed arrays, `Blob` y `RegExp`. Lo que no puede es clonar funciones, y ahí
> tira `DataCloneError`, ni nodos del DOM, y las instancias de clase pierden el prototipo y quedan
> como objetos planos. La regla de fondo es que clona **datos, no comportamiento**.
>
> **El costo.** Una copia profunda es O(n) sobre el tamaño de la estructura. Clonar todo el estado en
> cada update es un costo real, y ahí entra el structural sharing: Immer o Immutable copian solo el
> camino que cambió y reusan el resto del árbol intacto.
>
> **La regla práctica.** Copia superficial más disciplina le gana a copia profunda. Si actualizás
> inmutablemente nivel por nivel, que es lo que hacen React y Redux, casi nunca necesitás un deep
> clone. Cuando alguien lo necesita, normalmente es un parche para un sharing accidental que se podía
> haber evitado en el diseño.

```js
const state = { user: { name: 'Agus', tags: ['a'] }, at: new Date() };

const shallow = { ...state };
shallow.user.name = 'X';        // MUTA el original

const lossy = JSON.parse(JSON.stringify(state));
typeof lossy.at;                 // 'string'  <- la Date se perdió

const deep = structuredClone(state);
deep.user.name = 'X';            // el original está a salvo
deep.at instanceof Date;         // true
```

### Qué rompe exactamente el hack de JSON

| Entra | Sale |
|---|---|
| `Date` | string ISO |
| `Map`, `Set`, `RegExp` | `{}` vacío |
| `undefined`, funciones, `Symbol` | la key desaparece |
| `NaN`, `Infinity` | `null` |
| `BigInt` | **TypeError** |
| Referencia circular | **TypeError** |
| Instancia de clase | objeto plano, sin prototipo |

Los dos `TypeError` no son pérdida de datos, son **excepción**.

### No repetir

- ❌ Decir que el hack de JSON rompe **arrays**. Un array plano de primitivos sobrevive bien. Lo que
  se rompe son los **typed arrays** (`Int32Array`), que salen como objetos con índices de keys.
- ❌ Olvidar **`structuredClone`**. Es la respuesta moderna y lo que el entrevistador espera.
- ❌ Arrancar por la lista de lo que se rompe. Primero **el mapa** (los tres niveles), después el
  detalle.

### Si repreguntan

- El **spread no copia el prototipo** (una instancia de clase se vuelve objeto plano) ni las
  propiedades no enumerables.
- **`Object.assign` dispara los setters** del destino; el spread define propiedades directamente. No
  son equivalentes aunque se usen igual.

---

## Generators & iterators

> *What are generators and iterators, and where have you used them in production?*

**Ojo: el enunciado pide un caso de producción**, no solo teoría.

### Los dos protocolos (son dos, no uno)

- **Iterator protocol**: un objeto es *iterator* si tiene `next()` que devuelve `{value, done}`.
  `done: false` = "acá va un valor, seguí"; `done: true` = "se terminó".
- **Iterable protocol**: un objeto es *iterable* si tiene un método bajo la clave `Symbol.iterator`
  que devuelve un iterator.

El **iterable** es la colección, el **iterator** es el cursor. Un array es iterable pero no tiene
`next()`: cuando lo iterás se crea un cursor nuevo.

Nada de esto está cableado a los arrays, está cableado **al protocolo**. Por eso lo consumen
`for...of`, el spread, el destructuring, `Array.from`, los constructores de `Map` y `Set`,
`Promise.all` y `yield*`. Y por eso `for...of` no anda sobre un objeto plano: no lo implementa.

```js
const range = {
  from: 1, to: 3,
  [Symbol.iterator]() {
    let current = this.from; const last = this.to;
    return {                                    // <- el iterator, el cursor
      next() {
        return current <= last
          ? { value: current++, done: false }
          : { value: undefined, done: true };
      }
    };
  }
};
[...range];  // [1, 2, 3]

// lo mismo con un generador, que cumple los dos protocolos gratis:
function* range2(from, to) { for (let i = from; i <= to; i++) yield i; }
```

### La respuesta, de corrido

> **Los dos protocolos.** Un iterable es cualquier objeto con un método `Symbol.iterator`, y ese
> método devuelve un iterator, que es un objeto con `next()` devolviendo `{value, done}`. Esos dos
> contratos son lo que hace funcionar `for...of`, el spread, el destructuring y `Array.from`: nada de
> eso está cableado a los arrays, está cableado al protocolo, y por eso cualquier objeto mío puede
> participar.
>
> **Qué es un generador.** Una función declarada con `function*` que se puede pausar. Cada `yield`
> suspende la ejecución y devuelve un valor, y la función se reanuda **exactamente donde quedó**
> cuando el consumidor pide el siguiente. El control lo tiene el consumidor, así que son
> **pull-based**, a diferencia de los streams y los observables que son push. El objeto que devuelve
> cumple los dos protocolos gratis, así que un generador es la forma cómoda de implementar un
> iterable.
>
> **La comunicación es bidireccional.** No solo salen valores: lo que le pasás a `next(valor)` se
> convierte en el resultado de la expresión `yield` adentro de la función. Eso es lo que permitió que
> Redux-Saga usara generadores para hacer los efectos testeables: el generador **describe** el efecto
> con un `yield` en vez de ejecutarlo, y el runtime lo ejecuta y le inyecta el resultado. En un test
> le inyectás datos falsos sin tocar la red.
>
> **La laziness es el punto.** Los valores se calculan a demanda, así que podés representar
> secuencias infinitas y podés cortar antes sin haber computado el resto.
>
> **Dónde los usé.** Consumir una API paginada con un async generator y `for await...of`: el
> consumidor escribe un `for` común sobre items, y por debajo se piden las páginas solo cuando hacen
> falta. Si hace `break` en el item veinte, la página tres nunca se pide.
>
> **La cancelación.** Si el consumidor abandona, el motor llama a `return()` del generador, lo que
> ejecuta el bloque `finally`. Eso da limpieza de recursos determinista en un abandono temprano.
>
> **El trade-off.** Son más lentos que un loop común y más difíciles de debuggear, porque el stack
> salta entre suspensiones. Los uso cuando gano laziness o cancelación de verdad, no por estilo.

```js
async function* pages(url) {
  let next = url;
  while (next) {
    const res = await fetch(next);
    const { items, nextUrl } = await res.json();
    yield* items;                    // delega: emite cada item, no el array entero
    next = nextUrl;
  }
}

for await (const item of pages('/api/orders')) {
  if (item.total > 1000) break;      // deja de pedir páginas
}
```

```js
// bidireccional: lo que entra por next() es el resultado del yield
function* conversacion() {
  const nombre = yield 'como te llamas?';
  const edad   = yield `hola ${nombre}, edad?`;
  return `${nombre}, ${edad}`;
}
const g = conversacion();
g.next();          // { value: 'como te llamas?', done: false }
g.next('Agus');    // 'Agus' entra como resultado del primer yield
g.next(30);        // { value: 'Agus, 30', done: true }
```

```js
// cancelación con limpieza
function* leerArchivo(path) {
  const fd = abrir(path);
  try { while (true) yield leerLinea(fd); }
  finally { cerrar(fd); }            // corre aunque el consumidor haga break
}
```

### No repetir

- ❌ Olvidar la **comunicación bidireccional**. Es lo que hace a un generador **más** que un
  iterable, y la respuesta a "¿para qué un generador si un array me da lo mismo?".
- ❌ "Se reanuda **cuando querés**" → se reanuda **donde quedó**, y cuando **el consumidor** pide el
  siguiente valor. Son **pull-based**, a diferencia de streams y observables que son push.
- ❌ No dar el **caso de producción**. El enunciado lo pide explícitamente.

### Si repreguntan

- **Secuencias infinitas**: `function* naturales() { let n = 0; while (true) yield n++; }` no cuelga,
  solo produce lo que le pidas.
- **`yield*`**: delegación. Emite **cada elemento** del iterable en vez del iterable entero como un
  solo valor.
- **`throw()`**: el tercer método opcional del iterator, inyecta una excepción en el punto de
  suspensión.
