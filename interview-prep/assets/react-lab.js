/* ============================================================================
   react-lab.js · componentes interactivos del tema React (rango 06xx).

   Se activan solos por atributos data-*, igual que course.js. Ninguno depende
   de React: reproducen comportamiento que ya fue medido con React 19.2.8 en
   esta máquina, salvo [data-dombench], que mide de verdad en la máquina del
   que lee.

     <div class="rlab full" data-keylab></div>
     <div class="rlab full" data-hookslist></div>
     <div class="rlab full" data-rendertrace="tres-setters"></div>
     <div class="rlab full" data-dombench></div>
     <div class="rlab full" data-rtree="necesito-effect"></div>
   ========================================================================= */

(function () {
  'use strict';

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function cabezal(root, titulo, sub) {
    var head = el('div', 'rlab-head');
    head.appendChild(el('span', null, titulo));
    if (sub) head.appendChild(el('span', 'rlab-sub', sub));
    root.appendChild(head);
    var body = el('div', 'rlab-body');
    root.appendChild(body);
    return { head: head, body: body };
  }

  function boton(txt, onClick, cls) {
    var b = el('button', 'rlab-btn' + (cls ? ' ' + cls : ''), txt);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  /* =========================================================== keylab ==== */
  /* key={i} contra key={item.id}: dónde termina lo que el usuario escribió.
     Reproduce la salida medida en exp5 (5.1) con React 19.2.8. */

  function initKeylab(root) {
    var BASE = [
      { id: 'a', n: 'Ana' },
      { id: 'b', n: 'Beto' },
      { id: 'c', n: 'Caro' },
    ];
    var estado;

    function reiniciar() {
      estado = {
        items: BASE.slice(),
        insertado: false,
        cols: { indice: [], id: [] },   // slots del DOM, en orden de render
      };
      sincronizar();
    }

    // El paso clave: React empareja los hijos del render nuevo con los nodos
    // del render viejo POR KEY. Lo que no matchea, se crea de cero.
    function sincronizar() {
      ['indice', 'id'].forEach(function (modo) {
        var viejos = estado.cols[modo];
        estado.cols[modo] = estado.items.map(function (item, i) {
          var key = modo === 'indice' ? String(i) : item.id;
          var previo = null;
          for (var k = 0; k < viejos.length; k++) {
            if (viejos[k].key === key) { previo = viejos[k]; break; }
          }
          return previo
            ? { key: key, valor: previo.valor, tipeadoEn: previo.tipeadoEn }
            : { key: key, valor: '', tipeadoEn: null };
        });
      });
    }

    var partes = cabezal(root, 'Laboratorio de keys',
      'escribí algo en una fila, después insertá una arriba');
    var controles = el('div', 'rlab-controls');
    var grid = el('div', 'kl-grid');
    var veredicto = el('div', 'rlab-verdict');
    partes.body.appendChild(controles);
    partes.body.appendChild(grid);
    partes.body.appendChild(veredicto);

    var btnInsertar = boton('Insertar «Zoe» al principio', function () {
      if (estado.insertado) return;
      estado.items = [{ id: 'z', n: 'Zoe' }].concat(estado.items);
      estado.insertado = true;
      sincronizar();
      pintar();
    });
    var btnReset = boton('Reiniciar', function () { reiniciar(); pintar(); });
    controles.appendChild(btnInsertar);
    controles.appendChild(btnReset);

    function columna(modo, titulo) {
      var col = el('div', 'kl-col');
      col.appendChild(el('div', 'kl-col-head', titulo));
      estado.cols[modo].forEach(function (slot, i) {
        var item = estado.items[i];
        var mal = slot.valor !== '' && slot.tipeadoEn && slot.tipeadoEn !== item.id;
        var nuevo = slot.valor === '' && estado.insertado && item.id === 'z' && !mal;
        var fila = el('div', 'kl-row' + (mal ? ' is-mal' : (nuevo ? ' is-nuevo' : '')));
        fila.appendChild(el('span', 'kl-nombre', item.n));
        fila.appendChild(el('span', 'kl-key',
          modo === 'indice' ? 'key={' + i + '}' : 'key="' + item.id + '"'));
        var input = el('input');
        input.type = 'text';
        input.value = slot.valor;
        input.placeholder = 'escribí acá';
        input.setAttribute('aria-label', 'Campo de ' + item.n);
        input.addEventListener('input', function () {
          slot.valor = input.value;
          slot.tipeadoEn = input.value === '' ? null : item.id;
          pintar(document.activeElement === input ? { modo: modo, i: i } : null);
        });
        fila.appendChild(input);
        col.appendChild(fila);
      });
      return col;
    }

    function pintar(foco) {
      grid.textContent = '';
      grid.appendChild(columna('indice', 'items.map((it, i) => <Fila key={i} />)'));
      grid.appendChild(columna('id', 'items.map((it) => <Fila key={it.id} />)'));
      btnInsertar.disabled = estado.insertado;

      var roto = estado.cols.indice.some(function (s, i) {
        return s.valor !== '' && s.tipeadoEn && s.tipeadoEn !== estado.items[i].id;
      });

      veredicto.className = 'rlab-verdict ' + (estado.insertado ? (roto ? 'bad' : 'warn') : '');
      veredicto.textContent = '';
      if (!estado.insertado) {
        veredicto.appendChild(el('p', null,
          'Escribí algo en la fila de Ana, en las dos columnas. Después insertá a Zoe.'));
      } else if (roto) {
        var p1 = el('p');
        p1.innerHTML = 'Con <code>key={i}</code> el texto quedó pegado a <strong>Zoe</strong>, ' +
          'que es quien ocupa ahora el índice cero. Con <code>key={it.id}</code> se fue con ' +
          '<strong>Ana</strong>, que es de quien era.';
        var p2 = el('p');
        p2.innerHTML = 'El índice no identifica a nadie: <em>es</em> la posición. Le dice a React ' +
          'lo que React ya sabía, así que React concluye que la fila cero es la misma de antes ' +
          'y reusa su nodo del DOM con todo lo que tenía adentro.';
        veredicto.appendChild(p1);
        veredicto.appendChild(p2);
      } else {
        var p3 = el('p');
        p3.innerHTML = 'No se rompió nada porque no habías escrito nada. Reiniciá, escribí en la ' +
          'fila de Ana y volvé a insertar: ahí se ve.';
        veredicto.appendChild(p3);
      }

      if (foco) {
        var cols = grid.querySelectorAll('.kl-col');
        var idx = foco.modo === 'indice' ? 0 : 1;
        var inputs = cols[idx].querySelectorAll('input');
        if (inputs[foco.i]) {
          inputs[foco.i].focus();
          var v = inputs[foco.i].value.length;
          inputs[foco.i].setSelectionRange(v, v);
        }
      }
    }

    reiniciar();
    pintar();
  }

  /* ======================================================== hookslist ==== */
  /* La lista enlazada de hooks y qué lee cada llamada cuando salteás una. */

  function initHookslist(root) {
    // El fiber se creó en el primer render, con logueado = true.
    // `init` es la clave con la que se compara contra la llamada; `valor` es
    // solo lo que se muestra.
    var SLOTS = [
      { tipo: 'useState', init: 'el-nombre', valor: '"el-nombre"' },
      { tipo: 'useState', init: 'el-tema', valor: '"el-tema"' },
      { tipo: 'useRef', init: '0', valor: '{ current: 0 }' },
    ];
    var logueado = true;

    function coincide(slot, llamada) {
      return !!slot && !!llamada && slot.tipo === llamada.tipo && slot.init === llamada.clave;
    }

    var partes = cabezal(root, 'La lista de hooks del fiber',
      'el componente se montó con logueado = true');
    var controles = el('div', 'rlab-controls');
    var grid = el('div', 'hl-grid');
    var veredicto = el('div', 'rlab-verdict');
    partes.body.appendChild(controles);
    partes.body.appendChild(grid);
    partes.body.appendChild(veredicto);

    var btn = boton('', function () { logueado = !logueado; pintar(); });
    controles.appendChild(btn);

    function llamadas() {
      var out = [];
      if (logueado) {
        out.push({ nombre: 'nombre', tipo: 'useState', init: '"el-nombre"', clave: 'el-nombre' });
      }
      out.push({ nombre: 'tema', tipo: 'useState', init: '"el-tema"', clave: 'el-tema' });
      out.push({ nombre: 'clicks', tipo: 'useRef', init: '0', clave: '0' });
      return out;
    }

    function pintar() {
      btn.textContent = logueado
        ? 'Cambiar a logueado = false (saltea el primer hook)'
        : 'Volver a logueado = true';
      btn.className = 'rlab-btn' + (logueado ? '' : ' is-on');

      grid.textContent = '';
      var ls = llamadas();

      var izq = el('div');
      izq.appendChild(el('div', 'hl-col-head', 'Lo que llama tu componente, en orden'));
      if (!logueado) {
        var salteado = el('div', 'hl-item is-skip');
        salteado.appendChild(el('span', 'hl-slot', 'sin slot'));
        salteado.appendChild(el('span', null, 'useState("el-nombre")'));
        salteado.appendChild(el('span', 'hl-val', 'salteado por el if'));
        izq.appendChild(salteado);
      }
      ls.forEach(function (c, i) {
        var item = el('div', 'hl-item ' + (coincide(SLOTS[i], c) ? 'is-bien' : 'is-mal'));
        item.appendChild(el('span', 'hl-slot', 'slot ' + i));
        item.appendChild(el('span', null, 'const ' + c.nombre + ' = ' + c.tipo + '(' + c.init + ')'));
        izq.appendChild(item);
      });

      var der = el('div');
      der.appendChild(el('div', 'hl-col-head', 'Lo que guarda el fiber, por posición'));
      SLOTS.forEach(function (s, i) {
        var usado = i < ls.length;
        var item = el('div', 'hl-item ' +
          (!usado ? 'is-skip' : (coincide(s, ls[i]) ? 'is-bien' : 'is-mal')));
        item.appendChild(el('span', 'hl-slot', 'slot ' + i));
        item.appendChild(el('span', null, s.tipo));
        item.appendChild(el('span', 'hl-arrow', '→'));
        item.appendChild(el('span', 'hl-val', s.valor));
        der.appendChild(item);
      });

      grid.appendChild(izq);
      grid.appendChild(der);

      veredicto.className = 'rlab-verdict ' + (logueado ? 'good' : 'bad');
      veredicto.textContent = '';
      if (logueado) {
        var p = el('p');
        p.innerHTML = 'Tres llamadas, tres slots, todo alineado. React no sabe que el primer ' +
          '<code>useState</code> es el del nombre: sabe que es <strong>el primero</strong>.';
        veredicto.appendChild(p);
      } else {
        var p1 = el('p');
        p1.innerHTML = 'El <code>if</code> saltea el primer hook, así que todo lo de abajo se ' +
          'corre un lugar. <code>tema</code> pasa a leer el slot 0 y recibe ' +
          '<code>"el-nombre"</code>: el estado de otro.';
        var p2 = el('p');
        p2.innerHTML = 'Y como quedan tres slots para dos llamadas, React corta el render con ' +
          '<em>«Rendered fewer hooks than expected»</em>. El error llega ' +
          '<strong>después</strong> de que tu código ya leyó el valor equivocado.';
        veredicto.appendChild(p1);
        veredicto.appendChild(p2);
      }
    }

    pintar();
  }

  /* ====================================================== rendertrace ==== */

  var TRAZAS = {
    'tres-setters': {
      titulo: 'Tres setState en un handler',
      sub: 'medido con React 19.2.8',
      codigo: [
        'const [count, setCount] = useState(0);',
        '',
        'function onClick() {',
        '  setCount(count + 1);',
        '  setCount(count + 1);',
        '  setCount(count + 1);',
        '  console.log(count);',
        '}',
      ],
      pasos: [
        { ln: 0, chips: [['count de este render', '0'], ['cola', 'vacía'], ['renders', '1']],
          texto: '<b>Estado inicial.</b> El componente se renderizó una vez. Dentro de este render, <code>count</code> es una constante que vale 0 y que no va a cambiar nunca, por más setters que llames.' },
        { ln: 3, hot: ['cola'], chips: [['count de este render', '0'], ['cola', '[1]'], ['renders', '1']],
          texto: 'La primera llamada calcula <code>count + 1</code>, o sea <code>0 + 1</code>, y encola el valor <b>1</b>. No cambió <code>count</code>: encoló un valor.' },
        { ln: 4, hot: ['cola'], chips: [['count de este render', '0'], ['cola', '[1, 1]'], ['renders', '1']],
          texto: 'La segunda vuelve a leer <code>count</code> del closure, que sigue valiendo 0. Encola <b>1</b> otra vez.' },
        { ln: 5, hot: ['cola'], chips: [['count de este render', '0'], ['cola', '[1, 1, 1]'], ['renders', '1']],
          texto: 'La tercera hace lo mismo. Tres valores encolados y los tres son 1.' },
        { ln: 6, hot: ['count de este render'], chips: [['count de este render', '0'], ['cola', '[1, 1, 1]'], ['renders', '1']],
          texto: '<b>El log imprime 0.</b> Medido. El handler sigue mirando el snapshot de su render, y ese snapshot ya está congelado.' },
        { ln: -1, hot: ['renders'], chips: [['count nuevo', '1'], ['cola', 'vacía'], ['renders', '2']],
          texto: '<b>Un solo re-render.</b> React procesa la cola: aplica 1, después 1, después 1, y queda en <b>1</b>. Tres llamadas, un render, resultado 1.' },
      ],
    },

    'tres-updaters': {
      titulo: 'Los mismos tres, con la forma funcional',
      sub: 'medido con React 19.2.8',
      codigo: [
        'const [count, setCount] = useState(0);',
        '',
        'function onClick() {',
        '  setCount(c => c + 1);',
        '  setCount(c => c + 1);',
        '  setCount(c => c + 1);',
        '}',
      ],
      pasos: [
        { ln: 0, chips: [['count', '0'], ['cola', 'vacía'], ['renders', '1']],
          texto: '<b>Mismo punto de partida.</b> Lo único que cambia es qué le pasás al setter: una función en vez de un valor ya calculado.' },
        { ln: 3, hot: ['cola'], chips: [['count', '0'], ['cola', '[fn]'], ['renders', '1']],
          texto: 'Encolás una <b>función</b>, no un número. Todavía no se ejecutó: React la guarda para aplicarla en el próximo render.' },
        { ln: 4, hot: ['cola'], chips: [['count', '0'], ['cola', '[fn, fn]'], ['renders', '1']],
          texto: 'Segunda función encolada. Ninguna leyó <code>count</code> del closure, así que no hay nada que pueda estar viejo.' },
        { ln: 5, hot: ['cola'], chips: [['count', '0'], ['cola', '[fn, fn, fn]'], ['renders', '1']],
          texto: 'Tercera. La cola tiene tres funciones esperando.' },
        { ln: -1, hot: ['renders'], chips: [['count nuevo', '3'], ['cola', 'vacía'], ['renders', '2']],
          texto: '<b>Un render, resultado 3.</b> React aplica las funciones en orden sobre el valor anterior: 0 → 1 → 2 → 3. Cada una recibe lo que dejó la anterior, no el snapshot del render.' },
      ],
    },

    'intervalo-viejo': {
      titulo: 'El stale closure del setInterval',
      sub: 'medido: el interval vio [0,0,0,0,0,0]',
      codigo: [
        'const [count, setCount] = useState(0);',
        '',
        'useEffect(() => {',
        '  const id = setInterval(() => {',
        '    console.log(count);',
        '  }, 1000);',
        '  return () => clearInterval(id);',
        '}, []);            // <- la lista vacía',
      ],
      pasos: [
        { ln: 2, chips: [['count real', '0'], ['count que ve el interval', '0'], ['veces que corrió el effect', '1']],
          texto: '<b>Primer render.</b> El effect corre, crea el interval, y el callback que le pasás nace acá adentro: se lleva una copia de <code>count</code> valiendo 0.' },
        { ln: 7, hot: ['veces que corrió el effect'], chips: [['count real', '1'], ['count que ve el interval', '0'], ['veces que corrió el effect', '1']],
          texto: 'Alguien hace click y <code>count</code> pasa a 1. El componente re-renderiza. Pero la lista de dependencias está vacía, así que <b>el effect no se vuelve a correr</b> y el interval sigue siendo el de recién.' },
        { ln: 4, hot: ['count que ve el interval'], chips: [['count real', '3'], ['count que ve el interval', '0'], ['veces que corrió el effect', '1']],
          texto: 'Tres clicks más tarde <code>count</code> vale 3 en la pantalla. El callback del interval sigue siendo el mismo objeto de función del primer render, y esa función cerró sobre un <code>count</code> que vale 0.' },
        { ln: -1, hot: ['count que ve el interval'], chips: [['count real', '5'], ['count que ve el interval', '0'], ['veces que corrió el effect', '1']],
          texto: '<b>Loguea 0 para siempre.</b> Lo corrí con cinco clicks y el interval imprimió <code>[0,0,0,0,0,0]</code>. No es que el valor esté viejo: es que hay dos valores, y el callback quedó del lado del que ya no existe.' },
      ],
    },

    'deferred': {
      titulo: 'useDeferredValue en un cambio de valor',
      sub: 'medido: dos renders, uno desincronizado',
      codigo: [
        'const [q, setQ] = useState("");',
        'const diferido = useDeferredValue(q);',
        '',
        '<input value={q} onChange={e => setQ(e.target.value)} />',
        '<ListaCara query={diferido} />',
      ],
      pasos: [
        { ln: 0, chips: [['q', '""'], ['diferido', '""'], ['render', '1']],
          texto: '<b>Antes de escribir.</b> Los dos valores coinciden y no pasa nada raro.' },
        { ln: 3, hot: ['q'], chips: [['q', '"hola"'], ['diferido', '""'], ['render', '2']],
          texto: '<b>Render urgente.</b> El input ya muestra «hola», pero <code>diferido</code> todavía devuelve el valor viejo. La lista cara no se tocó: sigue pintando lo de antes. Por eso el input no se traba.' },
        { ln: 4, hot: ['diferido'], chips: [['q', '"hola"'], ['diferido', '"hola"'], ['render', '3']],
          texto: '<b>Render de fondo.</b> React vuelve a renderizar con el valor nuevo, en baja prioridad. Si mientras tanto llega otra tecla, tira este trabajo y arranca de nuevo.' },
        { ln: -1, chips: [['q', '"hola"'], ['diferido', '"hola"'], ['render', '3']],
          texto: '<b>Dos renders por cambio</b>, y en el primero los dos valores están desincronizados a propósito. Eso es lo que compra la responsividad, y también lo que hace que el usuario vea contenido viejo un rato.' },
      ],
    },
  };

  function initRendertrace(root) {
    var traza = TRAZAS[root.getAttribute('data-rendertrace')];
    if (!traza) return;

    var i = 0;
    var partes = cabezal(root, traza.titulo, traza.sub);
    var dots = el('div', 'rt-dots');
    partes.head.appendChild(dots);

    var codigo = el('pre', 'rt-code');
    var chips = el('div', 'rt-state');
    var paso = el('div', 'rt-step');
    var controles = el('div', 'rlab-controls');

    partes.body.appendChild(codigo);
    partes.body.appendChild(chips);
    partes.body.appendChild(paso);
    partes.body.appendChild(controles);

    var bAtras = boton('← Anterior', function () { if (i > 0) { i--; pintar(); } });
    var bAdelante = boton('Siguiente →', function () {
      if (i < traza.pasos.length - 1) { i++; pintar(); }
    });
    var bReset = boton('Volver al principio', function () { i = 0; pintar(); });
    controles.appendChild(bAtras);
    controles.appendChild(bAdelante);
    controles.appendChild(bReset);

    function pintar() {
      var p = traza.pasos[i];

      codigo.textContent = '';
      traza.codigo.forEach(function (linea, n) {
        var cls = 'ln';
        if (n === p.ln) cls += ' on';
        else if (p.ln >= 0 && n < p.ln) cls += ' done';
        var s = el('span', cls, linea === '' ? ' ' : linea);
        codigo.appendChild(s);
      });

      chips.textContent = '';
      p.chips.forEach(function (par) {
        var caliente = (p.hot || []).indexOf(par[0]) !== -1;
        var c = el('span', 'rt-chip' + (caliente ? ' hot' : ''));
        c.appendChild(document.createTextNode(par[0] + ': '));
        c.appendChild(el('b', null, par[1]));
        chips.appendChild(c);
      });

      paso.innerHTML = p.texto;

      dots.textContent = '';
      traza.pasos.forEach(function (_, n) {
        dots.appendChild(el('span', 'rt-dot' + (n <= i ? ' on' : '')));
      });

      bAtras.disabled = i === 0;
      bAdelante.disabled = i === traza.pasos.length - 1;
    }

    pintar();
  }

  /* ========================================================= dombench ==== */
  /* Mide de verdad, en la máquina del que lee. Nada precargado. */

  function initDombench(root) {
    var partes = cabezal(root, 'Medilo en tu máquina',
      'crea 10.000 filas de verdad y las mide');
    var controles = el('div', 'rlab-controls');
    var salida = el('pre', 'db-out', 'Todavía no corriste nada.');
    var nota = el('p', 'rlab-note');
    nota.innerHTML = 'Los números de la lección salieron de Chrome 151 headless en la máquina ' +
      'donde se escribió. Los tuyos van a dar distinto, y lo que importa es la <strong>relación' +
      '</strong> entre las dos columnas, no los milisegundos.';
    partes.body.appendChild(controles);
    partes.body.appendChild(salida);
    partes.body.appendChild(nota);

    var btn = boton('Medir 10.000 filas contra 20', function () { correr(); });
    controles.appendChild(btn);

    function construir(host, cuantas, total) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < cuantas; i++) {
        var fila = document.createElement('div');
        fila.style.cssText = 'display:flex;gap:12px;height:32px;line-height:32px;' +
          'border-bottom:1px solid #ddd;font:13px system-ui';
        var a = document.createElement('span'); a.style.width = '160px'; a.textContent = 'Pedido ' + i;
        var b = document.createElement('span'); b.style.width = '90px'; b.textContent = 'pagado';
        var c = document.createElement('span'); c.style.width = '90px'; c.textContent = (i * 7.13).toFixed(2);
        fila.appendChild(a); fila.appendChild(b); fila.appendChild(c);
        frag.appendChild(fila);
      }
      if (cuantas < total) {
        // El espaciador de la virtualización: alto completo, sin nodos.
        var sp = document.createElement('div');
        sp.style.height = (total * 32) + 'px';
        frag.appendChild(sp);
      }
      host.appendChild(frag);
    }

    function medir(cuantas, total) {
      var host = el('div', 'db-sandbox');
      document.body.appendChild(host);

      var t0 = performance.now();
      construir(host, cuantas, total);
      var tCrear = performance.now() - t0;

      var t1 = performance.now();
      void host.scrollHeight;                     // fuerza layout de verdad
      void host.getBoundingClientRect();
      var tLayout = performance.now() - t1;

      var nodos = host.querySelectorAll('*').length;
      host.remove();
      return { nodos: nodos, crear: tCrear, layout: tLayout, total: tCrear + tLayout };
    }

    function correr() {
      btn.disabled = true;
      salida.textContent = 'Midiendo…';

      setTimeout(function () {
        medir(200, 200);                          // calentar
        var completa = medir(10000, 10000);
        var virtual = medir(20, 10000);

        function fila(etiqueta, a, b, unidad) {
          var pa = (typeof a === 'number' ? a.toFixed(unidad ? 1 : 0) : a) + (unidad || '');
          var pb = (typeof b === 'number' ? b.toFixed(unidad ? 1 : 0) : b) + (unidad || '');
          return etiqueta.padEnd(26, ' ') + pa.padStart(11, ' ') + pb.padStart(13, ' ');
        }

        var razonNodos = completa.nodos / virtual.nodos;
        // El reloj puede no moverse: timers de baja resolución, virtual time de
        // un headless, o una máquina muy rápida. Sin tiempo medible, se informan
        // los nodos y se dice que el tiempo no se pudo medir.
        var hayTiempo = completa.total >= 1;

        salida.textContent = '';
        var pre = [
          ''.padEnd(26, ' ') + '10.000 filas'.padStart(11, ' ') + '  virtualizada',
          ''.padEnd(50, '-'),
          fila('nodos del DOM', completa.nodos, virtual.nodos),
          fila('crear los nodos', completa.crear, virtual.crear, ' ms'),
          fila('layout forzado', completa.layout, virtual.layout, ' ms'),
          fila('total', completa.total, virtual.total, ' ms'),
        ].join('\n');
        salida.appendChild(document.createTextNode(pre + '\n\n'));

        salida.appendChild(document.createTextNode('Virtualizar acá te dio '));
        salida.appendChild(el('b', null, razonNodos.toFixed(0) + 'x menos nodos'));

        if (hayTiempo) {
          var razonTiempo = completa.total / Math.max(virtual.total, 0.01);
          salida.appendChild(document.createTextNode(' y '));
          salida.appendChild(el('b', null, razonTiempo.toFixed(0) + 'x menos tiempo'));
          salida.appendChild(document.createTextNode('.\n'));

          var cuantoLayout = completa.layout / completa.total * 100;
          salida.appendChild(document.createTextNode(
            'Y el ' + cuantoLayout.toFixed(0) + '% del costo de la lista completa fue layout del ' +
            'browser,\nno construir los nodos. Por eso memoizar las filas no lo arregla.\n'));
        } else {
          salida.appendChild(document.createTextNode(
            '.\n\nEl tiempo dio por debajo del milisegundo, así que acá no se puede leer:\n' +
            'puede ser una máquina muy rápida, un reloj de baja resolución o un browser\n' +
            'headless. Los nodos igual se cuentan bien, y son la parte que decide.\n'));
        }

        btn.disabled = false;
        btn.textContent = 'Medir de nuevo';
      }, 30);
    }
  }

  /* ============================================================ rtree ==== */

  var ARBOLES = {
    'necesito-effect': {
      titulo: '¿Esto necesita un useEffect?',
      inicio: 'q1',
      nodos: {
        q1: {
          q: '¿Hay algo fuera de React involucrado?',
          opts: [
            { l: 'Sí: una suscripción, un timer, una API del browser, una librería ajena',
              h: 'Algo que existe aunque tu componente no exista', to: 'q2' },
            { l: 'No: son props, state y datos que ya tengo',
              h: 'Todo pasa adentro del mundo de React', to: 'q3' },
          ],
        },
        q2: {
          q: '¿Lo estás haciendo porque el usuario hizo algo puntual?',
          opts: [
            { l: 'Sí, es la consecuencia de un click o un submit',
              h: 'Mandar un POST de compra, disparar un evento de analytics', to: 'handler' },
            { l: 'No, tiene que estar sincronizado mientras el componente viva',
              h: 'Conectado a una sala, suscrito a un store, escuchando el scroll', to: 'effect' },
          ],
        },
        q3: {
          q: '¿El valor se puede calcular de props y state que ya tenés?',
          opts: [
            { l: 'Sí, sale de una cuenta sobre lo que ya está',
              h: 'Filtrar, ordenar, concatenar, derivar un total', to: 'calcular' },
            { l: 'No, viene de una request al servidor',
              h: 'La lista de pedidos, el detalle de un usuario', to: 'query' },
            { l: 'No, es estado que se resetea cuando cambia una prop',
              h: 'Un borrador que se limpia al cambiar de usuario', to: 'key' },
          ],
        },
        effect: {
          verdict: 'useEffect', tone: 'good', title: 'Acá sí va un effect',
          html: '<p>Es el caso legítimo: <strong>sincronizar con un sistema externo</strong>. ' +
            'Pensalo como empezar y parar una sincronización, no como montar y desmontar.</p>' +
            '<p>Devolvé siempre el cleanup, y acordate de que React lo corre también ' +
            '<strong>entre re-ejecuciones</strong>, no solo al desmontar.</p>',
        },
        handler: {
          verdict: 'el handler', tone: 'good', title: 'Va en el event handler',
          html: '<p>En el handler sabés <em>qué</em> hizo el usuario. Para cuando corre un effect, ' +
            'esa información ya se perdió: solo ves que el state cambió.</p>' +
            '<p>El antipatrón clásico es prender un flag en state y que un effect lo mire. ' +
            'Eso parte una intención en dos lugares.</p>',
        },
        calcular: {
          verdict: 'calculalo en el render', tone: 'good', title: 'Calculalo durante el render',
          html: '<p>Nada de guardarlo en state y sincronizarlo con un effect. Eso cuesta un ' +
            'render extra (lo medí: <strong>2 renders contra 1</strong>) y te deja dos fuentes ' +
            'de verdad que pueden discrepar por un frame.</p>' +
            '<p>Si el cálculo es caro de verdad, <code>useMemo</code>. Pero primero medilo.</p>',
        },
        query: {
          verdict: 'React Query o el loader', tone: 'warn', title: 'Es estado de servidor',
          html: '<p>Se puede con un effect, y casi siempre te va a salir incompleto: falta ' +
            'cancelación, dedupe, caché, reintentos y revalidación al volver al foco.</p>' +
            '<p>React Query, SWR o el data loader de tu framework ya lo resuelven. Reconocer eso ' +
            'vale más en una entrevista que demostrar que sabés escribir el effect.</p>',
        },
        key: {
          verdict: 'una key', tone: 'warn', title: 'Reseteá con key, no con un effect',
          html: '<p>Si querés que el state interno vuelva a cero cuando cambia una prop, pasale ' +
            'una <code>key</code> distinta al componente. React lo desmonta y lo monta de nuevo.</p>' +
            '<p>Lo medí: sin key, el borrador del usuario 1 aparece en el formulario del ' +
            'usuario 2. Con <code>key={userId}</code>, el input arranca vacío.</p>',
        },
      },
    },

    'memoizar': {
      titulo: '¿Vale la pena memoizar esto?',
      inicio: 'q1',
      nodos: {
        q1: {
          q: '¿Qué estás por envolver?',
          opts: [
            { l: 'Un cálculo, con useMemo', h: 'Un filter, un sort, una transformación', to: 'q2' },
            { l: 'Una función, con useCallback', h: 'Un handler que le pasás a un hijo', to: 'q3' },
            { l: 'Un componente, con memo', h: 'Para que deje de re-renderizar', to: 'q4' },
          ],
        },
        q2: {
          q: '¿Lo cronometraste con console.time?',
          opts: [
            { l: 'Sí, y da más de 1 ms', h: 'El umbral que usa la doc oficial', to: 'memo-si' },
            { l: 'Sí, y da bastante menos', h: 'Décimas de milisegundo', to: 'memo-no' },
            { l: 'No, lo estoy suponiendo', h: 'Me pareció que podía ser caro', to: 'medir' },
          ],
        },
        q3: {
          q: '¿Quién recibe esa función?',
          opts: [
            { l: 'Un hijo envuelto en memo, o una lista de dependencias',
              h: 'Alguien que compara identidades', to: 'callback-si' },
            { l: 'Un elemento del DOM, un button o un input',
              h: 'Nadie compara nada', to: 'callback-no' },
          ],
        },
        q4: {
          q: '¿Todas las props que le pasás son estables?',
          opts: [
            { l: 'Sí, son primitivas o referencias memoizadas',
              h: 'Nada de objetos ni arrows inline', to: 'memo-comp-si' },
            { l: 'Le paso algún objeto, array, arrow o JSX inline',
              h: 'style={{...}}, onClick={() => …}', to: 'memo-comp-no' },
          ],
        },
        'memo-si': {
          verdict: 'memoizá', tone: 'good', title: 'Sí, este es el caso',
          html: '<p>Cálculo lento con dependencias que cambian poco. Lo medí con un filter más ' +
            'sort sobre 20.000 filas: <strong>64 veces más rápido</strong> con el memo puesto.</p>',
        },
        'memo-no': {
          verdict: 'da igual', tone: 'warn', title: 'No cambia nada medible',
          html: '<p>Un <code>useMemo</code> trivial me costó <strong>0,47 microsegundos por ' +
            'render</strong>. No vas a notar eso ni sacándolo ni poniéndolo.</p>' +
            '<p>La doc oficial es clara: <em>«There is no significant harm to doing that ' +
            'either»</em>. Decidilo por legibilidad, no por performance.</p>',
        },
        medir: {
          verdict: 'medí primero', tone: 'warn', title: 'Medilo antes',
          html: '<p>Tres líneas: <code>console.time(\'x\')</code>, el cálculo, ' +
            '<code>console.timeEnd(\'x\')</code>. Si suma más de 1 ms, memoizá.</p>' +
            '<p>La intuición sobre performance de React falla casi siempre. El cuello suele ser ' +
            'una lista gigante sin virtualizar, no la arrow que te preocupaba.</p>',
        },
        'callback-si': {
          verdict: 'useCallback', tone: 'good', title: 'Acá sirve',
          html: '<p>Hay alguien comparando la identidad, así que estabilizarla cambia el ' +
            'resultado. Lo medí: hijo con <code>memo</code> más <code>useCallback</code>, ' +
            '<strong>0 renders</strong> en cinco clicks.</p>',
        },
        'callback-no': {
          verdict: 'no hace nada', tone: 'bad', title: 'No sirve para nada',
          html: '<p>Un <code>useCallback</code> cuya función nadie compara es costo sin ' +
            'beneficio. Lo medí: hijo sin <code>memo</code>, <strong>5 renders</strong> en cinco ' +
            'clicks, con y sin <code>useCallback</code>.</p>' +
            '<p>Es de lo más común que vas a encontrar en código React.</p>',
        },
        'memo-comp-si': {
          verdict: 'memo', tone: 'good', title: 'Va a funcionar',
          html: '<p>Props estables y comparación superficial que pasa: el hijo deja de ' +
            'renderizar. Medido: <strong>0 renders</strong> en cinco clicks del padre.</p>' +
            '<p>Igual, preguntate si el render del hijo era caro de verdad. Renderizar suele ser ' +
            'barato; lo caro está más abajo.</p>',
        },
        'memo-comp-no': {
          verdict: 'peor que nada', tone: 'bad', title: 'Lo hiciste más lento',
          html: '<p>Una referencia nueva por render hace que la comparación falle siempre. ' +
            'Medido: <strong>5 renders</strong> en cinco clicks, igual que sin ' +
            '<code>memo</code>, pero ahora pagás también la comparación.</p>' +
            '<p>Estabilizá esas props, o sacá el <code>memo</code>. Dejarlo así es lo peor de ' +
            'los dos mundos.</p>',
        },
      },
    },
  };

  function initRtree(root) {
    var arbol = ARBOLES[root.getAttribute('data-rtree')];
    if (!arbol) return;

    var partes = cabezal(root, arbol.titulo, null);
    var camino = el('div', 'rt-path');
    var cuerpo = el('div');
    var controles = el('div', 'rlab-controls');
    partes.body.appendChild(camino);
    partes.body.appendChild(cuerpo);
    partes.body.appendChild(controles);

    var bReset = boton('Empezar de nuevo', function () { ir(arbol.inicio, true); });
    controles.appendChild(bReset);
    controles.style.display = 'none';

    var recorrido = [];

    function ir(id, reset) {
      if (reset) recorrido = [];
      var nodo = arbol.nodos[id];

      camino.textContent = '';
      recorrido.forEach(function (t) { camino.appendChild(el('span', null, t)); });

      cuerpo.textContent = '';
      if (nodo.verdict) {
        controles.style.display = '';
        var v = el('div', 'rlab-verdict ' + (nodo.tone || ''));
        var h = el('h4', null, nodo.title);
        h.style.margin = '0 0 0.35rem';
        v.appendChild(h);
        var cont = el('div');
        cont.innerHTML = nodo.html;
        v.appendChild(cont);
        cuerpo.appendChild(v);
        return;
      }

      controles.style.display = 'none';
      cuerpo.appendChild(el('p', 'rt-q', nodo.q));
      var opts = el('div', 'rt-opts');
      nodo.opts.forEach(function (o) {
        var b = el('button', 'rt-opt');
        b.type = 'button';
        b.appendChild(document.createTextNode(o.l));
        b.appendChild(el('small', null, o.h));
        b.addEventListener('click', function () {
          recorrido.push(o.l.length > 34 ? o.l.slice(0, 34) + '…' : o.l);
          ir(o.to);
        });
        opts.appendChild(b);
      });
      cuerpo.appendChild(opts);
    }

    ir(arbol.inicio, true);
  }

  /* =========================================================== boot ====== */

  function boot() {
    var q = function (sel, fn) {
      Array.prototype.forEach.call(document.querySelectorAll(sel), fn);
    };
    q('[data-keylab]', initKeylab);
    q('[data-hookslist]', initHookslist);
    q('[data-rendertrace]', initRendertrace);
    q('[data-dombench]', initDombench);
    q('[data-rtree]', initRtree);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
