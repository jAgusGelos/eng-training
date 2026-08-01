# Learning record · Databases

**Fecha:** 2026-07-31
**Sesión:** `corpus-lessons/05-databases`
**Entregado:** 6 lecciones (`0501` a `0506`), `reference/databases.html`, dos componentes
nuevos, y este registro.

---

## 1. Lo que reveló medir en vez de repetir

Este era el tema más conceptual de los ocho, así que la tentación era escribirlo de memoria.
Medí todo lo medible y **cinco afirmaciones aceptadas se cayeron o se movieron**. Cuatro son del
corpus y una era mía.

### 1.1 El scan analítico no te tira abajo el buffer cache

La más grande. El corpus (`databases-12`) dice que correr analytics en el primario "desaloja tu
working set OLTP del buffer cache, así que toda query ordinaria queda más lenta un rato". Es lo
que repite todo blog sobre el tema.

Con `shared_buffers` en 128 MB, calenté la cache con una tabla de 115 MB y corrí un reporte con
`Seq Scan` sobre una tabla de **1420 MB**:

| Momento | Bloques de la tabla OLTP | Bloques del reporte |
|---|---|---|
| Después del prewarm | 14.720 | 0 |
| Después del Seq Scan de 1420 MB | **14.720** | 32 (256 kB) |
| Después de un Index Scan del mismo dato | **0** | 15.791 (123 MB) |

Postgres usa un **ring buffer de 256 kB** (`BAS_BULKREAD`) para scans secuenciales de tablas más
grandes que un cuarto de `shared_buffers`. Recicla ese anillo en vez de llenar la cache. No
desalojó ni un bloque.

Pero el ring buffer aplica al seq scan. Forcé el mismo reporte por índice con
`SET enable_seqscan = off` y la tabla caliente desapareció por completo.

**La versión precisa: un scan secuencial grande no te tira la cache abajo; un acceso por índice
sobre muchas filas sí.** El argumento correcto para no correr analytics en el primario es el otro
que menciona el corpus, que sí se sostiene: una transacción analítica larga retiene el horizonte
de vacuum y genera bloat que persiste.

Este es el hallazgo del que estoy más contento, porque el número que lo prueba (32 bloques) es
tan chico que no admite interpretación.

### 1.2 UUIDv7 me dio peor que UUIDv4 en tamaño de índice

Esperaba el resultado de manual: v7 ordenado por tiempo, índice compacto; v4 aleatorio, índice
inflado. Con 1,15 M de filas:

| Clave | Índice | Densidad de hoja |
|---|---|---|
| `bigserial` (control) | 25 MB | 90,1 % |
| `uuid v4` | 42 MB | 73,8 % |
| `uuid v7` | **54 MB** | **57,3 %** |

El v7 salió el peor de los tres. Casi lo tiro y lo reescribo "como debería dar". La causa real,
que encontré midiendo la tasa de inserción: **mi test generó 290,5 filas por milisegundo**. El
UUIDv7 es monótono a nivel milisegundo y adentro de ese milisegundo es aleatorio, así que a esa
velocidad cada ms metía ~290 claves aleatorias en la zona caliente del índice, provocando splits
al medio (que dejan páginas al 50 %) una y otra vez. El control con `bigserial` llegó a 90,1 %
porque Postgres optimiza los splits en el extremo derecho, y el v4 aterrizó en 73,8 %, que es el
valor teórico clásico para inserción aleatoria en un B-tree.

Lo dejé en la lección con la explicación completa, porque enseña algo que un ejemplo armado no
enseña: **el beneficio del UUIDv7 depende de tu tasa de inserción y se diluye en ingesta muy
alta.**

Y busqué la métrica que sí es estable, que resultó ser buffers tocados y no tiempo ni tamaño:
v4 tocó 201.572 buffers por lote de 50 k inserts contra 121.257 del v7, consistente en tres
corridas. Ahí el v7 gana 1,66x. Lección metodológica para mí: cuando el resultado obvio no
aparece, medir la magnitud subyacente en vez de insistir con la superficial.

### 1.3 Particionar no acelera queries

Otra que daba por sentada. Con 10 M de filas en 4 particiones semanales contra una tabla plana,
**ambas indexadas** y en caliente, la query de un día dio:

- particionada: 20,9 / 24,3 / 24,2 ms, 4186 buffers
- plana: 17,9 / 19,1 / 20,2 ms, 4174 buffers

El partition pruning funciona (verifiqué en el plan que solo tocaba `metrics_p4`), y aun así la
tabla plana gana por poco, porque planificar sobre particiones cuesta. **La ganancia de
particionar es de mantenimiento, no de velocidad**, y ahí es enorme: `DELETE` de 2.509.543 filas
tardó 1157 ms y dejó la tabla *más grande* (712 MB, con 2,5 M de dead tuples); `DROP` de la
partición tardó 14,3 ms y devolvió el espacio. 81x, y con el espacio de verdad recuperado.

Nota: la primera comparación que hice era injusta (la particionada no tenía índice). La rehice.
Vale la pena registrarlo porque casi publico el resultado tramposo, que además daba a favor de
mi hipótesis.

### 1.4 El pool: la curva no cae donde el corpus dice

El corpus (`databases-04`) afirma que pasado el core count más conexiones **reducen** el
throughput. En 16 cores:

| clientes | 1 | 16 | 32 | 64 | 128 | 256 | 400 |
|---|---|---|---|---|---|---|---|
| tps | 333 | 2527 | 3318 | 3924 | 4258 | **4355** | 4134 |
| latencia ms | 3,0 | 6,3 | 9,6 | 16,3 | 30,1 | 58,8 | **96,8** |

El throughput sí baja, pero recién en 400. La fórmula clásica de `2 × cores` daba 32, y ahí
todavía sube. Lo que sí pasa desde ~32 es que **dejás de comprar throughput y empezás a comprar
latencia**: de 32 a 256, +31 % de tps y latencia x6,1. Reformulé la afirmación en la lección con
la curva completa, que es más útil que la versión binaria.

### 1.5 El lag en segundos miente, pero al revés de lo que dice el corpus

`databases-17` dice que el lag basado en tiempo "se ve perfecto en un sistema ocioso y después
salta dramáticamente bajo carga". Medí lo contrario: **en reposo `replay_lag` reportó 0,213 s
con 48 bytes pendientes**, y bajo 32 clientes escribiendo reportó 0,010 s con 181 kB pendientes.
La causa es que `replay_lag` mide la antigüedad del último registro aplicado, así que si nadie
escribe hace rato el número crece solo. La conclusión del corpus (medir en bytes) es correcta;
el razonamiento no.

---

## 2. Datos del corpus que estaban mal

| ID | Qué decía | Qué encontré |
|---|---|---|
| `databases-19` | El código del `EXCLUDE USING gist (product_id WITH =, valid WITH &&)` | **No compila.** `ERROR: data type bigint has no default operator class for access method "gist"`. Falta `CREATE EXTENSION btree_gist`. GIST indexa rangos de fábrica pero no un escalar con `=`. Corregido en la 0504, con el error real citado |
| `databases-12` | "Un scan grande desaloja tu working set del buffer cache" | Falso para seq scans. Ver 1.1 |
| `databases-04` | "Pasado el core count, más conexiones reducen el throughput" | Parcialmente falso. Ver 1.4. Reformulado |
| `databases-04` | "Abrir una conexión cuesta de 20 a 50 ms" | Es el número con red y TLS. Loopback sin TLS: 3,97 ms. En la lección se aclara de qué depende |
| `databases-11` | "El backup físico es mucho más rápido en las dos direcciones" | Solo en el restore. Backup: 16,13 s contra 15,75 s (empate). Restore: 45,32 s contra 1,91 s (24x) |
| `databases-17` | El razonamiento sobre por qué el lag en tiempo miente | Invertido. Ver 1.5 |
| `databases-10` | La configuración de RLS | Correcta pero **incompleta**: menciona que `FORCE` cubre al owner y omite que un **superuser bypassea igual, con `FORCE` puesto**. Es el caso que más veces rompe en la práctica, porque en desarrollo local todos se conectan como superuser |

Todo lo demás del corpus que pude verificar dio bien: la aritmética de las nueves (las cinco
combinaciones), el 80 % de remapeo con módulo (medí 79,7 %), el `CHECK` de dos lados, el índice
único parcial, la concurrencia optimista con PK compuesta, el dedupe con `ON CONFLICT`, los tres
errores de privilegio mínimo, y la demo de inyección.

---

## 3. El experimento que no salió

Quise mostrar una lectura vieja en la réplica: escribir en el primario y leer al toque en la
standby. Con 64 clientes escribiendo, **20 intentos, 0 lecturas viejas**. Sobre loopback la
réplica aplicaba más rápido de lo que yo tardaba en abrir la segunda conexión.

Tuve que forzarlo con `recovery_min_apply_delay = '3s'` para que se viera (primario 21 filas,
réplica 20, converge a los 4 s). Lo dejé contado así en la 0502 porque enseña dónde vive el
problema de verdad: **no en el mecanismo, sino en la distancia y la carga**.

Y antes de eso me comí un error que terminó siendo material de lección: armé la réplica sin
replication slot, restauré un dump de 3 GB en el medio, y la standby quedó con
`requested WAL segment 000000010000000100000052 has already been removed`, sin poder alcanzar
nunca. El primario recicló el WAL que ella necesitaba. Es la cara opuesta del problema que el
corpus sí menciona (el slot huérfano que llena el disco), y me pasó de verdad, así que entró
en la lección con el error textual.

---

## 4. Decisiones sobre el agrupamiento

Mantuve el corte sugerido en el prompt, con un solo cambio de énfasis. La agrupación
propuesta ponía `databases-02` (replicación) en la 0501 y `databases-03`/`11` (tolerancia a
fallos y backups) en la 0502. La respeté, pero moví el material de **replication slots** a la
0502 aunque el corpus lo tiene en `databases-02`, porque el slot es un problema de
recuperabilidad, no de escala, y porque ahí es donde estaba mi error real para contar.

Lo demás quedó igual: el corte por concepto funcionaba bien y no encontré motivo para cambiarlo.

---

## 5. Qué le conviene estudiar después

**Prioridad alta, y esto lo digo por lo que vi armando el tema:**

1. **Practicar la pregunta de escalar en voz alta, cronometrada.** Es la que más probablemente
   le hagan y la que peor sale improvisada, porque el error no es de conocimiento sino de
   arrancar por sharding. Los seis escalones en orden tienen que salir automáticos.
2. **La cuenta de disponibilidad compuesta con un sistema propio.** Es un ejercicio de diez
   minutos que suele dar un número bastante peor del esperado, y produce una anécdota propia
   para la entrevista, que vale más que la aritmética.
3. **`pg_stat_statements` sobre la base del trabajo.** Es lo más transferible de todo el tema y
   además le da material real para la pregunta de escalar. Está pendiente desde `NOTES.md`.

**Prioridad media:**

4. **Repetir el test de UUID con una tabla lo bastante grande** como para que el índice no entre
   en `shared_buffers`. Es donde la teoría se cumple y donde yo no llegué. Sería la forma de
   cerrar el hueco que dejé abierto en la 0503.
5. **Modelar un flujo real del trabajo como saga**, con las compensaciones escritas. El
   ejercicio revela casi siempre dos cosas: que falta una dead letter queue, y que hay un límite
   entre servicios mal puesto.

**Interleaving, siguiendo la idea de `NOTES.md`:** la 0501 (pool, réplicas) se cruza naturalmente
con la 0003 (`EXPLAIN ANALYZE`), porque el paso cero de escalar es exactamente leer un plan.
Mezclar una pregunta de plan adentro de un repaso de databases fuerza la discriminación entre
"esta query es lenta" y "este sistema no escala", que son dos diagnósticos distintos que se
confunden todo el tiempo.

---

## 6. Nota sobre los componentes

Creé dos archivos nuevos, ninguno pisa nada existente:

- `assets/databases-dtree.js`: cuatro árboles de decisión con el atributo `data-db-tree`. El
  motor de render es una copia del de `decision-tree.js` porque los árboles de ese archivo están
  hardcodeados adentro y es un asset compartido que no debía tocar. **Si el orquestador quiere
  unificar, lo limpio es mover mis cuatro árboles al `TREES` de `decision-tree.js` y borrar mi
  archivo.**
- `assets/databases-viz.css`: barras comparativas y comparación cara a cara para números
  medidos. Creo que le sirve a cualquier tema con mediciones y lo dejé anotado en el manifest
  como promocionable.
