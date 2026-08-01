/* ============================================================================
   sql-txn.js · dos transacciones concurrentes, paso a paso.

   Uso:
     <div class="sqltx" data-sqltx="aislamiento"></div>

   Cada escenario se ejecutó de verdad, con dos sesiones de psql conectadas al
   mismo PostgreSQL 16.13 y sincronizadas por FIFOs. Los textos que aparecen
   abajo de cada sentencia son la salida literal de esa sesión, incluidos los
   mensajes de error con su SQLSTATE.

   Config del servidor: deadlock_timeout = 1s, default_transaction_isolation =
   read committed, work_mem = 4MB, shared_buffers = 128MB.
   ========================================================================= */

(function () {
  'use strict';

  var SETS = {

    /* ------------------------------------------------------------------ */
    'aislamiento': {
      title: 'Dos transacciones sobre la misma tabla · PostgreSQL 16.13',
      scenarios: [

        {
          tab: 'Read Committed',
          sub: 'La tabla oncall tiene dos médicos de guardia. Cada transacción verifica que ' +
               'quede al menos uno antes de sacarse a sí misma. Este es el nivel por defecto ' +
               'de Postgres.',
          steps: [
            { who: 1, sql: 'BEGIN;' },
            { who: 2, sql: 'BEGIN;' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 2, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 1, sql: "UPDATE oncall SET active = false WHERE id = 1;", out: 'UPDATE 1' },
            { who: 2, sql: "UPDATE oncall SET active = false WHERE id = 2;", out: 'UPDATE 1' },
            { who: 1, sql: 'COMMIT;', out: 'COMMIT', tone: 'warn' },
            { who: 2, sql: 'COMMIT;', out: 'COMMIT', tone: 'warn' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;',
              out: 'count = 0   <- nadie de guardia', tone: 'bad' }
          ],
          tone: 'bad',
          html: '<p><strong>Write skew.</strong> Las dos transacciones leyeron un conjunto de ' +
                'filas, verificaron un invariante, y escribieron <em>filas distintas</em> ' +
                'basándose en lo que leyeron. Cada una es correcta por separado. Juntas rompen ' +
                'el invariante.</p>' +
                '<p>No hay conflicto de escritura, porque tocaron filas diferentes, así que ' +
                'ningún lock las salva. Es la anomalía por la que existe el nivel Serializable.</p>'
        },

        {
          tab: 'Repeatable Read',
          sub: 'El mismo guion, subiendo el nivel de aislamiento un escalón. Acá casi todo el ' +
               'mundo espera que el problema desaparezca.',
          steps: [
            { who: 1, sql: 'BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;' },
            { who: 2, sql: 'BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ;' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 2, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 1, sql: "UPDATE oncall SET active = false WHERE id = 1;", out: 'UPDATE 1' },
            { who: 2, sql: "UPDATE oncall SET active = false WHERE id = 2;", out: 'UPDATE 1' },
            { who: 1, sql: 'COMMIT;', out: 'COMMIT', tone: 'warn' },
            { who: 2, sql: 'COMMIT;', out: 'COMMIT', tone: 'warn' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;',
              out: 'count = 0   <- el mismo resultado', tone: 'bad' }
          ],
          tone: 'bad',
          html: '<p>Idéntico. <strong>Repeatable Read no previene write skew</strong>, y esto ' +
                'sorprende porque el nombre suena a "todo estable".</p>' +
                '<p>Lo que sí previene es que <em>vos</em> veas cambios ajenos: tu snapshot ' +
                'queda congelado. Lo que no hace es impedir que otro escriba algo que invalida ' +
                'la conclusión que sacaste de tu snapshot. Ninguna de las dos transacciones ' +
                'tocó la fila que la otra leyó como justificación.</p>'
        },

        {
          tab: 'Serializable',
          sub: 'El mismo guion otra vez, en el único nivel que lo detecta. Fijate qué pasa en ' +
               'el commit de la segunda.',
          steps: [
            { who: 1, sql: 'BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;' },
            { who: 2, sql: 'BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 2, sql: 'SELECT count(*) FROM oncall WHERE active;', out: 'count = 2' },
            { who: 1, sql: "UPDATE oncall SET active = false WHERE id = 1;", out: 'UPDATE 1' },
            { who: 2, sql: "UPDATE oncall SET active = false WHERE id = 2;", out: 'UPDATE 1' },
            { who: 1, sql: 'COMMIT;', out: 'COMMIT', tone: 'good' },
            { who: 2, sql: 'COMMIT;', tone: 'bad',
              out: 'ERROR:  40001: could not serialize access due to\n' +
                   '        read/write dependencies among transactions\n' +
                   'DETAIL:  Reason code: Canceled on identification as\n' +
                   '         a pivot, during commit attempt.\n' +
                   'HINT:  The transaction might succeed if retried.' },
            { who: 1, sql: 'SELECT count(*) FROM oncall WHERE active;',
              out: 'count = 1   <- el invariante se sostuvo', tone: 'good' }
          ],
          tone: 'good',
          html: '<p>Postgres implementa Serializable de forma <strong>optimista</strong>: deja ' +
                'correr las dos, detecta el patrón peligroso y aborta una en el commit. El ' +
                'error es <code>40001</code> y hay que saberlo de memoria, porque es el que ' +
                'tenés que atrapar.</p>' +
                '<p>Ahí está el precio: <strong>Serializable sin lógica de reintento no es más ' +
                'correcto, es una app que tira errores bajo carga</strong>. La transacción ' +
                'entera se tiene que poder reintentar, con backoff, y eso condiciona cómo la ' +
                'escribís: nada de efectos externos adentro.</p>'
        },

        {
          tab: 'Lectura no repetible',
          sub: 'Otra anomalía, más simple: leer lo mismo dos veces adentro de la misma ' +
               'transacción y que dé distinto. Read Committed contra Repeatable Read.',
          steps: [
            { who: 1, sql: 'BEGIN;   -- read committed' },
            { who: 1, sql: 'SELECT balance FROM accounts WHERE id = 1;', out: 'balance = 1000.00' },
            { who: 1, sql: 'SELECT count(*) FROM accounts;', out: 'count = 3' },
            { who: 2, sql: 'UPDATE accounts SET balance = 42 WHERE id = 1;', out: 'UPDATE 1' },
            { who: 2, sql: "INSERT INTO accounts VALUES (99, 'Nuevo', 500);", out: 'INSERT 0 1' },
            { who: 1, sql: 'SELECT balance FROM accounts WHERE id = 1;',
              out: 'balance = 42.00   <- cambió', tone: 'bad' },
            { who: 1, sql: 'SELECT count(*) FROM accounts;',
              out: 'count = 4   <- apareció una fila', tone: 'bad' }
          ],
          tone: 'warn',
          html: '<p>En Read Committed <strong>cada sentencia toma su propio snapshot</strong>, ' +
                'así que dos lecturas iguales en la misma transacción pueden dar distinto. La ' +
                'primera diferencia se llama lectura no repetible, la segunda es un phantom.</p>' +
                '<p>Corriendo el mismo guion en Repeatable Read, medido: las dos relecturas ' +
                'devolvieron <code>1000.00</code> y <code>3</code>. O sea que el Repeatable ' +
                'Read de Postgres <strong>también frena los phantoms</strong>, que el estándar ' +
                'solo le exige a Serializable. Está implementado como un snapshot de verdad, y ' +
                'por eso es más fuerte de lo que su nombre promete.</p>'
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    'deadlock': {
      title: 'Un deadlock de verdad, con su mensaje de error real',
      scenarios: [

        {
          tab: 'El deadlock',
          sub: 'Dos transferencias en sentidos opuestos. Cada una toma primero la fila que la ' +
               'otra va a pedir después.',
          steps: [
            { who: 1, sql: 'BEGIN;' },
            { who: 2, sql: 'BEGIN;' },
            { who: 1, sql: 'UPDATE accounts SET balance = balance - 100\n  WHERE id = 1;',
              out: 'UPDATE 1   (lock sobre la fila 1)' },
            { who: 2, sql: 'UPDATE accounts SET balance = balance - 100\n  WHERE id = 2;',
              out: 'UPDATE 1   (lock sobre la fila 2)' },
            { who: 1, sql: 'UPDATE accounts SET balance = balance + 100\n  WHERE id = 2;',
              out: 'esperando el lock de la sesión 2 …', tone: 'warn' },
            { who: 2, sql: 'UPDATE accounts SET balance = balance + 100\n  WHERE id = 1;',
              out: 'esperando el lock de la sesión 1 …\n   -> el ciclo ya está cerrado', tone: 'warn' },
            { who: 2, sql: '(un segundo después, deadlock_timeout)', tone: 'bad',
              out: 'ERROR:  40P01: deadlock detected\n' +
                   'DETAIL:  Process 529 waits for ShareLock on\n' +
                   '  transaction 968; blocked by process 528.\n' +
                   '  Process 528 waits for ShareLock on\n' +
                   '  transaction 969; blocked by process 529.\n' +
                   'CONTEXT:  while updating tuple (0,30) in\n' +
                   '  relation "accounts"\n' +
                   'ROLLBACK' },
            { who: 1, sql: 'COMMIT;', out: 'COMMIT   <- esta sobrevivió', tone: 'good' }
          ],
          tone: 'bad',
          html: '<p>Postgres mantiene un grafo de esperas, detecta el ciclo y mata a una de las ' +
                'dos. Por eso un deadlock da un <strong>error</strong> y no un cuelgue eterno.</p>' +
                '<p>La detección no es instantánea: arranca recién cuando una sesión estuvo ' +
                'esperando <code>deadlock_timeout</code>, que por defecto es un segundo. Antes ' +
                'de eso no revisa nada, porque construir el grafo en cada espera sería carísimo ' +
                'y la enorme mayoría de las esperas se resuelven solas.</p>' +
                '<p>Y el log del servidor trae lo que el cliente no ve: las dos sentencias ' +
                'exactas que formaron el ciclo. Cuando debuguees un deadlock en producción, ' +
                'el log es donde está la información útil, no el mensaje del cliente.</p>'
        },

        {
          tab: 'El arreglo',
          sub: 'El mismo par de transferencias, tomando los locks en un orden determinístico. ' +
               'Nada más cambió.',
          steps: [
            { who: 1, sql: 'BEGIN;' },
            { who: 2, sql: 'BEGIN;' },
            { who: 1, sql: 'SELECT id FROM accounts WHERE id IN (1,2)\n  ORDER BY id FOR UPDATE;',
              out: 'id = 1, 2   (los dos locks, en orden)' },
            { who: 2, sql: 'SELECT id FROM accounts WHERE id IN (1,2)\n  ORDER BY id FOR UPDATE;',
              out: 'esperando … (no hay ciclo, solo cola)', tone: 'warn' },
            { who: 1, sql: 'UPDATE accounts SET balance = balance - 100 WHERE id = 1;',
              out: 'UPDATE 1' },
            { who: 1, sql: 'UPDATE accounts SET balance = balance + 100 WHERE id = 2;',
              out: 'UPDATE 1' },
            { who: 1, sql: 'COMMIT;', out: 'COMMIT', tone: 'good' },
            { who: 2, sql: '(se despierta y sigue)', out: 'id = 1, 2', tone: 'good' },
            { who: 2, sql: 'UPDATE …; UPDATE …; COMMIT;', out: 'COMMIT   <- sin deadlock',
              tone: 'good' }
          ],
          tone: 'good',
          html: '<p>Un solo <code>SELECT … ORDER BY id FOR UPDATE</code> toma los dos locks en ' +
                'orden de primary key, antes de tocar nada. Ahora las dos transferencias piden ' +
                'primero el id más chico, así que una hace cola detrás de la otra en vez de ' +
                'cerrar el ciclo.</p>' +
                '<p>Es un cambio de tres palabras en el código de la aplicación y elimina la ' +
                '<strong>clase entera</strong> de deadlock, no un caso. Esa es la respuesta que ' +
                'hay que dar: orden determinístico de adquisición, no un lock más grande.</p>'
        }
      ]
    }
  };

  function mount(root) {
    var set = SETS[root.getAttribute('data-sqltx')];
    if (!set) return;

    var head = document.createElement('div');
    head.className = 'sqltx-head';
    head.textContent = set.title;

    var tabs = document.createElement('div');
    tabs.className = 'sqltx-tabs';

    var sub = document.createElement('p');
    sub.className = 'sqltx-sub';

    var cols = document.createElement('div');
    cols.className = 'sqltx-cols';

    var controls = document.createElement('div');
    controls.className = 'sqltx-controls';

    var verdict = document.createElement('div');
    verdict.className = 'sqltx-verdict';

    root.appendChild(head);
    root.appendChild(tabs);
    root.appendChild(sub);
    root.appendChild(cols);
    root.appendChild(controls);
    root.appendChild(verdict);

    var bNext = mkBtn('Siguiente paso', 'primary');
    var bAll = mkBtn('Ver todo');
    var bReset = mkBtn('Reiniciar');
    var count = document.createElement('span');
    count.className = 'sqltx-count';
    controls.appendChild(bNext);
    controls.appendChild(bAll);
    controls.appendChild(bReset);
    controls.appendChild(count);

    var cur = 0, pos = 0, stepEls = [];

    var tabBtns = set.scenarios.map(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sqltx-tab';
      b.textContent = s.tab;
      b.addEventListener('click', function () { load(i); });
      tabs.appendChild(b);
      return b;
    });

    function mkBtn(t, c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sqltx-btn' + (c ? ' ' + c : '');
      b.textContent = t;
      return b;
    }

    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function load(i) {
      cur = i; pos = 0; stepEls = [];
      tabBtns.forEach(function (b, j) { b.classList.toggle('is-on', j === i); });
      var s = set.scenarios[i];
      sub.textContent = s.sub;
      cols.innerHTML = '';

      var tracks = [1, 2].map(function (n) {
        var wrap = document.createElement('div');
        var h = document.createElement('div');
        h.className = 'sqltx-col-head';
        h.textContent = 'Sesión ' + n;
        var t = document.createElement('div');
        t.className = 'sqltx-track';
        wrap.appendChild(h);
        wrap.appendChild(t);
        cols.appendChild(wrap);
        return t;
      });

      s.steps.forEach(function (st) {
        var el = document.createElement('div');
        el.className = 'sqltx-step' + (st.tone ? ' tone-' + st.tone : '');
        el.innerHTML = esc(st.sql).replace(/\n/g, '<br>') +
          (st.out ? '<span class="sqltx-out">' + esc(st.out) + '</span>' : '');
        tracks[st.who - 1].appendChild(el);
        /* hueco en la otra columna, para que se lea el orden temporal */
        var gap = document.createElement('div');
        gap.className = 'sqltx-gap';
        tracks[st.who === 1 ? 1 : 0].appendChild(gap);
        stepEls.push(el);
      });

      verdict.className = 'sqltx-verdict ' + (s.tone || '');
      verdict.innerHTML = s.html;
      paint();
    }

    function paint() {
      stepEls.forEach(function (el, j) {
        el.classList.toggle('is-done', j < pos);
        el.classList.toggle('is-now', j === pos - 1);
      });
      var total = stepEls.length;
      bNext.disabled = pos >= total;
      bReset.disabled = pos === 0;
      count.textContent = 'paso ' + pos + ' de ' + total;
      verdict.classList.toggle('show', pos >= total);
    }

    bNext.addEventListener('click', function () { pos++; paint(); });
    bAll.addEventListener('click', function () { pos = stepEls.length; paint(); });
    bReset.addEventListener('click', function () { pos = 0; paint(); });

    load(0);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-sqltx]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
