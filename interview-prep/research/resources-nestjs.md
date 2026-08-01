# Fuentes usadas · NestJS

Nivel de confianza: **A** = doc oficial · **B** = autor reconocido o estándar de la industria ·
**C** = verificar antes de repetir.

Todo lo que en las lecciones aparece como número o como salida de consola **no viene de acá**:
se midió en esta máquina. Las fuentes de abajo se usaron para el modelo conceptual, para las
citas textuales y para confirmar URLs.

## Documentación oficial de NestJS (A)

Versión contra la que se verificó: **Nest 11.1.28**. Las páginas del sitio son una SPA, así que
el texto se leyó del markdown fuente en
`github.com/nestjs/docs.nestjs.com/tree/master/content`, que es lo que el sitio publica.

| URL | Para qué se usó | Citas que salieron de acá |
|---|---|---|
| [faq/request-lifecycle](https://docs.nestjs.com/faq/request-lifecycle) | El orden numerado de las 10 etapas, lección 07.3 y referencia | *"they will run in the order of the last parameter with a pipe to the first"*; *"first in last out"* para los interceptors |
| [fundamentals/injection-scopes](https://docs.nestjs.com/fundamentals/injection-scopes) | Los tres scopes, el contagio y los durable providers, lección 07.2 | *"The `REQUEST` scope bubbles up the injection chain. A controller that depends on a request-scoped provider will, itself, be request-scoped."* · *"a properly designed application that leverages request-scoped providers should not slow down by more than ~5% latency-wise"* |
| [fundamentals/custom-providers](https://docs.nestjs.com/fundamentals/custom-providers) | Las cuatro formas de bindear, sección *DI fundamentals*, lección 07.1 y 07.2 | Fuente primaria recomendada de la 07.1 |
| [fundamentals/circular-dependency](https://docs.nestjs.com/fundamentals/circular-dependency) | `forwardRef`, lección 07.1 | *"The order of instantiation is indeterminate"*, y la advertencia sobre ciclos con `Scope.REQUEST` que terminan en dependencias undefined |
| [techniques/validation](https://docs.nestjs.com/techniques/validation) | `ValidationPipe`, `whitelist`, `forbidNonWhitelisted`, lección 07.4 | Fuente primaria recomendada de la 07.4 |
| [techniques/configuration](https://docs.nestjs.com/techniques/configuration) | `ConfigModule`, `validate`, `registerAs`, lección 07.4 | |
| [fundamentals/dynamic-modules](https://docs.nestjs.com/fundamentals/dynamic-modules) | `forRoot` / `forFeature` / `forRootAsync` y `ConfigurableModuleBuilder`, lección 07.4 | |
| [fundamentals/testing](https://docs.nestjs.com/fundamentals/testing) | `Test.createTestingModule`, `overrideProvider`, y sobre todo *Overriding globally registered enhancers*, lección 07.5 | Fuente primaria recomendada de la 07.5. Es la sección que lleva a la idea de registrar los globales con `APP_PIPE` |
| [techniques/performance](https://docs.nestjs.com/techniques/performance) | El adapter de Fastify, lección 07.6 | *"fastify is much **faster** than Express, achieving almost two times better benchmarks results"*. Es el origen del "2x" que la lección matiza con la medición propia |
| [microservices/basics](https://docs.nestjs.com/microservices/basics) | Transportes y el modelo de `@MessagePattern` / `@EventPattern`, lección 07.6 | Fuente primaria recomendada de la 07.6 |
| [techniques/queues](https://docs.nestjs.com/techniques/queues) | BullMQ contra Bull, lección 07.6 | Confirma que Bull está en modo mantenimiento y BullMQ es el que se desarrolla |
| [websockets/gateways](https://docs.nestjs.com/websockets/gateways) | Gateways, lección 07.6 | |
| [graphql/quick-start](https://docs.nestjs.com/graphql/quick-start) | Code-first contra schema-first, lección 07.6 | |

Todas las URLs de la tabla se verificaron con `curl` y devuelven 200 al 2026-07-31.

## Documentación de otras piezas del stack (A)

| URL | Para qué |
|---|---|
| [TypeScript · `emitDecoratorMetadata`](https://www.typescriptlang.org/tsconfig/#emitDecoratorMetadata) | El mecanismo real de la inyección. Segunda fuente de la lección 07.1: la doc de Nest lo da por sabido |
| [Node · `AsyncLocalStorage`](https://nodejs.org/api/async_context.html) | La alternativa al scope REQUEST, y qué pasa al llamar `getStore()` fuera de un `run()`. Lección 07.2 |
| [Node · `monitorEventLoopDelay`](https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions) | La métrica de lag del event loop. Segunda fuente de la lección 07.6 |

## Estándares y patrones (B)

| URL | Para qué |
|---|---|
| [microservices.io · Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html) | El patrón de outbox de la lección 07.5. Chris Richardson, referencia canónica |

## Corpus propio (C, se auditó)

`content/nestjs-a.json` y `content/nestjs-b.json`, 20 preguntas. Materia prima escrita para un
video y **no auditada**. Se verificaron sus afirmaciones una por una contra la doc y contra
mediciones. Las correcciones están en
[`learning-records/nestjs-0001-lo-que-revelo-medirlo.md`](../learning-records/nestjs-0001-lo-que-revelo-medirlo.md).

## Lo que se midió, y con qué

Laboratorio en un scratchpad, fuera del repo. Versiones exactas:

```
Nest 11.1.28 · @nestjs/schedule 6.1.3 · express 5.2.1 · fastify 5.10.0
class-validator 0.15.1 · class-transformer 0.5.1 · rxjs 7.8.2 · zod 4.4.3
Node v25.1.0 · TypeScript 7.0.2
```

| Experimento | Qué produjo | Aparece en |
|---|---|---|
| App con `console.log` en cada etapa del pipeline | El orden real de las 10 etapas, y el orden inverso de los pipes de parámetro | 07.3, componente `nestjs-lifecycle` |
| Guard que rechaza más body inválido | `HTTP 401`, con el pipe sin ejecutar | 07.3 |
| `tap` / `catchError` / `finalize` en un interceptor, con y sin excepción | `tap` no corre en el error; `finalize` corre siempre | 07.3 |
| `getAllAndOverride` contra `getAllAndMerge` sobre el mismo metadata | `true` contra `[true,false]`, que es truthy siempre | 07.3 |
| `Reflect.getMetadata('design:paramtypes')` sobre cuatro clases | La metadata literal: interface como `Object`, sin decorador array vacío | 07.1, referencia |
| Provider no exportado, ciclo en dos archivos, ciclo en un archivo | Tres mensajes de error distintos y el criterio para distinguirlos | 07.1, árbol `nest-di-error` |
| `forwardRef` en ambos lados del ciclo | Bootea y la inyección queda bien | 07.1 |
| Cadena de 4 providers, singleton contra hoja REQUEST, 9.000 requests | 4 instancias contra 37.212, y +26,1% de latencia | 07.2, barra `scopes` |
| Factory async que rechaza | El arranque muere con el `ECONNREFUSED` propagado | 07.2, 07.4 |
| Matriz de 3 configuraciones de `ValidationPipe` por 3 bodies | El anidado llega `{}` con 201; la conversión implícita debilita los validadores de tipo | 07.4 |
| Schema de Zod contra 5 valores de `DATABASE_URL` | `z.url()` acepta `localhost:5432` y `javascript:alert(1)` | 07.4 |
| `createNestApplication` con y sin replicar `main.ts`, y con `APP_PIPE` | 201 contra 400 con el mismo body | 07.5, referencia |
| autocannon sobre Nest/Express contra Nest/Fastify, 3 rutas | 1,54x / 1,35x / 1,10x, y el serializer costando 4x | 07.6, barra `fastify` |
| Endpoint barato con y sin un `pbkdf2Sync` concurrente | p50 de 0,7 ms a 145,9 ms, lag p99 del loop de 11 a 159,3 ms | 07.6, barra `bloqueo` |
| 3 instancias con el mismo `@Cron` por segundo | 9 ejecuciones donde debía haber 3 | 07.6, referencia |
