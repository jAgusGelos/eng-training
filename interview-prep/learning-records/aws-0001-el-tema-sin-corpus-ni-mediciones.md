# Learning record · AWS, el primer tema sin corpus ni mediciones

**Sesión:** interactiva con Agus · **Fecha:** 2026-07-31 · **Docs consultadas:** 31 de julio de 2026

---

## 1. Por qué este tema rompe dos reglas del workspace

Las lecciones `09xx` son las primeras que no cumplen dos cosas que hasta ahora eran fijas.

**No hay corpus.** Los ocho temas anteriores salieron de las 160 preguntas de `content/*.json`.
AWS no está en ese corpus, así que las preguntas se derivaron de research sobre qué se pregunta
hoy en entrevistas de backend senior y staff, cruzando bancos de preguntas de 2026 con la
documentación oficial. El riesgo de eso es obvio: los bancos de preguntas repiten datos viejos.
La contramedida fue tomar de ellos **solo la forma de la pregunta** y todos los números de la doc.

**No hay mediciones.** `TEACHING.md` §4 dice que si una lección afirma un número, ese número se
midió en esta máquina. Con AWS no se puede sin cuenta. Propuse medir con LocalStack o ElasticMQ lo
que sí es reproducible localmente, y **Agus decidió que por ahora no hace falta** (31 de julio de
2026). Así que la regla se reemplazó por una explícita: cada número sale de doc oficial con fecha
de consulta y link, declarado en el masthead de la 0901, en un callout del índice y en el
standfirst de la referencia.

Si algún día se quiere medir, esto es lo reproducible en Docker sin cuenta:

- expiración del visibility timeout y redelivery del mismo mensaje
- `maxReceiveCount` mandando un mensaje al DLQ
- ventana de deduplicación de FIFO (los 5 minutos)
- bloqueo del resto de un `MessageGroupId` mientras hay un mensaje en vuelo
- fallo parcial de batch con y sin `ReportBatchItemFailures`

Lo que no es medible localmente: cold starts reales, facturación, límites de concurrencia,
throughput de EventBridge.

---

## 2. Datos del saber común que no se sostuvieron contra la doc

No hay corpus que corregir, pero sí hay un "saber común" de blogs y bancos de preguntas. Seis
cosas que casi toda la web repite y hoy están mal:

### 2.1 El mensaje máximo de SQS no es 256 KB

Es **1 MiB** (1.048.576 bytes). Las quotas oficiales lo dicen desde hace tiempo y prácticamente
todos los artículos comparativos siguen con 256 KB. Con la extended client library vía S3 llega a
2 GB.

### 2.2 El payload asincrónico de Lambda tampoco es 256 KB

Es **1 MB**. El sincrónico sigue en 6 MB, y hay 200 MB para response streaming.

### 2.3 Los 15 minutos ya no son el techo de la plataforma

Siguen siendo el techo de la Lambda clásica, pero aparecieron **MicroVMs** (hasta 8 horas por
ejecución, ARM64) y **durable executions** con checkpoints. La respuesta de manual "si tarda más de
15 minutos, contenedor" quedó incompleta.

### 2.4 SnapStart no cubre Node

Soporta Java 11+, Python 3.12+ y .NET 8+. **No** soporta ningún runtime de Node ni imágenes de
contenedor. Esto importa particularmente acá, porque el stack de Agus es Node: en una entrevista,
proponer SnapStart para mitigar cold starts de una Lambda en Node es un error concreto.

### 2.5 El límite que throttlea no siempre es el de concurrencia

Existe un techo de **requests por segundo igual a 10 veces la concurrencia**. Una función de 20 ms
a 30.000 rps tiene concurrencia calculada de 600, entra holgada en la cuota de 1.000, y throttlea
igual porque el techo son 10.000 rps. Es el dato más contraintuitivo del tema y quedó como
pregunta de quiz en la 0902.

### 2.6 `MessageGroupId` ya no es exclusivo de FIFO

En colas standard habilita **fair queues**, para que un tenant ruidoso no monopolice el consumo.

---

## 3. La doc oficial de AWS se contradice a sí misma

Vale registrarlo aparte porque es el hallazgo más útil del tema. La
[decision guide oficial](https://docs.aws.amazon.com/decision-guides/latest/sns-or-sqs-or-eventbridge/sns-or-sqs-or-eventbridge.html)
"Amazon SQS, Amazon SNS, or Amazon EventBridge?" afirma dos cosas incompatibles sobre EventBridge
**en la misma página**:

- Tabla comparativa, fila "Delivery guarantees": `At-least-once delivery`.
- Sección "Persistence and delivery guarantees", tres párrafos más abajo:
  `Ensures exactly-once processing, guaranteeing that each event is processed only once by the
  target services`.

La correcta es at-least-once. Quedó como callout en la 0904 y en la referencia, con la regla
general: cuando dos páginas de AWS se contradicen, gana la del servicio por encima de la guía
comparativa.

Un caso relacionado: al intentar leer `eb-rule-event-delivery.html` el fetch falló y el modelo que
resume devolvió, de memoria y sin avisar del todo, "máximo event age 1 hora, 2 reintentos". Los
valores reales son **24 horas y 185 intentos**. Sirve como recordatorio de que un resumen que no
viene del documento no es una fuente, aunque venga con formato de tabla.

---

## 4. El corte de lecciones

Seis lecciones, que es el máximo que permite `TEACHING.md`. El criterio fue que cada una tenga una
idea que la ordene, no un servicio:

| Lección | La idea que la ordena |
|---|---|
| 0901 | Cuánto trabajo entra en una unidad de cómputo, y cuánto cuesta tenerla esperando |
| 0902 | Quién reintenta cuando algo falla, y qué límite te frena primero |
| 0903 | Todo lo que sale mal en una cola sale del visibility timeout |
| 0904 | Un router no guarda nada, y eso define sus ventajas y su modo de falla |
| 0905 | Elegir la pieza es elegir quién se entera y a qué ritmo se trabaja |
| 0906 | Cuatro sustantivos, dos escalados, un rollback que hay que prender |

La 0901 se enlaza deliberadamente con la [lección 0104](../lessons/0104-promesas-concurrencia.html)
de JavaScript: el modelo de "un hilo que multiplexa miles de conexiones" **no** aplica a Lambda,
donde cada execution environment atiende una invocación por vez. Ese contraste es el mejor momento
del bloque y además funciona como interleaving entre temas, que es uno de los pendientes anotados
en `NOTES.md`.

---

## 5. Qué quedó afuera, a propósito

- **Kinesis y Kafka (MSK).** Aparecen mencionados en la 0905 pero sin desarrollo. Si el objetivo
  se corre hacia streaming, es la primera lección que falta.
- **Step Functions.** Se nombra como alternativa para trabajo largo, sin explicar el modelo.
- **API Gateway.** Solo como ejemplo de invocación sincrónica.
- **EKS.** Fuera de alcance: la pregunta de entrevista suele ser ECS, y EKS abre Kubernetes entero.
- **Costo con números.** No hay cuenta ni cifras propias, así que las lecciones hablan de la
  **forma** de las curvas de costo y evitan dar un punto de cruce exacto, que además depende del
  perfil. Decir "alrededor del 50% de duty cycle" como si fuera un umbral duro sería inventar
  precisión.
