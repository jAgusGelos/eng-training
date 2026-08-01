/* ============================================================================
   sql-dtree.js · árboles de decisión del tema SQL (lecciones 03xx).

   Usa las clases .dtree* que ya están en assets/course.css, con su propio
   atributo para no chocar con assets/decision-tree.js, que tiene sus árboles
   hardcodeados y lo comparten ocho sesiones.

     <div class="dtree" data-sql-dtree="agrupar"></div>

   Sirven para practicar el CRITERIO. En una entrevista no te van a preguntar
   "¿esto es GROUP BY?": te van a dar un requerimiento nuevo y lo que tiene que
   estar automatizado es la regla de decisión.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'agrupar': {
      title: '¿GROUP BY, window function, LATERAL o DISTINCT ON?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Necesitás conservar las filas de detalle, o alcanza con una fila por grupo?',
          opts: [
            { label: 'Una fila por grupo', hint: 'Un total, un promedio, un conteo', to: 'q2' },
            { label: 'Conservar el detalle', hint: 'Cada fila más un valor calculado al lado',
              to: 'q3' }
          ]
        },
        q2: {
          q: '¿La condición que filtra usa un agregado?',
          opts: [
            { label: 'Sí, filtro por el agregado', hint: 'count(*) > 10, sum(total) > 5000',
              to: 'having' },
            { label: 'No, filtro filas sueltas', hint: 'status = paid, fecha del mes',
              to: 'where' }
          ]
        },
        q3: {
          q: '¿Querés todas las filas con su cálculo, o solamente las primeras N de cada grupo?',
          opts: [
            { label: 'Todas, con su cálculo', hint: 'Running total, ranking, delta contra la anterior',
              to: 'window' },
            { label: 'Las primeras N de cada grupo', hint: 'Los 3 pedidos más caros por cliente',
              to: 'q4' }
          ]
        },
        q4: {
          q: '¿Tenés un índice sobre (columna de grupo, columna de orden)?',
          opts: [
            { label: 'Sí, o lo puedo crear', hint: 'La tabla es grande y los grupos, muchos',
              to: 'lateral' },
            { label: 'No, y N vale exactamente 1', hint: 'Solo el más reciente de cada grupo',
              to: 'distinct-on' }
          ]
        },
        having: {
          verdict: 'having', tone: 'good',
          title: 'GROUP BY … HAVING',
          html: '<p><code>HAVING</code> es el único lugar donde una condición sobre un agregado ' +
                'tiene sentido, porque corre después de agrupar. Todo lo demás va al ' +
                '<code>WHERE</code>.</p>' +
                '<p>Para agregados condicionales usá <code>FILTER (WHERE …)</code> en vez de ' +
                '<code>sum(CASE WHEN … END)</code>: es SQL estándar, se lee mejor cuando tenés ' +
                'cuatro seguidos, y calcula todo en una sola pasada.</p>'
        },
        where: {
          verdict: 'where', tone: 'good',
          title: 'GROUP BY, con el filtro en el WHERE',
          html: '<p>Todo lo que se pueda filtrar antes de agrupar va en el <code>WHERE</code>. ' +
                'Una condición en el <code>HAVING</code> que podría haber estado en el ' +
                '<code>WHERE</code> significa que agrupaste un montón de filas para tirar los ' +
                'grupos después.</p>' +
                '<p>Mismo resultado, bastante más trabajo, y se detecta de una en un code review ' +
                'apenas pensás en el orden de evaluación de la ' +
                '<a href="0004-orden-logico-sql.html">lección 04</a>.</p>'
        },
        window: {
          verdict: 'window', tone: 'good',
          title: 'Window function',
          html: '<p><code>OVER (PARTITION BY … ORDER BY …)</code> calcula sobre un conjunto de ' +
                'filas relacionadas y devuelve un valor <strong>en cada fila</strong>. El ' +
                'detalle no se pierde.</p>' +
                '<p>Ojo con el frame: si ponés <code>ORDER BY</code> adentro del ' +
                '<code>OVER</code> y no especificás nada más, el default es <code>RANGE</code>, ' +
                'que agrupa los valores empatados y les da a todos el mismo total. Casi siempre ' +
                'lo que querías era <code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>.</p>'
        },
        lateral: {
          verdict: 'lateral', tone: 'good',
          title: 'CROSS JOIN LATERAL',
          html: '<p>Medido en esta lección sobre 200.000 clientes y 2.000.000 de pedidos, el top ' +
                '3 por cliente: <strong>777 ms con LATERAL contra 1.400 ms con la window ' +
                'function</strong>.</p>' +
                '<p>El motivo es que el <code>LATERAL</code> con <code>LIMIT 3</code> adentro ' +
                'baja por el índice y frena a las tres filas, mientras que la window function ' +
                'tiene que pasar por los dos millones de filas para recién después descartar.</p>' +
                '<p>La window function sigue siendo la respuesta canónica de entrevista, y con ' +
                'razón: es declarativa, es estándar, y sin el índice adecuado gana ella. Pero si ' +
                'te preguntan por performance, esta comparación es la que te distingue.</p>'
        },
        'distinct-on': {
          verdict: 'distinct on', tone: 'warn',
          title: 'DISTINCT ON, que es de Postgres nomás',
          html: '<p><code>SELECT DISTINCT ON (customer_id) * FROM orders ORDER BY customer_id, ' +
                'created_at DESC</code> te da la fila más reciente de cada cliente en una línea.</p>' +
                '<p>Es cortísimo y es <strong>no estándar</strong>: solo existe en Postgres. Si ' +
                'la portabilidad importa, o si N puede pasar a ser 3 el mes que viene, la window ' +
                'function o el <code>LATERAL</code> envejecen mejor. La regla del ' +
                '<code>ORDER BY</code> es que tiene que empezar por las mismas columnas del ' +
                '<code>DISTINCT ON</code>, o el resultado es arbitrario.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'in-exists-join': {
      title: '¿IN, EXISTS o JOIN?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Necesitás columnas de la otra tabla en el resultado?',
          opts: [
            { label: 'Sí, quiero sus columnas', hint: 'El nombre, el total, la fecha', to: 'join' },
            { label: 'No, solo filtrar', hint: 'Me interesa si existe o si no existe', to: 'q2' }
          ]
        },
        q2: {
          q: '¿El filtro es por existencia o por ausencia?',
          opts: [
            { label: 'Por existencia', hint: 'Clientes que SÍ tienen pedidos', to: 'q3' },
            { label: 'Por ausencia', hint: 'Clientes que NO tienen pedidos', to: 'not-exists' }
          ]
        },
        q3: {
          q: '¿Los valores contra los que comparás son una lista fija o salen de una subquery?',
          opts: [
            { label: 'Lista fija y corta', hint: "status IN ('paid','shipped')", to: 'in' },
            { label: 'Salen de una subquery', hint: 'SELECT customer_id FROM orders', to: 'exists' }
          ]
        },
        join: {
          verdict: 'join', tone: 'warn',
          title: 'JOIN, con una advertencia',
          html: '<p>El join es correcto cuando necesitás las columnas del otro lado. La trampa es ' +
                'que <strong>devuelve una fila por match</strong>, así que contra una relación ' +
                'uno a muchos te duplica las filas del padre.</p>' +
                '<p>Ahí la gente agrega <code>DISTINCT</code>, que fuerza un sort o un hash sobre ' +
                'todo el resultado para borrar duplicados que creó la propia query. Si ves ' +
                '<code>DISTINCT</code> arriba de un join, casi siempre lo que correspondía era ' +
                '<code>EXISTS</code> o un <code>LATERAL</code>.</p>'
        },
        'not-exists': {
          verdict: 'not exists', tone: 'good',
          title: 'NOT EXISTS, siempre',
          html: '<p>Nunca <code>NOT IN</code> sobre una subquery. Si esa subquery devuelve aunque ' +
                'sea un <code>NULL</code>, el predicado da <em>unknown</em> para todas las filas ' +
                'y el resultado es <strong>cero filas, sin error y sin aviso</strong>.</p>' +
                '<p>Medido acá: la misma pregunta dio <code>0</code> con <code>NOT IN</code> y ' +
                '<code>181291</code> con <code>NOT EXISTS</code>. Y sobre 500.000 filas, el ' +
                '<code>NOT EXISTS</code> tardó 84 ms mientras el <code>NOT IN</code> se comió un ' +
                '<code>statement_timeout</code> de dos minutos sin terminar.</p>'
        },
        in: {
          verdict: 'in', tone: 'good',
          title: 'IN con la lista literal',
          html: '<p>Para una lista corta y escrita a mano, <code>IN</code> es lo más legible y no ' +
                'tiene ninguna trampa: no hay subquery, no hay <code>NULL</code> sorpresa.</p>' +
                '<p>Con listas muy largas (miles de valores generados por la aplicación) empieza a ' +
                'pesar el parseo y el planning. Ahí conviene un <code>= ANY($1)</code> con un ' +
                'array, que es un solo parámetro y un solo plan reusable.</p>'
        },
        exists: {
          verdict: 'exists', tone: 'good',
          title: 'EXISTS',
          html: '<p>Es un semi-join: corta apenas encuentra el primer match, porque la respuesta es ' +
                'booleana y más matches no la cambian. Y dice lo que querés decir.</p>' +
                '<p>En la práctica el planner suele reescribir <code>IN</code> y ' +
                '<code>EXISTS</code> al mismo plan de semi-join, así que la diferencia de ' +
                'performance muchas veces es cero. La razón para elegir <code>EXISTS</code> es ' +
                'que expresa la intención, y que no hereda el problema de <code>NOT IN</code> ' +
                'cuando algún día alguien le agregue el <code>NOT</code>.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'dashboard-lento': {
      title: 'El panel tarda 400 ms. ¿Qué hago?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Qué tan desactualizado puede estar ese número? Preguntáselo a producto antes de tocar nada.',
          opts: [
            { label: 'Puede tener minutos de atraso', hint: 'Un panel de ventas, un reporte mensual',
              to: 'q2' },
            { label: 'Tiene que ser exacto ahora', hint: 'Un saldo, un stock, un cupo', to: 'rollup' }
          ]
        },
        q2: {
          q: '¿La lentitud viene de agregar muchas filas, o de leer mal las pocas que necesita?',
          opts: [
            { label: 'Agrega millones de filas', hint: 'sum, count, group by sobre toda la tabla',
              to: 'q3' },
            { label: 'Lee mal unas pocas', hint: 'Seq Scan, filtro no sargable, falta un índice',
              to: 'indice' }
          ]
        },
        q3: {
          q: '¿Cuánto tarda recalcular todo, y cada cuánto lo necesitás fresco?',
          opts: [
            { label: 'Recalcular es tolerable', hint: 'Segundos, y con refrescar cada 5 minutos alcanza',
              to: 'matview' },
            { label: 'Recalcular es carísimo', hint: 'Minutos, y lo querés casi al día', to: 'incremental' }
          ]
        },
        indice: {
          verdict: 'índice', tone: 'good',
          title: 'Empezá por el índice',
          html: '<p>Es lo más barato de probar y lo más fácil de revertir. Antes de agregar una ' +
                'capa de precomputación con su refresh, su monitoreo y su staleness, mirá el plan ' +
                'y probá el índice que falta.</p>' +
                '<p>Todo lo demás de este árbol agrega una pieza que alguien va a tener que ' +
                'mantener. El índice no.</p>'
        },
        matview: {
          verdict: 'vista materializada', tone: 'good',
          title: 'Vista materializada',
          html: '<p>Medido acá: la agregación cruda sobre 2.000.000 de pedidos tardó ' +
                '<strong>391 ms</strong>, y leer la vista materializada equivalente ' +
                '<strong>0,36 ms</strong>. El refresh completo cuesta los mismos 391 ms, pero se ' +
                'paga una vez cada tanto en vez de una vez por visita.</p>' +
                '<p>Dos cosas que no son opcionales. <code>WITH NO DATA</code> al crearla, para ' +
                'que la migración no se quede corriendo la agregación adentro de una transacción. ' +
                'Y un índice único sobre la vista, que es lo que habilita ' +
                '<code>REFRESH … CONCURRENTLY</code>: sin eso, cada refresh bloquea a todos los ' +
                'lectores. Medido, un lector durante un refresh normal esperó 277 ms; durante uno ' +
                'concurrente, 1 ms.</p>'
        },
        incremental: {
          verdict: 'rollup incremental', tone: 'warn',
          title: 'Tabla de rollup con actualización incremental',
          html: '<p>Postgres <strong>no tiene refresh incremental</strong>: cada ' +
                '<code>REFRESH</code> recalcula la vista entera desde cero. Si eso son minutos, ' +
                'la vista materializada deja de servir.</p>' +
                '<p>Lo que corresponde es una tabla propia que vos actualizás por rangos, ' +
                'llevando una marca de agua de hasta dónde procesaste, y un job que reprocesa la ' +
                'ventana reciente por si llegaron datos tarde. Es más código y más operación, y ' +
                'es el precio de no recalcular todo cada vez.</p>'
        },
        rollup: {
          verdict: 'rollup transaccional', tone: 'warn',
          title: 'Contador mantenido en la misma transacción',
          html: '<p>Si el número tiene que ser exacto en tiempo real, cualquier cosa que se ' +
                'refresque después llega tarde por definición. Va una columna o una tabla de ' +
                'contadores que se actualiza <strong>en la misma transacción</strong> que el ' +
                'cambio, con <code>INSERT … ON CONFLICT DO UPDATE</code> para que sea atómico.</p>' +
                '<p>Dos costos que hay que nombrar. Todos los escritores se serializan sobre esa ' +
                'fila, así que un contador caliente es un cuello de botella (se mitiga con ' +
                'contadores shardeados: escribís en una de N filas al azar y sumás al leer). Y ' +
                'todo dato desnormalizado necesita un job de reconciliación que compare contra la ' +
                'fuente de verdad, o deriva y te enterás por un cliente.</p>'
        }
      }
    }
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function mount(root) {
    var tree = TREES[root.getAttribute('data-sql-dtree')];
    if (!tree) return;

    var path = [];

    var head = document.createElement('div');
    head.className = 'dtree-head';
    head.textContent = tree.title;

    var pathEl = document.createElement('div');
    pathEl.className = 'dtree-path';

    var body = document.createElement('div');
    body.className = 'dtree-body';

    root.appendChild(head);
    root.appendChild(pathEl);
    root.appendChild(body);

    function render() {
      pathEl.innerHTML = path.length
        ? path.map(function (p) { return '<span>' + esc(p) + '</span>'; }).join('')
        : '<span>empezá por acá</span>';
    }

    function go(id) {
      var node = tree.nodes[id];
      if (!node) return;
      body.innerHTML = '';

      if (node.verdict) {
        var v = document.createElement('div');
        v.className = 'dtree-verdict' + (node.tone && node.tone !== 'good' ? ' ' + node.tone : '');
        v.innerHTML = '<h4>' + esc(node.title) + '</h4>' + node.html;
        body.appendChild(v);

        var reset = document.createElement('button');
        reset.type = 'button';
        reset.className = 'dtree-reset';
        reset.textContent = 'Empezar de nuevo';
        reset.addEventListener('click', function () { path = []; render(); go(tree.start); });
        body.appendChild(reset);
        return;
      }

      var q = document.createElement('p');
      q.className = 'dtree-q';
      q.textContent = node.q;
      body.appendChild(q);

      var opts = document.createElement('div');
      opts.className = 'dtree-opts';
      node.opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'dtree-opt';
        b.innerHTML = esc(o.label) + (o.hint ? '<small>' + esc(o.hint) + '</small>' : '');
        b.addEventListener('click', function () {
          path.push(o.label);
          render();
          go(o.to);
        });
        opts.appendChild(b);
      });
      body.appendChild(opts);
    }

    render();
    go(tree.start);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sql-dtree]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
