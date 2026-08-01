# Learning record · React (lecciones 0601 a 0606)

**Fecha:** 2026-07-31
**Insumo:** `content/react-a.json` y `content/react-b.json` (20 preguntas, `react-01` a `react-20`)
**Salida:** 6 lecciones, 1 referencia, 2 componentes de assets propios del tema

---

## 1. Qué encontré mal en el corpus

El JSON es bueno. Está bien escrito, el criterio es sólido y en varios puntos es más fino que lo
que se encuentra en un blog promedio. Pero se escribió para un video y no fue auditado, y hay
**cinco cosas que están mal o incompletas**. Dos son errores de hecho; tres son imprecisiones que
en una repregunta te dejan expuesto.

### 1.1 El React Compiler no viene con React 19 (error de hecho)

Aparece en dos lugares:

- `react-05`: *"The React Compiler in React 19 auto-memoizes, making most manual memoization
  unnecessary."*
- `react-19`: lo lista como el cambio principal de React 19, *"The headline change is the React
  Compiler"*.

**Lo que pasa de verdad:** el compilador es un **plugin de build aparte** que instalás y configurás
en Babel, Vite, Metro o Rsbuild. React 19, por sí solo, no memoiza nada. Y no es exclusivo de
React 19: soporta **React 17, 18 y 19**. El anuncio oficial de React 19 ni lo menciona.

Es el error más caro de los cinco, porque suena a que estás al día y en realidad es lo contrario:
un entrevistador que lo usa te va a preguntar cómo lo habilitaste.

**Dónde lo corregí:** callout dedicado en 0604, otro en 0606, dos filas de "no repetir" y una
entrada en la referencia.

### 1.2 "Memoizar de más hace la app mediblemente más lenta" (afirmación que no se sostiene)

`react-05` dice: *"memoizing everything makes your app measurably slower while making the code
noisier"*, y el razonamiento que da (aloca, guarda deps, compara) es correcto.

**Lo que medí:** un `useMemo` trivial cuesta **0,47 µs por render**, con una dispersión de ruido
del 27 al 31% entre corridas de la misma configuración. La diferencia es diez veces más chica que
el ruido de la propia medición.

**Lo que dice la doc**, textual: *"There is no benefit to wrapping a calculation in `useMemo` in
other cases. **There is no significant harm to doing that either**."*

La conclusión práctica del corpus (no memoices por reflejo) es **buena**; el argumento con el que
la sostiene es **el equivocado**. Los costos reales son los arrays de dependencias que quedan
desactualizados, el ruido en el código y la memoria retenida. Cambiar el argumento importa porque
si defendés el de performance y te piden el número, no lo tenés.

Esto está contado en la 0604 como lo que fue: yo también daba esa respuesta.

### 1.3 `useFormStatus` listado como hook de React (imprecisión)

`react-19` lo enumera junto a `useActionState` y `useOptimistic` sin decir de qué paquete sale. Se
importa de **`react-dom`**, no de `react`. Lo confirmé en el sandbox: `React.useFormStatus` es
`undefined`, y `react-dom` sí lo exporta.

Es chico y es el tipo de detalle que se pregunta cuando quieren ver si lo usaste o lo leíste.

### 1.4 Suspense contado como más general de lo que es (omisión importante)

`react-12` explica el mecanismo (el componente tira una promesa, el boundary la agarra) y dice que
después se extendió a data fetching. Correcto como historia, incompleto como guía: **no dice qué
fuentes lo activan de verdad**.

react.dev es explícito: *"Suspense does not detect when data is fetched inside an Effect or event
handler."* O sea que el caso más común en código real, un `fetch` adentro de un `useEffect`,
**no** muestra el fallback. Un candidato que salga de leer `react-12` puede terminar diciendo
"pongo un Suspense y me olvido del `isLoading`", que es falso.

**Dónde lo corregí:** callout con la lista de qué lo activa en 0606 y en la referencia, más una
pregunta de quiz dedicada.

### 1.5 Las reglas de hooks, incompletas

`react-06` dice *"top level only, and only in components or custom hooks"*. La lista actual de la
doc suma tres casos que no menciona: **después de un `return` condicional**, dentro de
`try`/`catch`/`finally`, y dentro de funciones pasadas a `useMemo`, `useReducer` o `useEffect`.

El del early return importa porque es el que nombra el propio mensaje de error de React
(*"This may be caused by an accidental early return statement"*).

### Además: un matiz que el corpus no tiene

`react-17` dice que los error boundaries no atrapan código async. Es cierto **con una excepción**
que está en la doc: lo que tira el `startTransition` devuelto por `useTransition` **sí** lo atrapa
un boundary. Y React 19 agregó `onUncaughtError`, `onCaughtError` y `onRecoverableError` como
opciones de `createRoot`, que el corpus no menciona porque es posterior.

---

## 2. Lo que aprendí midiendo (y no esperaba)

### 2.1 Mi primer experimento sobre `useMemo` estaba mal, y confirmaba lo que yo creía

Primera corrida: 30.000 renders con `useMemo(() => n * 2, [n])` contra `n * 2` suelto. Resultado:
**25 a 36% más caro con el memo**, consistente en tres corridas. Lo di por confirmado.

El problema: la versión sin memo calculaba `n * 2` y **no usaba el resultado**. V8 elimina el
cálculo entero. No estaba comparando "memo contra cálculo", estaba comparando "memo contra nada".

Lo rehice mandando el resultado a un acumulador y alternando las muestras, y el efecto se
derrumbó a 0,47 µs. La lección práctica no es sobre React: un microbenchmark que confirma lo que
ya creías merece más desconfianza que uno que lo contradice.

### 2.2 El costo de una lista grande no es de React, y por bastante

Con 10.000 filas en Chrome: **108 ms de React** contra **267 ms de layout del browser**. El 71%
del costo está fuera de React. Yo sabía que virtualizar era la respuesta; no tenía dimensionado
que el reparto fuera tan asimétrico, y eso cambia cómo se explica: memoizar las filas no puede
funcionar, porque no reduce la cantidad de nodos que el browser tiene que maquetar.

Dato secundario útil: el diffing de 10.000 filas re-renderizando **con los mismos datos** son
41 ms. Esa es la parte que memoizar sí ahorraría, y es la chica.

### 2.3 `key={i}` no recrea nodos: los reusa mal

Yo tenía el modelo de que el índice como key hacía que React recreara nodos de más. Insertando una
fila arriba de tres, **los dos casos reusan tres nodos de cuatro**. Lo que cambia es a qué fila
queda pegado cada nodo viejo. El problema es de corrección, no de performance, y eso explica por
qué el síntoma son datos mezclados y no lentitud.

### 2.4 StrictMode sin cleanup deja los listeners vivos **después** de desmontar

Esperaba ver la duplicación durante el montaje. No esperaba que los dos listeners sobrevivieran al
desmontaje. Eso convierte "StrictMode es molesto en desarrollo" en "StrictMode te está mostrando
una fuga que también tenés en producción".

### 2.5 El hook salteado devuelve el estado de otro **antes** de que React tire el error

Medido: una variable inicializada con `"el-tema"` leyó `"el-nombre"`, y recién después React cortó
con *"Rendered fewer hooks than expected"*. La secuencia importa: el error no protege, avisa tarde.
Es el hecho que hace que la regla deje de sonar arbitraria.

### 2.6 Composición como optimización, medida

Un hijo pasado por `children` desde un ancestro que no re-renderizó: **0 renders**. El mismo hijo
declarado adentro del padre: 1 render. La composición que la lección 06 recomienda para evitar
prop drilling también evita re-renders, gratis y sin `memo`.

### 2.7 Lo que quise medir y no pude

Quería demostrar que una transición descarta trabajo parcial cuando llega algo urgente. No pude:
para contar renders con precisión uso `act()`, que fuerza flush sincrónico, o sea que la
herramienta de medición desactiva el comportamiento a medir. Lo dejé dicho así en la 0606 y lo
marqué como **C** en `resources-react.md`. Sí pude medir la otra mitad: el trabajo total con y sin
`startTransition` da entre 0,93x y 1,03x.

---

## 3. Decisiones de armado

- **Mantuve la agrupación sugerida.** La leí contra el corpus y no encontré un corte mejor. La
  única duda fue si partir la 0604 (memoización y listas son dos temas), y la dejé junta porque la
  respuesta a las dos es la misma: medir antes de actuar. La lección quedó en 20 minutos, en el
  techo del rango.
- **`react-14` (dónde vive el estado) no lo repetí.** Está cubierto por la lección 06, que ya trae
  la tabla de estado de servidor contra estado de cliente. Lo dejé enlazado desde la referencia.
- **Componentes nuevos en vez de tocar los compartidos.** Necesitaba árboles de decisión propios y
  `decision-tree.js` solo trae los dos de React que ya existían. Como el alcance prohíbe editar
  assets existentes, escribí `assets/react-lab.{css,js}` con prefijo propio. Queda anotado en el
  manifest que `data-rtree` se puede fusionar con `data-dtree` si el orquestador quiere.
- **`data-dombench` es el único componente que mide de verdad**, en la máquina del que lee. Me
  pareció el mejor cierre para una lección cuyo mensaje es "medí, no adivines": si la lección dice
  eso y después te da números de otra máquina, la lección se contradice sola.

---

## 4. Qué le conviene estudiar después

Ordenado por lo que más rinde en entrevista, no por dificultad.

1. **Practicar los tres árboles en voz alta con casos ajenos.** Los de `necesito-effect`,
   `memoizar` y el de `react-state` de la lección 05. En la entrevista no llega la pregunta, llega
   un caso. Lo que tiene que estar automatizado es el criterio.
2. **Abrir el React DevTools Profiler sobre algo real del trabajo.** Todo lo de la 0604 se apoya en
   "medí primero" y él todavía no lo hizo sobre su propio código. Una sesión de perfilado real vale
   más que releer la lección.
3. **Reproducir la interrupción de una transición a mano**, que es lo que yo no pude medir. Con el
   Profiler, una lista cara y tecleando de verdad. Cierra el único hueco que quedó abierto.
4. **`useSyncExternalStore`.** Aparece de refilón en `react-07` y no entró en ninguna lección. Es la
   forma correcta de suscribirse a algo externo a React, evita el tearing durante rendering
   concurrente, y el tercer argumento (el snapshot del servidor) es un error clásico en SSR.
   Candidato natural a una lección 0607.
5. **Testing de componentes con lo suyo.** Quedó solo en la referencia porque react.dev ya no
   documenta testing, así que no hay fuente A. Si va a dar entrevistas donde pregunten testing,
   conviene trabajarlo aparte con una fuente propia.
6. **Interleaving con el resto del curso.** El bailout de `Object.is` de la 0602 conecta directo con
   inmutabilidad, y el layout de 267 ms de la 0604 conecta con el event loop de la 0001: ese layout
   es trabajo del main thread, o sea que bloquea todo lo demás. Vale mezclar una pregunta de React
   dentro de una sesión de Node y al revés.
