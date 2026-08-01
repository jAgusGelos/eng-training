/* ============================================================================
   nestjs-dtree.js · árboles de decisión del tema NestJS.

   Uso:
     <div class="dtree" data-ndtree="nest-scope"></div>

   Reusa las clases .dtree* de course.css. Es el mismo motor que
   assets/decision-tree.js pero con su propio registro, para no tocar un asset
   compartido mientras hay otras sesiones escribiendo en el repo.

   La idea es la misma que allá: lo que hay que automatizar es el criterio, no
   el ejemplo. En la entrevista te van a dar un caso que no viste.
   ========================================================================= */

(function () {
  'use strict';

  var TREES = {

    /* ------------------------------------------------------------------ */
    'nest-di-error': {
      title: 'Nest can\'t resolve dependencies: ¿qué pasó?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿La app llega a arrancar Nest, o muere antes con un error de JavaScript?',
          opts: [
            { label: 'Muere antes, ReferenceError', hint: 'Cannot access X before initialization', to: 'tdz' },
            { label: 'Llega, y Nest tira su error', hint: 'Nest can\'t resolve dependencies of…', to: 'q2' }
          ]
        },
        q2: {
          q: 'En el mensaje, ¿el argumento que falta tiene nombre?',
          opts: [
            { label: 'Sí, lo nombra', hint: '"the argument OrdersRepository at index [0]"', to: 'noexport' },
            { label: 'No, solo dice el índice', hint: '"the argument at index [0]"', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Esa clase la importás con import type, o hay un ciclo entre los dos archivos?',
          opts: [
            { label: 'La importo con import type', hint: 'O con un import que el bundler borró', to: 'importtype' },
            { label: 'Los dos archivos se importan entre sí', hint: 'A importa B y B importa A', to: 'ciclo' }
          ]
        },
        noexport: {
          verdict: 'falta un export', tone: 'good',
          title: 'El provider existe: su módulo no lo exporta',
          html: '<p>Que el mensaje <strong>nombre el token</strong> es la señal. El token se resolvió a una clase real, así que la metadata está bien; lo que falla es la visibilidad.</p>' +
                '<p>Nest solo ve lo que está declarado en el mismo módulo o exportado por un módulo importado. Andá al módulo dueño de esa clase y agregala a <code>exports</code>, y al consumidor y agregá el módulo a <code>imports</code>. Las dos cosas, no una.</p>' +
                '<p>Salida real de Nest 11.1.28: <code>Nest can\'t resolve dependencies of the Consumidor (?). Please make sure that the argument Secreto at index [0] is available in the ModuloB module.</code></p>'
        },
        ciclo: {
          verdict: 'dependencia circular', tone: 'warn',
          title: 'Hay un ciclo y el token llegó undefined',
          html: '<p>Cuando el mensaje <strong>no nombra el argumento</strong> es porque en <code>design:paramtypes</code> ese índice vale <code>undefined</code>: el módulo del otro archivo todavía no terminó de evaluarse cuando este leyó su metadata.</p>' +
                '<p>El parche mecánico es <code>forwardRef(() =&gt; Otro)</code> en <strong>los dos lados</strong>, y también en los <code>imports</code> de los módulos si el ciclo es entre módulos. Verificado: con forwardRef en ambos constructores, la misma app bootea.</p>' +
                '<p>Que funcione no lo hace la respuesta. Un ciclo casi siempre es un concepto que ninguno de los dos módulos nombró: extraelo a un tercero, o invertí una de las direcciones con un evento.</p>'
        },
        importtype: {
          verdict: 'import type', tone: 'bad',
          title: 'El import se borró en la compilación',
          html: '<p><code>import type</code> desaparece del JavaScript emitido, así que en runtime el valor es <code>undefined</code> y Nest no tiene qué buscar. Da exactamente el mismo error que un ciclo, y por eso Nest 11 lo menciona explícitamente entre las causas.</p>' +
                '<p>Se arregla sacando el <code>type</code>. Ojo también con <code>verbatimModuleSyntax</code> y con reglas de lint que "optimizan" imports a type imports: en una clase que se inyecta, el import tiene que sobrevivir.</p>'
        },
        tdz: {
          verdict: 'ciclo en el mismo archivo', tone: 'bad',
          title: 'Ni siquiera llegaste a Nest',
          html: '<p><code>ReferenceError: Cannot access \'Orders\' before initialization</code> es JavaScript puro, no Nest. Pasa cuando las dos clases del ciclo están en el <strong>mismo archivo</strong>: el <code>__metadata("design:paramtypes", [Orders])</code> de la primera se evalúa antes de que <code>Orders</code> exista.</p>' +
                '<p>Lo verifiqué: mismo ciclo en un archivo tira TDZ, y repartido en dos archivos tira el error de Nest con el índice sin nombre. Es el mismo problema con dos caras según dónde pusiste las clases.</p>' +
                '<p>Una clase por archivo evita la cara fea, y no arregla el ciclo: arreglalo igual.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'nest-scope': {
      title: '¿Este provider necesita ser REQUEST?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿El provider necesita datos que cambian por request (tenant, usuario, trace id)?',
          opts: [
            { label: 'No, es lógica pura o infra', hint: 'Un service, un repo, un cliente HTTP', to: 'default' },
            { label: 'Sí, depende del request', hint: 'Multi-tenant, usuario actual, correlación', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Cuántos providers dependen de este, directa o transitivamente?',
          opts: [
            { label: 'Casi todos', hint: 'Es infraestructura de base', to: 'q3' },
            { label: 'Uno o dos, y no están en el camino caliente', hint: 'Un handler puntual', to: 'request-ok' }
          ]
        },
        q3: {
          q: '¿Los requests se pueden agrupar por un atributo estable, como el tenant?',
          opts: [
            { label: 'Sí, hay N tenants y se repiten', hint: 'Diez clientes, mil requests cada uno', to: 'durable' },
            { label: 'No, cada request es único', hint: 'Trace id, usuario individual', to: 'als' }
          ]
        },
        'default': {
          verdict: 'DEFAULT', tone: 'good',
          title: 'Dejalo singleton',
          html: '<p>Una instancia para toda la vida del proceso, construida en el bootstrap. Sin costo por request.</p>' +
                '<p>La única regla que tenés que respetar: <strong>no guardes estado del request en el service</strong>. Esa instancia la comparten todos los requests concurrentes, así que un campo <code>this.usuarioActual</code> es una fuga de datos de un usuario al response de otro. Es un bug severo y se escribe sin querer.</p>'
        },
        'request-ok': {
          verdict: 'REQUEST', tone: 'good',
          title: 'Acá REQUEST está bien',
          html: '<p>Pocos dependientes y fuera del camino caliente: el costo es real pero acotado, y a cambio la dependencia queda explícita en el constructor, que es más fácil de leer que un contexto ambiente.</p>' +
                '<p>Dejá un comentario diciendo por qué, porque el próximo que agregue un provider arriba de este se va a llevar el scope sin enterarse.</p>'
        },
        durable: {
          verdict: 'durable provider', tone: 'warn',
          title: 'Esto es lo que resuelven los durable providers',
          html: '<p>Es el caso que la doc oficial usa para explicarlos: multi-tenant, donde el request-scope contagiaría media aplicación. Un <code>ContextIdStrategy</code> agrupa los requests por tenant y Nest reusa <strong>un sub-árbol de DI por tenant</strong> en vez de uno por request.</p>' +
                '<p>Diez clientes son diez sub-árboles cacheados, no treinta mil instancias efímeras. Es la respuesta que da la propia doc y rara vez aparece en una entrevista: decirla suma bastante.</p>' +
                '<p>El costo es que tenés que escribir y mantener la estrategia, y que un bug ahí te cruza datos entre tenants, que es exactamente lo que querías evitar.</p>'
        },
        als: {
          verdict: 'AsyncLocalStorage', tone: 'good',
          title: 'Contexto ambiente, todo sigue siendo singleton',
          html: '<p>Un middleware abre un <code>als.run({ traceId, userId }, next)</code> y cualquier provider, por más profundo que esté, lee el store. Cero instancias por request.</p>' +
                '<p>El costo es honesto: el contexto es <strong>implícito</strong>. No se ve en el constructor, no lo tipa nadie, y si ese mismo service lo llama un cron o un consumer de cola, el store viene vacío y explota en un lugar que no tiene nada que ver. Poné un mensaje de error que diga qué falta.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'nest-validacion': {
      title: '¿Cómo valido la entrada de este endpoint?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Ya hay class-validator en el proyecto y funcionando?',
          opts: [
            { label: 'Sí, es lo que usa todo el codebase', hint: 'DTOs con decoradores por todos lados', to: 'q2' },
            { label: 'No, es un proyecto nuevo', hint: 'Todavía no hay nada decidido', to: 'q3' }
          ]
        },
        q2: {
          q: '¿Generás la doc de la API con el módulo de Swagger de Nest?',
          opts: [
            { label: 'Sí, el schema sale de los DTOs', hint: 'ApiProperty, plugin de swagger', to: 'class-validator' },
            { label: 'No, la doc va por otro lado', hint: 'Escrita a mano, o no hay', to: 'q3' }
          ]
        },
        q3: {
          q: '¿El shape de la entrada es simple, o hay uniones y validaciones cruzadas entre campos?',
          opts: [
            { label: 'Campos sueltos con reglas simples', hint: 'Requerido, rango, formato', to: 'class-validator' },
            { label: 'Uniones discriminadas, reglas cruzadas', hint: 'Si A es X entonces B es obligatorio', to: 'zod' }
          ]
        },
        'class-validator': {
          verdict: 'class-validator', tone: 'good',
          title: 'Quedate con lo idiomático',
          html: '<p>Es lo que espera el <code>ValidationPipe</code> sin configurar nada, y es de donde el generador de Swagger saca el schema. Cambiarlo en un codebase que ya lo usa cuesta mucho más de lo que devuelve.</p>' +
                '<p>La contra hay que decirla igual: <strong>el tipo y las reglas están escritos dos veces</strong>, una en TypeScript y otra en decoradores, y nada obliga a que coincidan. Se desincronizan y el compilador no se entera.</p>' +
                '<p>Prendé <code>whitelist</code> y revisá que los objetos anidados tengan <code>@Type</code>, que es donde falla en silencio.</p>'
        },
        zod: {
          verdict: 'Zod con un pipe propio', tone: 'good',
          title: 'Una sola fuente de verdad',
          html: '<p>El schema y el tipo de TypeScript salen de la misma definición con <code>z.infer</code>, así que no pueden divergir. Y las uniones discriminadas y las validaciones cruzadas con <code>refine</code> se expresan mucho mejor que con decoradores.</p>' +
                '<p>Además no depende de la metadata de decoradores, o sea que sirve igual para validar variables de entorno, payloads de cola y respuestas de APIs externas: un solo mecanismo para todos los bordes.</p>' +
                '<p>El costo: escribís tu propio pipe (son diez líneas) y perdés la integración automática con el generador de Swagger, que hay que resolver aparte.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'nest-transporte': {
      title: '¿Qué transporte, o ni siquiera eso?',
      start: 'q0',
      nodes: {
        q0: {
          q: '¿El que llama necesita la respuesta para poder seguir?',
          opts: [
            { label: 'Sí, es request-response', hint: 'El usuario espera el resultado', to: 'q1' },
            { label: 'No, puede terminar sin eso', hint: 'Mandar un mail, generar un PDF', to: 'q2' }
          ]
        },
        q1: {
          q: '¿Están en el mismo despliegue?',
          opts: [
            { label: 'Sí, es el mismo servicio', hint: 'Dos módulos del mismo proceso', to: 'monolito' },
            { label: 'No, son servicios distintos', hint: 'Equipos y despliegues separados', to: 'grpc' }
          ]
        },
        q2: {
          q: '¿Qué pasa si el mensaje se pierde?',
          opts: [
            { label: 'Nada grave, es best-effort', hint: 'Un ping de presencia, un contador', to: 'redis' },
            { label: 'Hay que procesarlo sí o sí', hint: 'Un cobro, un mail de recibo', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Necesitás releer el histórico, u orden garantizado por clave?',
          opts: [
            { label: 'No, es una cola de tareas', hint: 'Cada mensaje se procesa y se olvida', to: 'rabbit' },
            { label: 'Sí, quiero replay y varios consumidores', hint: 'Analytics, event sourcing, CDC', to: 'kafka' }
          ]
        },
        monolito: {
          verdict: 'llamada directa', tone: 'good',
          title: 'No metas un transporte',
          html: '<p>Si están en el mismo proceso, inyectá el service y llamalo. Un <code>Transport.TCP</code> entre dos módulos del mismo deploy te agrega latencia, serialización y un modo de falla nuevo a cambio de nada.</p>' +
                '<p>La frontera de módulo de Nest ya te da el desacople que buscabas, y moverla después es un refactor. Moverla cuando ya es una llamada de red es un proyecto.</p>'
        },
        grpc: {
          verdict: 'gRPC', tone: 'good',
          title: 'gRPC, o HTTP si ya lo tenés',
          html: '<p>Para request-response entre servicios, gRPC te da contrato tipado, streaming y menos overhead que JSON sobre HTTP. Nest lo soporta con los mismos decoradores.</p>' +
                '<p>El costo: el <code>.proto</code> es un artefacto más para versionar, y debuggear con curl deja de ser posible. Si tenés dos servicios y no un enjambre, HTTP con un cliente tipado suele alcanzar.</p>'
        },
        redis: {
          verdict: 'Redis pub/sub', tone: 'warn',
          title: 'Fire and forget de verdad',
          html: '<p>Redis pub/sub <strong>no persiste nada</strong>. Un suscriptor que estaba caído no se entera de lo que pasó mientras tanto, y no hay forma de recuperarlo.</p>' +
                '<p>Está bien para lo que es genuinamente descartable. Si en algún momento pensás "bueno, pero sería feo perderlo", ya no es este caso: mirá Redis Streams, que es otro transporte.</p>'
        },
        rabbit: {
          verdict: 'RabbitMQ o BullMQ', tone: 'good',
          title: 'Cola durable con acks',
          html: '<p>Colas durables, acknowledgement manual, reintentos con backoff y dead letter. Para tareas que tienen que pasar, es lo que necesitás.</p>' +
                '<p>Dentro de una app Nest, si el productor y el consumidor son tuyos, <strong>BullMQ sobre Redis</strong> suele ser menos infraestructura que Rabbit y te da la misma semántica más una UI. Rabbit gana cuando hay ruteo complejo o consumidores en otros lenguajes.</p>' +
                '<p>En los dos casos: <code>noAck: false</code> o su equivalente, y consumidores idempotentes. La entrega es <em>at least once</em>, no <em>exactly once</em>.</p>'
        },
        kafka: {
          verdict: 'Kafka', tone: 'warn',
          title: 'Log ordenado y retenido',
          html: '<p>Kafka no es una cola, es un log particionado que se retiene. Varios grupos de consumidores leen a su ritmo y podés releer desde cualquier offset, que es lo que hace posible reprocesar un mes de eventos cuando encontrás un bug.</p>' +
                '<p>El costo operativo es de otro orden: particiones, rebalanceos, lag por grupo, retención. Como cola de tareas es sobredimensionado y encima peor, porque el reintento individual no es su modelo.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'nest-tiempo-real': {
      title: '¿WebSockets, SSE o polling?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿Los datos viajan en las dos direcciones, o solo del servidor al cliente?',
          opts: [
            { label: 'Solo del servidor al cliente', hint: 'Notificaciones, progreso, estado', to: 'q2' },
            { label: 'En las dos', hint: 'Chat, cursores compartidos, juego', to: 'ws' }
          ]
        },
        q2: {
          q: '¿Cada cuánto cambia el dato?',
          opts: [
            { label: 'Varias veces por minuto o más', hint: 'Un progreso, un feed vivo', to: 'sse' },
            { label: 'Cada varios minutos', hint: 'Un contador, un estado de import', to: 'polling' }
          ]
        },
        ws: {
          verdict: 'WebSockets', tone: 'warn',
          title: 'Gateway, y acordate del adapter',
          html: '<p>Bidireccional de verdad es el caso de los WebSockets. En Nest un gateway te da la misma inyección de dependencias, guards, pipes e interceptors que un controller.</p>' +
                '<p><strong>Con más de una instancia necesitás el adapter de Redis.</strong> Sin él, un emit solo llega a los sockets conectados a ese proceso: dos usuarios en la misma sala pero en instancias distintas no se ven. No tira error, no hay log. Funciona perfecto en tu máquina, donde hay un solo proceso.</p>' +
                '<p>Y si usás el fallback de long-polling de Socket.io, el handshake abarca varios requests que tienen que caer en la misma instancia: sticky sessions en el balanceador.</p>'
        },
        sse: {
          verdict: 'Server-Sent Events', tone: 'good',
          title: 'SSE, mucho más barato',
          html: '<p>HTTP común, unidireccional, con reconexión automática incluida en el browser y sin infraestructura especial. Nest lo soporta con <code>@Sse()</code> devolviendo un Observable.</p>' +
                '<p>Si el dato solo baja, esto te ahorra el adapter de Redis, las sticky sessions y las métricas de conexiones abiertas. La contra real: el límite de conexiones por dominio en HTTP/1.1 y que no todos los proxies corporativos lo dejan pasar limpio.</p>'
        },
        polling: {
          verdict: 'polling', tone: 'good',
          title: 'Polling, y no te disculpes',
          html: '<p>Un <code>GET</code> cada treinta segundos es cacheable, observable con las mismas métricas que el resto de la API, y no reintroduce estado en un servicio sin estado.</p>' +
                '<p>La objeción de "gasta requests" casi siempre es más barata que el costo operativo de mantener conexiones vivas. Poder defender esta opción con razones es mejor señal que saber configurar un gateway.</p>'
        }
      }
    },

    /* ------------------------------------------------------------------ */
    'nest-arquitectura': {
      title: '¿Cuánta arquitectura le pongo a este módulo?',
      start: 'q1',
      nodes: {
        q1: {
          q: '¿La carpeta está organizada por feature o por tipo técnico?',
          opts: [
            { label: 'Por tipo: controllers/, services/', hint: 'Carpetas globales por capa', to: 'feature' },
            { label: 'Por feature: orders/, payments/', hint: 'Cada feature con lo suyo adentro', to: 'q2' }
          ]
        },
        q2: {
          q: '¿Este módulo tiene reglas de negocio propias, o es CRUD sobre una tabla?',
          opts: [
            { label: 'Es CRUD, la lógica es validar y guardar', hint: 'ABM de usuarios, catálogo', to: 'simple' },
            { label: 'Hay invariantes y reglas que discutir', hint: 'Pricing, facturación, agenda', to: 'q3' }
          ]
        },
        q3: {
          q: '¿Esas reglas cambian seguido y hay que testearlas en muchas combinaciones?',
          opts: [
            { label: 'Sí, es donde vive el negocio', hint: 'Cambia cada sprint, muchos casos borde', to: 'hexagonal' },
            { label: 'No, son estables y son pocas', hint: 'Se escribieron una vez', to: 'simple' }
          ]
        },
        feature: {
          verdict: 'reorganizar por feature', tone: 'warn',
          title: 'Empezá por acá antes que por cualquier otra cosa',
          html: '<p>Carpetas globales por tipo técnico significan que tocar una feature te abre cinco directorios y que el módulo de Nest no encapsula nada, porque todo está al alcance de todos.</p>' +
                '<p>Una carpeta por feature con su controller, su service, su repo y sus DTOs adentro es la decisión de mayor retorno y cuesta un rename. Después el <code>exports</code> del módulo pasa a ser una interfaz de verdad: lo que no exportás, nadie lo puede inyectar.</p>'
        },
        simple: {
          verdict: 'controller → service → repository', tone: 'good',
          title: 'Tres capas y listo',
          html: '<p>Controller que solo habla HTTP, service con la lógica y sin saber que existe HTTP, repository con la persistencia. Con eso el mismo service lo puede llamar un consumer de cola o un comando de CLI sin tocar nada.</p>' +
                '<p>Meterle puertos y adaptadores a un CRUD te deja cinco capas de pass-through: más archivos que leer para entender lo mismo, y cero seguridad extra. Poder argumentar a favor de la opción simple es mejor señal de seniority que saber nombrar todos los patrones.</p>'
        },
        hexagonal: {
          verdict: 'puertos y adaptadores', tone: 'good',
          title: 'Acá sí lo gana el dominio',
          html: '<p>El dominio define las interfaces que necesita y la infraestructura las implementa. La prueba de que lo hiciste bien es concreta: <strong>la carpeta <code>domain/</code> no importa nada de Nest, ni del ORM, ni de HTTP</strong>. Si importa, tenés la estructura sin el beneficio.</p>' +
                '<p>A cambio conseguís testear las reglas en milisegundos con objetos planos, sin base y sin framework de mocking. Y pagás una capa de mapeo entre el modelo de dominio y las entidades del ORM que alguien tiene que escribir y mantener.</p>' +
                '<p>Aplicalo en este bounded context, no en toda la app.</p>'
        }
      }
    }
  };

  function mount(root) {
    var tree = TREES[root.getAttribute('data-ndtree')];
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
        b.innerHTML = escapeHtml(o.label) + (o.hint ? '<small>' + escapeHtml(o.hint) + '</small>' : '');
        b.addEventListener('click', function () { path.push(o.label); render(); go(o.to); });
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
    Array.prototype.forEach.call(document.querySelectorAll('[data-ndtree]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
