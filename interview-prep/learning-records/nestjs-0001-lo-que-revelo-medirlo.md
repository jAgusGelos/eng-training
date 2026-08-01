# Learning record · NestJS

**Sesión:** `corpus-lessons/07-nestjs` · **Fecha:** 2026-07-31
**Entregado:** 6 lecciones (`0701` a `0706`), `reference/nestjs.html`, 3 assets propios.
**Verificado contra:** Nest 11.1.28 sobre Node v25.1.0, en una app de laboratorio armada para esto.

---

## 1. Lo que reveló armar el tema

### El corpus estaba escrito desde la doc, no desde la máquina

Las 20 preguntas son buenas y el encuadre es de nivel senior. Lo que les falta es exactamente lo
que hace que una respuesta suene a experiencia: **números propios y modos de falla concretos**.
Casi todas las afirmaciones cuantitativas del corpus resultaron ser citas de segunda mano de la
doc oficial, y dos de ellas no sobreviven a una medición.

Eso importa para el objetivo del curso. En una entrevista senior a staff, "REQUEST scope es más
lento" y "medí 26% más lento en un endpoint vacío, y son 4 objetos contra 37 mil" son respuestas
de dos niveles distintos, y la segunda no se puede improvisar.

### La metadata del compilador explica media docena de reglas sueltas

El hallazgo con más rendimiento por línea fue imprimir `design:paramtypes` de cuatro clases. De
esas cuatro líneas salen, sin memorizar nada:

- por qué no se puede inyectar una interface (queda como `Object`),
- por qué `@Injectable()` hace falta aunque el provider no reciba nada (sin decorador no se emite
  metadata),
- por qué un parámetro primitivo siempre necesita `@Inject`,
- por qué el DTO tiene que ser una clase y no una interface,
- y por qué `import type` rompe la inyección igual que un ciclo.

Cinco reglas que en la doc aparecen desperdigadas y que en las lecciones quedaron como
consecuencias de un solo hecho. Ese es el tipo de compresión que sirve bajo presión.

### El mensaje de error de Nest tiene un diagnóstico adentro y nadie lo usa

`Nest can't resolve dependencies of the X (?)` tiene dos variantes que se arreglan en lugares
distintos, y la diferencia está en un solo detalle: **si el mensaje nombra el token o no**. Con
nombre es un `export` faltante. Sin nombre es un ciclo o un `import type`. Levanté las dos
situaciones para copiar los mensajes literales, y salió una tercera que ni siquiera llega a Nest
(las dos clases del ciclo en el mismo archivo dan un `ReferenceError` de TDZ en el
`__metadata` emitido).

Eso se convirtió en el árbol de decisión `nest-di-error`, que es la parte más útil de la 07.1.

---

## 2. Datos del corpus que estaban mal, y la corrección

### 2.1 `nestjs-08` · `@Type` y `@ValidateNested`: media verdad, y el daño real es otro

**El corpus dice:** *"Without it, class-transformer does not know which class to instantiate for
the nested object, so it stays a plain object, and ValidateNested then validates nothing at all.
It fails silently, which means invalid nested data passes straight through to your database."*

**Medido** (matriz de 3 configuraciones del pipe por 3 bodies):

| Configuración | sin `@Type`, anidado inválido |
|---|---|
| `transform` + `enableImplicitConversion` | **400.** El `@Type` no hizo falta |
| `transform`, sin implicit | 201, y el anidado llega `{}` |
| default (`transform: false`) | 201, y el anidado llega `{}` |

Dos correcciones:

1. **Con `enableImplicitConversion: true`, `@Type` no es necesario.** class-transformer lee la
   metadata `design:type` del campo y deduce la clase sola. El corpus lo presenta como
   incondicional.
2. **La data inválida no "pasa derecho a la base": llega vacía.** Con `whitelist: true`, como el
   anidado quedó siendo un `Object` plano sin decoradores, el whitelist le borra *todas* las
   propiedades. El handler recibe `address: {}` y devuelve 201. Es un modo de falla distinto y
   peor de diagnosticar que el que describe el corpus.

### 2.2 `nestjs-19` · el "2x" de Fastify no se sostiene a través de Nest

**El corpus dice:** *"the Fastify adapter is a genuine and cheap win… it roughly doubles request
throughput on JSON APIs"*.

**Medido** con autocannon, 50 conexiones, 10 s, warmup de 3 s:

| ruta | express | fastify | ratio |
|---|---|---|---|
| json mínimo | 17.997 | 27.637 | **1,54x** |
| lista de 100 filas | 11.458 | 15.428 | **1,35x** |
| la misma lista serializada | 2.875 | 3.153 | **1,10x** |

El 2x sale de la propia doc de Nest (*"achieving almost two times better benchmarks results"*),
pero esa frase compara **Fastify contra Express pelados**, no Nest sobre uno contra Nest sobre el
otro. A través de Nest el overhead común diluye la diferencia, y cuanto más hace el handler,
menos importa el adapter.

**Y el dato que el corpus no tiene:** en la misma tabla, agregar un `ClassSerializerInterceptor`
sobre cien filas cuesta **4x**. El pipeline global es casi tres veces más caro que el framework.
Esa comparación cambia por completo el orden en que optimizarías, y es la que quedó destacada en
la 07.6.

### 2.3 `nestjs-03` · falta la respuesta que da la propia doc

El corpus propone `AsyncLocalStorage` como alternativa al scope REQUEST y se queda ahí. La doc de
Nest dedica media página a los **durable providers**, con exactamente el caso de uso que el corpus
describe (multi-tenant, donde el request-scope contagia media aplicación) y una solución distinta:
agrupar los requests por tenant con una `ContextIdStrategy` y cachear un sub-árbol de DI por
grupo.

No es un error, es una omisión que cuesta caro en entrevista: mencionar durable providers es
señal de haber leído la doc entera y no el primer tercio. Se agregó a la 07.2 y al árbol
`nest-scope`.

### 2.4 `nestjs-06` · "fails or injects undefined" tapa tres modos de falla distintos

**El corpus dice:** *"the container cannot construct either first, so resolution fails, or you get
undefined injected"*.

**Medido:** son tres situaciones con tres mensajes y tres arreglos:

| Situación | Mensaje | Arreglo |
|---|---|---|
| Provider no exportado | `…the argument **Secreto** at index [0]…` (con nombre) | `exports` |
| Ciclo en archivos separados | `…the argument at index [0]…` (sin nombre) | `forwardRef` en ambos lados |
| Ciclo en el mismo archivo | `ReferenceError: Cannot access 'Orders' before initialization` | Ni llega a Nest |

Además, Nest 11 agregó al mensaje una pista sobre `import type` que el corpus no menciona y que
produce el mismo síntoma que un ciclo.

### 2.5 `nestjs-04` · el código de ejemplo se contradice con `nestjs-12`

El sample de `nestjs-04` hace:

```ts
{provide: PAYMENT_GATEWAY,
 useClass: process.env.NODE_ENV === 'test' ? FakeGateway : StripeGateway}
```

Y `nestjs-12` establece, con razón, que *"process.env appears in exactly one file"*. El sample
lee `process.env` en la definición de un módulo, o sea antes de que corra la validación del
schema. Es una inconsistencia interna del corpus. En la lección se reemplazó por la variante que
inyecta `ConfigService` en una factory.

### 2.6 `nestjs-12` · `z.string().url()` no valida lo que parece

El corpus usa `DATABASE_URL: z.string().url()`. No es un error del corpus tanto como una trampa
del validador, pero da falsa seguridad, que es peor que no validar. Medido con zod 4.4.3:

```
postgres://user:pw@db:5432/app     PASA
localhost:5432                     PASA     <- URL rota
db:5432                            PASA     <- URL rota
javascript:alert(1)                PASA
no-es-una-url                      rechaza
```

`new URL("localhost:5432")` parsea `protocol: "localhost:"` y `pathname: "5432"`, así que es una
URL válida según el estándar. El arreglo es `z.url({ protocol: /^postgres(ql)?$/ })`. Quedó como
el momento de "me equivoqué escribiendo esto" de la 07.4, porque el error fue mío y la lección
general (un validador de formato no es un validador de dominio) vale más que el arreglo puntual.

### 2.7 `nestjs-13` · el arreglo propuesto es el débil

El corpus identifica bien la trampa (los globales de `main.ts` no se aplican en
`createNestApplication`) y propone *"extracting that setup into a shared function used by both"*.
Eso depende de que alguien se acuerde de llamarla.

**Medido:** registrar los enhancers con los tokens `APP_PIPE`, `APP_GUARD`, `APP_INTERCEPTOR` y
`APP_FILTER` como providers del módulo los hace parte del grafo de dependencias, y el módulo de
testing los levanta solo, sin tocar el test.

```
pipe global en main.ts, test con createNestApplication  -> HTTP 201
pipe global registrado con APP_PIPE dentro del módulo   -> HTTP 400
```

Es un arreglo estructural en vez de uno disciplinario, y de yapa esos enhancers pasan a poder
inyectar dependencias.

---

## 3. Cosas que verifiqué y salieron como el corpus decía

Vale anotarlas, porque una auditoría que solo lista errores no dice si el corpus es confiable.

- El orden de las 10 etapas del ciclo de vida: **exacto**.
- Guards antes que pipes, con el efecto práctico de devolver 401 y no 400: **exacto**, y el pipe
  no llegó a correr.
- El contagio del scope REQUEST hasta el controller inclusive: **exacto**.
- `@nestjs/schedule` corriendo en cada instancia: **exacto**. Lo cuantifiqué: 3 réplicas dieron 9
  ejecuciones donde debía haber 3.
- `getAllAndMerge` produciendo un comportamiento que nadie quiere: **exacto**, y peor de lo que
  suena. Devuelve `[true, false]`, que es truthy, así que un `if` trata como público un
  controller que dice explícitamente que no lo es.
- La factory async que rechaza frenando el arranque: **exacto**.

---

## 4. Hallazgos propios que no estaban en ningún lado

1. **Los pipes de parámetro corren del último parámetro declarado al primero.** Lo encontré por
   accidente mirando la salida del pipeline, y después lo confirmé con un segundo controller con
   los parámetros invertidos. Está documentado en el FAQ, escondido en un párrafo, y no aparece en
   ninguna de las 20 preguntas del corpus.
2. **`tap` no corre cuando el handler tira.** Un interceptor de timing escrito con `tap` no mide
   los requests que fallan, que son los que más interesa medir. Va `finalize`. Medido con los tres
   operadores en el mismo interceptor.
3. **Los interceptors de salida no corren en absoluto ante una excepción.** Se salta directo al
   filtro. Es lo que hace que el punto anterior importe.
4. **El costo del scope REQUEST tiene dos dimensiones y la doc solo habla de una.** El ~5% de
   latencia que menciona la doc es defendible; los 37.212 objetos construidos sobre 9.303 requests
   no aparecen como latencia media sino como presión de GC en el p99.

---

## 5. Qué le conviene estudiar después

Ordenado por lo que más rinde para el objetivo de entrevistas senior a staff.

1. **`AsyncLocalStorage` bajado a práctica.** Aparece tres veces en este tema (contexto de
   request, transacciones ambiente, correlación de logs) y en las tres queda como "la alternativa
   elegante". Merece una lección propia con el modo de falla medido: qué pasa cuando un cron llama
   al mismo service y el store viene vacío. Se cruza con el pendiente de `notes/practica.md` sobre
   el thread pool de libuv.
2. **RxJS mínimo pero real.** Los interceptors son el único lugar de Nest donde no alcanza con
   tratar los Observables como promesas, y de ahí salen dos bugs concretos: el request que cuelga
   por no devolver el stream, y el handler que corre dos veces por suscribirse a mano. Cuatro
   operadores alcanzan: `tap`, `map`, `catchError`, `finalize`, más `timeout`.
3. **El outbox, con las manos.** Se menciona en la 07.5 y no se practica. Es el patrón que más
   veces aparece en preguntas de diseño de sistemas cuando hay una base y un broker en el mismo
   dibujo, y se puede montar en una tarde con Postgres y una tabla.
4. **Diseñar la autorización más allá de los roles.** La 07.3 nombra el límite (un guard corre
   antes de cargar el recurso) y no muestra la solución. Una lección sobre políticas a nivel de
   recurso, con CASL o a mano, cierra el hueco que se abre cuando el entrevistador repregunta
   "¿y si el usuario solo puede editar *sus* pedidos?".
5. **Interleaving con lo que ya tiene.** Este tema toca el event loop (el bloqueo medido en la
   07.6 es literalmente la lección 01 aplicada), toca SQL (transacciones, N+1) y toca TypeScript
   (la metadata del compilador). Vale una sesión que mezcle una pregunta de cada tema para forzar
   la discriminación de contexto, que es el pendiente que ya estaba anotado en `NOTES.md`.

---

## 6. Notas de proceso

- **La 07.6 quedó en 21 minutos, por encima de la banda de 12 a 20.** Fue una decisión
  consciente: cubre cinco preguntas del corpus (transportes, colas, GraphQL, WebSockets y
  performance) y recortar hubiera significado sacar el porqué de alguna. `NOTES.md` registra el
  feedback textual *"No importa que el material se alargue, lo importante es saber"*, así que
  prioricé eso sobre el techo de minutos. Si al usarla resulta pesada, el corte natural es sacar
  la sección de performance a una `0707` propia.
- **Las opciones de los 18 quizzes tienen todas la misma cantidad de palabras dentro de cada
  pregunta.** Se verificó con un script que cuenta palabras sobre el texto sin tags, no a ojo.
- **Cero em-dashes**, verificado con el mismo script sobre las 6 lecciones, la referencia y los
  tres assets nuevos.
- **No se tocó ningún asset compartido.** Los componentes nuevos son `nestjs-lifecycle.css`,
  `nestjs-lifecycle.js` y `nestjs-dtree.js`. El último duplica el motor de `decision-tree.js` a
  propósito, para no editar un archivo compartido con siete sesiones corriendo en paralelo. Está
  anotado en el manifest para que el orquestador decida si conviene unificarlos después.
- **El laboratorio quedó fuera del repo**, en el scratchpad de la sesión. No se levantó ningún
  container: todos los experimentos corren con Nest en memoria y `fetch` contra el puerto 0.
