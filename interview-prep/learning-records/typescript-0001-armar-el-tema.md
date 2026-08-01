# Learning record · TypeScript (lecciones 0201 a 0206)

**Fecha:** 2026-07-31
**Insumo:** `content/typescript-a.json` y `content/typescript-b.json`, 20 preguntas
**Salida:** 6 lecciones en `lessons/02xx-*.html` + `reference/typescript.html`
**Verificación:** tsc 7.0.2 (cross-check en 5.9.3), Node v25.1.0, esbuild 0.28.1, zod 4.4.3

---

## 1. Por qué son seis lecciones y no cinco

El prompt de la sesión pedía cinco, y también decía que los 12 a 20 minutos por lección
**no son negociables**. Con la agrupación sugerida, dos lecciones quedaban arriba de 25 minutos:
la de modelado juntaba cinco temas del corpus y la del borde, otros cinco. Preferí respetar la
restricción dura y partir. `TEACHING.md` §7 dice "tus 4 a 6 lecciones", así que seis sigue en
rango.

Además cambié dos cosas de la agrupación sugerida, y en los dos casos porque mejora la cohesión:

- **Varianza (`typescript-09`) pasó de la lección de genéricos a la de tipado estructural.**
  Las dos preguntas contestan lo mismo: "¿cuándo A es asignable a B?". Y hay un beneficio
  narrativo grande: el agujero del array covariante y el agujero del narrowing (que descubrí
  midiendo, ver abajo) son la misma clase de decisión de diseño, y juntos arman una lección con un
  argumento propio en vez de una lista de temas.
- **Template literal types (`typescript-17`) pasó de la lección de modelado a la de condicionales
  y mapped types.** Es programación en el nivel de tipos, igual que las otras tres. En modelado
  estaba de invitado.

El corte final:

| Lección | Corpus | Pregunta que contesta en voz alta |
|---|---|---|
| 0201 | 01, 09 | Tipado estructural: qué significa y dónde te muerde |
| 0202 | 02, 08 | Diferencia entre `any`, `unknown` y `never` |
| 0203 | 03, 10, 11 | `type` contra `interface`, y cuál usás por defecto |
| 0204 | 04, 05, 06, 17 | Genéricos y constraints: diseñar una API que infiera bien |
| 0205 | 07, 12, 13, 18 | Qué es una unión discriminada y por qué vale tanto |
| 0206 | 14, 15, 16, 19, 20 | Los tipos se borran: seguridad en los bordes |

Las 20 preguntas quedan cubiertas. Las que no tienen respuesta hablada propia en una lección
(porque cada lección tiene una sola) tienen su **beat-index en la referencia**, que por eso
terminó siendo el documento más útil del paquete y no un resumen redundante.

---

## 2. Datos del corpus que estaban mal

El JSON se escribió para un video y no se auditó. Encontré seis cosas, todas corregidas en las
lecciones. Si ese JSON se vuelve a usar para generar PDF o video, hay que arreglarlas ahí.

### 2.1 `typescript-08` · "el narrowing se pierde después de un `await`"

Dice literalmente: *"It is discarded inside callbacks and after an await, because the compiler
cannot prove the value did not change in between"*.

**Falso en la mitad que importa.** Medido:

| Situación | Corpus dice | Medido |
|---|---|---|
| Después de un `await` | se pierde | **no se pierde** |
| Después de llamar una función que sí pone la variable en `null` | (no lo menciona) | **no se pierde**, y crashea en runtime |
| En un callback, variable reasignada en algún lado | se pierde | se pierde (`TS18047`) |
| En un callback, variable nunca reasignada | se pierde | **no se pierde**, es efectivamente const |

El caso del medio es el hallazgo bueno de toda la sesión, porque es un agujero real y no aparece
en el corpus:

```ts
let cache: string | null = 'hola';
function limpiar() { cache = null; }

function largo(): number {
  if (cache !== null) {
    limpiar();
    return cache.length;   // el compilador cree que acá es string
  }
  return 0;
}
```

`tsc --strict` sale con 0 y Node tira `TypeError: Cannot read properties of null`. TypeScript
asume que llamar una función no afecta a las variables que ya angostó. Es la misma clase de
tradeoff que la covarianza de arrays: invalidar el narrowing en cada llamada haría insoportable
escribir TypeScript.

Esto quedó como el momento de riesgo de autor de la 0202, con la tabla de los cuatro casos.

### 2.2 `typescript-08` · "`filter(Boolean)` ya anda desde la 5.5"

Dice: *"the classic filter Boolean problem often just works now without an explicit annotation"*.

**No anda.** Medido en 7.0.2 y en 5.9.3:

```ts
const lista: (string | null)[] = ['a', null, 'b'];
const limpia: string[] = lista.filter(x => x !== null);   // OK desde 5.5
const conBoolean: string[] = lista.filter(Boolean);       // error TS2322, sigue fallando
```

La inferencia de predicados de la 5.5 aplica a lambdas cuyo cuerpo angosta el parámetro.
`Boolean` está declarado devolviendo `boolean` y ahí no hay nada que inferir. También verifiqué
que la inferencia se cae si el chequeo pasa por un alias local
(`x => { const y = x; return y !== null; }`), que es un límite útil para explicar por qué funciona.

### 2.3 `typescript-14` · "la 5.0 arregló los enums numéricos"

Dice: *"TypeScript five point zero tightened this"*, sobre que cualquier número era asignable a un
enum numérico.

**Lo arregló a medias.** Medido:

```ts
enum Nivel { Bajo, Medio, Alto }
declare const cualquierNumero: number;

tomaNivel(cualquierNumero);   // sin error   <- el agujero sigue abierto
tomaNivel(1);                 // sin error
tomaNivel(7);                 // error TS2345  <- esto sí lo cerró la 5.0
```

Lo que cerró la 5.0 (convertir todos los enums en union enums) son los **literales fuera de
rango**. Cualquier valor tipado `number` sigue entrando. Y con un enum que tenga un miembro
computado, ni siquiera eso: `tomaMixto(999)` compila.

### 2.4 `typescript-14` · "los `const enum` rompen con esbuild y Babel"

Dice: *"they are incompatible with isolated module transpilation... const enums are effectively
unusable in most modern setups"*.

**No rompen: se degradan en silencio**, que en la práctica es peor. Medido:

- `tsc --isolatedModules` sobre un `const enum` normal (incluso importado de otro archivo):
  **sin error**. El único que da error es un `const enum` **ambiente** (`declare const enum`),
  con `TS2748`.
- `tsc` emitiendo: `console.log("rojo" /* Color.Rojo */)`, sin objeto en runtime. La optimización
  funciona.
- `esbuild 0.28.1` transpilando el archivo solo: emite el objeto completo
  (`var Color = ((Color2) => { Color2["Rojo"] = "rojo"; ... })(Color || {})`), o sea lo degrada a
  enum común. Sin avisar nada.

O sea que el argumento correcto contra `const enum` no es "te rompe el build" sino "perdés la
única ventaja que tenía y no te enterás". Eso quedó en la 0206.

### 2.5 `typescript-03` · "las interfaces cachean mejor que las intersecciones"

Dice: *"On a large project that is measurable in editor responsiveness"*.

**No lo pude reproducir a escala normal.** Medido con `--extendedDiagnostics`:

| Caso | Intersecciones | Interfaces |
|---|---|---|
| 12 niveles × 40 props, 300 usos | 6.292 tipos, 1.998 inst., 0,011 s | 6.292 tipos, 1.998 inst., 0,013 s |
| 30 niveles × 100 props, 1.000 usos con spread | 1,10 s (mediana de 3) | 0,95 s (mediana de 3, con más ruido) |

O sea: cero diferencia a escala razonable, y un 15 por ciento en un tipo de 3.000 propiedades que
nadie escribiría. Lo dejé en la lección como el argumento que **no** conviene usar en una
entrevista, con los números, porque si te repreguntan "¿cuánto?" no hay respuesta.

### 2.6 `typescript-11` · qué pasa si el archivo de augmentation no es módulo

Dice: *"your declare module does not augment anything: it declares a brand new ambient module with
that name, and your original error stays exactly as it was"*.

La primera mitad es correcta, la segunda no. El módulo ambiente nuevo **tapa al real**, así que no
te quedás con el error original: te quedás con uno peor y más confuso.

```
uso-roto.ts(1,10): error TS2305: Module '"libreria"' has no exported member 'crear'.
```

De golpe la librería "perdió" todos sus exports. Eso es mucho más didáctico que la versión del
corpus, y quedó en la 0203.

### 2.7 Menores, de formato

- Varios bloques de código del JSON tienen los operadores pegados por el pipeline que armó el
  video: `value?? fallback`, `v!== null`, `msg?? 'expected a value'`, `x!== null`. Compilan, pero
  se leen mal.
- `typescript-19`, punto 1: dice `A.d.ts contains only declarations` donde iba `A .d.ts`.
- `typescript-11`: la intuición dice "declare module con el nombre de la librería" y el código usa
  `express-serve-static-core`, que es el módulo correcto para los tipos de Express pero contradice
  el texto. Vale aclararlo o cambiar el ejemplo.

---

## 3. Lo que aprendí armando el tema

**El paquete `typescript` que se instala hoy es la 7.0.2**, el port nativo, y trae dos cambios que
me sorprendieron y que conviene tener presentes al migrar:

- `strict` viene **activado por defecto** en la CLI. Un archivo con un parámetro sin tipo da
  `TS7006` sin pasarle nada, y hay que escribir `--strict false` para apagarlo. En 5.9.3 el default
  seguía siendo apagado.
- `moduleResolution: node10` fue eliminado: `error TS5108: Option 'moduleResolution=node10' has
  been removed`.

Lo bueno: **todos** los resultados clave de las lecciones dan idéntico en 7.0.2 y en 5.9.3, mensaje
por mensaje y código de error por código de error. Eso significa que el material no queda atado a
la versión, y por eso las lecciones dicen las dos.

Sobre el costo de los tipos recursivos, la folklore está inflada. El router tipado con parsing de
strings multiplica las instanciaciones por 24, y aun así 200 rutas de 15 parámetros se chequean en
52 ms. La advertencia genérica de "te mata el editor" es cierta como mecanismo y falsa como escala:
lo que duele son los tipos recursivos sobre datos de tamaño arbitrario, no un router. Decirlo con
la escala puesta rinde mucho más en una entrevista que repetir la advertencia.

Y una cosa de método: escribir cada snippet en un archivo con el nombre que después aparece en el
mensaje de error hizo que los números de línea que se ven en la lección sean los reales. Es más
trabajo y elimina toda una categoría de error de material didáctico, que es el ejemplo que no
compila como dice.

---

## 4. Qué le conviene estudiar después

**Practicar en voz alta, en este orden.** Las seis respuestas no valen lo mismo para una entrevista
senior/staff:

1. **0201, varianza.** Poder nombrar un lugar donde TypeScript es unsound a propósito, y explicar
   por qué la decisión es correcta, es la señal más fuerte de las seis. Muestra que entendés el
   sistema de tipos como herramienta práctica y no como demostración.
2. **0206, parse don't validate.** Es la que más se pregunta con formulaciones distintas
   ("¿cómo manejás la respuesta de una API?", "¿para qué usás Zod?", "¿qué pasa con los tipos en
   runtime?") y la que más candidatos contestan mal.
3. **0205, uniones discriminadas.** El argumento aritmético (ocho estados contra cuatro) es lo que
   la separa de una respuesta genérica.
4. **0203, `type` contra `interface`.** Sale casi seguro y es la que más fácil suena a blog.

**Un drill que no existe todavía en el curso:** leer un mensaje de error del compilador en voz alta
y diagnosticarlo. La referencia tiene la tabla de los 16 códigos que aparecen en estas seis
lecciones. Un ejercicio de cinco minutos es que yo tire un código (`TS2353`, `TS18047`,
`TS2590`) y él diga qué pasó y cómo se arregla. Es el equivalente en TypeScript del ejercicio de
leer un `EXPLAIN ANALYZE` de la 0003, y funciona por el mismo motivo: automatiza el
reconocimiento en vez de la definición.

**Interleaving con los otros temas** (para cuando el orquestador junte todo):

- La 0206 explica `emitDecoratorMetadata` y `design:paramtypes`, que es literalmente cómo resuelve
  las dependencias NestJS. Engancha directo con el tema `nestjs` (07xx).
- La 0205 (uniones discriminadas) es el modelo correcto para el estado de una query en React, así
  que engancha con la 0006 (Context) y con el tema `react` (06xx): el `{isLoading, data, error}`
  que devuelve React Query es exactamente el caso de flags booleanos de esta lección.
- La 0202 (`unknown` en el `catch`) engancha con manejo de errores en `javascript` (01xx).

**Espaciado:** volver a la 0201 y la 0205 en tres días, sin abrir la referencia primero. Son las
dos que tienen contenido contraintuitivo (el array que compila y crashea, el tag que se ensancha) y
por eso son las que más se van a borrar.

**Lo que dejé para la referencia y no se practica en ninguna lección:** escribir un decorator a
mano (el corpus tiene un buen ejemplo con el `original.apply(this, args)`, que es el bug clásico),
y el detalle de los exports duales ESM/CJS en `package.json`. Los dos son de baja probabilidad en
una entrevista y alta probabilidad en el trabajo.
