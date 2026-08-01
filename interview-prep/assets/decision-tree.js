/* ============================================================================
   decision-tree.js · árboles de decisión interactivos.

   Uso:
     <div class="dtree" data-dtree="react-state"></div>

   Sirven para practicar la REGLA, no los ejemplos. En una entrevista no te van
   a preguntar "¿esto va en state?", te van a dar un caso nuevo; lo que tiene
   que estar automatizado es el criterio.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'react-state': {
      title: '¿State, prop o ref?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿El valor lo produce este componente, o se lo pasa alguien de arriba?',
          opts: [
            { label: 'Lo recibe de arriba', hint: 'El padre lo calcula y se lo baja', to: 'prop' },
            { label: 'Lo produce este componente', hint: 'Nace y vive acá adentro', to: 'q2' }
          ]
        },
        q2: {
          q: 'Cuando ese valor cambia, ¿la pantalla tiene que cambiar?',
          opts: [
            { label: 'Sí, se ve en el render', hint: 'Se muestra, o decide qué se muestra', to: 'state' },
            { label: 'No, es maquinaria interna', hint: 'El usuario nunca lo ve directamente', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Se lee durante el render, aunque sea para calcular otra cosa?',
          opts: [
            { label: 'Sí, el render lo lee', hint: 'Aparece en el cuerpo del componente', to: 'state-oculto' },
            { label: 'No, solo en effects y handlers', hint: 'Fuera del render', to: 'ref' }
          ]
        },
        prop: {
          verdict: 'prop', tone: 'good',
          title: 'Es una prop',
          html: '<p>Entrada del componente: de solo lectura desde adentro, y cuando cambia dispara un re-render. Es el <strong>contrato público</strong> del componente.</p>' +
                '<p>Si sentís la necesidad de modificarla adentro, lo que falta es o subir el estado al padre, o bajar un callback para avisarle.</p>'
        },
        state: {
          verdict: 'state', tone: 'good',
          title: 'Es state',
          html: '<p>Dato propio del componente. Cambia con su setter, dispara re-render, y dentro de un render dado <strong>está congelado</strong>: el valor que ves en el closure es el de ese render.</p>' +
                '<p>De ahí sale el bug clásico: tres <code>setCount(count + 1)</code> seguidos suman uno solo. Para eso está la forma funcional, <code>setCount(c =&gt; c + 1)</code>.</p>'
        },
        'state-oculto': {
          verdict: 'state', tone: 'warn',
          title: 'También es state',
          html: '<p><strong>Si el render lo lee, es state</strong>, aunque no se pinte directamente. Un ref leído durante el render rompe la pureza del componente y con el rendering concurrente te da bugs difíciles de reproducir.</p>' +
                '<p>La doc oficial es explícita: <em>"you shouldn\'t read (or write) the <code>current</code> value during rendering"</em>.</p>'
        },
        ref: {
          verdict: 'ref', tone: 'good',
          title: 'Es un ref',
          html: '<p>Caja mutable que sobrevive entre renders y <strong>no dispara re-render</strong>. Cuando la leés, ves siempre el último valor, no el congelado.</p>' +
                '<p>Casos típicos: el nodo del DOM, el id de un <code>setInterval</code>, un <code>AbortController</code>, el valor anterior de una prop, un flag de "ya se inicializó".</p>' +
                '<p>Ojo con la inicialización: <code>useRef(new Cliente())</code> construye el objeto en <em>cada</em> render aunque solo use el primero. El patrón correcto es <code>if (!ref.current) ref.current = new Cliente()</code>.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'react-context': {
      title: '¿Context, o hay algo mejor?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿El dato viene de una API, con su loading, su error y su caché?',
          opts: [
            { label: 'Sí, es estado de servidor', hint: 'Usuarios, pedidos, cualquier fetch', to: 'query' },
            { label: 'No, es estado de cliente', hint: 'Vive solo en el browser', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Los componentes del medio realmente no usan el dato, o es que faltó extraer un componente?',
          opts: [
            { label: 'Podría pasarlo como children', hint: 'Los del medio solo lo reenvían', to: 'composicion' },
            { label: 'No, están genuinamente lejos', hint: 'Ramas distintas del árbol', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Cada cuánto cambia ese valor?',
          opts: [
            { label: 'Casi nunca', hint: 'Tema, idioma, usuario logueado, flags', to: 'context' },
            { label: 'Seguido, o en cada tecla', hint: 'Un formulario, un carrito, un filtro', to: 'store' }
          ]
        },
        query: {
          verdict: 'React Query', tone: 'good',
          title: 'No es Context: es estado de servidor',
          html: '<p>Poner datos de una API en un Context significa reimplementar a mano el caché, la revalidación, la deduplicación de requests y los estados de carga.</p>' +
                '<p>Eso ya está resuelto: <strong>React Query o SWR</strong>. Y como traen su propio caché global, el prop drilling desaparece sin agregar acoplamiento.</p>'
        },
        composicion: {
          verdict: 'composición', tone: 'good',
          title: 'Probá composición primero',
          html: '<p>Es la recomendación explícita de la doc oficial, en la sección <em>"Before you use context"</em>: si pasás datos por capas que no los usan, muchas veces lo que faltó fue extraer un componente.</p>' +
                '<p>En vez de <code>&lt;Layout posts={posts} /&gt;</code>, hacé que <code>Layout</code> reciba <code>children</code> y escribí <code>&lt;Layout&gt;&lt;Posts posts={posts} /&gt;&lt;/Layout&gt;</code>. Se acortan las capas sin acoplar nada.</p>'
        },
        context: {
          verdict: 'Context', tone: 'good',
          title: 'Acá Context está bien',
          html: '<p>Transversal, de bajo cambio y lejos en el árbol: es exactamente el caso para el que existe. Tema, idioma, usuario autenticado, feature flags, el cliente de API.</p>' +
                '<p>Dos cuidados igual: memoizá el <code>value</code> con <code>useMemo</code> para que no cambie de identidad en cada render, y si tenés estado y dispatch, partilos en <strong>dos contexts</strong>: el dispatch es estable y así los que solo despachan nunca re-renderizan.</p>'
        },
        store: {
          verdict: 'store con selectores', tone: 'warn',
          title: 'Context te va a doler acá',
          html: '<p>Context <strong>no tiene selectores</strong>: cuando cambia el value, re-renderizan todos los consumidores, use cada uno la parte que use. Con un valor que cambia seguido y muchos consumidores, es el peor de los casos.</p>' +
                '<p>Lo que querés es una store con suscripción granular: <strong>Zustand, Jotai o Redux Toolkit</strong>. Ahí cada componente se suscribe solo a la porción que lee.</p>'
        }
      }
    }
  };

  /* Un árbol puede venir de tres lados, en este orden de prioridad:
       1. un <script type="application/json"> adentro del propio div  <- preferido
       2. el registro externo, vía window.registerTree('nombre', arbol)
       3. el objeto TREES de acá abajo (los dos árboles originales de React)
     La primera forma es la que importa: deja escribir un árbol nuevo sin tocar
     este archivo, que es lo que obligaba a cada tema a duplicar el motor. */
  function resolveTree(root) {
    var inline = root.querySelector('script[type="application/json"]');
    if (inline) {
      try { return JSON.parse(inline.textContent); }
      catch (e) { console.error('dtree: JSON inline inválido', e); return null; }
    }
    var name = root.getAttribute('data-dtree');
    return (name && (REGISTRY[name] || TREES[name])) || null;
  }

  var REGISTRY = {};

  function mount(root) {
    var tree = resolveTree(root);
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

    function go(id) {
      var node = tree.nodes[id];
      if (!node) return;
      body.innerHTML = '';

      if (node.verdict) {
        var v = document.createElement('div');
        v.className = 'dtree-verdict' + (node.tone && node.tone !== 'good' ? ' ' + node.tone : '');
        v.innerHTML = '<h4>' + node.title + '</h4>' + node.html;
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
        b.innerHTML = escapeHtml(o.label) +
                      (o.hint ? '<small>' + escapeHtml(o.hint) + '</small>' : '');
        b.addEventListener('click', function () {
          path.push(o.label);
          render();
          go(o.to);
        });
        opts.appendChild(b);
      });
      body.appendChild(opts);
    }

    function render() {
      pathEl.innerHTML = path.length
        ? path.map(function (p) { return '<span>' + escapeHtml(p) + '</span>'; }).join('')
        : '<span>empezá por acá</span>';
    }

    function escapeHtml(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    render();
    go(tree.start);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-dtree]'), mount);
  }

  /* Registrar un árbol desde otro script, antes de que monte. */
  window.registerTree = function (name, tree) { REGISTRY[name] = tree; };
  window.DecisionTree = { trees: TREES, registry: REGISTRY, mount: mount };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
