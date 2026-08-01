# Learning record · Fundamentals (0801 a 0806)

**Fecha:** 2026-07-31
**Entorno:** Node v25.1.0, Google Chrome 151.0.7922.71, curl 8.5.0, Linux 7.0.0-28-generic
**Qué se produjo:** 6 lecciones (`lessons/0801` a `0806`), una referencia
(`reference/fundamentals.html`) y dos assets propios (`assets/fundamentals-lab.css` y `.js`)

---

## Lo que cambió mi cabeza armando esto

**Medir barato cambia lo que enseñás, no solo cómo lo ilustrás.** Arranqué pensando que las
mediciones eran decoración: ponés el número al lado de la afirmación y queda más creíble. Lo que
pasó fue otra cosa: **tres afirmaciones del corpus se cayeron al medirlas**, y dos de ellas eran
frases que yo mismo habría repetido en una entrevista sin dudar. El valor de medir no estuvo en
confirmar, estuvo en refutar.

**El corpus no es un guión, y la parte más peligrosa no son los errores sino lo que envejeció.**
De las tres correcciones, la más importante (CSRF) no es un error de quien lo escribió: es que el
mundo cambió abajo. `SameSite=Lax` como default de Chrome convirtió el ataque de manual en algo
que ya no funciona solo. Una lección que enseñe el ataque clásico sin esa aclaración deja a Agus
diciendo algo desactualizado frente a alguien que sí lo sabe.

---

## Los tres datos del corpus que estaban mal

### 1. `fundamentals-01` · «para veinte elementos, el scan lineal le gana al hash»

El tradeoff textual del corpus dice: *"For an array of twenty items, a linear scan over
contiguous memory routinely beats a hash map, because the hash computation and pointer chasing
cost more than twenty comparisons on cached data."*

**En V8 no pasa.** Lo medí con tres variantes (claves numéricas, claves string, y el peor caso del
scan donde la clave no está), con 2.000.000 de búsquedas por corrida y con un `for` escrito a mano
para no cargarle al array el costo de la llamada a `.includes()`. **Gana `Set.has()` en las tres,
incluso con cuatro elementos.**

| n | `for` a mano (claves string) | `set.has()` |
|---|---|---|
| 4 | 32,87 ms | **19,28 ms** |
| 16 | 67,84 ms | **22,50 ms** |
| 64 | 308,96 ms | **25,37 ms** |

Lo que sí es cierto, y es la versión que quedó en la lección, es que **el costo está en construir
la estructura, no en consultarla**. Si armás el `Set` para hacer una sola búsqueda:

| n | `new Set` + 1 `has` | `arr.includes()` |
|---|---|---|
| 10 | 3,99 ms | **0,32 ms** |
| 10.000 | 9.399,60 ms | **155,93 ms** |

**La regla corregida:** el hash se amortiza con la **cantidad de consultas**, no con el tamaño.
Una consulta, array. Muchas consultas sobre el mismo conjunto, hash, sin importar el tamaño.

### 2. `fundamentals-03` · el ejemplo de prototype pollution no contamina nada

El corpus trae este código con el comentario `dangerous with user-controlled keys`:

```js
const o = {};
o['__proto__'] = { isAdmin: true };
```

**Ese código no contamina nada.** Lo corrí:

```
Object.keys(config): []
({}).isAdmin: undefined
Object.getPrototypeOf(config) === Object.prototype: false
```

La asignación reemplaza el prototipo **de ese objeto** y no toca `Object.prototype`. El ataque de
verdad necesita un **merge recursivo**, que es como llega en la práctica (una librería de
config, un `deepMerge` casero, un body de request):

```js
merge({}, JSON.parse('{"__proto__": {"isAdmin": true}}'));
({}).isAdmin   // true  <- ahora sí, todos los objetos
```

Importa porque el ejemplo malo enseña a defenderse de lo que no pasa. Si en una entrevista Agus
dice «prototype pollution es cuando asignás a `__proto__`», el que sabe le va a repreguntar.

### 3. `fundamentals-03` · «preferí `Map` sobre objeto» presentado como si fuera de performance

El corpus lista como punto: *"In JS, prefer Map over a plain object: any key type, insertion
order, no prototype keys, and better delete behaviour."* Los cuatro argumentos son buenos, pero
la frase se lee como una recomendación general de performance. Medido con un millón de claves
string:

| | Objeto | `Map` |
|---|---|---|
| Insertar | 203,8 ms | 213,5 ms |
| Leer | **76,7 ms** | 153,6 ms |
| Borrar | 1.114,1 ms | **482,6 ms** |

**El objeto gana en lectura por el doble.** El `Map` gana en borrado por 2,3 veces. O sea que el
argumento de velocidad no solo es débil: se da vuelta según la operación. Los argumentos que sí se
sostienen son de semántica, y así quedó en la lección.

---

## Lo que la medición desactualizó (no es un error del corpus, es el mundo que cambió)

### `fundamentals-12` · CSRF: el ataque clásico ya no funciona solo

El corpus describe el mecanismo correctamente y menciona `SameSite=Lax` como «defensa 1». Lo que
falta es que **Lax es el default y eso ya mató el ataque de manual**. Monté el laboratorio (banco
en `localhost`, atacante en `127.0.0.1`, que para el browser son sites distintos) con tres
vectores y el resultado en Chrome 151 fue:

| Vector | Cookies que mandó el browser |
|---|---|
| POST del propio sitio (control) | las tres |
| `<img src>` cross-site (GET) | **ninguna** |
| `<form method=POST>` cross-site | **ninguna** |
| `fetch` cross-site con `credentials: 'include'` | **ninguna** |

Además, Chrome **descartó por completo** la cookie con `SameSite=None` sin `Secure`: no apareció
ni en `document.cookie` ni en ningún pedido. No es un warning, la cookie no existe.

La lección quedó reescrita alrededor de **qué sigue expuesto** (cookies en `None` por flujos
cross-site legítimos, navegaciones top-level por GET, browsers viejos, subdominios), que es la
respuesta que hoy suma en una entrevista.

### `fundamentals-18` · el argumento de «cuatro round trips» de REST envejeció

Esto no lo detecté midiendo sino escribiendo: la comparación clásica REST contra GraphQL cuenta
viajes como si estuviéramos en HTTP/1.1. Con HTTP/2 y HTTP/3 esos cuatro pedidos se multiplexan
sobre una conexión y salen en paralelo. Lo que **no** desaparece es el over-fetching (1.936 bytes
contra 199 en mi medición) ni las cascadas donde el pedido B depende del resultado de A. Agregué
un callout en la 0806 separando las dos cosas, porque es una repregunta probable.

---

## Los experimentos que no salieron (y por qué los dejé escritos)

### El LCP se movió un 31 % entre corridas idénticas

Misma página, misma máquina, cinco cargas seguidas: **440, 448, 460, 468 y 576 ms**. Nada cambió
entre medición y medición. Esperaba ruido, no ese ruido. Terminó siendo la mejor manera de
explicar por qué lab (Lighthouse) y field (CrUX) no son intercambiables, así que el fracaso quedó
en la lección como argumento.

### El `longtask` de headless es poco confiable

La misma tarea bloqueante de ~300 ms se registró en **3 de 5 corridas**. En las otras dos, cero.
Reporté las cinco en vez de quedarme con la mediana y aclaré que para medir tareas largas en
serio hay que usar Chrome real o `long-animation-frame` sobre usuarios reales.

### La imagen nunca fue candidata a LCP, y no encontré la causa

Una imagen de 600 × 300 px (área 180.000) renderizada a tamaño completo nunca desplazó al `h1`
(área 13.760) como elemento LCP. Probé con y sin retardo, con y sin atributos de dimensión, y con
una imagen real de 99 KB en vez de un PNG de 1 × 1. Lo dejé anotado en la lección **como
observación, no como regla**, porque no tengo explicación.

### No pude aislar el caso de navegación top-level en CSRF

Quería medir el caso que `SameSite=Lax` **sí** deja pasar. Armé una cadena de redirects 302 desde
el banco al atacante y de vuelta, y llegaron las tres cookies, incluida `SameSite=Strict`, que no
debería haber viajado. La explicación más probable es que Chrome trata una cadena iniciada por el
propio browser (una URL cargada a mano) como same-site, o sea que medí el laboratorio y no la
política. **La lección dice explícitamente que ese punto viene de la doc de MDN y no de mi
medición.**

### La primera simulación de balanceo estaba saturada

Round robin y least connections daban lo mismo (27.362 ms contra 27.211 ms de espera promedio)
porque había puesto una tasa de llegada muy por encima de la capacidad: con el sistema saturado,
la cola crece igual con cualquier algoritmo. Bajando la utilización a ~60 % apareció la diferencia
real, y es enorme en la cola: **p99 de 2.655 ms contra 395 ms**. Sirve de recordatorio de que una
simulación mal parametrizada no muestra «que no hay diferencia», muestra que la simulación está mal.

---

## Decisiones de diseño que conviene registrar

**Seguí la agrupación sugerida sin cambios.** Consideré partir seguridad en dos (browser por un
lado, DDoS por otro) para equilibrar, pero eso daba 7 lecciones y el criterio de done pedía 6. La
agrupación propuesta (11 a 15 y 16 a 20) queda 5 y 5 y las dos son coherentes: la primera son los
controles que vive el browser, la segunda es el camino de un request. La 0805 y la 0806 son las
más largas (20 minutos) y están en el techo del rango a propósito.

**Hice componentes propios en vez de tocar `decision-tree.js`.** El árbol de decisión existente
tiene los árboles **hardcodeados adentro del JS**, así que agregar uno nuevo obliga a editar un
asset compartido, que es justo lo que ocho sesiones en paralelo no pueden hacer. Los tres
componentes nuevos (`flab`, `ftree`, `fseq`) leen su configuración de un
`<script type="application/json">` en la propia página. Quedó anotado en el manifest como
candidato a promoverse.

**Las barras del `flab` usan escala de raíz cuadrada.** Con escala lineal, una barra de 0,87 ms al
lado de una de 507,85 ms es un pixel y se pierde la comparación. Está declarado en el subtítulo
del componente, porque una escala no lineal sin avisar es engañosa.

---

## Qué le conviene estudiar después

**Corto plazo, lo que sale de acá:**

1. **Decir la respuesta de CORS en voz alta, tres veces.** Es la que más rinde de las seis
   lecciones porque la mayoría la contesta mal, y la respuesta buena depende de un beat concreto
   («el pedido llega igual, lo que se bloquea es la lectura») que se olvida bajo presión.
2. **El ejercicio de system design completo**, no las piezas sueltas. La 0806 son las cinco cajas;
   lo que falta es el recorrido de cuarenta minutos empezando por requisitos funcionales y no
   funcionales. Eso hay que practicarlo hablando, con alguien repreguntando.
3. **Dijkstra con cola de prioridad, escrito a mano.** La 0802 lo menciona y no lo baja a código.
   Es el paso natural después de BFS y aparece seguido.

**Huecos que detecté y que no entraron:**

4. **Trusted Types.** El corpus lo menciona en `fundamentals-11` como defensa en profundidad y no
   entró en la 0805 por espacio. Es la única defensa que ataca los DOM sinks de raíz y ya está en
   Chrome.
5. **HTTP/2 y HTTP/3 en serio.** Apareció como corrección lateral en la 0806 (multiplexing contra
   el argumento de los round trips) y merece su propio tratamiento: multiplexing, server push (y
   por qué se abandonó), head-of-line blocking en TCP contra QUIC.
6. **Índices de base como aplicación de la 0801.** La lección dice que los índices son B-trees y
   no hash tables por los rangos y el `ORDER BY`. Eso engancha directo con la lección 0003 del
   curso (`EXPLAIN ANALYZE`) y es un buen ejercicio de interleaving entre temas.
7. **`UV_THREADPOOL_SIZE` y el thread pool de libuv.** Ya estaba pendiente en `NOTES.md` y se
   volvió a cruzar acá: es la otra causa de latencia inexplicable en Node, además del bloqueo del
   event loop que sí quedó medido en la 0804.

**Interleaving sugerido:** meter la pregunta del bucle escondido (0801) adentro de una sesión de
performance de servidor (0804), porque el N+1 de base de datos es el mismo error conceptual en
otra capa. Y cruzar la pregunta de percentiles (0804) con la de balanceo (0806), que es donde el
p99 aparece como consecuencia de una decisión de arquitectura y no como una métrica suelta.
