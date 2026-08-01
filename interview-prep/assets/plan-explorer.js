/* ============================================================================
   plan-explorer.js · visor anotado de planes de EXPLAIN ANALYZE.

   Uso:
     <div class="pex" data-pex="sargable-mal"></div>

   Cada línea del plan con anotación se marca con un punto y es clickeable.
   El botón "Recorrido guiado" pasa por las anotaciones en orden pedagógico.

   IMPORTANTE: todos los planes de acá son SALIDA REAL de PostgreSQL 16.13,
   capturada sobre una tabla `orders` de 2.000.000 de filas y una `customers`
   de 200.000. No hay ningún plan inventado ni retocado. Los tiempos son los
   que midió la máquina.
   ========================================================================= */

(function () {
  'use strict';

  var PLANS = {

    /* ------------------------------------------------------------------ */
    'sargable-mal': {
      title: 'Contar los pedidos de un día',
      sub: 'SELECT count(*) FROM orders WHERE date_trunc(\'day\', created_at) = …',
      verdict: { text: '422 ms', tone: 'bad' },
      lines: [
        'Finalize Aggregate  (cost=34989.63..34989.64 rows=1 width=8) (actual time=410.417..422.139 rows=1 loops=1)',
        '  Buffers: shared hit=13968 read=1261',
        '  ->  Gather  (cost=34989.42..34989.63 rows=2 width=8) (actual time=410.108..422.118 rows=3 loops=1)',
        '        Workers Planned: 2',
        '        Workers Launched: 2',
        '        ->  Partial Aggregate  (cost=33989.42..33989.43 rows=1 width=8) (actual time=402.997..403.000 rows=1 loops=3)',
        '              ->  Parallel Seq Scan on orders  (cost=0.00..33979.00 rows=4167 width=0) (actual time=0.845..402.598 rows=1827 loops=3)',
        '                    Filter: (date_trunc(\'day\'::text, created_at) = date_trunc(\'day\'::text, (now() - \'5 days\'::interval)))',
        '                    Rows Removed by Filter: 664839',
        'Planning Time: 2.170 ms',
        'Execution Time: 422.420 ms'
      ],
      notes: {
        0: { tone: 'warn', tour: 5, html:
          '<p>Se lee <strong>de adentro hacia afuera</strong>, o sea de abajo hacia arriba. Esta línea de arriba de todo es la <em>última</em> que se ejecuta, no la primera.</p>' +
          '<p>El <code>actual time=410.417..422.139</code> tiene dos números: cuándo este nodo entregó su <strong>primera</strong> fila y cuándo terminó. Para un <code>count</code> son casi iguales, porque no puede devolver nada hasta contar todo.</p>' },
        1: { tone: null, tour: 6, html:
          '<p><code>shared hit=13968 read=1261</code>: leyó 13.968 bloques que ya estaban en memoria y 1.261 que tuvo que ir a buscar al sistema de archivos.</p>' +
          '<p>Un bloque son 8 KB, así que esto tocó unos <strong>119 MB</strong> para contestar un <code>count</code> que devuelve un número. Esa es la señal de desperdicio, y en Postgres 18 <code>BUFFERS</code> ya viene activado por defecto con <code>ANALYZE</code> justamente por esto.</p>' },
        2: { tone: null, html:
          '<p><code>Gather</code> es el nodo que junta el trabajo de los workers paralelos. Aparece siempre que Postgres decide paralelizar.</p>' +
          '<p>Que haya paralelismo no es una buena noticia acá: significa que había <strong>tanto para escanear</strong> que valió la pena repartirlo entre tres procesos.</p>' },
        6: { tone: 'bad', tour: 1, html:
          '<p><span class="verdict-bad">Acá está el problema.</span> <code>Parallel Seq Scan</code> quiere decir que se leyó la tabla <strong>entera</strong>, las 2.000.000 de filas, sin usar ningún índice.</p>' +
          '<p>Fijate el <code>actual time=0.845..402.598</code>: este solo nodo se comió los 402 ms de los 422 totales. <strong>El nodo más profundo y más lento es casi siempre el culpable.</strong></p>' },
        7: { tone: 'bad', tour: 2, html:
          '<p>Dice <code>Filter</code>, y ahí está la causa raíz. <strong><code>Filter</code> significa "leí la fila y después decidí si servía"</strong>. Lo que querés ver es <code>Index Cond</code>, que significa "el índice me dio directamente las filas que servían".</p>' +
          '<p>¿Por qué no usó el índice si <code>created_at</code> tiene uno? Porque la columna está <strong>envuelta en una función</strong>. El índice guarda valores de <code>created_at</code>, no valores de <code>date_trunc(created_at)</code>, así que no le sirve. A eso se le dice un predicado <strong>no sargable</strong>.</p>' },
        8: { tone: 'bad', tour: 3, html:
          '<p><code>Rows Removed by Filter: 664839</code> por worker, o sea casi <strong>2 millones de filas leídas y tiradas a la basura</strong> para quedarse con 5.482.</p>' +
          '<p>Esta línea es la que más rápido te dice que algo está mal. La regla: si <em>rows removed</em> es mucho más grande que <em>rows</em>, estás leyendo de más. Relación acá: <strong>364 filas leídas por cada una que servía</strong>.</p>' },
        10: { tone: 'bad', tour: 4, html:
          '<p><code>Execution Time</code> es el tiempo real de ejecutar. <code>Planning Time</code> es lo que tardó en <em>decidir</em> el plan.</p>' +
          '<p>Vale mirarlos juntos: si el planning se parece al execution, el problema no es la query sino que la estás planificando de nuevo cada vez, y ahí lo que corresponde es un prepared statement.</p>' }
      }
    },

    /* ------------------------------------------------------------------ */
    'sargable-bien': {
      title: 'La misma pregunta, reescrita como rango',
      sub: 'SELECT count(*) FROM orders WHERE created_at >= … AND created_at < …',
      verdict: { text: '1,5 ms', tone: 'good' },
      lines: [
        'Aggregate  (cost=207.56..207.57 rows=1 width=8) (actual time=1.436..1.439 rows=1 loops=1)',
        '  Buffers: shared hit=6 read=17',
        '  ->  Index Only Scan using orders_created_at_idx on orders  (cost=0.44..193.88 rows=5472 width=0) (actual time=0.037..1.018 rows=5482 loops=1)',
        '        Index Cond: ((created_at >= date_trunc(\'day\'::text, (now() - \'5 days\'::interval))) AND (created_at < date_trunc(\'day\'::text, (now() - \'4 days\'::interval))))',
        '        Heap Fetches: 4',
        'Planning Time: 1.398 ms',
        'Execution Time: 1.511 ms'
      ],
      notes: {
        0: { tone: 'good', tour: 4, html:
          '<p>Desapareció el <code>Gather</code> y desaparecieron los workers. <strong>Cuando el plan es bueno, no hace falta paralelizar</strong>: no hay nada masivo que repartir.</p>' +
          '<p>Menos nodos en el plan suele ser mejor plan.</p>' },
        1: { tone: 'good', tour: 3, html:
          '<p><code>shared hit=6 read=17</code>: <strong>23 bloques</strong> contra los 15.229 del plan anterior. Unos 184 KB contra 119 MB.</p>' +
          '<p>Este es el número que de verdad importa, más que los milisegundos: los milisegundos dependen de si el dato estaba en cache, los bloques leídos no mienten.</p>' },
        2: { tone: 'good', tour: 1, html:
          '<p><code>Index Only Scan</code> es el mejor nodo que podés ver. Significa que contestó <strong>usando solamente el índice</strong>, sin ir a buscar las filas a la tabla.</p>' +
          '<p>Se puede porque la query solo necesita <code>created_at</code>, que está en el índice. Si hubiera un <code>SELECT *</code>, tendría que ir a la tabla por cada fila y sería un <code>Index Scan</code> común. <strong>Ese es uno de los motivos concretos para no escribir <code>SELECT *</code>.</strong></p>' },
        3: { tone: 'good', tour: 2, html:
          '<p>Acá dice <code>Index Cond</code> y no <code>Filter</code>. Esa palabra es la diferencia entre 422 ms y 1,5 ms.</p>' +
          '<p><strong>El resultado es el mismo</strong> que el de la query anterior: 5.482 filas. Cambió solo cómo está escrita la condición. Reescribir <code>date_trunc(col) = X</code> como <code>col >= X AND col < X+1</code> es la transformación que más veces salva una query lenta.</p>' },
        4: { tone: null, tour: 5, html:
          '<p><code>Heap Fetches: 4</code>: de 5.482 filas, solo 4 obligaron a ir a la tabla. Pasa cuando hay filas modificadas hace poco que el <em>visibility map</em> todavía no marcó como visibles para todos.</p>' +
          '<p>Si vieras <code>Heap Fetches</code> alto en un <code>Index Only Scan</code>, el <em>only</em> es mentira y lo que falta es un <code>VACUUM</code>.</p>' }
      }
    },

    /* ------------------------------------------------------------------ */
    'correlacion': {
      title: 'Cuando el planner estima mal',
      sub: 'JOIN de orders con customers, filtrando por country y city',
      verdict: { text: 'estimó 3,3x menos', tone: 'bad' },
      lines: [
        'Gather  (cost=4028.98..31766.67 rows=15436 width=18) (actual time=19.681..185.109 rows=50798 loops=1)',
        '  Workers Planned: 2',
        '  ->  Parallel Hash Join  (cost=3028.98..29223.07 rows=6432 width=18) (actual time=16.513..168.890 rows=16933 loops=3)',
        '        Hash Cond: (o.customer_id = c.id)',
        '        ->  Parallel Seq Scan on orders o  (cost=0.00..25645.67 rows=208917 width=22) (actual time=0.052..103.109 rows=167118 loops=3)',
        '              Filter: (status = \'refunded\'::text)',
        '              Rows Removed by Filter: 499548',
        '        ->  Parallel Hash  (cost=2983.71..2983.71 rows=3622 width=4) (actual time=15.927..15.927 rows=6773 loops=3)',
        '              Buckets: 32768 (originally 8192)  Batches: 1  Memory Usage: 1312kB',
        '              ->  Parallel Seq Scan on customers c  (cost=0.00..2983.71 rows=3622 width=4) (actual time=0.015..8.495 rows=6773 loops=3)',
        '                    Filter: ((country = \'AR\'::text) AND (city = \'Buenos Aires\'::text))',
        'Execution Time: 188.119 ms'
      ],
      notes: {
        0: { tone: 'bad', tour: 1, html:
          '<p><strong>Lo primero que hay que mirar en cualquier plan no es el tiempo, es esta comparación:</strong> <code>rows=15436</code> (lo que el planner creyó) contra <code>rows=50798</code> (lo que salió de verdad).</p>' +
          '<p>Se equivocó por <strong>3,3 veces</strong>. Y un planner que estima mal elige mal: con 15 mil filas puede convenir una estrategia y con 50 mil otra completamente distinta.</p>' },
        9: { tone: 'bad', tour: 2, html:
          '<p>Acá nace el error, en el nodo más profundo: estimó <code>rows=3622</code> y salieron <code>rows=6773</code>. Todo lo que está más arriba en el plan hereda esta equivocación y la amplifica.</p>' +
          '<p><strong>Los errores de estimación se propagan hacia arriba.</strong> Por eso se busca el nodo <em>más profundo</em> donde estimado y real se separan, no el de más arriba.</p>' },
        10: { tone: 'bad', tour: 3, html:
          '<p>Y acá está el <em>porqué</em>. Dos condiciones sobre la misma tabla: <code>country = \'AR\'</code> y <code>city = \'Buenos Aires\'</code>.</p>' +
          '<p>Postgres, por defecto, <strong>asume que las columnas son independientes</strong>: multiplica las selectividades. Cree que la probabilidad de estar en Argentina y la de estar en Buenos Aires son datos que se multiplican. Pero <strong>toda ciudad de Buenos Aires está en Argentina</strong>: el filtro de país no descarta ni una fila más.</p>' +
          '<p>Es el caso de manual de columnas correlacionadas, y aparece constantemente en la vida real: país y ciudad, marca y modelo, categoría y subcategoría.</p>' },
        4: { tone: 'warn', tour: 4, html:
          '<p>Notá <code>loops=3</code>: tres procesos escaneando en paralelo. El <code>rows=167118</code> es <strong>por worker</strong>, no el total.</p>' +
          '<p>Para el total, se multiplica: 167.118 × 3 ≈ 500.000 filas con <code>status = \'refunded\'</code>. <strong>Cada vez que veas <code>loops</code> distinto de 1, hay que multiplicar</strong>, tanto las filas como el tiempo.</p>' },
        6: { tone: null, tour: 5, html:
          '<p>Tiró 499.548 filas por worker, casi 1,5 millones en total, para quedarse con medio millón.</p>' +
          '<p>Un filtro que descarta el 75% de la tabla no se arregla con un índice: leer el 25% de una tabla por índice suele ser más caro que leerla entera de corrido. <strong>Un <code>Seq Scan</code> no siempre es un error.</strong> Acá está bien elegido.</p>' },
        8: { tone: null, tour: 6, html:
          '<p><code>Batches: 1</code> quiere decir que la tabla hash entró completa en memoria (1.312 kB). Eso es lo que querés ver.</p>' +
          '<p>Si dijera <code>Batches: 8</code>, significaría que no entró en <code>work_mem</code> y tuvo que ir a disco por partes. Ese es el momento de subir <code>work_mem</code>, y es una de las causas más comunes de una query que anda bien en desarrollo y mal en producción.</p>' },
        11: { tone: null, tour: 7, html:
          '<p>El arreglo de este plan no es tocar la query ni agregar un índice, es <strong>contarle a Postgres que las columnas están correlacionadas</strong>:</p>' +
          '<p><code>CREATE STATISTICS cust_geo (dependencies, ndistinct)<br>ON country, city FROM customers;</code><br><code>ANALYZE customers;</code></p>' +
          '<p>Medido después de eso: la estimación del nodo de arriba pasó de <strong>15.436 a 51.293</strong>, contra 50.798 reales. De 3,3x de error a menos del 1%.</p>' }
      }
    },

    /* ------------------------------------------------------------------ */
    'nested-loop': {
      title: 'El nodo que parece rápido y no lo es',
      sub: 'Nested Loop: por qué hay que multiplicar por loops',
      verdict: { text: 'leer con cuidado', tone: 'bad' },
      lines: [
        'Gather  (cost=1004.51..4479.44 rows=170 width=17) (actual time=2.420..22.587 rows=93 loops=1)',
        '  ->  Nested Loop  (cost=4.51..3462.44 rows=100 width=17) (actual time=2.269..11.894 rows=46 loops=2)',
        '        ->  Parallel Seq Scan on customers c  (cost=0.00..2983.71 rows=10 width=11) (actual time=2.138..11.123 rows=4 loops=2)',
        '              Filter: ((city = \'Rosario\'::text) AND (signed_up = \'2021-06-15\'::date))',
        '              Rows Removed by Filter: 99996',
        '        ->  Bitmap Heap Scan on orders o  (cost=4.51..47.76 rows=11 width=14) (actual time=0.072..0.150 rows=10 loops=9)',
        '              Recheck Cond: (c.id = customer_id)',
        '              Heap Blocks: exact=53',
        '              ->  Bitmap Index Scan on orders_customer_id_idx  (cost=0.00..4.51 rows=11 width=0) (actual time=0.056..0.057 rows=10 loops=9)',
        '                    Index Cond: (customer_id = c.id)',
        'Execution Time: 22.788 ms'
      ],
      notes: {
        1: { tone: null, tour: 1, html:
          '<p><code>Nested Loop</code> es "por cada fila de arriba, buscá las que hagan match abajo". Es un <code>for</code> anidado.</p>' +
          '<p>Es <strong>excelente cuando el lado de afuera tiene pocas filas</strong> y el de adentro tiene índice. Es catastrófico cuando el lado de afuera tiene muchas más filas de las que el planner creyó, porque el costo se multiplica.</p>' },
        5: { tone: 'bad', tour: 2, html:
          '<p><strong>Acá está la trampa de lectura más común de todas.</strong> Dice <code>actual time=0.072..0.150</code>. Parece nada, 0,15 ms.</p>' +
          '<p>Pero mirá el final: <code>loops=9</code>. <strong>El tiempo mostrado es el promedio de UNA ejecución, no el total.</strong> El tiempo real de este nodo es 0,150 × 9 = 1,35 ms.</p>' +
          '<p>Con <code>loops=50000</code> ese "0,15 ms" son 7,5 segundos, y es exactamente así como un plan con un nodo aparentemente rapidísimo termina siendo el cuello de botella. La documentación oficial lo dice explícito: <em>multiply by the loops value to get the total time actually spent in the node</em>.</p>' },
        2: { tone: 'warn', tour: 3, html:
          '<p>Lo mismo con las filas: <code>rows=4 loops=2</code> son 8 filas en total, no 4.</p>' +
          '<p>Y notá que estimó <code>rows=10</code> contra 4 reales, otra vez por la correlación entre <code>city</code> y <code>signed_up</code>.</p>' },
        4: { tone: 'warn', tour: 4, html:
          '<p>Leyó 100.000 filas para quedarse con 4. Un índice sobre <code>(city, signed_up)</code> convertiría este <code>Seq Scan</code> de 11 ms en un <code>Index Scan</code> de microsegundos.</p>' +
          '<p>Este sí es un caso donde el índice corresponde, al revés del plan anterior: acá el filtro es <strong>muy selectivo</strong> (4 de 200.000). La regla práctica: el índice conviene cuando el filtro deja pasar menos del 5% o 10% de la tabla.</p>' +
          '<p><strong>Ojo con esa regla</strong>, porque predice menos de lo que parece. Midiendo el caso del 5% sobre esta misma tabla, el plan con índice tocó <strong>16.802 de los 16.850 bloques</strong>, o sea la tabla entera, y aun así ganó cuatro veces. No ganó por leer menos disco: ganó por procesar diez veces menos filas. La regla sirve como guía de cuándo probar un índice, no como promesa de que vas a leer menos. El detalle medido está en la <a href="../lessons/0301-indices-estructura-y-costo.html">lección 0301</a>.</p>' },
        8: { tone: null, tour: 5, html:
          '<p><code>Bitmap Index Scan</code> seguido de <code>Bitmap Heap Scan</code> es el término medio entre el <code>Index Scan</code> y el <code>Seq Scan</code>.</p>' +
          '<p>Postgres arma primero un mapa de bits con los bloques que le interesan, y después los lee <strong>en orden físico</strong> en vez de saltar por todo el disco. Lo elige cuando hay bastantes filas que traer y saltar una por una saldría más caro.</p>' }
      }
    }
  };

  /* --- Render ------------------------------------------------------------- */

  function mount(root) {
    var key = root.getAttribute('data-pex');
    var plan = PLANS[key];
    if (!plan) return;

    var sel = null;

    var tourOrder = Object.keys(plan.notes)
      .filter(function (k) { return plan.notes[k].tour; })
      .sort(function (a, b) { return plan.notes[a].tour - plan.notes[b].tour; })
      .map(Number);
    var tourPos = -1;

    var head = document.createElement('div');
    head.className = 'pex-head';
    head.innerHTML =
      '<p class="pex-title">' + plan.title + '</p>' +
      '<p class="pex-sub">' + esc(plan.sub) + '</p>' +
      '<span class="pex-verdict ' + plan.verdict.tone + '">' + plan.verdict.text + '</span>';

    var planEl = document.createElement('div');
    planEl.className = 'pex-plan';

    plan.lines.forEach(function (text, i) {
      var note = plan.notes[i];
      var el = document.createElement(note ? 'button' : 'span');
      el.className = 'pex-line' + (note ? ' has-note' : '') +
                     (note && note.tone ? ' tone-' + note.tone : '');
      el.textContent = text;
      if (note) {
        el.type = 'button';
        el.addEventListener('click', function () { select(i); });
      }
      planEl.appendChild(el);
    });

    var noteEl = document.createElement('div');
    noteEl.className = 'pex-note';
    noteEl.innerHTML = '<span class="pex-note-kicker">Explicación</span>' +
      '<p>Hacé clic en cualquier línea marcada con un punto, o seguí el recorrido guiado.</p>';

    var controls = document.createElement('div');
    controls.className = 'pex-controls';
    var bPrev = mkBtn('Anterior');
    var bNext = mkBtn('Recorrido guiado', 'primary');
    var count = document.createElement('span');
    count.className = 'pex-count';
    count.textContent = tourOrder.length + ' puntos marcados';
    controls.appendChild(bPrev);
    controls.appendChild(bNext);
    controls.appendChild(count);

    root.appendChild(head);
    root.appendChild(planEl);
    root.appendChild(noteEl);
    root.appendChild(controls);

    bPrev.disabled = true;

    function mkBtn(t, c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pex-btn' + (c ? ' ' + c : '');
      b.textContent = t;
      return b;
    }

    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function select(i) {
      sel = i;
      Array.prototype.forEach.call(planEl.children, function (el, j) {
        el.classList.toggle('is-sel', j === i);
      });
      noteEl.innerHTML = '<span class="pex-note-kicker">Línea ' + (i + 1) + '</span>' +
                         plan.notes[i].html;
      var p = tourOrder.indexOf(i);
      if (p !== -1) tourPos = p;
      bPrev.disabled = tourPos <= 0;
      bNext.textContent = tourPos >= tourOrder.length - 1 ? 'Volver al inicio' : 'Siguiente';
      count.textContent = (tourPos >= 0 ? (tourPos + 1) + ' de ' + tourOrder.length
                                        : tourOrder.length + ' puntos marcados');
    }

    bNext.addEventListener('click', function () {
      if (tourPos >= tourOrder.length - 1) { tourPos = -1; }
      tourPos++;
      select(tourOrder[tourPos]);
    });
    bPrev.addEventListener('click', function () {
      if (tourPos > 0) { tourPos--; select(tourOrder[tourPos]); }
    });
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pex]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.PlanExplorer = { plans: PLANS };
})();
