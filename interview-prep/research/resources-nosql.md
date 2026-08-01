# Fuentes usadas · NoSQL (lecciones 0401 a 0407)

Nivel de confianza: **A** = documentación oficial del proyecto · **B** = autor reconocido o paper
· **C** = verificar antes de citar.

---

## Fuentes primarias por lección

| Lección | Fuente primaria | Nivel | Por qué esa |
|---|---|---|---|
| 0401 | [Martin Fowler · PolyglotPersistence](https://martinfowler.com/bliki/PolyglotPersistence.html) y [DatabaseThaw](https://martinfowler.com/bliki/DatabaseThaw.html) | B | El contenido es una decisión de arquitectura. La doc de cada motor está escrita para convencerte de usar ese motor. |
| 0402 | [Eric Brewer · CAP Twelve Years Later (InfoQ, 2012)](https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/) | B | Es el autor del teorema desarmando personalmente la lectura de "elegí dos". Citar que Brewer la desautorizó cierra la discusión. |
| 0403 | [MongoDB · Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) y [Design Patterns](https://www.mongodb.com/docs/manual/data-modeling/design-patterns/) | A | Los patrones tienen nombre canónico (extended reference, subset) y conviene usar ese nombre en la entrevista. |
| 0404 | [MongoDB · The ESR Guideline](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) | A | La sigla ESR se pregunta por su nombre; conviene haber leído la fuente de la que salió el nombre. |
| 0405 | [MongoDB · Choose a Shard Key](https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/) | A | Enumera los criterios con el vocabulario que usa el entrevistador (cardinalidad, frecuencia, monotonicidad) sin vender hashed ni ranged. |
| 0406 | [Martin Kleppmann · How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html) | B | La doc de Redis explica cómo usar el lock; este artículo explica qué **no** garantiza, que es la parte que se pregunta. De acá sale el fencing token. |
| 0407 | [Chris Richardson · Transactional Outbox](https://microservices.io/patterns/data/transactional-outbox.html) | B | Es el único de los cinco temas donde hay una respuesta correcta y la mayoría llega con una incorrecta. Enuncia problema, solución y consecuencias en una lectura corta. |

---

## Documentación oficial (nivel A)

### MongoDB
- [Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/) · embeber contra referenciar.
- [Design Patterns](https://www.mongodb.com/docs/manual/data-modeling/design-patterns/) · extended reference, subset, bucket.
- [ESR Guideline](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) · el orden de campos en índices compuestos.
- [Explain Results](https://www.mongodb.com/docs/manual/reference/explain-results/) · cada campo del plan, incluidos `usedDisk` y `spills`.
- [Aggregation Pipeline Optimization](https://www.mongodb.com/docs/manual/core/aggregation-pipeline-optimization/) · **qué reordenamientos hace el optimizer y bajo qué condiciones**. Fuente de la corrección sobre `$match`.
- [Sort Operations / memory limits](https://www.mongodb.com/docs/manual/reference/method/cursor.sort/#sort-and-index-use) · el límite de memoria del sort bloqueante.
- [Choose a Shard Key](https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/)
- [Replica Set Write Concern](https://www.mongodb.com/docs/manual/reference/write-concern/) · incluye que el default es `majority` desde la 5.0.
- [Read Preference](https://www.mongodb.com/docs/manual/core/read-preference/)
- [Transactions](https://www.mongodb.com/docs/manual/core/transactions/) · `withTransaction` y el reintento de transitorios.
- [TTL Indexes](https://www.mongodb.com/docs/manual/core/index-ttl/)

### Redis
- [Data types](https://redis.io/docs/latest/develop/data-types/) · las estructuras y su complejidad.
- [Persistence](https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/) · RDB, AOF, fork y copy-on-write.
- [Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) · cada política de `maxmemory-policy`; confirma que el default es `noeviction`.
- [HyperLogLog](https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/) · el 0,81% es error **estándar**, no una cota.
- [SET (opciones NX / PX)](https://redis.io/docs/latest/commands/set/)
- [Distributed locks / Redlock](https://redis.io/docs/latest/develop/use-cases/patterns/distributed-locks/) · leer **junto con** el artículo de Kleppmann, que discute sus límites.

### PostgreSQL y pgvector
- [pgvector · README (HNSW e IVFFlat)](https://github.com/pgvector/pgvector#hnsw) · documenta `hnsw.ef_search` y advierte sobre el filtrado. De acá salió el experimento de recall de la 0407.
- [PostgreSQL · SELECT ... FOR UPDATE SKIP LOCKED](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE)
- [PostgreSQL · JSON Functions and Operators](https://www.postgresql.org/docs/current/functions-json.html)

### Cassandra y DynamoDB
- [Cassandra · Data Modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/intro.html) · arranca explícitamente por "empezá por las consultas".
- [AWS · NoSQL Design for DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html) · single-table design y dónde no conviene.
- [AWS · Designing partition keys to distribute load](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-uniform-load.html) · hot partitions y write sharding.

---

## Libros (nivel B)

Extraídos en `/home/agus/Escritorio/Yo/reader/coding/books/`.

| Libro | Capítulos usados | Para qué |
|---|---|---|
| `designing-data-intensive-applications-the-big-ideas-behind-r` | cap. 2 (Data Models and Query Languages) | La mejor comparación entre relacional, documento y grafo, con la historia de por qué el relacional ganó la primera vez. Lección 0401. |
| idem | cap. 3 (Storage and Retrieval) | Índice invertido, LSM-trees contra B-trees. Sostiene por qué las escrituras de Cassandra son baratas (0405) y qué hay debajo de un motor de búsqueda (0407). |
| idem | cap. 5 (Replication) | Por qué el failover es difícil de verdad, y el lag de replicación como métrica operativa. Lecciones 0402 y 0405. |
| idem | cap. 6 (Partitioning) | Hot spots, rebalanceo, y particionado por rango contra por hash. Lección 0405. |
| idem | cap. 9 (Consistency and Consensus) | Linearizabilidad, por qué es cara, y por qué causal suele alcanzar. Lección 0402. |
| idem | cap. 11 (Stream Processing) | Change data capture y el log como fuente de verdad. Sostiene la variante CDC del outbox en 0407. |
| `learning-domain-driven-design` | capítulos de agregados | El agregado de DDD y el documento de Mongo son la misma idea vista desde dos lados. Sostiene la 0403. |
| `distributed-systems-principles-and-paradigms` | capítulos de consistencia y replicación | Vocabulario formal de los modelos de consistencia detrás de las garantías de sesión de la 0402. |

- [Daniel Abadi · PACELC (paper)](https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf) · **B**. Ocho páginas, se lee en una sentada.

---

## Verificado en esta máquina (nivel A, medición propia)

Todo número que aparece en las lecciones salió de acá. Containers propios del tema, bajados al
terminar.

| Motor | Versión | Container / puerto |
|---|---|---|
| MongoDB | 7.0.39 | `teach-mongo-nosql`, puerto 27417, replica set `rs0` de un nodo |
| Redis | 7.4.10 | `teach-redis-nosql`, puerto 6479 |
| PostgreSQL + pgvector | 16.14 | `teach-pg-nosql`, puerto 54334, imagen `pgvector/pgvector:pg16` |

El replica set de un solo nodo fue necesario para transacciones multi-documento, write concern
`majority` y `rs.status()`: un `mongod` standalone no los soporta. Eso implica que los números de
write concern son un **piso**: en un replica set real de tres nodos repartidos entre regiones,
`majority` suma además la ida y vuelta entre máquinas.

---

## Marcadas como C (verificar antes de citar)

- **"El 0,81% de error del HyperLogLog"**: la cifra es correcta como *error estándar* (una sigma),
  y se cita mal como si fuera una cota superior. Mi medición de 100.000 elementos dio 1,512%, que
  está dentro de dos sigmas. Si lo vas a decir, decilo como error estándar.
- **"pgvector resuelve el filtrado por metadata"**: aparece en varios artículos y en material de
  marketing. Lo reproduje y **no es exacto**: pgvector sufre el mismo post-filtrado de cualquier
  índice ANN. Lo que gana es visibilidad (`EXPLAIN`) y la opción de caer a un scan exacto.
- **Cualquier artículo de blog sobre límites de MongoDB anterior a 2022**: los límites de memoria
  del sort y el comportamiento de volcado a disco cambiaron en la 4.4 y en la 6.0. Verificá el
  parámetro contra tu servidor con `db.adminCommand({getParameter: 1, <nombre>: 1})` antes de
  repetir un número.
