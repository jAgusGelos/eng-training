# Fuentes usadas · React (lecciones 0601 a 0606 + reference/react.html)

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
