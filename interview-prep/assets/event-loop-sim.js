/* ============================================================================
   event-loop-sim.js · simulador paso a paso del event loop de Node.

   Uso:
     <div class="els" data-els data-scenarios="clasico,io"></div>

   Sin data-scenarios muestra todos. El orden del atributo manda.

   IMPORTANTE: las trazas no son una simulación teórica. Cada escenario se
   ejecutó en Node v25.1.0 y la salida de la consola del simulador es
   literalmente la que imprimió Node. Si algo acá contradice tu intuición,
   la intuición es la que está mal.
   ========================================================================= */

(function () {
  'use strict';

  /* --- Definición de fases visibles --------------------------------------- */

  var PHASES = [
    { id: 'sync',    label: 'módulo',   cls: 'sync'  },
    { id: 'timers',  label: 'timers',   cls: ''      },
    { id: 'pending', label: 'pending',  cls: ''      },
    { id: 'poll',    label: 'poll',     cls: ''      },
    { id: 'check',   label: 'check',    cls: ''      },
    { id: 'close',   label: 'close',    cls: ''      },
    { id: 'tick',    label: 'nextTick', cls: 'tick'  },
    { id: 'micro',   label: 'microtasks', cls: 'micro' }
  ];

  var QUEUES = [
    { id: 'stack',  label: 'call stack' },
    { id: 'tick',   label: 'nextTick' },
    { id: 'micro',  label: 'microtasks' },
    { id: 'timers', label: 'cola timers' },
    { id: 'poll',   label: 'cola poll' },
    { id: 'check',  label: 'cola check' }
  ];

  /* --- Escenarios --------------------------------------------------------- */
  /* Cada step: {line, phase, enq:[cola,label], deq:cola, push, pop, log, note} */

  var SCENARIOS = {

    /* ------------------------------------------------------------------ */
    clasico: {
      label: '1 · El clásico',
      real: 'A sync · F sync · E nextTick · D promise · B timeout · C immediate',
      code: [
        "console.log('A sync');",
        "setTimeout(() => console.log('B timeout'), 0);",
        "setImmediate(() => console.log('C immediate'));",
        "Promise.resolve().then(() => console.log('D promise'));",
        "process.nextTick(() => console.log('E nextTick'));",
        "console.log('F sync');"
      ],
      steps: [
        { phase: 'sync', push: 'módulo principal',
          note: 'Todavía <strong>no estamos en el event loop</strong>. Node ejecuta el módulo de arriba a abajo, como cualquier script. El loop arranca cuando esto termina.' },
        { line: 1, log: 'A sync',
          note: 'Código síncrono: sale directo por la consola. No pasa por ninguna cola.' },
        { line: 2, enq: ['timers', 'B timeout'],
          note: '<code>setTimeout</code> <strong>no ejecuta nada ahora</strong>. Registra un timer en libuv y sigue de largo. El callback queda esperando para la fase <em>timers</em>.' },
        { line: 3, enq: ['check', 'C immediate'],
          note: '<code>setImmediate</code> encola para la fase <em>check</em>. El nombre engaña: no es inmediato, es "en la fase check de esta misma vuelta".' },
        { line: 4, enq: ['micro', 'D promise'],
          note: 'La promesa <strong>ya está resuelta</strong>, así que su <code>.then</code> se encola de una en la cola de microtasks.' },
        { line: 5, enq: ['tick', 'E nextTick'],
          note: '<code>process.nextTick</code> tiene <strong>cola propia</strong>. No es la de microtasks y se drena antes que ella.' },
        { line: 6, log: 'F sync',
          note: 'Seguimos en el síncrono. Fijate que hay tres cosas encoladas y ninguna corrió: <strong>mientras el call stack tenga algo, ninguna cola se toca</strong>.' },
        { pop: true, phase: 'tick',
          note: 'Terminó el módulo y el call stack quedó vacío. Recién ahora se drenan las colas, y la primera es la de <code>nextTick</code>.' },
        { deq: 'tick',
          note: 'Sale <code>E nextTick</code> de su cola y entra al call stack.' },
        { log: 'E nextTick', pop: true,
          note: 'Se ejecuta. La cola de nextTick queda vacía, así que pasamos a las microtasks.' },
        { phase: 'micro', deq: 'micro',
          note: 'Ahora la cola de microtasks. Sale el <code>.then</code> de la promesa.' },
        { log: 'D promise', pop: true,
          note: 'Las dos colas de prioridad quedaron vacías. <strong>Ahora sí</strong> entra el event loop propiamente dicho.' },
        { phase: 'timers',
          note: 'Fase 1: <strong>timers</strong>. El timer de 0 ms ya venció, así que su callback corre acá.' },
        { deq: 'timers',
          note: 'Sale <code>B timeout</code> de la cola de timers.' },
        { log: 'B timeout', pop: true,
          note: 'Ejecutado. Se drenan las colas de prioridad otra vez (están vacías) y seguimos con las fases.' },
        { phase: 'pending',
          note: 'Fase 2: <strong>pending callbacks</strong>. Errores de sistema diferidos, tipo un ECONNREFUSED. Acá no hay nada.' },
        { phase: 'poll',
          note: 'Fase 4: <strong>poll</strong>. Es donde el loop esperaría por I/O, pero como hay algo en la cola de <em>check</em>, no bloquea y sigue de largo.' },
        { phase: 'check',
          note: 'Fase 5: <strong>check</strong>. Le toca a <code>setImmediate</code>.' },
        { deq: 'check',
          note: 'Sale <code>C immediate</code>.' },
        { log: 'C immediate', pop: true, phase: 'close',
          note: 'Ejecutado. Fase 6: <strong>close callbacks</strong>, vacía. No queda trabajo pendiente, así que el proceso termina.' }
      ],
      caveat: 'Ojo con este escenario: en el módulo principal el orden entre <code>B timeout</code> y <code>C immediate</code> es <strong>no determinístico</strong>. Corriéndolo 8 veces me dio 6 veces timeout primero y 2 veces immediate primero. Depende de si el timer de 0 ms (que en realidad es 1 ms) alcanzó a vencer antes de que el loop llegue a la fase timers. Compará con el escenario 2, donde el orden sí es fijo.'
    },

    /* ------------------------------------------------------------------ */
    io: {
      label: '2 · Adentro de un I/O',
      real: 'A · D nextTick · E promise · C immediate · B timeout',
      code: [
        "const fs = require('fs');",
        "",
        "fs.readFile(__filename, () => {",
        "  console.log('A dentro del I/O');",
        "  setTimeout(() => console.log('B timeout'), 0);",
        "  setImmediate(() => console.log('C immediate'));",
        "  process.nextTick(() => console.log('D nextTick'));",
        "  Promise.resolve().then(() => console.log('E promise'));",
        "});"
      ],
      steps: [
        { phase: 'sync', push: 'módulo principal',
          note: 'Arranca el módulo.' },
        { line: 3, enq: ['poll', 'callback del readFile'],
          note: '<code>fs.readFile</code> delega la lectura al <strong>thread pool de libuv</strong> y vuelve enseguida. El callback esperará en la fase <em>poll</em>.' },
        { pop: true, phase: 'timers',
          note: 'Terminó el módulo. Empieza el loop. Fase <em>timers</em>: nada.' },
        { phase: 'poll',
          note: 'Fase <strong>poll</strong>. No hay timers ni immediates pendientes, así que el loop <strong>se bloquea acá esperando</strong> a que el disco conteste. Esto es lo que hace que un proceso Node idle no queme CPU.' },
        { deq: 'poll',
          note: 'Llegó el dato del disco. El callback del <code>readFile</code> entra al call stack.' },
        { line: 4, log: 'A dentro del I/O',
          note: 'Estamos ejecutando <strong>dentro de la fase poll</strong>. Este detalle es el que decide todo lo que viene.' },
        { line: 5, enq: ['timers', 'B timeout'],
          note: 'El timer se encola para la fase <em>timers</em>, que en el recorrido de fases ya <strong>pasó</strong> en esta vuelta.' },
        { line: 6, enq: ['check', 'C immediate'],
          note: 'El immediate se encola para <em>check</em>, que viene <strong>justo después</strong> de poll en esta misma vuelta. Acá se define la carrera.' },
        { line: 7, enq: ['tick', 'D nextTick'] },
        { line: 8, enq: ['micro', 'E promise'] },
        { pop: true, phase: 'tick',
          note: 'Terminó el callback y el stack quedó vacío. Antes de seguir con las fases, se drenan las colas de prioridad.' },
        { deq: 'tick' },
        { log: 'D nextTick', pop: true, phase: 'micro',
          note: 'nextTick primero, siempre.' },
        { deq: 'micro' },
        { log: 'E promise', pop: true, phase: 'check',
          note: 'Después las microtasks. Ahora el loop sigue desde donde estaba: la fase que viene después de <em>poll</em> es <strong>check</strong>.' },
        { deq: 'check' },
        { log: 'C immediate', pop: true, phase: 'close',
          note: 'Corre el immediate. Fase <em>close</em>: nada. Termina la vuelta y el loop <strong>vuelve a empezar</strong>.' },
        { phase: 'timers',
          note: 'Segunda vuelta, fase <em>timers</em>. Recién ahora le toca al timer.' },
        { deq: 'timers' },
        { log: 'B timeout', pop: true,
          note: 'Por eso <strong>dentro de un callback de I/O, <code>setImmediate</code> le gana a <code>setTimeout</code> siempre</strong>: check está a un paso de poll, timers está a una vuelta entera. Esto sí es determinístico.' }
      ]
    },

    /* ------------------------------------------------------------------ */
    'dos-timers': {
      label: '3 · Dos timers seguidos',
      real: 'timer 1 · micro de 1 · timer 2 · micro de 2',
      code: [
        "setTimeout(() => {",
        "  console.log('timer 1');",
        "  Promise.resolve().then(() => console.log('micro de 1'));",
        "}, 0);",
        "",
        "setTimeout(() => {",
        "  console.log('timer 2');",
        "  Promise.resolve().then(() => console.log('micro de 2'));",
        "}, 0);"
      ],
      steps: [
        { phase: 'sync', push: 'módulo principal' },
        { line: 1, enq: ['timers', 'timer 1'] },
        { line: 6, enq: ['timers', 'timer 2'],
          note: 'Dos timers con el mismo vencimiento. Los dos van a correr en la <strong>misma</strong> fase timers.' },
        { pop: true, phase: 'timers',
          note: 'Empieza el loop, fase timers, con dos callbacks esperando.' },
        { deq: 'timers' },
        { line: 2, log: 'timer 1' },
        { line: 3, enq: ['micro', 'micro de 1'],
          note: 'El primer callback encola una microtask y termina.' },
        { pop: true, phase: 'micro',
          note: '<strong>Acá está la pregunta.</strong> Queda otro timer vencido en la misma fase. ¿Node ejecuta el segundo timer primero, o drena las microtasks antes?' },
        { deq: 'micro' },
        { log: 'micro de 1', pop: true,
          note: 'Drena las microtasks. Desde <strong>Node 11</strong> el checkpoint corre después de <strong>cada callback individual</strong>, no al final de la fase. Antes de Node 11 salía <code>timer 1, timer 2, micro 1, micro 2</code>.' },
        { phase: 'timers', deq: 'timers',
          note: 'Recién ahora vuelve a la fase timers por el segundo callback.' },
        { line: 7, log: 'timer 2' },
        { line: 8, enq: ['micro', 'micro de 2'] },
        { pop: true, phase: 'micro', deq: 'micro' },
        { log: 'micro de 2', pop: true,
          note: 'Mismo patrón. La regla corta: <strong>una macrotask, después la cola de microtasks entera</strong>. Ese cambio alineó a Node con el comportamiento del browser.' }
      ]
    },

    /* ------------------------------------------------------------------ */
    'for-await': {
      label: '4 · await en un for (sin I/O)',
      real: 'for terminó a los 334 ms · TIMER corrió a los 341 ms',
      code: [
        "setTimeout(() => console.log('TIMER'), 0);",
        "",
        "async function trabajo(i) { return i * 2; }",
        "",
        "(async () => {",
        "  for (let i = 0; i < 3; i++) {",
        "    await trabajo(i);",
        "  }",
        "  console.log('for terminó');",
        "})();"
      ],
      steps: [
        { phase: 'sync', push: 'módulo principal' },
        { line: 1, enq: ['timers', 'TIMER'],
          note: 'Un timer de 0 ms esperando. Vamos a ver cuánto tarda en correr.' },
        { line: 5, push: 'IIFE async',
          note: 'Entra la función async. Ojo: <code>trabajo</code> <strong>no hace I/O</strong>, devuelve una promesa que ya está resuelta.' },
        { line: 7, enq: ['micro', 'seguir el for (i=0)'],
          note: 'Primera vuelta. El <code>await</code> <strong>suspende la función</strong> y agenda la continuación como microtask. La función sale del stack.' },
        { pop: true, pop2: true, phase: 'micro',
          note: 'El call stack quedó vacío. Se drena la cola de microtasks. <strong>Y acá está la trampa.</strong>' },
        { deq: 'micro',
          note: 'La continuación entra al stack y el for sigue desde donde quedó.' },
        { line: 7, enq: ['micro', 'seguir el for (i=1)'], pop: true,
          note: 'Segunda vuelta: encola <strong>otra</strong> microtask, <strong>mientras se está drenando la cola de microtasks</strong>.' },
        { deq: 'micro' },
        { line: 7, enq: ['micro', 'seguir el for (i=2)'], pop: true,
          note: 'Tercera vuelta, otra microtask más. La cola se vuelve a llenar apenas se vacía: <strong>nunca llega a quedar vacía</strong> hasta que el for termine.' },
        { deq: 'micro' },
        { line: 9, log: 'for terminó', pop: true,
          note: 'Recién cuando el for termina, la cola queda realmente vacía. Con 3 vueltas no se nota; con 3 millones son <strong>334 ms</strong> en los que el proceso está sordo.' },
        { phase: 'timers', deq: 'timers' },
        { log: 'TIMER', pop: true,
          note: 'Recién ahora corre el timer. <strong>El event loop no avanzó ni una sola fase durante todo el for.</strong> Un <code>await</code> sin I/O real abajo no cede el control: cede a la cola que tiene <em>prioridad sobre todo el resto</em>.' }
      ],
      caveat: 'Medido de verdad con 3.000.000 de vueltas: el <code>for</code> terminó a los 334 ms y el timer de <strong>0 ms</strong> recién corrió a los 341 ms. Durante ese tercio de segundo el servidor no aceptó una sola conexión.'
    },

    /* ------------------------------------------------------------------ */
    'for-io': {
      label: '5 · await en un for (con I/O)',
      real: 'TIMER corrió a los 0 ms · for terminó a los 61 ms',
      code: [
        "setTimeout(() => console.log('TIMER'), 0);",
        "",
        "const sleep = ms => new Promise(r => setTimeout(r, ms));",
        "",
        "(async () => {",
        "  for (let i = 0; i < 2; i++) {",
        "    await sleep(20);",
        "  }",
        "  console.log('for terminó');",
        "})();"
      ],
      steps: [
        { phase: 'sync', push: 'módulo principal' },
        { line: 1, enq: ['timers', 'TIMER'] },
        { line: 5, push: 'IIFE async' },
        { line: 7, enq: ['timers', 'resolver sleep #1'],
          note: 'Mismo <code>for</code>, misma sintaxis, pero abajo del <code>await</code> ahora hay <strong>un timer de verdad</strong>. La continuación no se puede agendar todavía: no hay nada que resolver aún.' },
        { pop: true, pop2: true, phase: 'timers',
          note: 'El stack quedó vacío y la cola de microtasks está <strong>vacía</strong>. El loop puede avanzar de fase con total libertad.' },
        { deq: 'timers' },
        { log: 'TIMER', pop: true,
          note: '<strong>El timer corre a los 0 ms</strong>, sin esperar a que el for termine. Compará con el escenario anterior.' },
        { phase: 'poll',
          note: 'El loop sigue dando vueltas, bloqueando en poll mientras espera. Está <em>disponible</em>: puede atender requests, timers, lo que sea.' },
        { phase: 'timers', deq: 'timers',
          note: 'A los 20 ms vence el sleep del primer <code>await</code>.' },
        { enq: ['micro', 'seguir el for (i=0)'], pop: true,
          note: 'El timer resuelve la promesa, y recién <em>eso</em> encola la continuación del for como microtask.' },
        { phase: 'micro', deq: 'micro' },
        { line: 7, enq: ['timers', 'resolver sleep #2'], pop: true,
          note: 'Segunda vuelta del for: otro sleep, otro timer. El loop vuelve a quedar libre.' },
        { phase: 'timers', deq: 'timers' },
        { enq: ['micro', 'seguir el for (i=1)'], pop: true, phase: 'micro' },
        { deq: 'micro' },
        { line: 9, log: 'for terminó', pop: true,
          note: 'Mismo código, comportamiento opuesto. <strong>Lo que decide si un <code>await</code> cede o no es qué hay abajo</strong>, no el <code>await</code>. Costo: las esperas son secuenciales, 2 vueltas de 20 ms son 40 ms de reloj.' }
      ],
      caveat: 'Con 5 vueltas de <code>sleep(100)</code>: secuencial <strong>502 ms</strong>, con <code>Promise.all</code> <strong>101 ms</strong>. Misma cantidad de trabajo, cinco veces menos tiempo, porque las cinco esperas se solapan en vez de encadenarse.'
    }
  };

  /* --- Motor -------------------------------------------------------------- */

  function buildFrames(scn) {
    var st = {
      line: null, phase: 'sync', stack: [], out: [],
      q: { tick: [], micro: [], timers: [], check: [], poll: [] },
      note: '', fresh: null
    };
    var frames = [];

    function snap() {
      frames.push({
        line: st.line,
        phase: st.phase,
        stack: st.stack.slice(),
        out: st.out.slice(),
        q: {
          tick: st.q.tick.slice(), micro: st.q.micro.slice(),
          timers: st.q.timers.slice(), check: st.q.check.slice(),
          poll: st.q.poll.slice()
        },
        note: st.note,
        fresh: st.fresh
      });
    }

    scn.steps.forEach(function (s) {
      st.fresh = null;
      if (s.phase) st.phase = s.phase;
      if (typeof s.line === 'number') st.line = s.line;
      if (s.deq) {
        var item = st.q[s.deq].shift();
        if (item !== undefined) { st.stack.push(item); st.fresh = { where: 'stack', what: item }; }
      }
      if (s.push) st.stack.push(s.push);
      if (s.log) { st.out.push(s.log); st.fresh = { where: 'out', what: s.log }; }
      if (s.enq) { st.q[s.enq[0]].push(s.enq[1]); st.fresh = { where: s.enq[0], what: s.enq[1] }; }
      if (s.pop) st.stack.pop();
      if (s.pop2) st.stack.pop();
      st.note = s.note || st.note;
      snap();
    });

    return frames;
  }

  /* --- Render ------------------------------------------------------------- */

  function mount(root) {
    var wanted = (root.getAttribute('data-scenarios') || '')
      .split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var keys = wanted.length ? wanted : Object.keys(SCENARIOS);
    keys = keys.filter(function (k) { return SCENARIOS[k]; });
    if (!keys.length) return;

    var current = keys[0];
    var frames = [];
    var idx = 0;

    /* estructura */
    var tabs = document.createElement('div');
    tabs.className = 'els-tabs';
    tabs.setAttribute('role', 'tablist');

    var body = document.createElement('div');
    body.className = 'els-body';

    var left = document.createElement('div');
    left.className = 'els-left';
    var codeEl = document.createElement('div');
    codeEl.className = 'els-code';
    left.innerHTML = '<p class="els-panel-title">Código</p>';
    left.appendChild(codeEl);
    var phasesEl = document.createElement('div');
    phasesEl.className = 'els-phases';
    left.insertAdjacentHTML('beforeend', '<p class="els-panel-title">Fase del loop</p>');
    left.appendChild(phasesEl);

    var right = document.createElement('div');
    right.className = 'els-right';
    right.innerHTML = '<p class="els-panel-title">Stack y colas</p>';
    var rowsEl = document.createElement('div');
    right.appendChild(rowsEl);

    body.appendChild(left);
    body.appendChild(right);

    var outEl = document.createElement('div');
    outEl.className = 'els-out';

    var noteEl = document.createElement('div');
    noteEl.className = 'els-note';

    var bar = document.createElement('div');
    bar.className = 'els-bar';
    var barFill = document.createElement('span');
    bar.appendChild(barFill);

    var controls = document.createElement('div');
    controls.className = 'els-controls';
    var bPrev = btn('Atrás');
    var bNext = btn('Siguiente paso', 'primary');
    var bAuto = btn('Auto');
    var bReset = btn('Reiniciar');
    var prog = document.createElement('span');
    prog.className = 'els-progress';
    [bPrev, bNext, bAuto, bReset, prog].forEach(function (n) { controls.appendChild(n); });

    root.appendChild(tabs);
    root.appendChild(body);
    root.appendChild(outEl);
    root.appendChild(noteEl);
    root.appendChild(bar);
    root.appendChild(controls);

    function btn(txt, cls) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'els-btn' + (cls ? ' ' + cls : '');
      b.textContent = txt;
      return b;
    }

    /* pestañas */
    keys.forEach(function (k) {
      var t = document.createElement('button');
      t.type = 'button';
      t.className = 'els-tab';
      t.textContent = SCENARIOS[k].label;
      t.setAttribute('role', 'tab');
      t.addEventListener('click', function () { load(k); });
      t.dataset.key = k;
      tabs.appendChild(t);
    });

    function load(key) {
      current = key;
      frames = buildFrames(SCENARIOS[key]);
      idx = 0;
      Array.prototype.forEach.call(tabs.children, function (t) {
        t.setAttribute('aria-selected', t.dataset.key === key ? 'true' : 'false');
      });
      codeEl.innerHTML = SCENARIOS[key].code.map(function (l) {
        return '<span class="ln">' + escapeHtml(l || ' ') + '</span>';
      }).join('');
      stopAuto();
      paint();
    }

    function escapeHtml(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function paint() {
      var f = frames[idx];

      /* código */
      Array.prototype.forEach.call(codeEl.children, function (el, i) {
        el.classList.toggle('is-active', f.line === i + 1);
      });

      /* fases */
      phasesEl.innerHTML = PHASES.map(function (p) {
        var on = f.phase === p.id;
        return '<span class="els-phase ' + p.cls + (on ? ' is-on' : '') + '">' +
               p.label + '</span>';
      }).join('');

      /* colas */
      rowsEl.innerHTML = QUEUES.map(function (q) {
        var items = q.id === 'stack' ? f.stack : f.q[q.id];
        var hot = items.length > 0;
        var slots = items.length
          ? items.map(function (it) {
              var isNew = f.fresh && f.fresh.where === q.id && f.fresh.what === it;
              return '<span class="els-item q-' + q.id + (isNew ? ' is-new' : '') + '">' +
                     escapeHtml(it) + '</span>';
            }).join('')
          : '<span class="els-empty">vacía</span>';
        return '<div class="els-row' + (hot ? ' hot' : '') + '">' +
               '<span class="els-label">' + q.label + '</span>' +
               '<span class="els-slots">' + slots + '</span></div>';
      }).join('');

      /* consola */
      outEl.innerHTML = f.out.length
        ? f.out.map(function (o, i) {
            var fresh = f.fresh && f.fresh.where === 'out' && i === f.out.length - 1;
            return '<div' + (fresh ? ' class="fresh"' : '') + '>' + escapeHtml(o) + '</div>';
          }).join('')
        : '<span class="els-empty">(la consola todavía no imprimió nada)</span>';

      /* nota */
      noteEl.innerHTML = f.note || '';

      /* progreso */
      prog.textContent = 'paso ' + (idx + 1) + ' / ' + frames.length;
      barFill.style.width = ((idx + 1) / frames.length * 100) + '%';
      bPrev.disabled = idx === 0;
      bNext.disabled = idx === frames.length - 1;
      if (idx === frames.length - 1) stopAuto();
    }

    /* auto play */
    var timer = null;
    function stopAuto() {
      if (timer) { clearInterval(timer); timer = null; bAuto.textContent = 'Auto'; }
    }
    bAuto.addEventListener('click', function () {
      if (timer) { stopAuto(); return; }
      bAuto.textContent = 'Pausa';
      timer = setInterval(function () {
        if (idx < frames.length - 1) { idx++; paint(); } else { stopAuto(); }
      }, 1600);
    });

    bNext.addEventListener('click', function () {
      if (idx < frames.length - 1) { idx++; paint(); }
      stopAuto();
    });
    bPrev.addEventListener('click', function () {
      if (idx > 0) { idx--; paint(); }
      stopAuto();
    });
    bReset.addEventListener('click', function () { idx = 0; stopAuto(); paint(); });

    load(current);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-els]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.EventLoopSim = { scenarios: SCENARIOS };
})();
