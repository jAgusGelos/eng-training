# Fuentes · AWS (compute y mensajería)

Todas consultadas el **31 de julio de 2026**. Calificación de confianza: **alta** para
documentación oficial de AWS, **media** para bancos de preguntas y blogs técnicos (se usaron solo
para saber *qué se pregunta*, nunca para los números).

---

## Documentación oficial (confianza alta)

| Fuente | Para qué se usó | Lección |
|---|---|---|
| [Lambda quotas](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) | Timeout, memoria, payload, `/tmp`, tamaño de paquete, concurrencia por defecto, MicroVMs | 0901 |
| [Understanding Lambda function scaling](https://docs.aws.amazon.com/lambda/latest/dg/lambda-concurrency.html) | Fórmula de concurrencia, techo de rps (10×), ritmo de escalado, reserved contra provisioned | 0901, 0902 |
| [Improving startup performance with Lambda SnapStart](https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html) | Runtimes soportados, restricciones de unicidad, incompatibilidad con provisioned concurrency | 0901 |
| [Understanding retry behavior in Lambda](https://docs.aws.amazon.com/lambda/latest/dg/invocation-retries.html) | Reintentos por modelo de invocación | 0902 |
| [Using Lambda with Amazon SQS](https://docs.aws.amazon.com/lambda/latest/dg/with-sqs.html) | Comportamiento del poller, batch window, provisioned mode, fallos parciales | 0902, 0903 |
| [Amazon SQS message quotas](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html) | Tamaño de mensaje (1 MiB), retención, visibility timeout, batch, fair queues | 0903 |
| [Amazon SQS visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) | Mecánica del timeout y `ChangeMessageVisibility` | 0903 |
| [Amazon EventBridge quotas](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-quota.html) | Targets por regla, reglas por bus, `PutEvents` por región, Pipes | 0904 |
| [EventBridge dead-letter queues](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-rule-dlq.html) | Camino de error, errores que no se reintentan, metadatos del DLQ | 0904 |
| [ECS deployment circuit breaker](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/deployment-circuit-breaker.html) | Dos etapas de detección, cálculo del umbral, límite del rollback | 0906 |
| [ECS task definition differences for Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-tasks-services.html) | Combinaciones de CPU y memoria, `awsvpc`, SOCI, `ulimits` | 0906 |
| [Architect for AWS Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html) | Capacity providers, Fargate Spot, platform versions, tipos de load balancer | 0906 |

### Con advertencia

| Fuente | Advertencia |
|---|---|
| [Decision guide: SQS, SNS o EventBridge](https://docs.aws.amazon.com/decision-guides/latest/sns-or-sqs-or-eventbridge/sns-or-sqs-or-eventbridge.html) | **Se contradice a sí misma**: dice "at-least-once" en la tabla y "exactly-once processing" en el detalle, para EventBridge. Vale la primera. Útil igual porque su estructura es la que más se parece a la pregunta de entrevista |

---

## Patrones (confianza alta, independiente de proveedor)

| Fuente | Para qué |
|---|---|
| [Transactional outbox · microservices.io](https://microservices.io/patterns/data/transactional-outbox.html) | El dual write y su solución, explicado sin atarlo a AWS. Es la referencia canónica de Chris Richardson |

---

## Bancos de preguntas y blogs (confianza media)

Se usaron **solo para relevar qué se pregunta**, con los números descartados y reemplazados por
doc oficial. Varios repiten datos viejos, en particular el mensaje de SQS de 256 KB.

| Fuente | Qué aportó |
|---|---|
| [DataCamp · Top 20 AWS Lambda interview questions (2026)](https://www.datacamp.com/blog/aws-lambda-interview-questions) | Frecuencia de las preguntas de cold start, concurrencia e idempotencia |
| [Devinterview-io · AWS interview questions](https://github.com/Devinterview-io/aws-interview-questions) | Repertorio general y forma de las preguntas de nivel senior |
| [SQS standard vs FIFO: what exactly-once does and does not guarantee](https://oneuptime.com/blog/post/2026-07-22-sqs-standard-vs-fifo-exactly-once/view) | La ventana de dedup de 5 minutos como argumento de entrevista |
| [AWS Compute Blog · Lambda Powertools idempotency](https://aws.amazon.com/blogs/compute/handling-lambda-functions-idempotency-with-aws-lambda-powertools/) | El patrón de escritura condicional, y la diferencia de respuesta al duplicado según el trigger |
| [Serverless vs containers, decision frameworks (varios)](https://kodekloud.com/blog/serverless-vs-containers-in-modern-architectures-and-when-to-choose-each/) | El eje de duty cycle. Los umbrales de costo que circulan se tomaron como orden de magnitud y **no** se citan como números duros en las lecciones |

---

## Comunidades donde probar esto en el mundo real

| Comunidad | Por qué |
|---|---|
| [r/aws](https://www.reddit.com/r/aws/) | Alta densidad de gente que opera esto en producción. Buen lugar para validar decisiones de arquitectura y ver modos de falla reales |
| [Serverless Land](https://serverlessland.com/) | Patrones oficiales de AWS con IaC lista. Sirve para ver cómo se arma de verdad un flujo EventBridge → SQS → Lambda |
| [AWS re:Post](https://repost.aws/) | Reemplazo oficial de los foros. Las respuestas de AWS Heroes suelen tener el detalle que la doc omite |
