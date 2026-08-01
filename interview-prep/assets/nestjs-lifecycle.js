/* ============================================================================
   nestjs-lifecycle.js · recorrido paso a paso del ciclo de vida de un request
   en NestJS, y barras de medición.

   Uso:
     <div class="nlc full" data-nlc data-scenarios="feliz,error,guard"></div>
     <div class="nbar full" data-nbar="fastify"></div>

   Las líneas de consola de cada escenario NO son inventadas: son la salida
   literal de una app Nest 11.1.28 sobre Node v25.1.0 con un console.log en
   cada etapa. Los números de las barras salen de autocannon en esta máquina.
   ========================================================================= */

(function () {
  'use strict';

  /* --- las etapas, en el orden del FAQ oficial -------------------------- */

  var STAGES = [
    { id: 'req',    n: '1',   label: 'Request entrante',            lvl: '' },
    { id: 'mw-g',   n: '2.1', label: 'Middleware',                  lvl: 'global' },
    { id: 'mw-m',   n: '2.2', label: 'Middleware',                  lvl: 'módulo' },
    { id: 'gu-g',   n: '3.1', label: 'Guard',                       lvl: 'global' },
    { id: 'gu-c',   n: '3.2', label: 'Guard',                       lvl: 'controller' },
    { id: 'gu-r',   n: '3.3', label: 'Guard',                       lvl: 'ruta' },
    { id: 'in-g1',  n: '4.1', label: 'Interceptor, antes',          lvl: 'global' },
    { id: 'in-c1',  n: '4.2', label: 'Interceptor, antes',          lvl: 'controller' },
    { id: 'in-r1',  n: '4.3', label: 'Interceptor, antes',          lvl: 'ruta' },
    { id: 'pi-g',   n: '5.1', label: 'Pipe',                        lvl: 'global' },
    { id: 'pi-c',   n: '5.2', label: 'Pipe',                        lvl: 'controller' },
    { id: 'pi-r',   n: '5.3', label: 'Pipe',                        lvl: 'ruta' },
    { id: 'pi-p',   n: '5.4', label: 'Pipes de parámetro',          lvl: '' },
    { id: 'hand',   n: '6',   label: 'Handler del controller',      lvl: '' },
    { id: 'svc',    n: '7',   label: 'Service',                     lvl: '' },
    { id: 'in-r2',  n: '8.1', label: 'Interceptor, después',        lvl: 'ruta' },
    { id: 'in-c2',  n: '8.2', label: 'Interceptor, después',        lvl: 'controller' },
    { id: 'in-g2',  n: '8.3', label: 'Interceptor, después',        lvl: 'global' },
    { id: 'filt',   n: '9',   label: 'Filtro de excepción',         lvl: '' },
    { id: 'res',    n: '10',  label: 'Respuesta',                   lvl: '' }
  ];

  /* --- escenarios: cada paso es {etapa, línea real, nota} --------------- */

  var SCENARIOS = {
    feliz: {
      tab: 'Camino feliz',
      req: 'POST /demo/42?q=hola   body: {"hola":"mundo"}',
      steps: [
        { s: 'req',   out: null,
          note: 'Entra el request. Todavía no existe nada de Nest: esto es Express recibiendo bytes.' },
        { s: 'mw-g',  out: '01 middleware GLOBAL (app.use)',
          note: 'El middleware corre primero y <b>no tiene ExecutionContext</b>: no sabe qué controller ni qué handler van a atender. Por eso solo sirve para cosas de protocolo.' },
        { s: 'mw-m',  out: '02 middleware de MODULO (configure)',
          note: 'Los de módulo, registrados con <code>configure()</code>, corren después de los de <code>app.use</code>, en el orden en que se bindearon.' },
        { s: 'gu-g',  out: '03 guard GLOBAL',
          note: 'Empiezan los guards. Del más general al más específico. Acá ya hay ExecutionContext, así que el guard puede leer los decoradores del handler.' },
        { s: 'gu-c',  out: '04 guard de CONTROLLER', note: 'Guard puesto con <code>@UseGuards</code> sobre la clase.' },
        { s: 'gu-r',  out: '05 guard de RUTA',
          note: 'Guard sobre el método. Si cualquiera de los tres devuelve false o tira, la cadena se corta acá y <b>los pipes nunca corren</b>.' },
        { s: 'in-g1', out: '06 interceptor GLOBAL (antes)',
          note: 'Los interceptors envuelven el handler. Todo lo que está antes del <code>next.handle()</code> corre ahora.' },
        { s: 'in-c1', out: '07 interceptor de CONTROLLER (antes)', note: 'Mismo orden que los guards: global, controller, ruta.' },
        { s: 'in-r1', out: '08 interceptor de RUTA (antes)',
          note: 'Que los interceptors arranquen <b>antes</b> que los pipes no es casualidad: un interceptor que mide tiempo también mide lo que tarda la validación.' },
        { s: 'pi-g',  out: '09 pipe GLOBAL  [query]\n09 pipe GLOBAL  [body]\n09 pipe GLOBAL  [param]',
          note: 'El pipe global corre una vez <b>por argumento</b>. Y mirá el orden: query, body, param. El handler los declara al revés, <code>(@Param, @Body, @Query)</code>.' },
        { s: 'pi-c',  out: '10 pipe de CONTROLLER  [query]\n10 pipe de CONTROLLER  [body]\n10 pipe de CONTROLLER  [param]',
          note: 'Cada nivel repite la pasada completa sobre los tres argumentos antes de ceder al siguiente nivel.' },
        { s: 'pi-r',  out: '11 pipe de RUTA  [query]\n11 pipe de RUTA  [body]\n11 pipe de RUTA  [param]',
          note: 'Es lo que dice el FAQ: los pipes de parámetro corren <em>"in the order of the last parameter with a pipe to the first"</em>. Del último parámetro al primero.' },
        { s: 'pi-p',  out: null,
          note: 'Acá irían los pipes puestos sobre un argumento suelto, como <code>@Param("id", ParseIntPipe)</code>. En esta corrida no hay ninguno.' },
        { s: 'hand',  out: '11.5 HANDLER del controller',
          note: 'Recién ahora corre tu método. Los argumentos ya llegaron validados y transformados.' },
        { s: 'svc',   out: '12 SERVICE', note: 'El service es una llamada común, no una etapa del framework. Aparece en el listado oficial igual.' },
        { s: 'in-r2', out: '13 interceptor de RUTA (despues)',
          note: 'La vuelta es <b>al revés</b>: primero el de ruta. Es una pila, no una cola. El FAQ lo llama <em>first in, last out</em>.' },
        { s: 'in-c2', out: '14 interceptor de CONTROLLER (despues)', note: 'Sigue el de controller.' },
        { s: 'in-g2', out: '15 interceptor GLOBAL (despues)',
          note: 'Y último el global, que fue el primero en entrar. Por eso el interceptor global es el que mide el tiempo total de verdad.' },
        { s: 'res',   out: null, note: 'Se serializa y sale la respuesta. 201.' }
      ],
      skip: ['filt']
    },

    error: {
      tab: 'El handler tira',
      req: 'GET /demo/boom   (el handler hace throw new HttpException("a proposito", 418))',
      steps: [
        { s: 'req',  out: null, note: 'Mismo arranque.' },
        { s: 'mw-g', out: '01 middleware GLOBAL (app.use)', note: 'Igual que antes.' },
        { s: 'mw-m', out: '02 middleware de MODULO (configure)', note: 'Igual que antes.' },
        { s: 'gu-g', out: '03 guard GLOBAL', note: 'Igual que antes.' },
        { s: 'gu-c', out: '04 guard de CONTROLLER',
          note: 'Esta ruta no tiene guard propio, así que el 3.3 no aparece: solo corre lo que está bindeado.' },
        { s: 'in-g1', out: '06 interceptor GLOBAL (antes)', note: 'Los interceptors de entrada sí corren.' },
        { s: 'in-c1', out: '07 interceptor de CONTROLLER (antes)', note: 'También.' },
        { s: 'hand',  out: null,
          note: 'El handler tira. Y acá está la parte que sorprende: no se imprime nada más de la cadena de salida.' },
        { s: 'filt',  out: 'XX filtro de excepcion GLOBAL',
          note: 'Se salta directo al filtro. <b>Los tres interceptors de salida nunca corrieron.</b> Medido aparte: en el error corre <code>catchError</code> pero no <code>tap</code>, y <code>finalize</code> corre en los dos casos. Si tu interceptor mide tiempo con <code>tap</code>, no mide los requests que fallan.' },
        { s: 'res',   out: null, note: 'El filtro escribe la respuesta. 418.' }
      ],
      skip: ['gu-r', 'in-r1', 'pi-g', 'pi-c', 'pi-r', 'pi-p', 'svc', 'in-r2', 'in-c2', 'in-g2']
    },

    guard: {
      tab: 'El guard rechaza',
      req: 'POST /c   body: {"quantity": -5}   (guard que tira UnauthorizedException, y un body que además es inválido)',
      steps: [
        { s: 'req',  out: null,
          note: 'El body es inválido: <code>quantity</code> tiene <code>@Min(1)</code> y viene -5. Y el guard va a rechazar. ¿Qué status devuelve, 400 o 401?' },
        { s: 'gu-c', out: '  guard: corri, y rechazo (401)',
          note: 'El guard corre y tira. Nada de lo que sigue se ejecuta.' },
        { s: 'pi-g', out: null,
          note: 'El <code>ValidationPipe</code> global <b>nunca corrió</b>. El body inválido ni se miró.' },
        { s: 'filt', out: null, note: 'El filtro por defecto convierte la UnauthorizedException en respuesta.' },
        { s: 'res',  out: 'HTTP 401 {"message":"Unauthorized","statusCode":401}',
          note: '<b>401, no 400.</b> Ese es el motivo práctico de que los guards vayan antes que los pipes: un request sin credenciales no te hace gastar CPU parseando y validando un payload que puede pesar megas.' }
      ],
      skip: ['mw-g', 'mw-m', 'gu-g', 'gu-r', 'in-g1', 'in-c1', 'in-r1', 'pi-c', 'pi-r', 'pi-p', 'hand', 'svc', 'in-r2', 'in-c2', 'in-g2']
    }
  };

  /* --- barras de medición ----------------------------------------------- */

  var BARS = {
    fastify: {
      title: 'Nest sobre Express contra Nest sobre Fastify',
      sub: 'autocannon, 50 conexiones, 10 s por medición, 3 s de warmup. Nest 11.1.28, express 5.2.1, fastify 5.10.0, Node v25.1.0.',
      unit: 'req/s',
      rows: [
        { label: 'json · express',      v: 17997 },
        { label: 'json · fastify',      v: 27637, tone: 'hi' },
        { label: 'lista · express',     v: 11458 },
        { label: 'lista · fastify',     v: 15428, tone: 'hi' },
        { label: 'serializada · exp.',  v: 2875,  tone: 'lo' },
        { label: 'serializada · fast.', v: 3153,  tone: 'lo' }
      ],
      foot: 'La ganancia del adapter se achica a medida que el handler hace más trabajo: 1,54x en un JSON mínimo, 1,35x en una lista de cien filas, 1,10x cuando además hay serialización. Y fijate en la otra comparación, la vertical: pasar de <code>lista</code> a <code>lista-serializada</code> cuesta 4x. El interceptor global es más caro que el framework.'
    },
    bloqueo: {
      title: 'Qué le pasa a un endpoint barato cuando otro bloquea el event loop',
      sub: 'Latencia de <code>GET /barato</code>, un handler que devuelve <code>{ok:true}</code>. Node v25.1.0, ventanas de 4 s.',
      unit: 'ms p50',
      rows: [
        { label: '/barato solo',            v: 0.7,   tone: 'hi' },
        { label: 'con /caro en paralelo',   v: 145.9, tone: 'lo' },
        { label: '/barato solo otra vez',   v: 0.7,   tone: 'hi' }
      ],
      foot: 'El endpoint barato no cambió una línea. Pasó de 0,7 ms a 145,9 ms porque <em>otro</em> endpoint estaba haciendo <code>pbkdf2Sync</code>. En la misma ventana de 4 s completó 15 requests en vez de 365, y el lag p99 del event loop subió de 11 ms a 159,3 ms.'
    },
    scopes: {
      title: 'Costo real de que un provider sea REQUEST',
      sub: '3.000 requests secuenciales, tres corridas, sobre un endpoint que solo devuelve un número. Nest 11.1.28, Node v25.1.0.',
      unit: 'µs por request',
      rows: [
        { label: 'cadena singleton', v: 174.9, tone: 'hi' },
        { label: 'la hoja es REQUEST', v: 220.6, tone: 'lo' }
      ],
      foot: '26,1% más lento, y son 4 objetos construidos en toda la vida del proceso contra 4 por cada request. Es el techo del costo: sobre un endpoint que además pega a la base, el porcentaje baja, pero los objetos se siguen construyendo igual.'
    }
  };

  /* --- montaje del recorrido -------------------------------------------- */

  function mountLifecycle(root) {
    var names = (root.getAttribute('data-scenarios') || 'feliz')
      .split(',').map(function (s) { return s.trim(); })
      .filter(function (s) { return SCENARIOS[s]; });
    if (!names.length) return;

    var current = names[0];
    var at = 0;

    var head = el('div', 'nlc-head');
    var body = el('div', 'nlc-body');
    var stages = el('ol', 'nlc-stages');
    var console_ = el('div', 'nlc-console');
    var outTitle = el('p', 'nlc-console-title');
    var out = el('pre', 'nlc-out');
    var note = el('div', 'nlc-note');
    var foot = el('div', 'nlc-foot');
    var caption = el('p', 'nlc-caption');

    outTitle.textContent = 'salida real de la consola';
    console_.appendChild(outTitle);
    console_.appendChild(out);
    body.appendChild(stages);
    body.appendChild(console_);

    var tabs = names.map(function (n) {
      var b = el('button', 'nlc-tab');
      b.type = 'button';
      b.textContent = SCENARIOS[n].tab;
      b.addEventListener('click', function () { current = n; at = 0; paint(); });
      head.appendChild(b);
      return { name: n, btn: b };
    });

    var prev = btn('Anterior');
    var next = btn('Siguiente paso', true);
    var reset = btn('Reiniciar');
    var count = el('span', 'nlc-count');

    prev.addEventListener('click', function () { if (at > 0) { at--; paint(); } });
    next.addEventListener('click', function () {
      if (at < SCENARIOS[current].steps.length - 1) { at++; paint(); }
    });
    reset.addEventListener('click', function () { at = 0; paint(); });

    foot.appendChild(prev);
    foot.appendChild(next);
    foot.appendChild(reset);
    foot.appendChild(count);

    root.appendChild(head);
    root.appendChild(caption);
    root.appendChild(body);
    root.appendChild(note);
    root.appendChild(foot);
    note.style.margin = '0';
    note.style.padding = '0.7rem 0.8rem 0.8rem';
    note.style.borderTop = '1px solid var(--rule)';

    function paint() {
      var sc = SCENARIOS[current];
      var steps = sc.steps;
      var step = steps[at];

      tabs.forEach(function (t) { t.btn.className = 'nlc-tab' + (t.name === current ? ' is-on' : ''); });
      caption.textContent = sc.req;

      // etapas ya recorridas en este escenario, hasta el paso actual
      var doneIds = {};
      for (var i = 0; i <= at; i++) doneIds[steps[i].s] = true;
      var skipped = {};
      (sc.skip || []).forEach(function (s) { skipped[s] = true; });

      stages.innerHTML = '';
      STAGES.forEach(function (st) {
        var li = el('li', 'nlc-stage');
        if (skipped[st.id]) li.className += ' is-skipped';
        else if (st.id === step.s) li.className += ' is-now';
        else if (doneIds[st.id]) li.className += ' is-done';
        li.innerHTML = '<span class="n">' + st.n + '</span><span>' + esc(st.label) +
          (st.lvl ? '<span class="lvl">' + esc(st.lvl) + '</span>' : '') + '</span>';
        stages.appendChild(li);
      });

      var lines = [];
      for (var j = 0; j <= at; j++) if (steps[j].out) lines.push({ t: steps[j].out, fresh: j === at });
      out.innerHTML = lines.length
        ? lines.map(function (l) {
            return l.fresh ? '<span class="fresh">' + esc(l.t) + '</span>' : esc(l.t);
          }).join('\n')
        : '<span class="empty">todavía no imprimió nada</span>';

      note.innerHTML = step.note || '';
      count.textContent = 'paso ' + (at + 1) + ' de ' + steps.length;
      prev.disabled = at === 0;
      next.disabled = at === steps.length - 1;
    }

    paint();
  }

  /* --- montaje de las barras -------------------------------------------- */

  function mountBar(root) {
    var d = BARS[root.getAttribute('data-nbar')];
    if (!d) return;

    var max = Math.max.apply(null, d.rows.map(function (r) { return r.v; }));

    var html = '<p class="nbar-title">' + d.title + '</p>' +
               '<p class="nbar-sub">' + d.sub + '</p>';

    d.rows.forEach(function (r) {
      var pct = Math.max(2, (r.v / max) * 100);
      html += '<div class="nbar-row">' +
                '<span class="nbar-label">' + esc(r.label) + '</span>' +
                '<span class="nbar-track">' +
                  '<span class="nbar-fill' + (r.tone ? ' ' + r.tone : '') + '" style="width:' + pct.toFixed(1) + '%"></span>' +
                  '<span class="nbar-val">' + fmt(r.v) + ' ' + esc(d.unit) + '</span>' +
                '</span>' +
              '</div>';
    });

    html += '<p class="nbar-foot">' + d.foot + '</p>';
    root.innerHTML = html;
  }

  /* --- utilidades -------------------------------------------------------- */

  function el(tag, cls) { var n = document.createElement(tag); n.className = cls; return n; }
  function btn(text, primary) {
    var b = el('button', 'nlc-btn' + (primary ? ' primary' : ''));
    b.type = 'button'; b.textContent = text; return b;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmt(v) {
    return (v % 1 === 0 ? String(v) : v.toFixed(1)).replace('.', ',');
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-nlc]'), mountLifecycle);
    Array.prototype.forEach.call(document.querySelectorAll('[data-nbar]'), mountBar);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
