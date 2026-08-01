# Fuentes usadas para el tema SQL (lecciones 0301 a 0305)

Nivel de confianza: **A** = documentación oficial · **B** = autor reconocido · **C** = verificar
antes de repetir.

## A · Documentación oficial de PostgreSQL

Toda la doc citada es de la rama **16**, que es la versión contra la que se midió todo
(PostgreSQL 16.13). Cuando un comportamiento cambió entre versiones, está anotado.

| URL | Para qué se usó | Lección |
|---|---|---|
| https://www.postgresql.org/docs/16/indexes-types.html | Tipos de índice: B-tree, GIN, BRIN, y para qué sirve cada uno | 0301 |
| https://www.postgresql.org/docs/16/indexes-index-only-scans.html | Covering index, `INCLUDE`, y la dependencia del visibility map | 0301 |
| https://www.postgresql.org/docs/16/pageinspect.html | `bt_metap` y `bt_page_stats`, que es con lo que conté los niveles y las claves por página | 0301 |
| https://www.postgresql.org/docs/16/sql-createindex.html | `CONCURRENTLY`, índices parciales, índices de expresión, y qué pasa si falla | 0301, 0305 |
| https://www.postgresql.org/docs/16/planner-optimizer.html | Cómo elige el planner entre los tres algoritmos de join | 0302 |
| https://www.postgresql.org/docs/16/runtime-config-query.html | `work_mem`, `random_page_cost`, `join_collapse_limit`, `geqo_threshold` y sus defaults | 0302 |
| https://www.postgresql.org/docs/16/transaction-iso.html | Los cuatro niveles, qué anomalía previene cada uno, y dónde Postgres se aparta del estándar | 0303 |
| https://www.postgresql.org/docs/16/explicit-locking.html | Modos de lock, qué toma cada comando, la matriz de conflictos | 0303 |
| https://www.postgresql.org/docs/16/routine-vacuuming.html | Por qué una transacción vieja frena la limpieza de tuplas muertas | 0303 |
| https://www.postgresql.org/docs/16/errcodes-appendix.html | `40001` serialization_failure y `40P01` deadlock_detected | 0303 |
| https://www.postgresql.org/docs/16/tutorial-window.html | Modelo mental de window functions | 0304 |
| https://www.postgresql.org/docs/16/sql-expressions.html#SYNTAX-WINDOW-FUNCTIONS | **El default del frame es `RANGE`**, que es la trampa del tema y casi ningún tutorial la menciona | 0304 |
| https://www.postgresql.org/docs/16/queries-with.html | CTEs, el inlining desde la 12, `MATERIALIZED`, recursivas y el riesgo de ciclos | 0304 |
| https://www.postgresql.org/docs/16/functions-comparison.html | `IS DISTINCT FROM` y la lógica de tres valores | 0304 |
| https://www.postgresql.org/docs/16/sql-insert.html#SQL-ON-CONFLICT | `ON CONFLICT`, `EXCLUDED`, y que `DO NOTHING` no devuelve filas | 0305 |
| https://www.postgresql.org/docs/16/sql-creatematerializedview.html | `WITH NO DATA` | 0305 |
| https://www.postgresql.org/docs/16/sql-refreshmaterializedview.html | `CONCURRENTLY` y el requisito del índice único | 0305 |
| https://www.postgresql.org/docs/16/ddl-partitioning.html | Particionado declarativo, pruning, y la restricción de la clave en la primary key | 0305 |
| https://www.postgresql.org/docs/16/sql-altertable.html | La sección **Notes**, que dice qué lock toma cada variante y qué cambió en PG11 con `ADD COLUMN … DEFAULT` | 0305 |

## B · Autores reconocidos

| Fuente | Autor | Para qué | Confianza |
|---|---|---|---|
| https://use-the-index-luke.com/sql/anatomy | Markus Winand | Anatomía de un índice y cómo pensar con la estructura en la cabeza. Es la fuente primaria de la 0301 porque enseña a razonar, no a recitar | A- (libro completo, gratis, agnóstico de motor) |
| https://use-the-index-luke.com/sql/partial-results/fetch-next-page | Markus Winand | Paginación keyset, y por qué la comparación de tuplas rinde mejor que la forma expandida | B |
| https://modern-sql.com/concept/three-valued-logic | Markus Winand | Lógica de tres valores explicada corto | B |
| https://www.pgmustard.com/docs/explain | pgMustard | Diccionario de nodos de EXPLAIN, una entrada por tipo | B |
| *Designing Data-Intensive Applications*, cap. 7 | Martin Kleppmann | Write skew, niveles de aislamiento, y por qué serializable es caro. El mejor texto que existe sobre esto | B |
| https://github.com/ankane/strong_migrations | Andrew Kane | Lista de operaciones de migración peligrosas con su alternativa segura, una por una. Es una gema de Rails y el README se lee bien desde cualquier stack | B |

## C · Cosas que circulan y hay que verificar antes de repetir

Estas son afirmaciones que encontré repetidas en blogs o en el propio corpus del video, que
**medí y no se sostuvieron tal cual están escritas**. El detalle de cada una está en
`learning-records/sql-0001-lo-que-revelo-medirlo.md`.

| Afirmación que circula | Qué pasó al medirla | Confianza |
|---|---|---|
| "Una sesión `idle in transaction` bloatea la tabla" | Solo si retiene un snapshot o un XID. En Read Committed sin escribir, la tabla no creció ni un byte | C |
| "Arriba de 12 tablas Postgres usa un algoritmo genético" | Cierto como default de `geqo_threshold`, pero el límite con el que te chocás primero es `join_collapse_limit = 8` | C |
| "Nested loop con lado externo grande es un desastre" | Forzado sobre 99.850 filas ganó: 106 ms contra 198 del hash join, porque la tabla interna entra en `shared_buffers` | C |
| "El índice conviene si el filtro deja pasar menos del 5%" | Buena guía, pero predice filas procesadas, no disco leído: el caso del 5% tocó 16.802 de 16.850 bloques | C |
| "`REFRESH CONCURRENTLY` es más lento" | Acá quedó dentro del ruido (383 contra 397 ms). Lo que comprás no es velocidad, es no bloquear | C |
| "`Index Cond` bueno, `Filter` malo" | `Index Cond` también aparece sobre columnas que no acotan la entrada del índice. Hay que mirar los bloques | C |
| "Particionar hace las lecturas más rápidas" | Empató con la tabla plana indexada y planificó 5 veces más lento. El win es el mantenimiento | C |
| "La window function es la forma de hacer top N por grupo" | Es la canónica. Con el índice adecuado, un `LATERAL` con `LIMIT` la ganó casi por el doble | C |

## Herramientas usadas para medir

- **Contenedor**: `postgres:16-alpine`, `--network host`, `PGPORT=54331`, nombre
  `teach-pg-sql`. Bajado al terminar.
- **`pageinspect`**: extensión oficial, para contar niveles y claves por página del B-tree.
- **`EXPLAIN (ANALYZE, BUFFERS, WAL)`**: `BUFFERS` para los bloques (los milisegundos dependen
  del cache, los bloques no) y `WAL` para el costo de replicación de las escrituras.
- **Dos y tres sesiones de `psql` sincronizadas por FIFOs**: para provocar de verdad el deadlock,
  el write skew, la lectura no repetible, el bloqueo de lectores durante un `REFRESH`, y la cola
  de locks detrás de un `ALTER TABLE`. Los mensajes de error que aparecen en las lecciones son
  los que tiró el servidor, con su SQLSTATE.
