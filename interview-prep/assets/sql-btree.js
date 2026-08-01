/* ============================================================================
   sql-btree.js · cómo recorre PostgreSQL un índice B-tree, según qué le pidas.

   Uso:
     <div class="sqlbt" data-sqlbt="orders-created-at"></div>

   Los cuatro escenarios muestran el mismo índice y cambian solo el predicado,
   que es lo que decide cuántas páginas se leen. Los números de fondo son
   medidos en esta máquina con pageinspect sobre PostgreSQL 16.13:

     SELECT * FROM bt_metap('orders_created_at_idx');
       -> level = 2, o sea raíz + una capa interna + hojas = 3 niveles
     Recorriendo bt_page_stats por todas las páginas del índice:
       nivel 2 (raíz):     1 página,     20 entradas
       nivel 1 (internas): 20 páginas,  274 entradas por página
       nivel 0 (hojas):    5.465 páginas, 367 entradas por página
     pg_relation_size -> 43 MB = 5.487 páginas de 8 KB, sobre 2.000.000 de filas.
     La tabla orders son 132 MB = 16.850 páginas.
   ========================================================================= */

(function () {
  'use strict';

  var SETS = {

    'orders-created-at': {
      title: 'Índice B-tree sobre orders (created_at) · 2.000.000 de filas',
      scenarios: [
        {
          name: 'Igualdad',
          query: 'WHERE created_at = <b>\'2026-07-26 04:00\'</b>',
          root: 'hit', inner: 2, leaves: [1], leafTone: 'hit', heap: 1,
          pages: '3 páginas del índice + 1 de la tabla',
          tone: 'good',
          html: '<p>Baja por el árbol una vez: raíz, página interna, hoja. Tres lecturas ' +
                'para elegir entre dos millones de filas, y una cuarta para ir a buscar la ' +
                'fila a la tabla.</p>' +
                '<p>Ese <span class="sqlbt-count">3</span> es la altura real del índice, ' +
                'medida con <code>bt_metap</code>. No crece casi nunca: con 367 entradas por ' +
                'página, tres niveles ya te dan del orden de cincuenta millones de filas.</p>'
        },
        {
          name: 'Rango',
          query: 'WHERE created_at &gt;= <b>\'2026-07-26\'</b> AND created_at &lt; <b>\'2026-07-27\'</b>',
          root: 'hit', inner: 2, leaves: [1, 2, 3, 4, 5, 6, 7, 8], leafTone: 'read', heap: 6,
          pages: '3 páginas para encontrar el inicio, después de largo por las hojas',
          tone: 'good',
          html: '<p>Baja una sola vez hasta la primera hoja que sirve, y de ahí camina de ' +
                'costado. Las hojas están enlazadas entre sí, así que no vuelve a subir.</p>' +
                '<p>Por eso un índice ordenado sirve para igualdad, para rangos, para ' +
                '<code>LIKE \'algo%\'</code> y para evitar un <code>ORDER BY</code>: es la ' +
                'misma estructura contestando cuatro preguntas distintas.</p>'
        },
        {
          name: 'Función encima',
          query: 'WHERE <b>date_trunc(\'day\', created_at)</b> = \'2026-07-26\'',
          root: 'skip', inner: -1, leaves: [], leafTone: 'read', heap: 'all',
          pages: 'ninguna: se lee la tabla entera',
          tone: 'bad',
          html: '<p>El índice guarda valores de <code>created_at</code>. La pregunta es sobre ' +
                '<code>date_trunc(created_at)</code>, que es otro valor, y de ese no hay orden ' +
                'guardado en ningún lado. El árbol queda inservible y hay que calcular la ' +
                'función fila por fila.</p>' +
                '<p>Medido en la <a href="0003-leer-explain-analyze.html#planes">' +
                'lección 03</a>: <span class="sqlbt-count">422 ms</span> contra ' +
                '<span class="sqlbt-count">1,5 ms</span> por el mismo resultado.</p>'
        },
        {
          name: 'Orden descendente',
          query: 'ORDER BY created_at <b>DESC</b> LIMIT 20',
          root: 'hit', inner: 2, leaves: [8, 7], leafTone: 'hit', heap: 2,
          pages: '3 páginas y para',
          tone: 'good',
          html: '<p>Un B-tree se puede recorrer para los dos lados, así que un índice ' +
                'ascendente sirve igual para un <code>ORDER BY … DESC</code>. Entra por el ' +
                'extremo, lee veinte entradas y corta.</p>' +
                '<p>El <code>DESC</code> explícito en la definición del índice recién importa ' +
                'cuando hay <strong>varias</strong> columnas con direcciones mezcladas, tipo ' +
                '<code>ORDER BY a ASC, b DESC</code>. Ahí sí hace falta que el índice tenga ' +
                'esa combinación exacta.</p>'
        }
      ]
    }
  };

  function mount(root) {
    var set = SETS[root.getAttribute('data-sqlbt')];
    if (!set) return;

    var head = document.createElement('div');
    head.className = 'sqlbt-head';
    head.textContent = set.title;

    var tabs = document.createElement('div');
    tabs.className = 'sqlbt-scenarios';

    var query = document.createElement('p');
    query.className = 'sqlbt-query';

    var tree = document.createElement('div');
    tree.className = 'sqlbt-tree';

    var verdict = document.createElement('div');
    verdict.className = 'sqlbt-verdict';

    root.appendChild(head);
    root.appendChild(tabs);
    root.appendChild(query);
    root.appendChild(tree);
    root.appendChild(verdict);

    var btns = set.scenarios.map(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sqlbt-scn';
      b.textContent = s.name;
      b.addEventListener('click', function () { show(i); });
      tabs.appendChild(b);
      return b;
    });

    function node(label, sub, cls) {
      var d = document.createElement('div');
      d.className = 'sqlbt-node' + (cls ? ' ' + cls : '');
      d.innerHTML = label + (sub ? '<small>' + sub + '</small>' : '');
      return d;
    }

    function level(labelHtml, nodesEl) {
      var row = document.createElement('div');
      row.className = 'sqlbt-level';
      var l = document.createElement('div');
      l.className = 'sqlbt-lvl-label';
      l.innerHTML = labelHtml;
      row.appendChild(l);
      row.appendChild(nodesEl);
      return row;
    }

    function show(i) {
      var s = set.scenarios[i];
      btns.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
      query.innerHTML = 'SELECT … FROM orders<br>' + s.query;
      tree.innerHTML = '';

      /* nivel 2: la raíz, una sola página */
      var r = document.createElement('div');
      r.className = 'sqlbt-nodes';
      r.appendChild(node('raíz', '20 claves', s.root === 'skip' ? 'is-skip' : 'is-path'));
      tree.appendChild(level('Nivel 2<br>1 página', r));

      /* nivel 1: páginas internas */
      var inner = document.createElement('div');
      inner.className = 'sqlbt-nodes';
      for (var k = 0; k < 6; k++) {
        var cls = s.inner === k ? 'is-path' : 'is-skip';
        inner.appendChild(node('int ' + (k + 1), null, cls));
      }
      inner.appendChild(node('…', '20 en total', 'is-skip'));
      tree.appendChild(level('Nivel 1<br>20 páginas<br>274 claves c/u', inner));

      /* nivel 0: hojas */
      var leaves = document.createElement('div');
      leaves.className = 'sqlbt-nodes';
      for (var j = 1; j <= 8; j++) {
        var on = s.leaves.indexOf(j) !== -1;
        leaves.appendChild(node('hoja ' + j, '367 claves',
          on ? (s.leafTone === 'hit' ? 'is-hit' : 'is-read') : 'is-skip'));
      }
      leaves.appendChild(node('…', '5.457 más', 'is-skip'));
      tree.appendChild(level('Nivel 0<br>5.465 hojas', leaves));

      /* la tabla */
      var heap = document.createElement('div');
      heap.className = 'sqlbt-nodes sqlbt-heap';
      if (s.heap === 'all') {
        heap.appendChild(node('las 16.850 páginas de la tabla', 'Seq Scan', 'is-read'));
      } else {
        for (var h = 0; h < s.heap; h++) {
          heap.appendChild(node('bloque', '8 KB', 'is-hit'));
        }
        heap.appendChild(node('…', '16.850 en total', 'is-skip'));
      }
      tree.appendChild(level('Tabla<br>16.850 págs.', heap));

      verdict.className = 'sqlbt-verdict ' + (s.tone || '');
      verdict.innerHTML = '<p><strong>' + s.pages + '.</strong></p>' + s.html;
    }

    show(0);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sqlbt]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
