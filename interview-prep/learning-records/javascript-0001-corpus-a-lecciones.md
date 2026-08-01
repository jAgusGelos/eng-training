# Learning record · JavaScript, del corpus a las lecciones 01xx

**Sesión:** `corpus-lessons/01-javascript` · **Fecha:** 2026-07-31 · **Node:** v25.1.0

---

## 1. Por qué cambié la agrupación sugerida

La tabla del prompt proponía cinco lecciones cubriendo `javascript-01` a `javascript-11`. El
corpus tiene **veinte** preguntas. Tal cual, nueve quedaban sin destino: módulos, memoria y GC,
eventos, funcional, Proxy, símbolos, inmutabilidad, concurrencia en Node y performance.

Algunas de esas son de las que más se preguntan en entrevistas de backend senior (ESM contra CJS,
y "Node es single-threaded, cómo atiende miles de conexiones"), así que dejarlas afuera no me
pareció defendible. Regrupé buscando que **cada lección tenga una idea que la ordene**, no solo
preguntas contiguas:

| Lección | Corpus | La idea que la ordena |
|---|---|---|
| 0101 | 02, 05, 13 | Qué queda vivo en memoria. Closure, scope y GC son la misma cadena causal |
| 0102 | 03, 04 | Qué pasa cuando escribís `obj.metodo()`: el punto busca y después llama |
| 0103 | 06, 10, 18 | Qué significa que dos cosas sean "la misma". Coerción, copias e inmutabilidad salen de ahí |
| 0104 | 07, 08, 19 | Qué corre al mismo tiempo, y qué no |
| 0105 | 09, 11, 17 | Cuándo se hace el trabajo: contra el reloj, o contra la demanda |

Los cinco que no entran (`-12` módulos, `-14` eventos, `-15` funcional, `-16` Proxy, `-20`
performance) tienen sección **completa** en `reference/javascript.html`, con mediciones propias
donde se podía medir, no un renglón de resumen. `javascript-01` ya está cubierto a fondo por las
lecciones 0001 y 0002, así que la 0104 las enlaza y da por sabidas las fases y el
`await` en un `for`.

El corte que más dudé fue meter `javascript-13` (memoria y GC) en la 0101 en vez de darle lección
propia. Lo decidí después de correr el experimento de la fuga: el número de 79,5 MB retenidos por
una función que devuelve `42` **es** la explicación de por qué el GC importa, y separarlo hubiera
dejado a la 0101 sin su mejor momento y a la de memoria sin motivación.

---

## 2. Datos del corpus que estaban mal

Todos verificados corriendo el código. Los siete están corregidos dentro de las lecciones, con la
salida real a la vista, porque el material viejo (video y PDF) sigue circulando y conviene que la
corrección se encuentre donde se va a estudiar.

### 2.1 `javascript-03` · "extracted methods lose super but keep this via bind"

Está al revés. `[[HomeObject]]` es un slot interno de la **función**, no del objeto que la
contiene, así que viaja con ella.

```
const m = new Hija().saludar;
m()                       -> TypeError: this es undefined
m.call({nombre:'otro'})   -> "hija sobre [base de otro]"     ← super anduvo
impostor.saludar()        -> "hija sobre [base de impostor]" ← copiado a otra jerarquía, ídem
```

Lo que se pierde al extraer es `this`. Y hay un corolario que el corpus no menciona y que es un
bug feo: copiar un método a otra jerarquía deja su `super` apuntando a la jerarquía **original**.

### 2.2 `javascript-07` · "their rejections can go unhandled"

La primera mitad de esa tarjeta ("all does not cancel the others, they keep running") es correcta
y la verifiqué. La segunda no:

```
Promise.all([falla(10), falla(40)]).catch(...)     -> unhandledRejection: ninguno
const arr = [falla(10), falla(15)]; Promise.all([arr[1]])  -> unhandledRejection: arr[0]
```

`Promise.all` se suscribe a **todas** las promesas del array, así que ninguna queda huérfana por
más que rechace tarde. El warning aparece con el patrón contrario: armar promesas y no pasárselas,
que es lo que pasa cuando filtrás un array. La versión precisa es más útil que la general.

### 2.3 `javascript-05` · "var attaches to globalThis at top level"

Cierto en un `<script>` clásico del browser, falso en Node: cada archivo va envuelto en una
función, así que el "top level" ya es scope de módulo. `typeof globalThis.arriba` da
`"undefined"`.

### 2.4 `javascript-12` · "CJS cannot require ESM, only dynamic import()"

Quedó vencido. Desde Node 22.12 y 23, y verificado en v25.1.0:

```
require('./modulo.mjs')                 -> FUNCIONA
require('./con-top-level-await.mjs')    -> ERR_REQUIRE_ASYNC_MODULE
```

La regla actual es "funciona si el módulo es sincrónico". Es un caso donde repetir la versión
absoluta te hace quedar desactualizado en la entrevista.

### 2.5 `javascript-03` · el deopt por mutar el prototipo

El corpus dice que V8 "descarta la hidden class y cae a dictionary mode". Quise el número y no me
dio:

```
propiedad PROPIA      sin tocar 10,2 ms  ·  tras setPrototypeOf 10,2 ms   (sin cambio)
propiedad HEREDADA    estable   10,4 ms  ·  tras setPrototypeOf 14,2 ms   (+37%, no se recupera)
```

Lo dejé escrito así en la lección, con el fracaso incluido. El consejo se sostiene, pero el
argumento bueno no es el rendimiento: es que `setPrototypeOf` sobre un objeto en uso hace que su
forma dependa del orden de ejecución.

### 2.6 `javascript-10` y `-18` · el costo de las copias

El corpus presenta `structuredClone` como el estándar (correcto) y deja implícito que por nativo
conviene. Medido sobre 50.000 objetos:

```
structural sharing   0,53 ms
JSON round-trip     19,81 ms
structuredClone     40,08 ms      ← el doble de lento que pasar por texto
```

Se usa porque es **correcto**, no porque sea rápido. Y sobre `Object.freeze`, la tarjeta dice que
"cuesta performance en producción" sin decir dónde: leer no cuesta nada medible (2,27 contra 2,35
ms), congelar cuesta un poco, y lo que cuesta muchísimo es que algo intente escribir, porque cada
escritura arma una excepción: **3.789 ms contra 0,42 ms** por millón de escrituras.

### 2.7 `javascript-11` y `-15` · dos tradeoffs mal calibrados

El de generadores ("son más lentos que un loop plano, usalos solo por pereza") es cierto pero
incompleto:

```
for plano                 43,3 ms
generador                234,7 ms   (5,4x más lento que el for)
array materializado      612,3 ms   (14,1x)
```

Contra la alternativa ansiosa realista, que casi nunca es un `for` índice a índice sino un `map`
encadenado que crea arrays intermedios, el generador **gana**. El costo que sí se sostiene es el
de debuggearlo.

Y el de currying: medí 0,4 ms contra 0,4 ms por millón de llamadas. Sin diferencia, V8 inlinea las
flechas intermedias. El costo real es el stack trace lleno de frames anónimos y, sobre todo, la
inferencia de TypeScript, que es lo que la propia tarjeta dice bien en otro punto.

---

## 3. Lo que aprendí armando el tema

**El experimento de la fuga fue mejor de lo que esperaba, y por un motivo que no había previsto.**
Iba a mostrar solo el caso clásico (dos closures hermanas, retengo la chica, queda viva la
grande). Agregué una cuarta variante casi por prolijidad: la misma fábrica pero donde **ninguna**
closure nombra el array grande. Dio 3,2 MB en vez de 79,5. O sea que V8 mete en el contexto
únicamente las variables que alguna función interna nombra.

Eso invalida en las dos direcciones la frase que se repite en todos lados, "una closure mantiene
vivo el scope entero de su padre": retiene **menos** de lo que dice, porque lo no nombrado se
descarta, y **más**, porque sostiene lo que necesitan sus hermanas. La formulación correcta, que
es la que quedó en la lección, es que el contexto contiene la unión de lo que capturan todas las
closures del scope y vive tanto como la más longeva.

**Perder el receptor no es quedar en `undefined`.** Iba a escribir el quiz de `setTimeout(obj.metodo)`
con la respuesta "undefined, porque el módulo es strict" y lo corrí antes por costumbre: en Node
da el objeto `Timeout`, incluso en strict. Node invoca el callback con el handle del timer como
receptor. En el browser, `window`. La lección que me queda es más general que el dato: "pierde el
receptor" describe qué **deja de pasar**, y quien llama sigue eligiendo qué poner. Casi lo escribo
mal por deducir en vez de medir.

**El único bloque que no pude medir.** Eventos y delegación (`javascript-14`) y performance del
front (`javascript-20`) son de browser y no tengo forma de medirlos con Node. En vez de presentar
números de otra fuente como si fueran míos, las dos secciones de la referencia arrancan con una
línea que dice que salen de MDN y de la doc de Chrome y no de un experimento propio. Si más
adelante hay presupuesto para Playwright, son las dos que conviene volver a hacer bien.

**Una medición contaminada, dicha como tal.** El experimento de `UV_THREADPOOL_SIZE=8` no dio el
resultado de manual (una sola tanda): los ocho `pbkdf2` terminaron desparramados y el total mejoró
apenas un 8%. La explicación más probable es que la máquina tiene otras siete sesiones de este
curso corriendo al lado. Quedó anotado en la lección 0104 como lo que es. El patrón limpio y
reproducible, las **dos tandas de cuatro** con el pool por defecto, se ve perfecto en todas las
corridas y es el que enseña lo que hay que enseñar.

**Sobre el formato.** El componente nuevo (`data-jslab`) salió de notar que casi todo este tema se
pregunta como "¿qué imprime esto?". Un quiz con feedback está bien, pero lo que hace falta acá es
**obligar a comprometerse con una respuesta antes de verla**, que es el mecanismo del recall
inicial aplicado a cuarenta y tres snippets en vez de a uno. Lo dejé marcado como promovible en el
manifest porque sirve igual para typescript, react y sql.

---

## 4. Qué le conviene estudiar después

En orden de rendimiento para entrevistas, no de dificultad.

1. **Lo primero, y no es de JavaScript: decir estas respuestas en voz alta, en inglés.** Cinco
   lecciones son ocho secuencias de beats. El cuello de botella declarado en `MISSION.md` es el
   orden al hablar, no el conocimiento, y leer beats no es lo mismo que decirlos. Pedime que te
   tome las ocho como entrevista, dos por sesión.

2. **Escribir `debounce` de cero, sin mirar.** Es el único de todo el tema que se pide **escrito**
   en el pizarrón. Leerlo da falsa sensación de cobertura, igual que le pasó con el event loop del
   browser contra el de Node.

3. **`javascript-14` (eventos) y `javascript-20` (performance) merecen lección propia.** Son las
   dos que quedaron solo en la referencia y las dos que más aparecen en entrevistas de frontend.
   Necesitan un entorno de browser para medirlas de verdad, así que son una sesión aparte.

4. **Un heap snapshot real de su trabajo.** La 0101 enseña el método de los dos snapshots con un
   ejemplo armado. Aplicarlo una vez sobre código propio es lo que convierte el método en algo que
   puede contar con detalle, y le da una anécdota concreta para la respuesta.

5. **Interleaving con lo que ya tiene.** Mezclar una pregunta de event loop dentro de la práctica
   de la 0104 y una de `EXPLAIN ANALYZE` dentro de la 0101, siguiendo lo que ya está anotado como
   pendiente en `NOTES.md`. Las fases del event loop además tocaba reencontrarlas alrededor del
   2026-08-02 y otra vez cerca del 2026-08-09.
