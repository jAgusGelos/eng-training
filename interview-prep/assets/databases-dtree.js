/* ============================================================================
   databases-dtree.js · árboles de decisión del tema Databases.

   Uso:
     <div class="dtree" data-db-tree="db-escalar"></div>

   Reusa las clases .dtree* de course.css (no las duplica) y usa un atributo
   propio, data-db-tree, para no chocar con decision-tree.js. Igual que el
   componente compartido, sirve para practicar el CRITERIO: en la entrevista
   te van a dar un caso nuevo, no uno de estos.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'db-escalar': {
      title: '¿Cuál es el próximo paso para escalar?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Ya sabés qué queries consumen el tiempo de la base, ordenadas por tiempo TOTAL?',
          opts: [
            { label: 'No lo miré todavía', hint: 'O lo miré ordenado por tiempo medio', to: 'medir' },
            { label: 'Sí, ya está medido', hint: 'pg_stat_statements por total_exec_time', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Los queries top están sanos, o hay índices faltantes y N+1?',
          opts: [
            { label: 'Hay queries para arreglar', hint: 'Seq Scan, N+1, filtros no sargables', to: 'arreglar' },
            { label: 'Ya están optimizados', hint: 'Planes limpios, índices puestos', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Cuántas conexiones abiertas tenés contra max_connections?',
          opts: [
            { label: 'Muchas, o no sé', hint: 'Instancias autoescaladas, serverless', to: 'pool' },
            { label: 'Pocas y estables', hint: 'Pool chico y acotado por instancia', to: 'q4' }
          ]
        },
        q4: {
          q: '¿Hay lecturas repetidas y calientes, del tipo la misma página de producto?',
          opts: [
            { label: 'Sí, mucha repetición', hint: 'Config, catálogo, home', to: 'cache' },
            { label: 'No, cada request es distinto', hint: 'Lecturas dispersas', to: 'q5' }
          ]
        },
        q5: {
          q: '¿Ya estás en la instancia más grande que ofrece tu proveedor?',
          opts: [
            { label: 'No, hay hardware arriba', hint: 'Queda RAM o CPU para comprar', to: 'vertical' },
            { label: 'Sí, tope de máquina', hint: 'No queda a dónde crecer', to: 'q6' }
          ]
        },
        q6: {
          q: '¿El cuello es de lecturas o de escrituras?',
          opts: [
            { label: 'Lecturas', hint: 'Reportes, listados, dashboards', to: 'replicas' },
            { label: 'Escrituras', hint: 'Ingesta, eventos, alta concurrencia', to: 'q7' }
          ]
        },
        q7: {
          q: '¿El problema es el volumen total de datos o el ritmo de escritura?',
          opts: [
            { label: 'El volumen acumulado', hint: 'Tablas enormes, retención cara', to: 'particionar' },
            { label: 'El ritmo de escritura', hint: 'Un primario no da abasto', to: 'shard' }
          ]
        },
        medir: {
          verdict: 'medir', tone: 'warn',
          title: 'Paso cero: medí antes de tocar nada',
          html: '<p>Casi todo "necesitamos escalar" es un índice que falta o un N+1. Y se busca ordenando por <code>total_exec_time</code>, no por <code>mean_exec_time</code>.</p>' +
                '<p>Medido en esta máquina: un lookup de <strong>0,006 ms</strong> llamado 300.000 veces consume <strong>1873 ms</strong>, más del doble que el reporte mensual de <strong>913 ms</strong> que corre una vez. Ordenar por media te manda a optimizar el reporte, que no es el problema.</p>'
        },
        arreglar: {
          verdict: 'arreglar las queries', tone: 'good',
          title: 'Arreglá el workload primero',
          html: '<p>Es el paso más barato y el que más headroom devuelve. Un índice bien puesto puede sacarte el problema entero de encima sin agregar una sola pieza de infraestructura.</p>' +
                '<p>Recién cuando los planes están limpios tiene sentido pensar en máquinas. Escalar una query mal escrita es pagar hardware para hacer más rápido algo que no habría que hacer.</p>'
        },
        pool: {
          verdict: 'connection pooling', tone: 'good',
          title: 'Poné un pooler',
          html: '<p>Postgres usa un proceso por conexión. Medido acá: <strong>1,42 MB por conexión inactiva</strong>, y al llegar al techo la app deja de conectar con <code>FATAL: remaining connection slots are reserved…</code>. Es una caída total, no una degradación.</p>' +
                '<p>PgBouncer en modo transaction es un cambio de configuración, sin tocar código. El costo: rompe prepared statements del server, variables de sesión, <code>LISTEN/NOTIFY</code> y tablas temporales.</p>'
        },
        cache: {
          verdict: 'cache', tone: 'good',
          title: 'Sacá las lecturas calientes de la base',
          html: '<p>Un puñado de queries suele explicar la mayoría de la carga. Un cache con un TTL sensato las borra del mapa.</p>' +
                '<p>El costo real es la invalidación: desde el momento que ponés cache, todo dato que mostrás puede estar viejo, y tenés que decidir explícitamente cuánto. Esa decisión no se puede posponer.</p>'
        },
        vertical: {
          verdict: 'escalar vertical', tone: 'good',
          title: 'Comprá una máquina más grande',
          html: '<p>Está subestimado y no cuesta tiempo de ingeniería, que es el recurso caro. Una máquina moderna con cientos de GB de RAM aguanta cargas que la gente asume que necesitan un sistema distribuido.</p>' +
                '<p>Medido acá con 16 cores: <strong>4355 tps</strong> de pico en pgbench read-write. La mayoría de los sistemas nunca llegan a acercarse a eso.</p>'
        },
        replicas: {
          verdict: 'réplicas de lectura', tone: 'warn',
          title: 'Réplicas, con los ojos abiertos',
          html: '<p>Reparten lecturas y no hacen <strong>nada</strong> por las escrituras: todas siguen pasando por un primario.</p>' +
                '<p>Y traen lag. Medido acá con 32 clientes escribiendo: entre <strong>68 kB y 181 kB</strong> de atraso, sobre loopback. Tenés que decidir, lectura por lectura, cuál tolera datos viejos y cuál va al primario igual.</p>'
        },
        particionar: {
          verdict: 'particionar', tone: 'good',
          title: 'Particioná dentro de la misma base',
          html: '<p>Sigue siendo una sola base, así que conservás joins y transacciones. Lo que ganás es manejabilidad, sobre todo la retención.</p>' +
                '<p>Medido acá: borrar 2.509.543 filas con <code>DELETE</code> tardó <strong>1157 ms</strong> y dejó la tabla más grande que antes. <code>DROP</code> de la partición equivalente: <strong>14,3 ms</strong>, con el espacio devuelto al toque.</p>'
        },
        shard: {
          verdict: 'sharding', tone: 'bad',
          title: 'Último recurso, y cambia cómo escribís código',
          html: '<p>Es el único paso que te cambia el modelo de programación: se acabaron los joins entre shards, las transacciones entre shards, y te comprás un problema de rebalanceo para siempre.</p>' +
                '<p>Si llegaste acá de verdad, hashing consistente con virtual nodes para colocar las claves. Medido acá con 200.000 claves: <code>hash % N</code> mueve el <strong>79,7 %</strong> al pasar de 4 a 5 nodos; el ring con 150 vnodes mueve el <strong>18,1 %</strong>.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'db-elegir': {
      title: '¿Qué base uso para este sistema?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Podés enumerar hoy todos los patrones de acceso que va a tener el sistema?',
          opts: [
            { label: 'No, es un producto nuevo', hint: 'Las preguntas van a cambiar', to: 'relacional' },
            { label: 'Sí, están acotados', hint: 'Sé exactamente qué se consulta', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Ya verificaste que Postgres no cubre ese caso con una extensión?',
          opts: [
            { label: 'No lo revisé', hint: 'jsonb, PostGIS, pgvector, tsvector', to: 'revisar' },
            { label: 'Sí, no alcanza', hint: 'Tengo un motivo concreto', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Qué es lo que específicamente no entra?',
          opts: [
            { label: 'Volumen de escritura', hint: 'Más de lo que un primario aguanta', to: 'lsm' },
            { label: 'Latencia sub-ms a alto QPS', hint: 'Key-value caliente', to: 'redis' },
            { label: 'Búsqueda por relevancia', hint: 'Ranking, facetas, tolerancia a typos', to: 'search' },
            { label: 'Escaneos analíticos', hint: 'Agregaciones sobre millones de filas', to: 'olap' }
          ]
        },
        relacional: {
          verdict: 'Postgres', tone: 'good',
          title: 'Relacional, y probablemente Postgres',
          html: '<p>Si no podés enumerar las queries, lo que necesitás es <strong>flexibilidad para preguntar cosas que todavía no se te ocurrieron</strong>. Un modelo rígido te pelea en cada cambio de requisitos.</p>' +
                '<p>Y el costo de salida importa: irse de Postgres es trabajo conocido con herramientas; irse de un store propietario con modelo a medida y sin SQL es una reescritura.</p>'
        },
        revisar: {
          verdict: 'revisar primero', tone: 'warn',
          title: 'Antes de sumar una pieza, mirá qué ya tenés',
          html: '<p>Documentos con <code>jsonb</code> + GIN. Full text con <code>tsvector</code>. Geo con PostGIS. Vectores con pgvector. Cola de trabajos con <code>FOR UPDATE SKIP LOCKED</code>. Series de tiempo con particiones o TimescaleDB. Pub/sub con <code>LISTEN/NOTIFY</code>.</p>' +
                '<p>Cada datastore que agregás necesita backups probados, monitoreo, upgrades y alguien que entienda sus modos de falla a las 3 de la mañana. Un equipo de cinco con tres bases especializadas las opera mal a las tres.</p>'
        },
        lsm: {
          verdict: 'motor LSM', tone: 'good',
          title: 'Cassandra o Scylla',
          html: '<p>Motores LSM: las escrituras van a un memtable en memoria y bajan a disco como archivos ordenados inmutables, siempre secuencial. Por eso brillan en ingesta.</p>' +
                '<p>Lo pagás en lectura (una clave puede estar en varios SSTables, por eso los Bloom filters) y en compaction, que es una responsabilidad operativa real, no un set-and-forget.</p>'
        },
        redis: {
          verdict: 'Redis', tone: 'good',
          title: 'Key-value en memoria',
          html: '<p>Para acceso por clave a muy alto QPS con latencia sub-milisegundo. Ojo con tratarlo como base: la durabilidad es configurable y por default no es la de Postgres.</p>' +
                '<p>Si lo que buscabas era sacar lecturas repetidas de encima de la base, esto es cache, no una segunda fuente de verdad. Mantené clara la diferencia.</p>'
        },
        search: {
          verdict: 'Elasticsearch', tone: 'warn',
          title: 'Buscador dedicado, si de verdad hace falta',
          html: '<p>Ranking por relevancia, facetas y tolerancia a errores de tipeo a escala. Probá antes con <code>tsvector</code> + GIN: cubre bastante más de lo que la gente asume.</p>' +
                '<p>El costo es que ahora tenés dos copias del dato y un pipeline que puede romperse o atrasarse, con todo lo que eso implica.</p>'
        },
        olap: {
          verdict: 'columnar', tone: 'good',
          title: 'Warehouse o motor columnar',
          html: '<p>Medido acá con 2 M de filas: la misma respuesta cuesta 181.819 bloques sobre una tabla de 23 columnas y 14.720 sobre una de 4. Doce veces menos datos tocados por leer solo lo que la query necesita.</p>' +
                '<p>La escalera pragmática: réplica dedicada a analytics, después export nocturno a un columnar, y recién ahí un warehouse con CDC. Pocos necesitan Snowflake el día uno.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'db-tenancy': {
      title: '¿Qué modelo de multi-tenancy?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Algún cliente exige aislamiento contractual o residencia de datos en una región?',
          opts: [
            { label: 'Sí, está en el contrato', hint: 'Compliance, enterprise, sector regulado', to: 'db-por-tenant' },
            { label: 'No por ahora', hint: 'Todos los clientes son parecidos', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Cuántos tenants esperás en un año?',
          opts: [
            { label: 'Decenas o pocos cientos', hint: 'Cada uno grande', to: 'q3' },
            { label: 'Miles o más', hint: 'Long tail de cuentas chicas', to: 'compartido' }
          ]
        },
        q3: {
          q: '¿Necesitás borrar, exportar o restaurar un tenant sin tocar a los demás?',
          opts: [
            { label: 'Sí, seguido', hint: 'Pedidos de compliance, offboarding', to: 'schema' },
            { label: 'Casi nunca', hint: 'Se puede resolver con queries', to: 'compartido' }
          ]
        },
        compartido: {
          verdict: 'schema compartido + RLS', tone: 'good',
          title: 'Una tabla, columna tenant_id, y RLS',
          html: '<p>Lo más barato de operar: un schema, una migración, un pool. El riesgo es que un <code>WHERE</code> olvidado filtra datos entre clientes, que es la peor clase de bug.</p>' +
                '<p>Por eso RLS: el filtro lo pone la base, no cada developer. Medido acá: sin <code>FORCE ROW LEVEL SECURITY</code> el <strong>owner de la tabla ve las 10 filas</strong> en vez de las 5 suyas. Y un superuser las ve igual, con FORCE puesto. La app no debe conectarse ni como owner ni como superuser.</p>' +
                '<p>Todo índice tiene que empezar por <code>tenant_id</code>, o el aislamiento te sale caro además de frágil.</p>'
        },
        schema: {
          verdict: 'schema por tenant', tone: 'warn',
          title: 'Separación real, migraciones multiplicadas',
          html: '<p>Backup, export y borrado por tenant salen naturales, que es lo que pide compliance. Y el aislamiento no depende de que nadie se olvide un filtro.</p>' +
                '<p>El costo aparece a escala: cada migración corre N veces, y Postgres se degrada con decenas de miles de tablas. Con mil tenants, un ALTER TABLE es mil ejecuciones y una ventana de mantenimiento de verdad.</p>'
        },
        'db-por-tenant': {
          verdict: 'base por tenant', tone: 'bad',
          title: 'El aislamiento más fuerte, el costo más alto',
          html: '<p>Restaurás un cliente sin tocar a los otros, tuneás recursos por cuenta, y ponés los datos en la región que el contrato pida.</p>' +
                '<p>Es lo más caro de operar y el manejo de conexiones se vuelve un problema serio: cada tenant necesita su propio pool. Sumado a lo que medimos, 1,42 MB por conexión inactiva, la cuenta se va rápido.</p>' +
                '<p>Lo que casi todas las SaaS terminan haciendo: híbrido. Pool compartido para el long tail, base dedicada para las cuentas enterprise que lo pagan. Diseñá para poder <strong>mover</strong> un tenant entre los dos.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'db-consistencia': {
      title: '¿Este dato necesita ACID?',
      start: 'q1',
      nodes: {
        q1: {
          q: 'Si este dato queda mal por unos segundos, ¿qué pasa?',
          opts: [
            { label: 'Se pierde o duplica plata', hint: 'Pagos, saldos, stock', to: 'acid' },
            { label: 'Alguien ve un número raro', hint: 'Contadores, feeds, recomendados', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Y si dos escrituras concurrentes se pisan, alguien lo nota?',
          opts: [
            { label: 'Sí, es un permiso o un estado', hint: 'Roles, membresías, flags', to: 'acid' },
            { label: 'No, converge y ya', hint: 'Vistas, likes, métricas', to: 'base' }
          ]
        },
        acid: {
          verdict: 'ACID', tone: 'good',
          title: 'Transacción, y en una sola base',
          html: '<p>Plata, inventario y permisos necesitan garantías transaccionales. El costo es coordinación, o sea latencia, y un techo al escalado horizontal.</p>' +
                '<p>Si este dato vive repartido entre servicios, lo que te queda es una saga con compensaciones semánticas: no se des-cobra una tarjeta, se emite un reembolso. Y si dos servicios siempre cambian juntos, eso es señal de que el límite entre ellos está mal puesto.</p>'
        },
        base: {
          verdict: 'BASE', tone: 'good',
          title: 'Eventualmente consistente, y está bien',
          html: '<p>Un contador de vistas metido en una transacción gasta throughput en algo que nadie notaría si estuviera un poco mal. Incrementalo en Redis y volcalo por lotes.</p>' +
                '<p>El costo honesto: BASE no elimina el problema de consistencia, lo muda a tu código. Deduplicación, resolución de conflictos, orden. Para siempre, incluyendo el código que escriba alguien que entre en dos años.</p>' +
                '<p>La decisión es <strong>por tipo de dato</strong>, no por empresa. En el mismo producto conviven las dos.</p>'
        }
      }
    }
  };

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function mount(root) {
    var tree = TREES[root.getAttribute('data-db-tree')];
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

    function render() {
      pathEl.innerHTML = path.length
        ? path.map(function (p) { return '<span>' + escapeHtml(p) + '</span>'; }).join('')
        : '<span>empezá por acá</span>';
    }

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

    render();
    go(tree.start);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-db-tree]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
