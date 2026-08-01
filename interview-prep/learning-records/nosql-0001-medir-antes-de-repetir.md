# Learning record · NoSQL (lecciones 0401 a 0407)

Fecha: 2026-07-31
Sesión: `corpus-lessons/04-nosql`
Verificado en: MongoDB 7.0.39 · Redis 7.4.10 · PostgreSQL 16.14 con pgvector

---

## Lo principal que reveló armar el tema

**Seis de las veinte preguntas del corpus tenían un dato desactualizado o mal enunciado, y las
seis se caían al medirlas.** No eran errores de escritura: eran afirmaciones que fueron ciertas
en algún momento y que la industria sigue repitiendo. Ese patrón es en sí mismo el aprendizaje
más útil del tema, porque significa que buena parte del material de preparación de entrevistas
sobre NoSQL que circula está congelado en una versión anterior de estos motores.

Lo segundo: **los números que más enseñan no fueron los que esperaba**. El experimento diseñado
para confirmar "poné el `$match` primero" mostró que el optimizer ya lo hace solo. El diseñado
para confirmar "las transacciones son caras" mostró que son 2,4 veces más rápidas que hacer las
mismas escrituras sueltas. En los dos casos el hallazgo real es más fino y más defendible que la
regla original, y es el tipo de matiz que distingue una respuesta senior de una recitada.

---

## Datos del corpus que estaban mal, con la corrección medida

### 1. `nosql-08` · "un sort en memoria de más de 32 MB falla con error"

Dos cosas mal. El límite en Mongo 7 es **100 MB**:

```
> db.adminCommand({getParameter: 1, internalQueryMaxBlockingSortMemoryUsageBytes: 1})
{ internalQueryMaxBlockingSortMemoryUsageBytes: 104857600 }
```

Y ya **no falla**. Ordené una colección de 194 MB por un campo sin índice con un `find().sort()`
normal:

```
SORT  memLimit=104857600  usedDisk=true  spills=2
  COLLSCAN
ms=286
```

Volcó a disco solo. La única forma de reproducir el error fue con `allowDiskUse: false` explícito
en un `aggregate`. El 32 MB fue cierto antes de la 4.4.

**Por qué importa para la entrevista:** la consecuencia práctica se invierte. El síntoma pasó de
un error ruidoso a lentitud silenciosa, que es peor de encontrar. La señal ahora es `usedDisk` y
`spills` en el explain, no una excepción en los logs.

### 2. `nosql-09` · "100 MB por etapa: si te pasás necesitás `allowDiskUse`"

`allowDiskUseByDefault` viene en `true` desde la 6.0, confirmado en este deployment. El pipeline
vuelca a disco solo. El flag hoy sirve para lo contrario: apagarlo si querés que falle en vez de
degradarse.

### 3. `nosql-09` · "poné el `$match` primero: solo la primera etapa puede usar un índice"

El optimizer ya lo sube. Escribí el pipeline con el `$match` al final a propósito y comparé
tiempos: **1.016 ms contra 1.012 ms**, o sea idénticos. El explain mostró por qué:

```
escrito  : ["$lookup", "$unwind", "$match", "$group", "$sort"]
ejecutado: ["$cursor", "$lookup", "$group", "$sort"]
```

Movió el `$match` al frente absorbiéndolo en la etapa `$cursor` (la que usa índices) y de paso
plegó el `$unwind` dentro del `$lookup`.

**La regla correcta, que encontré probando el caso límite:** el optimizer no puede subirlo cuando
el predicado referencia un campo que una etapa anterior calculó.

```
[$group por _id, $match sobre _id]        -> ejecutado: [$cursor, $group]           (subió)
[$group por _id, $match sobre $sum]       -> ejecutado: [$cursor, $group, $match]   (no subió)
```

Y ahí sí hay trabajo humano: agregar un `$match` sobre campos crudos al principio midió
**431 ms → 74 ms**.

### 4. `nosql-07` · el ejemplo asume que `w: 1` es el default

```
> db.adminCommand({getDefaultRWConcern: 1})
{ "w": "majority", "wtimeout": 0 }
```

El default es `majority` desde la 5.0. El relato clásico de "por defecto perdés escrituras en un
failover" hoy está al revés: el default es el seguro y lo explícito es *bajarlo* para telemetría.

### 5. `nosql-10` · "el overhead de una transacción es considerablemente mayor que una escritura simple"

Falso en el eje que sugiere. Mismas tres escrituras, mismo `w: 'majority'`:

```
3 escrituras sueltas          17.387 us
las mismas en una transacción  7.373 us     -> la transacción es 2,4x MÁS RÁPIDA
```

Paga un commit con majority en vez de tres. Contra *una* sola escritura de un documento sí es más
cara (7.373 contra 5.860 us, 1,2x), pero esa comparación es tramposa porque no hace el mismo
trabajo.

**El argumento verdadero contra las transacciones**, que es el que quedó en la lección: contención
de locks entre documentos, el límite de 60 segundos (`transactionLifetimeLimitSeconds` = 60
verificado), y la coordinación distribuida en un cluster shardeado. Más el argumento de diseño, que
sigue siendo el bueno: necesitarlas en el hot path significa que el modelo está partido mal.

### 6. `nosql-11` · "HyperLogLog: 12 KB con menos de 1% de error"

Los dos números necesitan matiz. `MEMORY USAGE` reporta **14,1 KB** (los 12 KB son el registro
denso, el resto es overhead de la clave). Y el 0,81% es el **error estándar**, no una cota: mi
corrida de 100.000 elementos dio **1,512%**, dentro de dos sigmas y perfectamente esperable.

| únicos | PFCOUNT | error | HLL | SET exacto | ratio |
|---|---|---|---|---|---|
| 1.000 | 1.002 | 0,200% | 2,6 KB | 47 KB | 18x |
| 100.000 | 98.488 | 1,512% | 14,1 KB | 5,3 MB | 387x |
| 1.000.000 | 999.050 | 0,095% | 14,1 KB | 46 MB | 3.362x |

---

## Hallazgo propio que no estaba en el corpus

**pgvector sufre el mismo post-filtrado que los vector stores dedicados.** El corpus (`nosql-18`)
dice que el filtrado por metadata es donde los stores dedicados son más débiles porque filtran
después de la búsqueda vectorial, e implica que pgvector no tiene el problema. Lo reproduje en
pgvector:

50.000 vectores de 384 dimensiones, índice HNSW, top-5 filtrando por tenant y fecha, con
**574 candidatos válidos** en la tabla:

```
Limit (actual rows=2 loops=1)                 <- pedí 5, volvieron 2, sin ningún error
  -> Index Scan using chunks_hnsw on chunks (actual rows=2 loops=1)
       Filter: ((tenant_id = 7) AND (created_at > now() - '1 year'))
       Rows Removed by Filter: 38
```

El índice visita `hnsw.ef_search` candidatos (default 40), el filtro descarta 38, quedan 2.
Subiendo `ef_search` a 1000 vuelven los 5 correctos; desactivando el índice también.

Lo que pgvector da de más es el `EXPLAIN` para *verlo* y la opción de que el planner caiga a un
scan exacto. No inmunidad. Poder contar esto con el plan en la mano es una respuesta bastante
mejor que repetir el eslogan.

**Nota metodológica:** el primer intento de este experimento estuvo mal y casi lo publico. Cargué
los embeddings con una subquery no correlacionada, así que Postgres la evaluó una sola vez y las
50.000 filas quedaron con el mismo vector. La señal fue que todas las similitudes daban 1.0000
exacto. Vale como recordatorio: un resultado demasiado limpio es motivo de sospecha, no de
celebración.

---

## Decisión de estructura, y por qué

**Entregué siete lecciones donde el prompt pedía seis.** El corte sugerido metía cuatro preguntas
del corpus en la lección 0403 (embeber/referenciar, índices, aggregation, transacciones). Cada una
de esas es una pregunta de entrevista completa y con el material medido daban más de 40 minutos,
lo que rompía el límite declarado no negociable de 12 a 20 minutos por lección.

Partí esa lección en dos y corrí la numeración. Entre las dos restricciones en conflicto (contar
seis, y que ninguna lección pase de 20 minutos cubriendo las 20 preguntas) prioricé la segunda
porque el prompt la marca explícitamente como no negociable y ofrece el corte como punto de
partida revisable.

---

## Qué le conviene estudiar después

1. **Practicar la 0402 en voz alta antes que ninguna otra.** CAP es la pregunta de este tema con
   más chance de aparecer y con más chance de arruinarse en los primeros quince segundos, porque
   "elegí dos de tres" sale solo. El beat 1 de esa respuesta existe para bloquear ese reflejo.

2. **El nudo de las lecciones 0403 y 0406 juntas: atomicidad e idempotencia.** La atomicidad por
   documento de Mongo, la idempotencia de la 0406 y el patrón outbox de la 0407 son la misma
   pregunta vista tres veces ("¿qué pasa si esto corre dos veces o se corta a la mitad?").
   Conviene practicarlas encadenadas, porque en una entrevista de diseño aparecen encadenadas.

3. **Interleaving con lo que ya trabajó.** La regla ESR de la 0404 y el orden de columnas en un
   índice compuesto de Postgres (lección 0003) son el mismo B-tree. Mezclar una pregunta de una
   dentro de la práctica de la otra fuerza la discriminación entre contextos, que es donde falla la
   recuperación bajo presión.

4. **Un hueco real que dejo abierto:** ninguna lección cubre **change streams de MongoDB ni CDC con
   Debezium** más allá de una mención en la 0407. Es el mecanismo que conecta el outbox con la
   invalidación de cache de la 0406 y con la reindexación de un motor de búsqueda, y da para una
   lección propia con experimento (un change stream sobre el replica set es fácil de levantar).

5. **Lo que no pude medir y quedó declarado como tal:** DynamoDB, Neo4j y Elasticsearch. Todo lo
   que la 0407 dice de esos tres sale de documentación y está marcado explícitamente en su bloque
   `.source`. Si en algún momento vale la pena, DynamoDB Local y un Elasticsearch de un nodo
   corren en Docker sin drama, y el experimento que más enseñaría es la hot partition de DynamoDB,
   porque el síntoma (throttling con la tabla mostrando margen) es contraintuitivo hasta que lo
   ves.
