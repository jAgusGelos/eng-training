# Fuentes usadas · Databases

Nivel de confianza: **A** = doc oficial o código fuente · **B** = autor reconocido ·
**C** = verificar antes de repetir.

Todo lo que en las lecciones aparece como número medido se generó en esta máquina y está
en la sección final de este archivo, no viene de ninguna de estas fuentes.

## A · Doc oficial y código fuente

| Fuente | Para qué se usó | Lección |
|---|---|---|
| [PostgreSQL 16 · Connection Settings](https://www.postgresql.org/docs/16/runtime-config-connection.html) | `max_connections`, `superuser_reserved_connections`, modelo de proceso por conexión | 0501 |
| [PostgreSQL 16 · Log-Shipping Standby Servers](https://www.postgresql.org/docs/16/warm-standby.html) | Replicación streaming, `primary_conninfo`, `hot_standby` | 0501, 0502 |
| [PostgreSQL 16 · Continuous Archiving and PITR](https://www.postgresql.org/docs/16/continuous-archiving.html) | Base backup + archivado de WAL, recovery target | 0502 |
| [PostgreSQL 16 · Replication Slots](https://www.postgresql.org/docs/16/warm-standby.html#STREAMING-REPLICATION-SLOTS) | Por qué sin slot el primario recicla WAL que la standby necesita | 0502 |
| [PostgreSQL 16 · Row Security Policies](https://www.postgresql.org/docs/16/ddl-rowsecurity.html) | La única fuente que dice con todas las letras que el owner bypassea sin `FORCE` y que superuser y `BYPASSRLS` bypassean siempre | 0504 |
| [PostgreSQL 16 · Constraints](https://www.postgresql.org/docs/16/ddl-constraints.html) | `CHECK`, `EXCLUDE`, índices únicos parciales | 0504 |
| [PostgreSQL 16 · btree_gist](https://www.postgresql.org/docs/16/btree-gist.html) | La extensión que falta en el código del corpus para el `EXCLUDE` mixto | 0504 |
| [PostgreSQL 16 · Monitoring Database Activity](https://www.postgresql.org/docs/16/monitoring-stats.html) | `pg_stat_activity`, `pg_stat_replication`, `pg_stat_statements`, `pg_buffercache` | 0501, 0506 |
| [PostgreSQL 16 · Routine Vacuuming](https://www.postgresql.org/docs/16/routine-vacuuming.html) | Transaction ID wraparound y el modo de falla | 0506 |
| [PostgreSQL 16 · Table Partitioning](https://www.postgresql.org/docs/16/ddl-partitioning.html) | Partition pruning, `DROP` de partición | 0503 |
| `src/backend/storage/buffer/freelist.c` (fuente de PostgreSQL 16) | Tamaño real del ring buffer `BAS_BULKREAD`. Es la única forma de confirmar los 256 kB que medí, porque la doc de usuario no lo documenta como número | 0503 |
| [PostgreSQL 16 · pgbench](https://www.postgresql.org/docs/16/pgbench.html) | Semántica del flag `-C` (reconecta por transacción), que es lo que hace medible el costo del handshake | 0501 |
| [PgBouncer · Features](https://www.pgbouncer.org/features.html) | Los tres modos de pooling y qué rompe transaction mode | 0501 |

## B · Autores reconocidos

| Fuente | Para qué | Lección |
|---|---|---|
| **DDIA** (Kleppmann), cap. 3 *Storage and Retrieval* · `reader/coding/books/designing-data-intensive-applications-the-big-ideas-behind-r/chapters/` | B-tree contra LSM derivados desde cero, y column-oriented storage. Fuente primaria de la 0503 | 0503 |
| **DDIA**, cap. 5 *Replication* | Síncrono contra asíncrono planteado desde el problema, no desde la config | 0501, 0502 |
| **DDIA**, cap. 1 *Reliable, Scalable and Maintainable* | Distinción fault contra failure, y el argumento de que el error humano domina las caídas | 0502 |
| **DDIA**, cap. 9 *Consistency and Consensus* | Por qué 2PC bloquea, de dónde salen las garantías de entrega | 0505 |
| **DDIA**, cap. 11 *Stream Processing* | Logs contra colas, exactly-once y su frontera real | 0505 |
| **Distributed Systems** (Tanenbaum y van Steen) · `reader/coding/books/distributed-systems-principles-and-paradigms/chapters/` | Tratamiento formal de commit protocols. Más árido, y es donde está la prueba de por qué el problema es difícil | 0505 |
| **Learning Domain-Driven Design** (Khononov) · `reader/coding/books/learning-domain-driven-design/chapters/` | Value objects y aggregates: por qué el invariante vive con el dato | 0504 |
| **Fundamentals of Software Architecture** (Richards y Ford) · `reader/coding/books/fundamentals-of-software-architecture/chapters/` | Architecture characteristics, para justificar elección de datastore por atributos de calidad | 0506 |
| [Dynamo paper (Amazon, 2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) | Hashing consistente con virtual nodes tal como se usa en producción | 0501 |

## C · Verificar antes de repetir

| Afirmación | Estado |
|---|---|
| "Abrir una conexión cuesta de 20 a 50 ms" (corpus `databases-04`) | **Depende del contexto.** Medí 3,97 ms sobre loopback sin TLS. El rango del corpus aplica a red real con handshake TLS. En la lección se dice así |
| "Pasado el core count, más conexiones reducen el throughput total" (corpus `databases-04`) | **Parcialmente falso.** En 16 cores el throughput siguió subiendo hasta 256 clientes y recién bajó en 400. Lo que sí ocurre desde ~2x cores es que la latencia crece linealmente sin ganancia de throughput |
| "El backup físico es mucho más rápido en las dos direcciones" (corpus `databases-11`) | **Solo en el restore.** Sacar el backup empató (16,13 s contra 15,75 s). El restore fue 24x |
| "Un scan analítico desaloja el working set del buffer cache" (corpus `databases-12`) | **Falso para sequential scans en Postgres.** Ring buffer de 256 kB. Es cierto para accesos por índice sobre muchas filas |
| "El lag en tiempo se ve perfecto en un sistema ocioso y salta bajo carga" (corpus `databases-17`) | **Al revés de lo medido.** En reposo `replay_lag` reportó 0,213 s con 48 bytes pendientes; bajo carga reportó 0,010 s con 181 kB pendientes. La conclusión del corpus (medir en bytes) sigue siendo correcta, el razonamiento no |
| Código del `EXCLUDE USING gist` (corpus `databases-19`) | **No compila** sin `CREATE EXTENSION btree_gist`. Corregido en la lección |
| "Compresión de 10 a 20 veces en TimescaleDB" (corpus `databases-09`) | **No verificado.** No levanté TimescaleDB. En la lección se presenta como característica del producto, sin número propio |
| Ratios de compresión columnar en general | **No verificado directamente.** Lo que sí medí es el efecto de proyección (12,3x menos bloques leyendo 4 columnas en vez de 23), que es una parte del beneficio, no todo |

## Lo que se midió acá, y con qué

Entorno: **PostgreSQL 16.13** (imagen `postgres:16-alpine`, container `teach-pg-databases`,
puerto 54333), 16 cores, 31 GB de RAM, **Node v25.1.0**. Réplica de streaming levantada como
segunda instancia dentro del mismo container, en el puerto 54334.

Herramientas usadas: `pgbench` 16.13, `pg_basebackup`, `pg_dump`, y las extensiones
`pg_stat_statements`, `pg_buffercache`, `pg_prewarm`, `pgstattuple`, `pgcrypto`, `btree_gist`.

- Barrido de throughput y latencia contra cantidad de clientes (`pgbench -c`, 12 s por punto)
- Costo del handshake (`pgbench -C` contra conexión persistente)
- Memoria por conexión inactiva (memoria del container con 1 backend contra 96)
- Agotamiento de `max_connections` y el mensaje `FATAL` real
- Remapeo de claves con módulo contra ring, 200.000 claves, en Node
- `pg_dump` y `pg_basebackup` con sus dos restores, sobre una base de 3251 MB
- Réplica de streaming: fallo sin slot, funcionamiento con slot, lag en bytes contra segundos,
  y el intento fallido de reproducir una lectura vieja
- UUIDv4 contra UUIDv7 contra bigserial: tamaño, densidad de hoja (`pgstatindex`) y buffers
  tocados por lote de inserts
- `DELETE` contra `DROP` de partición sobre 10 M de filas, con espacio y dead tuples
- Partition pruning contra tabla plana con índice, ambas en caliente
- Tabla de 23 columnas contra tabla de 4, bloques y tiempo del mismo reporte
- Contenido del buffer cache antes y después de un seq scan y de un index scan (`pg_buffercache`)
- Matriz de RLS con cuatro combinaciones de rol y `FORCE`
- Constraints: `CHECK` de dos lados, índice único parcial, `EXCLUDE` con y sin `btree_gist`
- Event sourcing: violación de PK compuesta, replay completo contra replay desde snapshot
- Dedupe con `ON CONFLICT DO NOTHING RETURNING`
- Privilegio mínimo: los tres errores de DDL del rol de la app
- Inyección: el mismo input como parámetro y concatenado
- `pg_stat_statements` ordenado por media contra por total
