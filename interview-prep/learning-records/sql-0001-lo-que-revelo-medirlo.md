# Learning record · SQL (lecciones 0301 a 0305)

Fecha: 2026-07-31 · PostgreSQL 16.13 en contenedor propio (`teach-pg-sql`, puerto 54331) ·
`orders` 2.000.000 de filas, `customers` 200.000, `order_items` 1.000.000.

---

## 1. Lo que se rompió cuando lo medí

Ocho afirmaciones que estaban en el corpus del video o que circulan como sabiduría común y que
**no sobrevivieron a la medición tal cual estaban escritas**. Ninguna es falsa del todo; todas
están mal dichas de una forma que se nota en una entrevista.

### 1.1 `idle in transaction` no bloatea por sí solo

El corpus (`sql-06`) dice: *"one connection left idle inside a transaction can bloat a table
enormously"*. Lo probé en cuatro variantes, cinco `UPDATE` completos sobre 200.000 filas con
`VACUUM` entre cada uno:

| La otra sesión hacía | Tamaño final |
|---|---|
| `BEGIN;` en Read Committed, sin escribir | **23 MB, no creció** |
| `BEGIN;` en Read Committed, después de un `INSERT` | 69 MB |
| `BEGIN;` en Repeatable Read | 69 MB |
| Una query larga corriendo | 69 MB |

En Read Committed el snapshot se libera al terminar cada sentencia, así que una sesión que abrió
transacción y quedó quieta sin escribir no retiene el horizonte. Lo que lo retiene es **tener un
snapshot abierto o un XID asignado**.

Esto **no** vuelve inofensivo al `idle in transaction`: el caso peligroso real (la transacción que
ya escribió y está esperando a un tercero) es la segunda fila y sí bloatea. Pero la versión
precisa se dice igual de rápido y es la que aguanta una repregunta.

### 1.2 El límite de joins es 8, no 12

El corpus (`sql-03`) dice que Postgres pasa a un algoritmo genético arriba de doce tablas. Es
cierto que `geqo_threshold = 12`. Medido, el salto real está antes:

| Tablas | Planning Time |
|---|---|
| 2 | 0,9 ms |
| 5 | 2,3 ms |
| 8 | **19,7 ms** |
| 12 | 23,0 ms |
| 16 | 47,2 ms |

De 5 a 8 el planning se multiplicó por ocho y después se aplana, porque
`join_collapse_limit = 8` corta la explosión combinatoria: arriba de ocho tablas Postgres deja de
reordenar y respeta el orden del `FROM`. O sea que el número con el que te chocás es el 8, y la
consecuencia práctica (que el orden en que escribís las tablas empieza a importar) es más
interesante que el dato del algoritmo genético.

### 1.3 El nested loop forzado ganó

Armé el experimento para mostrar el desastre de manual: forzar nested loop sobre un join de
99.850 filas contra una tabla de 200.000. Esperaba minutos.

| Plan | Tiempo | Bloques |
|---|---|---|
| Hash join (el que elige el planner) | 198 ms | 19.187 |
| Nested loop forzado | **106 ms** | 416.292 |

Ganó el "malo", por casi el doble. La explicación está en que los 400.000 accesos extra son todos
`shared hit`: `customers` pesa 18 MB y `shared_buffers` es 128 MB, así que entra entera.

Lo dejé escrito en la lección con la explicación, porque enseña mejor que el desastre inventado:
**el nested loop no es peligroso por iterar mucho, es peligroso cuando el lado interno no entra en
memoria**. Y refuerza la regla de leer `Buffers` en vez de milisegundos.

### 1.4 La regla del 5% predice filas, no disco

La lección 0003 (que ya existía) dice: *"el índice conviene cuando el filtro deja pasar menos del
5% o 10% de la tabla"*. Medido:

| Filtro | Plan | Bloques | Tiempo |
|---|---|---|---|
| 60% de la tabla | `Seq Scan` | 16.850 | 192 ms |
| 5% de la tabla | `Bitmap Heap Scan` | 16.890 (de los cuales 16.802 del heap) | 42 ms |

El caso "bueno" tocó **16.802 de los 16.850 bloques de la tabla**. La tabla entera. Ganó cuatro
veces, y no por leer menos disco sino por procesar diez veces menos filas. La regla sigue
sirviendo como guía; lo que hay que corregir es qué predice.

### 1.5 `Index Cond` no significa que la condición acote

Este fue el hallazgo que más me sorprendió y el que más corrige a la lección 0003. Comparando el
mismo query con dos índices de las mismas tres columnas en distinto orden:

| Índice | Plan | Bloques | Tiempo |
|---|---|---|---|
| `(customer_id, status, created_at DESC)` | `Index Scan`, `Index Cond` | 23 | 0,040 ms |
| `(created_at DESC, customer_id, status)` | `Index Scan`, `Index Cond` | 490 | 1,123 ms |

**Los dos dicen `Index Cond`.** Ninguno dice `Filter`. Un B-tree multicolumna puede evaluar
condiciones sobre columnas no líderes adentro del índice (ahorrando visitas al heap) sin poder
usarlas para acotar por dónde entra. La heurística "`Index Cond` bueno, `Filter` malo" es útil y
te miente en este caso, y la única forma de distinguirlos es mirar los bloques.

### 1.6 `REFRESH CONCURRENTLY` no fue más lento

Se repite en todos lados que `CONCURRENTLY` es más lento porque calcula la vista nueva y la
diffea. Medido: 383 ms contra 397 ms del refresh normal, o sea dentro del ruido (la vista tiene
719 filas y 112 kB, así que el diff no cuesta nada).

Lo importante estaba en otro lado y ahí sí la diferencia es brutal:

| Un lector `SELECT count(*)` durante el refresh | Esperó |
|---|---|
| `REFRESH MATERIALIZED VIEW` | **277 ms** |
| `REFRESH MATERIALIZED VIEW CONCURRENTLY` | **1,06 ms** |

Lo que comprás con `CONCURRENTLY` no es velocidad, es no bloquear. Dicho así se entiende de una y
resiste la repregunta "¿pero no era más lento?".

### 1.7 Particionar no mejoró la lectura

El corpus (`sql-19`) lo dice bien (*"the win is dropping old data instantly and pruning scans, not
raw speed"*) y la mayoría de los blogs lo dicen mal. Medido sobre 1.200.000 eventos en 12
particiones mensuales contra la misma tabla plana con índice:

| Operación | Particionada | Plana con índice |
|---|---|---|
| Contar un mes | 7,8 ms, 726 bloques | 7,6 ms, 273 bloques |
| Planning time | 0,92 ms | 0,17 ms |
| **Borrar un mes** | `DROP TABLE`: **5,8 ms**, 42 kB de WAL | `DELETE`: 75,1 ms, 11,6 MB de WAL, 101.927 tuplas muertas, 218 ms de vacuum, tabla sin achicar |

En lectura empató, tocó más del doble de bloques y planificó cinco veces más lento. El
particionado se justifica por la última fila y por nada más.

### 1.8 La window function no es la forma más rápida de hacer top N por grupo

Medido sobre 200.000 clientes y 2.000.000 de pedidos:

| Forma | Tiempo |
|---|---|
| Window sin índice que dé el orden | 1.873 ms |
| Window con índice `(customer_id, total DESC)` | 1.400 ms |
| `CROSS JOIN LATERAL … LIMIT 3`, mismo índice | **777 ms** |

El `LATERAL` baja por el índice y frena a las tres filas de cada partición; la window function
recorre los dos millones de filas y descarta después. Cuantas más particiones, más grande la
diferencia.

Aun así, en la lección dejé la window function como la respuesta canónica de entrevista, y el
`LATERAL` como la jugada de seguimiento. Es discutible y lo dije como opinión, no como hecho.

---

## 2. Errores del corpus que corregí en las lecciones

Además de los ocho de arriba, dos cosas del JSON del corpus que no repetí tal cual:

1. **`sql-02`** dice *"in Postgres each node's cost and time include its children, so to find where
   time is actually spent you subtract the children's time from the parent's"*. Es correcto para
   el costo y para el tiempo acumulado, pero incompleto: si el hijo tiene `loops > 1`, restar sin
   multiplicar primero da un número sin sentido. La lección 0003 ya trata el tema de `loops`, así
   que no lo repetí, pero conviene saber que la frase del corpus está a medias.

2. **`sql-16`** dice que el upsert *"requires a unique constraint or index on the conflict
   target"* y lo presenta como una limitación. Lo verifiqué y la formulación que dejé en la
   lección es la del propio corpus más abajo, que es mejor: **el índice no es un requisito
   arbitrario, es el mecanismo**. Es lo que fuerza a los intentos concurrentes a serializarse a
   nivel de almacenamiento. Vale la pena decirlo así.

---

## 3. Errores míos armando el material

Los anoto porque son el tipo de cosa que arruina una medición sin que se note.

**Generador de datos correlacionado sin querer.** La primera versión de `orders` asignaba
`customer_id = 1 + (g * 7919) % 200000` y `status = array[1 + (g % 5)]`. Como 5 divide a 200000,
todos los pedidos de un mismo cliente terminaban con **el mismo status**. El experimento del
índice compuesto `(customer_id, status, created_at)` devolvía cero filas y parecía un bug de
Postgres. Lo mismo pasó con `customers`: `city` y `signed_up` derivaban ambos de `g` con módulos
que compartían factores, así que solo existían ciertas combinaciones. Lo rehice con
`md5(g::text)` para las columnas que tienen que ser independientes, y dejando la correlación
`country`/`city` a propósito, que es la que sirve para enseñar estadísticas extendidas.

**Lección**: cuando generás datos sintéticos con aritmética modular, chequeá los factores comunes
entre los módulos antes de medir nada. Y verificá la distribución resultante (un `GROUP BY` por
cada columna) antes de correr el primer `EXPLAIN`.

**`random()` en un `LATERAL` no correlacionado.** Escribí
`CROSS JOIN LATERAL (SELECT random() AS r) x` para tener un solo valor aleatorio por fila. Como el
subquery no referencia nada de afuera, Postgres lo evaluó **una sola vez** y las 2.000.000 de
filas quedaron con el mismo status. Se detectó porque la distribución dio 100% de un solo valor.

---

## 4. Decisiones de diseño del material

**Seguí la agrupación sugerida.** Al leer las 20 preguntas del corpus, el corte propuesto en el
brief aguanta: los temas se agrupan naturalmente en estructura (índices), ejecución (joins),
concurrencia (transacciones), expresividad (agregación) y operación (escala). No encontré un corte
mejor.

**Lo que sí moví**: `sql-05` (orden de evaluación) está casi todo en la lección 0004 que ya
existía, así que de esa pregunta solo tomé `FILTER (WHERE …)`, el trío de `count`, y la relación
`WHERE`/`HAVING`, y todo eso entró en la 0304 como parte del árbol de decisión en vez de como
sección propia. Igual con `sql-03`: el bug del `LEFT JOIN` con la condición en el `WHERE` ya está
medido en la 0004, así que la 0302 es entera sobre algoritmos.

**Un componente nuevo por lección donde hacía falta uno**, y ninguno donde no. La 0301 tiene el
visor de B-tree porque la estructura se entiende viendo qué páginas toca cada predicado. La 0302
usa el `plan-explorer` que ya existía, extendido sin tocarlo. La 0303 tiene la línea de tiempo de
dos transacciones porque las anomalías de concurrencia solo se entienden viendo el intercalado.
La 0304 y la 0305 usan árboles de decisión, porque lo que hay que automatizar ahí es el criterio,
no el mecanismo.

---

## 5. Qué le conviene estudiar después

En orden de rendimiento para una entrevista senior/staff:

1. **`pg_stat_statements`.** Ya está anotado como pendiente en `NOTES.md` y sigue siendo el hueco
   más grande. Todo este material enseña a arreglar una query lenta; falta la parte de **elegir
   cuál arreglar**. Es la primera pregunta que hace un entrevistador con experiencia operativa, y
   la respuesta ("ordeno por tiempo total acumulado, no por tiempo por ejecución") es corta y
   distingue mucho.

2. **Leer un plan de producción propio.** Todo lo de acá está medido sobre datos sintéticos de una
   máquina sola. Un plan de una query real del trabajo, con datos reales y cache real, enseña en
   diez minutos más que cualquier ejemplo armado. Está ofrecido en el `.ask-teacher` de la 0301 y
   de la 0303.

3. **Estadísticas extendidas (`CREATE STATISTICS`).** Se menciona en la 0003 y en el plan de
   correlación, y nunca se practicó. Es la respuesta a "el planner estima mal y las estadísticas
   están frescas", que es la repregunta natural después de la 0302.

4. **Replicación y réplicas de lectura.** Varias respuestas de la 0305 terminan mencionando WAL,
   réplicas y lag sin desarrollarlo. Si aparece una pregunta de arquitectura de datos, ese es el
   siguiente eslabón: replicación física contra lógica, lag, y qué se puede leer de una réplica.

5. **Interleaving con el event loop.** `NOTES.md` lo propone y para SQL hay un enganche natural:
   el N+1 de la 0305 es un problema de latencia y concurrencia de cliente, no de base de datos.
   Una pregunta que mezcle "por qué mil round trips secuenciales tardan un segundo" con las fases
   del event loop de Node fuerza a discriminar entre los dos contextos.
