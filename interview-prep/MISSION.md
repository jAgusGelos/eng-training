# Mission

## Por qué estoy aprendiendo esto

Estoy dando entrevistas técnicas de nivel **senior → staff** y quiero pasarlas. No busco
"saber más de programación" en abstracto: busco poder **contestar en voz alta, ordenado y con
confianza**, preguntas que un entrevistador hace en 20 minutos y que se responden hablando,
no escribiendo código.

Mi problema nunca fue el conocimiento. Fue el **orden**: sé las piezas pero se me desarman
cuando las tengo que decir. Por eso el material está pensado para memorizar la secuencia de
beats, no el texto.

## El disparador concreto

El **2026-07-30** tuve una entrevista donde me preguntaron, entre otras cosas:

1. ¿Cuándo se usa un `ref` en React? Diferencia entre state, prop y ref.
2. ¿Cuándo se justifica usar Context y cuál es el problema de usarlo?
3. En SQL: ¿cómo se usa `EXPLAIN ANALYZE`? ¿Cómo se construyen las queries?
4. ¿Cuáles son las **fases** del event loop? ¿Cómo afecta una promesa dentro de un `for`?
   ¿Cómo afectan las microtasks a las fases?

Las cuatro las contesté a medias. Las tres primeras porque nunca las trabajé en voz alta.
La cuarta porque tenía trabajado el modelo del **browser** (macrotask vs microtask, 7.5/10 en
`notes/practica.md`) y me preguntaron el modelo de **Node**, que es el mismo loop pero con las
macrotasks partidas en seis fases con reglas propias.

## Cómo se ve el éxito

- Puedo recorrer las **seis fases** del event loop de Node en orden, decir qué cae en cada una,
  y predecir la salida de un snippet con `setTimeout`, `setImmediate`, `nextTick` y promesas.
- Puedo mirar un `EXPLAIN ANALYZE` real y en menos de un minuto señalar **qué nodo** es el
  problema y **por qué**, sin recitar definiciones.
- Puedo justificar `ref` vs `state` vs `prop` con la regla de decisión, no con ejemplos sueltos.
- Puedo argumentar en contra de Context sin sonar dogmático: sé exactamente qué cuesta y qué
  lo reemplaza en cada caso.

## Restricciones

- **El formato manda**: respuesta redactada de corrido, beats en negrita como índice.
  Ese formato ya está validado en `notes/practica.md` y funciona.
- **Español para aprender, inglés para la entrevista**. Las entrevistas son en inglés; el
  material de estudio va en español porque es donde entiendo más rápido, pero los términos
  técnicos quedan en inglés porque así los voy a decir.
- La profundidad gana sobre la brevedad. Si hace falta una lección más larga para que se
  entienda el porqué, que sea más larga.

## El alcance

Esto es **cerrar los huecos que aparecen bajo presión** en temas que ya uso todos los días en el
trabajo. Aprender React, SQL o Node desde cero queda fuera: no es lo que me falta.
