/* ============================================================================
   nosql-dtree.js · árboles de decisión del tema NoSQL.

   Uso:
     <div class="dtree" data-nosql-tree="elegir-store"></div>

   Reusa las clases .dtree-* de course.css. Es un archivo propio del tema en
   vez de un agregado a decision-tree.js porque hay ocho sesiones escribiendo
   sobre el mismo repo y ese archivo es compartido.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'elegir-store': {
      title: '¿Postgres, o algo más?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Podés enumerar hoy las consultas que va a hacer el servicio?',
          opts: [
            { label: 'No, todavía las estoy descubriendo', hint: 'Producto joven, requisitos moviéndose', to: 'sql-flex' },
            { label: 'Sí, las tengo escritas', hint: 'El acceso está cerrado y es estable', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Hay algo que una sola máquina Postgres no aguante, medido?',
          opts: [
            { label: 'No lo medí todavía', hint: 'Es una expectativa, no un número', to: 'sql-default' },
            { label: 'Sí: volumen de escritura', hint: 'Excede lo que da un primario solo', to: 'q3' },
            { label: 'Sí: latencia sub-milisegundo por clave', hint: 'Sesiones, contadores, rate limits', to: 'kv' }
          ]
        },
        q3: {
          q: '¿La escritura es un log de eventos con consultas conocidas, o son entidades de negocio?',
          opts: [
            { label: 'Log de eventos o series de tiempo', hint: 'Append pesado, lectura por rango', to: 'wide' },
            { label: 'Entidades de negocio con relaciones', hint: 'Órdenes, usuarios, facturas', to: 'sql-shard' }
          ]
        },
        'sql-flex': {
          verdict: 'relacional', tone: 'good',
          title: 'Relacional, y no es una decisión provisoria',
          html: '<p>No poder enumerar las consultas es el indicador más fuerte de todos. Un modelo NoSQL se diseña <em>a partir</em> de las consultas: si todavía las estás descubriendo, cada descubrimiento te cuesta una migración.</p>' +
                '<p>Postgres te deja preguntar cosas que no anticipaste. Ese es exactamente el valor que necesitás mientras el producto se está definiendo.</p>'
        },
        'sql-default': {
          verdict: 'relacional', tone: 'good',
          title: 'Un Postgres, y lo defendés con el costo operativo',
          html: '<p>Sin un número medido, la comparación honesta no es "cuál base es mejor para esta carga" sino "cuánto cuesta operar una segunda base". Backups probados, monitoreo que alguien mira, upgrades, revisión de seguridad, y alguien que entienda sus modos de falla a las tres de la mañana.</p>' +
                '<p>Y Postgres cubre bastante de lo que se busca afuera: <code>JSONB</code> con índice GIN para documentos, full text search, <code>SKIP LOCKED</code> para colas, y <code>pgvector</code> para embeddings.</p>'
        },
        kv: {
          verdict: 'clave-valor', tone: 'good',
          title: 'Redis o DynamoDB, en instancia aparte',
          html: '<p>Un patrón de acceso único a volumen alto es el caso donde el store especializado gana claro: sesiones, cache, contadores de rate limit, feature flags.</p>' +
                '<p>El error frecuente es meter eso en la base relacional principal y después no entender por qué se dispara el conteo de conexiones. Va aparte, y con una decisión explícita de si esa instancia es cache o datastore, porque la configuración correcta es opuesta.</p>'
        },
        wide: {
          verdict: 'wide-column', tone: 'warn',
          title: 'Cassandra o similar, sabiendo lo que firmás',
          html: '<p>Escritura masiva de eventos con consultas enumerables es el terreno donde un wide-column store da escalabilidad lineal y cero punto único de falla.</p>' +
                '<p>Lo que firmás: una tabla por consulta, duplicación deliberada del mismo dato, consistencia manejada desde la aplicación, y complejidad operativa real alrededor de compaction y tombstones. Si aparece <code>ALLOW FILTERING</code> en el código, el modelo está mal.</p>'
        },
        'sql-shard': {
          verdict: 'relacional particionado', tone: 'warn',
          title: 'Antes de cambiar de base, agotá la vertical',
          html: '<p>Entidades de negocio con relaciones son datos genuinamente relacionales, y pelearse con esa forma sale caro. Escalar vertical llega mucho más lejos de lo que la gente asume, y las réplicas de lectura resuelven la mayor parte del escalado de lecturas.</p>' +
                '<p>Si igual hay que partir, particionar Postgres o shardearlo te deja los joins y las transacciones dentro de cada partición. Cambiar de motor te los saca en todos lados.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'embeber-referenciar': {
      title: '¿Embebo o referencio?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Ese hijo tiene sentido sin su padre? ¿Alguien lo consulta por su cuenta?',
          opts: [
            { label: 'No, solo existe dentro del padre', hint: 'Ítems de una orden, una dirección', to: 'q2' },
            { label: 'Sí, se consulta solo', hint: 'Un producto, un usuario, un tag', to: 'q3' }
          ]
        },
        q2: {
          q: '¿El array crece para siempre, o tiene un techo conocido?',
          opts: [
            { label: 'Tiene techo: decenas, no miles', hint: 'Ítems de una orden, variantes', to: 'embeber' },
            { label: 'Crece sin límite', hint: 'Comentarios, eventos, mensajes', to: 'subset' }
          ]
        },
        q3: {
          q: '¿Cuántos campos de ese hijo mostrás en la vista común?',
          opts: [
            { label: 'Dos o tres: nombre, avatar', hint: 'El resto casi nunca se lee', to: 'extended' },
            { label: 'Casi todos, o cambia seguido', hint: 'Precio vigente, stock', to: 'referenciar' }
          ]
        },
        embeber: {
          verdict: 'embeber', tone: 'good',
          title: 'Embebelo',
          html: '<p>Acotado y siempre leído junto al padre: una lectura te trae todo, sin join, y la escritura es atómica sin necesidad de una transacción. Es el caso en el que un document store gana de verdad.</p>' +
                '<p>Y si además tienen que cambiar juntos, embeber deja de ser una optimización de lectura y pasa a ser la decisión transaccional: en Mongo la atomicidad es por documento.</p>'
        },
        subset: {
          verdict: 'subset pattern', tone: 'warn',
          title: 'Embebé los últimos N, referenciá el resto',
          html: '<p>El array sin techo es el anti-patrón que aparece en todos los post-mortem de Mongo, y falla en dos direcciones a la vez: leés 40.000 comentarios para mostrar 10, y cada <code>$push</code> reescribe el documento entero.</p>' +
                '<p>Medido en esta máquina: con el documento en 480 KB cada push tardaba 5.081 microsegundos, y con el documento en 5,8 MB tardaba 29.578. La colección referenciada se mantuvo plana en 4.418.</p>' +
                '<p>El patrón: los 10 más recientes embebidos para que el primer render sea una lectura, y la colección completa aparte.</p>'
        },
        extended: {
          verdict: 'extended reference', tone: 'good',
          title: 'Embebé los campos que pintás, referenciá el resto',
          html: '<p>Duplicás nombre y avatar dentro del padre para evitar el <code>$lookup</code> en la lectura común, y guardás el <code>_id</code> para cuando necesitás el objeto completo.</p>' +
                '<p>El costo es explícito: esos campos denormalizados necesitan una estrategia de actualización y, en serio, un job de reconciliación. Ningún schema te va a frenar si no la tenés.</p>'
        },
        referenciar: {
          verdict: 'referenciar', tone: 'good',
          title: 'Referencialo',
          html: '<p>Dato compartido entre muchos padres o que cambia seguido: embeberlo convierte un cambio de precio en 10.000 updates.</p>' +
                '<p>Con una excepción que conviene decir en voz alta: en una orden querés el <strong>snapshot histórico</strong> del precio y el nombre. Ahí duplicar es correcto, no es un descuido. Lo que la orden guarda no es el producto, es lo que se cobró ese día.</p>'
        }
      }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function mount(root) {
    var tree = TREES[root.getAttribute('data-nosql-tree')];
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-nosql-tree]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
