# Fuentes usadas · TypeScript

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
