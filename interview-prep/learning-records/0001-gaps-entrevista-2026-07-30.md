# 0001 · Los cuatro huecos que expuso la entrevista del 2026-07-30

- **Fecha**: 2026-07-30
- **Estado**: activo
- **Dispara**: lecciones 0001 a 0006

## Contexto

Agus tuvo una entrevista técnica donde le hicieron cuatro preguntas que contestó a medias.
Las trajo textualmente:

1. ¿Cuándo usamos `ref` en React? Diferencia entre state, prop y ref.
2. ¿Cuándo se justifica el uso de un Context y cuál es el problema de usarlo?
3. En SQL: ¿cómo se usa `EXPLAIN ANALYZE`? ¿Cómo se construyen las queries?
4. ¿Cuáles son las **fases** del event loop? ¿Cómo afecta una promesa en un `for` loop a las
   fases? ¿Cómo afectan las microtasks a las fases?

## La observación no obvia

El hueco del event loop **no fue falta de conocimiento, fue un modelo mental incompleto en un eje
específico**. En `notes/practica.md` el event loop está trabajado a 7.5/10: sabe la asimetría
macrotask/microtask ("una contra todas"), sabe que el render va entre macrotasks, sabe que una
Promise no se delega a nadie. Todo eso es el modelo del **browser**.

La pregunta de la entrevista fue por el modelo de **Node**, donde la única cola de macrotasks del
browser está partida en **seis fases** con reglas propias. En sus notas eso figuraba como un
bullet suelto bajo "Si repreguntan", o sea como dato memorizado, no como modelo operativo. Bajo
presión, un dato memorizado no se puede recorrer ni usar para razonar.

**Lección de diseño**: cuando un tema tiene dos encarnaciones (browser vs runtime del servidor),
tener una sólida crea una falsa sensación de cobertura. Hay que auditar explícitamente el eje
"¿y en el otro entorno?" en todos los temas de JavaScript.

## La segunda observación

Las tres preguntas restantes (refs, Context, EXPLAIN) están en su corpus de 160 Q&A
(`react-08`, `react-09`, `sql-02`) pero **nunca las practicó en voz alta**. El corpus se generó
como video y PDF: pasivo. El material que sí funcionó (`notes/practica.md`) es el que se produjo
respondiendo en voz alta y corrigiendo.

**Lección de diseño**: generar material no es aprender. La cobertura del corpus no predice la
performance en entrevista; solo la predice el haber recuperado la respuesta desde la memoria.
Las lecciones tienen que forzar recall antes de mostrar nada.

## Decisión

Seis lecciones, en este orden, con el peso donde él lo pidió (event loop y EXPLAIN):

| # | Lección | Cierra |
|---|---------|--------|
| 0001 | Las seis fases del event loop de Node | Hueco 4a |
| 0002 | `await` dentro de un `for`, y quién frena el loop | Hueco 4b y 4c |
| 0003 | Leer un `EXPLAIN ANALYZE` | Hueco 3a |
| 0004 | El orden lógico de evaluación de SQL | Hueco 3b |
| 0005 | `state`, `prop` y `ref` | Hueco 1 |
| 0006 | El costo real de Context | Hueco 2 |

Se arranca por event loop porque es donde ya tiene andamiaje (7.5/10 en el modelo browser): la
zona de desarrollo próximo es agregarle las fases encima, no construir de cero.

## Qué revisar más adelante

- Si el modelo de Node queda firme, el próximo eje a auditar es el mismo tipo de hueco en otros
  temas: `this` en módulos vs scripts, `Promise` en Node vs browser, memoria y GC.
- Confirmar en la próxima sesión si la nota de event loop sube de 7.5 cuando le pregunten
  específicamente por fases.
