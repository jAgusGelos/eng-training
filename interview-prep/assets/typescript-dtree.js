/* ============================================================================
   typescript-dtree.js · árboles de decisión del tema TypeScript.

   Mismo mecanismo y mismas clases CSS que assets/decision-tree.js (que ya trae
   los árboles de React), pero con los árboles de este tema. Está aparte porque
   hay ocho sesiones escribiendo sobre el mismo repo y los assets compartidos no
   se tocan.

   Uso:  <div class="dtree" data-ts-dtree="ts-type-interface"></div>

   Sirven para practicar el CRITERIO, no los ejemplos. En una entrevista no te
   van a preguntar "¿acá va type o interface?", te van a dar un caso nuevo.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'ts-type-interface': {
      title: '¿type o interface?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Lo que querés nombrar es un objeto o una función, o es otra cosa?',
          opts: [
            { label: 'Una unión, una tupla, un condicional', hint: 'Cualquier cosa computada', to: 'solo-type' },
            { label: 'Un objeto o una función', hint: 'Una forma con miembros', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Ese tipo lo consume código que no controlás?',
          opts: [
            { label: 'Sí: librería, otro equipo, plugins', hint: 'Alguien puede querer extenderlo', to: 'interface' },
            { label: 'No: es un modelo interno', hint: 'Vive y muere en este repo', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Querés que una redeclaración accidental del mismo nombre sea un error?',
          opts: [
            { label: 'Sí, prefiero que explote', hint: 'Un merge malo no debería ensanchar un tipo', to: 'type-interno' },
            { label: 'Me da igual', hint: 'No es un riesgo real en este repo', to: 'convencion' }
          ]
        },
        'solo-type': {
          verdict: 'type', tone: 'good',
          title: 'No hay decisión: type alias',
          html: '<p>Una <code>interface</code> solo puede describir objetos y funciones. Una unión de literales, una tupla, un tipo condicional o un mapped type <strong>tienen</strong> que ser un alias.</p>' +
                '<p>Es la mitad de los casos reales, y por eso la pregunta "¿cuál usás siempre?" está mal formulada: en un montón de lugares no hay opción.</p>'
        },
        interface: {
          verdict: 'interface', tone: 'good',
          title: 'interface, por el declaration merging',
          html: '<p>Una interface se puede <strong>reabrir</strong>: quien la consume puede agregarle miembros sin forkear tu paquete. Es la única forma de que alguien tipee <code>req.user</code> arriba del <code>Request</code> de Express.</p>' +
                '<p>Bonus real: los mensajes de error y los tooltips muestran el <em>nombre</em> de la interface en vez de escupir la estructura entera expandida.</p>'
        },
        'type-interno': {
          verdict: 'type', tone: 'good',
          title: 'type alias, para que el duplicado sea error',
          html: '<p>Dos <code>interface</code> con el mismo nombre en el mismo scope se fusionan <strong>en silencio</strong>. Dos <code>type</code> con el mismo nombre dan <code>error TS2300: Duplicate identifier</code>, dos veces, una por declaración.</p>' +
                '<p>Para modelos internos eso es lo que querés: la fusión accidental es un tipo que se ensanchó sin que nadie lo decida.</p>'
        },
        convencion: {
          verdict: 'la del repo', tone: 'warn',
          title: 'Seguí la convención que ya está',
          html: '<p>Acá las dos andan igual, así que la decisión correcta es la que ya usa el repo. Un codebase donde aparecen las dos al azar para lo mismo se lee peor que cualquiera de las dos opciones sostenida.</p>' +
                '<p>Y si te lo preguntan en una entrevista, esa es la respuesta que suma: la consistencia importa más que la elección.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'ts-enum': {
      title: '¿enum, unión de literales o const object?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Necesitás recorrer los valores en runtime?',
          opts: [
            { label: 'No, solo los uso como tipo', hint: 'Nunca itero ni valido contra la lista', to: 'union' },
            { label: 'Sí: dropdown, validación, lookup', hint: 'Necesito un valor de verdad', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Quién consume este tipo?',
          opts: [
            { label: 'Código afuera de mi repo', hint: 'Una librería que publico', to: 'const-object' },
            { label: 'Solo código mío', hint: 'Una app, un servicio', to: 'q3' }
          ]
        },
        q3: {
          q: '¿El equipo ya estandarizó en string enums?',
          opts: [
            { label: 'Sí, y los usa consistente', hint: 'Cambiarlo sería un refactor grande', to: 'dejar-enum' },
            { label: 'No, o es un proyecto nuevo', hint: 'Todavía se puede elegir', to: 'const-object' }
          ]
        },
        union: {
          verdict: 'unión de literales', tone: 'good',
          title: "type X = 'a' | 'b'",
          html: '<p>Cero código emitido, comportamiento estructural (un string suelto con el valor correcto entra sin importar nada), y narrowing perfecto en un <code>switch</code>.</p>' +
                '<p>Lo único que no te da es un valor en runtime. Si nunca lo necesitás, es la opción más barata que hay.</p>'
        },
        'const-object': {
          verdict: 'const object', tone: 'good',
          title: 'const object + unión derivada',
          html: '<pre><code>const Rol = {Admin: \'admin\', Viewer: \'viewer\'} as const;\ntype Rol = (typeof Rol)[keyof typeof Rol];</code></pre>' +
                '<p>Te da las dos mitades de una sola definición: un objeto que podés iterar con <code>Object.values</code> y un tipo que <strong>no puede</strong> quedar desincronizado, porque se deriva del objeto.</p>' +
                '<p>Y como es estructural, quien consume tu librería escribe <code>\'admin\'</code> y listo, en vez de tener que importar tu enum.</p>'
        },
        'dejar-enum': {
          verdict: 'dejá el enum', tone: 'warn',
          title: 'Consistencia gana',
          html: '<p>Si el repo ya está lleno de string enums y son coherentes, migrar por gusto no paga. Los string enums no tienen el agujero de soundness de los numéricos.</p>' +
                '<p>Lo que sí pelearía: los <strong>numéricos</strong> (una variable <code>number</code> cualquiera entra sin error) y los <code>const enum</code> (esbuild te los degrada a enum común y perdés lo único que los justificaba).</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'ts-modelado': {
      title: '¿Cómo modelo este valor?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿El valor tiene modos que se excluyen entre sí?',
          opts: [
            { label: 'Sí: cargando, listo, error', hint: 'Está en uno y solo uno a la vez', to: 'du' },
            { label: 'No, es un objeto de datos', hint: 'Todos los campos conviven', to: 'q2' }
          ]
        },
        q2: {
          q: '¿El valor está escrito en el código, o llega de afuera?',
          opts: [
            { label: 'Escrito en el código', hint: 'Config, tabla de rutas, lista de roles', to: 'q3' },
            { label: 'Llega de afuera', hint: 'HTTP, env, archivo, cola', to: 'schema' }
          ]
        },
        q3: {
          q: '¿Querés además chequearlo contra un contrato?',
          opts: [
            { label: 'Sí, que falten claves debe fallar', hint: 'Todas las páginas necesitan ruta', to: 'satisfies' },
            { label: 'No, solo que no se ensanche', hint: 'Quiero los literales exactos', to: 'asconst' }
          ]
        },
        du: {
          verdict: 'unión discriminada', tone: 'good',
          title: 'Enumerá los estados, no los flags',
          html: '<p>Tres booleanos opcionales permiten ocho combinaciones y vos querías cuatro. Las otras cuatro no son improbables: son bugs que ya están permitidos por el tipo.</p>' +
                '<p>Cerralo con un <code>assertNever</code> en el <code>default</code>: agregar una variante pasa a ser un error de compilación <strong>en cada consumidor</strong>, y el compilador te entrega la lista de lugares a tocar.</p>'
        },
        satisfies: {
          verdict: 'as const satisfies', tone: 'good',
          title: 'Validado y preciso a la vez',
          html: '<p><code>as const satisfies Record&lt;Page, string&gt;</code> te da las dos cosas: si falta una página es <code>error TS2741</code>, y leer <code>routes.home</code> sigue devolviendo el literal <code>\'/\'</code> y no <code>string</code>.</p>' +
                '<p>La anotación sola te da lo primero y te destruye lo segundo. El <code>as</code> solo te da lo segundo y no chequea nada.</p>'
        },
        asconst: {
          verdict: 'as const', tone: 'good',
          title: 'Congelá la inferencia',
          html: '<p>Sin <code>as const</code>, <code>{method: \'GET\'}</code> se infiere como <code>{method: string}</code> y perdés el literal. Con él, cada propiedad queda <code>readonly</code> con su tipo exacto y los arrays pasan a ser tuplas.</p>' +
                '<p>Ojo: <code>readonly</code> es solo compile-time. Nada está congelado en runtime, para eso hace falta <code>Object.freeze</code>.</p>'
        },
        schema: {
          verdict: 'schema en el borde', tone: 'warn',
          title: 'Esto no se tipea, se parsea',
          html: '<p>Escribir <code>as User</code> sobre la respuesta de un fetch no chequea nada: es una promesa que te hacés a vos mismo. El compilador nunca vio ese dato.</p>' +
                '<p>Definí el schema una vez (Zod, Valibot) e inferí el tipo con <code>z.infer</code>. El chequeo de runtime y el tipo estático pasan a ser <strong>la misma definición</strong>, así que no pueden divergir.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'ts-unknown': {
      title: 'Tengo un valor que no conozco, ¿qué hago?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿El valor cruzó un borde del proceso?',
          opts: [
            { label: 'Sí: red, disco, env, cola', hint: 'Nadie de mi código lo produjo', to: 'schema' },
            { label: 'No, viene de mi propio código', hint: 'Un any de una librería, un catch', to: 'q2' }
          ]
        },
        q2: {
          q: '¿El chequeo entra en un typeof, instanceof o in?',
          opts: [
            { label: 'Sí, es un chequeo simple', hint: 'Un tipo primitivo, una clase, una propiedad', to: 'inline' },
            { label: 'No, es una forma compleja', hint: 'Varios campos, anidado', to: 'q3' }
          ]
        },
        q3: {
          q: 'Si el chequeo falla, ¿el código sigue o corta?',
          opts: [
            { label: 'Sigue por otra rama', hint: 'Hay un caso alternativo razonable', to: 'predicado' },
            { label: 'Corta, es un invariante', hint: 'Si falla, algo está roto', to: 'assert' }
          ]
        },
        inline: {
          verdict: 'narrowing directo', tone: 'good',
          title: 'Chequealo en línea',
          html: '<p><code>typeof</code>, <code>instanceof</code>, <code>in</code>, comparar contra un literal, <code>Array.isArray</code>: el compilador sigue el control flow y adentro de la rama el tipo ya está angostado. No hace falta nada más.</p>' +
                '<p>El error clásico es extraer ese chequeo a un helper que devuelve <code>boolean</code>: ahí el narrowing se pierde entero y volvés a <code>error TS18047</code>.</p>'
        },
        predicado: {
          verdict: 'type predicate', tone: 'warn',
          title: 'v is T, con la advertencia',
          html: '<p>Un predicado te devuelve el narrowing en el call site. Pero el compilador <strong>no verifica que el cuerpo chequee lo que declarás</strong>: un predicado que hace <code>return true</code> compila.</p>' +
                '<p>O sea que es un cast disfrazado de validación, y encima uno que se pudre solo: agregás un campo al tipo, nadie toca el predicado, y sigue certificando objetos incompletos.</p>'
        },
        assert: {
          verdict: 'assertion function', tone: 'good',
          title: 'asserts v is T',
          html: '<p>Chequea y tira, y después de la llamada el valor queda angostado para todo el scope. Es la alternativa honesta al operador <code>!</code>.</p>' +
                '<p>Misma ergonomía que el signo de admiración y muchísimo mejor modo de falla: en vez de un <code>Cannot read properties of undefined</code> tres capas más adelante, explota en la línea exacta donde la suposición dejó de ser cierta, con el mensaje que escribiste vos.</p>'
        },
        schema: {
          verdict: 'schema', tone: 'good',
          title: 'Parsealo, no lo valides',
          html: '<p>Un <code>validate</code> devuelve boolean y te deja con el mismo valor sin tipar, así que nada impide usarlo sin validar más adelante. Un <code>parse</code> devuelve el valor <strong>tipado</strong>: tenerlo en la mano ya es la prueba de que el chequeo corrió.</p>' +
                '<p>Y con el schema como fuente única (<code>z.infer</code>) el chequeo y el tipo no pueden discrepar, que es el modo de falla de escribir los dos a mano.</p>'
        }
      }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function mount(root) {
    var tree = TREES[root.getAttribute('data-ts-dtree')];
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

    render();
    go(tree.start);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ts-dtree]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
