/* ============================================================================
   sql-plans.js · planes reales de join para el visor de assets/plan-explorer.js.

   Se carga DESPUÉS de plan-explorer.js y le agrega entradas a su diccionario,
   sin tocar ese archivo (lo comparten ocho sesiones). El visor monta en
   DOMContentLoaded, así que este script llega a tiempo.

     <script src="../assets/plan-explorer.js"></script>
     <script src="../assets/sql-plans.js"></script>

   TODOS los planes de acá son salida real de PostgreSQL 16.13, capturada el
   2026-07-31 sobre:
     orders       2.000.000 filas, 132 MB, 16.850 páginas
     customers      200.000 filas,  18 MB
     order_items  1.000.000 filas
   work_mem = 4MB (default), shared_buffers = 128MB, random_page_cost = 4.
   Nada está retocado ni acortado.
   ========================================================================= */

(function () {
  'use strict';

  if (!window.PlanExplorer || !window.PlanExplorer.plans) return;

  var P = window.PlanExplorer.plans;

  /* ---------------------------------------------------------------------- */
  P['join-hash'] = {
    title: 'Hash join: el caballo de batalla',
    sub: 'Los 99.850 pedidos devueltos, con el nombre de su cliente',
    verdict: { text: '198 ms', tone: null },
    lines: [
      'Hash Join  (cost=9110.00..29678.80 rows=102267 width=20) (actual time=71.596..194.433 rows=99850 loops=1)',
      '  Hash Cond: (o.customer_id = c.id)',
      '  Buffers: shared hit=4457 read=14730, temp read=757 written=757',
      '  ->  Bitmap Heap Scan on orders o  (cost=1141.00..19269.33 rows=102267 width=14) (actual time=5.369..72.869 rows=99850 loops=1)',
      '        Recheck Cond: (status = \'refunded\'::text)',
      '        Heap Blocks: exact=16802',
      '        ->  Bitmap Index Scan on ord_status  (cost=0.00..1115.43 rows=102267 width=0) (actual time=3.435..3.435 rows=99850 loops=1)',
      '              Index Cond: (status = \'refunded\'::text)',
      '  ->  Hash  (cost=4297.00..4297.00 rows=200000 width=22) (actual time=65.920..65.921 rows=200000 loops=1)',
      '        Buckets: 131072  Batches: 2  Memory Usage: 6497kB',
      '        Buffers: shared hit=2297, temp written=536',
      '        ->  Seq Scan on customers c  (cost=0.00..4297.00 rows=200000 width=22) (actual time=0.010..20.833 rows=200000 loops=1)',
      'Execution Time: 197.989 ms'
    ],
    notes: {
      0: { tone: null, tour: 1, html:
        '<p>Un <code>Hash Join</code> tiene dos hijos y no son intercambiables. El de más ' +
        'abajo es el lado que se <strong>construye</strong>: entra entero en una tabla hash en ' +
        'memoria. El de arriba es el que se <strong>sondea</strong>: pasa de a una fila y ' +
        'consulta la tabla hash.</p>' +
        '<p>Postgres elige como lado construido el que estima más chico. Acá eligió <code>customers</code>: 200.000 filas contra 99.850. Curioso, porque parece más grande. Estima por <strong>bytes</strong>, no por filas, y sobre todo por el costo total de cada rama.</p>' },
      8: { tone: null, tour: 2, html:
        '<p>Este nodo <code>Hash</code> es la construcción de la tabla. Se comió 65,9 ms de los 198 totales, o sea un tercio del tiempo, <strong>antes de emparejar una sola fila</strong>.</p>' +
        '<p>Esa es la característica que define al hash join: es <em>blocking</em>. No puede devolver la primera fila hasta terminar de construir. Si tu query tiene un <code>LIMIT 10</code>, pagás la construcción entera igual.</p>' },
      9: { tone: 'bad', tour: 3, html:
        '<p><code>Batches: 2</code>. Ahí está el problema y no lo puse a propósito: apareció solo, con el <code>work_mem</code> por defecto de 4 MB.</p>' +
        '<p>La tabla hash de los 200.000 clientes necesita unos 13 MB. Como no entra, Postgres la parte en dos tandas y manda la mitad a archivos temporales. Cualquier número mayor que 1 acá significa <strong>hash join yendo a disco</strong>.</p>' +
        '<p>Subiendo <code>work_mem</code> a 64 MB se fue a <code>Batches: 1  Memory Usage: 12986kB</code> y el tiempo bajó de 198 a 131 ms. Un 34% por una variable de sesión.</p>' },
      2: { tone: 'warn', tour: 4, html:
        '<p><code>temp read=757 written=757</code> es la confirmación de lo anterior: 757 bloques escritos a disco temporal y vueltos a leer. Son unos 6 MB de ida y vuelta que no deberían existir.</p>' +
        '<p>Buscá siempre la palabra <code>temp</code> en un plan. Cuando aparece, algo no entró en memoria: un hash, un sort, una materialización.</p>' },
      5: { tone: 'warn', tour: 5, html:
        '<p><code>Heap Blocks: exact=16802</code> sobre una tabla que tiene 16.850 páginas en total. El filtro deja pasar el 5% de las filas y <strong>igual toca prácticamente toda la tabla</strong>, porque esas filas están desparramadas.</p>' +
        '<p>Es el mismo hallazgo de la <a href="0301-indices-estructura-y-costo.html#selectividad">lección 0301</a>: la regla del 5% predice cuántas filas vas a procesar, no cuánto disco vas a tocar.</p>' },
      12: { tone: null, tour: 6, html:
        '<p>198 ms. Guardate el número, porque en el plan que sigue vas a ver el mismo resultado en 106 ms con el algoritmo que todos los libros llaman el peligroso.</p>' }
    }
  };

  /* ---------------------------------------------------------------------- */
  P['join-nested-forzado'] = {
    title: 'El mismo resultado con nested loop forzado',
    sub: 'SET enable_hashjoin = off; SET enable_mergejoin = off;',
    verdict: { text: '106 ms', tone: 'good' },
    lines: [
      'Gather  (cost=2141.42..53139.29 rows=102267 width=20) (actual time=6.505..103.098 rows=99850 loops=1)',
      '  Workers Planned: 2',
      '  Buffers: shared hit=399402 read=16890 written=2',
      '  ->  Nested Loop  (cost=1141.42..41912.59 rows=42611 width=20) (actual time=4.402..93.385 rows=33283 loops=3)',
      '        ->  Parallel Bitmap Heap Scan on orders o  (cost=1141.00..18523.64 rows=42611 width=14) (actual time=4.352..31.397 rows=33283 loops=3)',
      '              Recheck Cond: (status = \'refunded\'::text)',
      '              Heap Blocks: exact=5408',
      '              ->  Bitmap Index Scan on ord_status  (cost=0.00..1115.43 rows=102267 width=0) (actual time=4.305..4.305 rows=99850 loops=1)',
      '        ->  Index Scan using customers_pkey on customers c  (cost=0.42..0.55 rows=1 width=22) (actual time=0.002..0.002 rows=1 loops=99850)',
      '              Index Cond: (id = o.customer_id)',
      '              Buffers: shared hit=399402',
      'Execution Time: 106.416 ms'
    ],
    notes: {
      8: { tone: 'warn', tour: 1, html:
        '<p><code>loops=99850</code>. Este nodo se ejecutó casi cien mil veces, una por cada pedido devuelto, y cada vez bajó por el índice de <code>customers</code>.</p>' +
        '<p>El <code>actual time=0.002..0.002</code> es <strong>por ejecución</strong>. Total real: 0,002 × 99.850, unos 200 ms de trabajo repartidos entre tres procesos.</p>' },
      10: { tone: 'bad', tour: 2, html:
        '<p><span class="verdict-bad">Este es el número que importa.</span> <code>399402</code> bloques leídos solo en este nodo, contra los 19.187 del plan de hash join. <strong>Veintiún veces más accesos a bloque.</strong></p>' +
        '<p>Y sin embargo el plan terminó más rápido. La explicación está en la palabra <code>hit</code>: son todos aciertos de cache. La tabla <code>customers</code> pesa 18 MB y el <code>shared_buffers</code> de esta máquina es 128 MB, así que entra entera y cada uno de esos 400.000 accesos es un puntero en RAM.</p>' },
      0: { tone: 'good', tour: 3, html:
        '<p>106 ms contra los 198 del hash join, con el mismo resultado exacto: 99.850 filas.</p>' +
        '<p>Forcé este plan esperando el desastre de manual, el nested loop que se muere cuando el lado externo crece. Salió al revés. Vale más dejarlo escrito que maquillarlo, porque enseña cuál es la pregunta que de verdad decide: <strong>¿el lado interno entra en memoria?</strong> Si <code>customers</code> fueran 50 GB, esos 400.000 accesos serían 400.000 lecturas aleatorias a disco y el plan tardaría minutos.</p>' },
      3: { tone: null, tour: 4, html:
        '<p>El planner estimó este plan en <code>cost=53139</code> contra <code>29678</code> del hash join, casi el doble de caro, y midiendo fue casi el doble de rápido.</p>' +
        '<p>El modelo de costos asume <code>random_page_cost = 4</code>, o sea que un acceso aleatorio cuesta cuatro veces uno secuencial. Eso era cierto con discos que giraban. En una máquina con SSD y todo cacheado es una penalización que ya no corresponde, y por eso el planner sobrestima los planes que hacen muchos accesos puntuales.</p>' },
      6: { tone: null, tour: 5, html:
        '<p><code>Heap Blocks: exact=5408</code> por worker, contra los 16.802 del plan anterior en un solo proceso. Es el mismo trabajo repartido entre tres.</p>' +
        '<p>Cada vez que veas <code>Gather</code> y <code>loops=3</code>, los números de abajo son por worker y hay que multiplicar.</p>' }
    }
  };

  /* ---------------------------------------------------------------------- */
  P['join-merge'] = {
    title: 'Merge join: dos listas ordenadas que se caminan juntas',
    sub: 'orders con order_items, ambos lados ya ordenados por su primary key',
    verdict: { text: '138 ms', tone: null },
    lines: [
      'Finalize Aggregate  (cost=45212.91..45212.92 rows=1 width=16) (actual time=131.243..137.866 rows=1 loops=1)',
      '  Buffers: shared hit=17324',
      '  ->  Gather  (cost=45212.69..45212.90 rows=2 width=16) (actual time=131.125..137.858 rows=3 loops=1)',
      '        Workers Planned: 2',
      '        ->  Partial Aggregate  (cost=44212.69..44212.70 rows=1 width=16) (actual time=128.439..128.440 rows=1 loops=3)',
      '              ->  Merge Join  (cost=8.03..43789.96 rows=84545 width=4) (actual time=0.390..113.841 rows=333333 loops=3)',
      '                    Merge Cond: (i.order_id = o.id)',
      '                    ->  Parallel Index Scan using order_items_pkey on order_items i  (cost=0.42..39351.40 rows=416667 width=12) (actual time=0.014..36.989 rows=333333 loops=3)',
      '                    ->  Index Only Scan using orders_pkey on orders o  (cost=0.43..11558.21 rows=405816 width=8) (actual time=0.029..27.877 rows=399920 loops=3)',
      '                          Index Cond: (id < 400000)',
      '                          Heap Fetches: 0',
      'Execution Time: 138.005 ms'
    ],
    notes: {
      5: { tone: null, tour: 1, html:
        '<p><code>Merge Join</code> pide los dos lados <strong>ordenados por la clave del join</strong> y después los camina en paralelo, como cuando mergeás dos listas ordenadas.</p>' +
        '<p>Lo distintivo: no necesita memoria proporcional a los datos. Va leyendo. Por eso es el que aguanta joins que no entran en <code>work_mem</code> ni con la mejor voluntad.</p>' },
      7: { tone: 'good', tour: 2, html:
        '<p>Mirá que <strong>no hay ningún nodo <code>Sort</code></strong> en todo el plan. Los dos lados salen de índices, y un índice ya está ordenado.</p>' +
        '<p>Ese es el mejor caso del merge join. Cuando lo tenés que ver con desconfianza es cuando arriba de cada lado aparece un <code>Sort</code>: ahí estás pagando dos ordenamientos completos para poder mergear.</p>' },
      8: { tone: null, tour: 3, html:
        '<p><code>Index Only Scan</code> con <code>Heap Fetches: 0</code>: la primary key alcanza para contestar este lado sin tocar la tabla.</p>' +
        '<p>Notá <code>rows=399920</code> contra las 333.333 del otro lado. El merge lee de más en un lado y va descartando, porque camina las dos listas a la par.</p>' },
      0: { tone: 'warn', tour: 4, html:
        '<p>Este plan lo forcé con <code>SET enable_hashjoin = off</code>. Con la configuración normal, el planner elige un <code>Parallel Hash Join</code> para esta misma query.</p>' +
        '<p>Y lo incómodo es esto: medido en frío, el hash join ganaba (161 ms contra 221). Medido en caliente, tres corridas cada uno, quedaron 149 a 161 ms el hash contra 143 a 148 ms el merge. O sea, <strong>el plan que el planner descartó por costarle el doble termina empatando o ganando por poco</strong>. La conclusión no es "el planner se equivoca": es que a esta escala la diferencia entre un buen plan y otro buen plan es ruido, y el tiempo se gasta mejor buscando el plan <em>malo</em>.</p>' }
    }
  };

  /* ---------------------------------------------------------------------- */
  P['join-nested-chico'] = {
    title: 'Nested loop donde corresponde',
    sub: 'Los pedidos de los 5 clientes de Rosario que se registraron un día puntual',
    verdict: { text: '0,32 ms', tone: 'good' },
    lines: [
      'Nested Loop  (cost=9.03..448.92 rows=70 width=20) (actual time=0.048..0.241 rows=51 loops=1)',
      '  Buffers: shared hit=74',
      '  ->  Bitmap Heap Scan on customers c  (cost=4.49..31.44 rows=7 width=22) (actual time=0.032..0.055 rows=5 loops=1)',
      '        Recheck Cond: ((city = \'Rosario\'::text) AND (signed_up = \'2021-06-15\'::date))',
      '        ->  Bitmap Index Scan on cust_city_signed  (cost=0.00..4.49 rows=7 width=0) (actual time=0.023..0.024 rows=5 loops=1)',
      '              Index Cond: ((city = \'Rosario\'::text) AND (signed_up = \'2021-06-15\'::date))',
      '  ->  Bitmap Heap Scan on orders o  (cost=4.54..59.50 rows=14 width=14) (actual time=0.012..0.033 rows=10 loops=5)',
      '        Recheck Cond: (c.id = customer_id)',
      '        Heap Blocks: exact=51',
      '        ->  Bitmap Index Scan on ord_a  (cost=0.00..4.53 rows=14 width=0) (actual time=0.009..0.009 rows=10 loops=5)',
      '              Index Cond: (customer_id = c.id)',
      'Execution Time: 0.320 ms'
    ],
    notes: {
      2: { tone: 'good', tour: 1, html:
        '<p>El lado externo devolvió <strong>5 filas</strong>. Esa es la condición que hace bueno a un nested loop, y es la única que importa.</p>' +
        '<p>El planner estimó 7 y salieron 5. Con ese margen de error, cualquier algoritmo anda bien.</p>' },
      6: { tone: 'good', tour: 2, html:
        '<p><code>loops=5</code>: el lado interno se ejecutó cinco veces, una por cliente. Cinco descensos por un índice, a tres páginas cada uno.</p>' +
        '<p>Compará con el plan forzado de más arriba, donde el mismo tipo de nodo hizo <code>loops=99850</code>. Es el mismo algoritmo. La diferencia entera está en el número que tiene al lado.</p>' },
      0: { tone: 'good', tour: 3, html:
        '<p>74 bloques y 0,32 ms. Un hash join acá sería un disparate: construir una tabla hash de 200.000 clientes para emparejar 51 filas.</p>' +
        '<p>La regla mental: <strong>nested loop cuando el lado externo es chico y el interno tiene índice</strong>. Y el peligro no es el algoritmo, es que el planner se equivoque sobre cuán chico es el lado externo. Un nested loop con una subestimación de 100x arriba es la causa clásica de la query que andaba bien el mes pasado.</p>' }
    }
  };
})();
