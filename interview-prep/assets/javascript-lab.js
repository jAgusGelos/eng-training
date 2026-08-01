/* ============================================================================
   javascript-lab.js · drill de "predecí la salida" para las lecciones 01xx.

     <div class="jslab" data-jslab="coercion"></div>

   Todas las respuestas de este archivo son SALIDA REAL de Node v25.1.0
   corrida en la máquina de Agus el 2026-07-31. Si cambiás una, corré el
   snippet antes.

   El drill sirve para lo que la lección sola no puede: obligarte a
   comprometerte con una respuesta antes de verla. Predecir la salida de un
   snippet es la forma exacta en que se pregunta esto en una entrevista.
   ========================================================================= */

(function () {
  'use strict';

  var DRILLS = {

    /* ------------------------------------------------ 0101 · scope ---- */
    scope: {
      title: 'Predecí la salida · scope y closures',
      items: [
        {
          code: "const fns = [];\nfor (var i = 0; i < 3; i++) fns.push(() => i);\nconsole.log(fns.map(f => f()).join(','));",
          q: '¿Qué imprime?',
          opts: ['0,1,2', '3,3,3', '0,0,0'],
          correct: '3,3,3',
          why: 'Hay <b>un solo</b> binding <code>i</code>, de scope de función. Las tres flechas capturan ese mismo binding, y para cuando se las llama el loop ya lo dejó en 3.'
        },
        {
          code: "const fns = [];\nfor (let j = 0; j < 3; j++) fns.push(() => j);\nconsole.log(fns.map(f => f()).join(','));",
          q: 'Cambio var por let. ¿Y ahora?',
          opts: ['0,1,2', '3,3,3', '0,0,0'],
          correct: '0,1,2',
          why: '<code>let</code> en un <code>for</code> crea <b>un binding por iteración</b>. Cada closure captura el suyo. Es la razón número uno para no usar <code>var</code>.'
        },
        {
          code: "(function () {\n  console.log(v);\n  var v = 1;\n})();",
          q: '¿Qué pasa?',
          opts: ['undefined', 'ReferenceError', '1'],
          correct: 'undefined',
          why: 'El binding de <code>var</code> se crea al entrar al scope y se <b>inicializa en undefined</b>. La asignación es lo que espera a la línea.'
        },
        {
          code: "(function () {\n  console.log(l);\n  let l = 1;\n})();",
          q: 'Lo mismo con let. ¿Qué pasa?',
          opts: ['undefined', 'ReferenceError', '1'],
          correct: 'ReferenceError',
          why: 'Medido: <code>ReferenceError: Cannot access \'l\' before initialization</code>. El binding existe desde que entrás al bloque pero está sin inicializar. Eso es la TDZ.'
        },
        {
          code: "console.log(typeof jamasDeclarada);\n\n// contra:\n\n(function () {\n  console.log(typeof enTDZ);\n  let enTDZ = 1;\n})();",
          q: '¿Los dos typeof se comportan igual?',
          opts: ['Sí, los dos dan "undefined"', 'No, el segundo tira ReferenceError', 'No, el primero tira ReferenceError'],
          correct: 'No, el segundo tira ReferenceError',
          why: '<code>typeof</code> sobre una variable que <b>no existe</b> devuelve <code>"undefined"</code> sin quejarse. Sobre una que está en TDZ, tira. La TDZ le saca a <code>typeof</code> su única inmunidad histórica.'
        },
        {
          code: "// archivo .js normal de Node (CommonJS)\nvar arriba = 'hola';\nconsole.log(typeof globalThis.arriba);",
          q: '¿Qué imprime en Node?',
          opts: ['"string"', '"undefined"', 'ReferenceError'],
          correct: '"undefined"',
          why: 'Medido en Node v25.1.0. El corpus dice que <code>var</code> top-level se cuelga de <code>globalThis</code>: eso pasa en un <code>&lt;script&gt;</code> del browser. En Node cada archivo está envuelto en una función, así que el scope top-level ya es de módulo.'
        },
        {
          code: "function fabrica() {\n  const grande = new Array(2e6).fill(0).map((_, i) => ({ i }));\n  const chico = 42;\n  return {\n    usaGrande: () => grande.length,\n    usaChico:  () => chico,\n  };\n}\n\nconst api = fabrica();\nretener(api.usaChico);   // tiro usaGrande a la basura\ngc(); gc(); gc();",
          q: 'Reteniendo solo usaChico, ¿cuánta memoria queda viva?',
          opts: ['Nada, 3,2 MB', 'Todo, 79,5 MB', 'La mitad'],
          correct: 'Todo, 79,5 MB',
          why: 'Medido con <code>--expose-gc</code>. Las dos closures nacieron en el <b>mismo scope</b> y comparten un solo objeto de contexto. Como <code>usaGrande</code> menciona <code>grande</code>, <code>grande</code> está en ese contexto, y <code>usaChico</code> lo mantiene vivo entero.'
        },
        {
          code: "function fabrica() {\n  const grande = new Array(2e6).fill(0).map((_, i) => ({ i }));\n  const chico = 42;\n  // ahora NINGUNA closure menciona `grande`\n  return { usaChico: () => chico };\n}\n\nretener(fabrica().usaChico);\ngc(); gc(); gc();",
          q: 'Ahora nadie menciona grande. ¿Cuánto queda vivo?',
          opts: ['Nada, 3,2 MB', 'Todo, 79,5 MB', 'La mitad'],
          correct: 'Nada, 3,2 MB',
          why: 'V8 mete en el contexto <b>solo las variables que alguna función interna nombra</b>. Por eso el problema no es "la closure retiene el frame entero": es que retiene lo que sus hermanas necesitan.'
        }
      ]
    },

    /* ------------------------------------------------- 0102 · this ---- */
    this: {
      title: 'Predecí la salida · this y prototipos',
      items: [
        {
          code: "function quienSoy() { return this?.tag ?? String(this); }\nconst objeto = { tag: 'objeto', quienSoy };\n\nconsole.log(objeto.quienSoy());",
          q: '¿Qué imprime?',
          opts: ['objeto', 'undefined', 'globalThis'],
          correct: 'objeto',
          why: 'Binding implícito: <code>this</code> es <b>el objeto a la izquierda del punto</b> en el momento de la llamada.'
        },
        {
          code: "const suelto = objeto.quienSoy;\nconsole.log(suelto());   // módulo en strict mode",
          q: 'Mismo método, extraído a una variable. ¿Ahora?',
          opts: ['objeto', 'undefined', 'globalThis'],
          correct: 'undefined',
          why: 'Medido. Sacaste el punto, se cayó el binding implícito y quedó el default, que en strict mode es <code>undefined</code>. Es la raíz del bug del callback, aunque con <code>setTimeout(obj.metodo)</code> el resultado no es <code>undefined</code> sino el objeto <code>Timeout</code>: el receptor lo elige quien llama.'
        },
        {
          code: "class Contador {\n  n = 0;\n  incMetodo() { this.n++; return this.n; }\n}\nconst c = new Contador();\nconst f = c.incMetodo;\nf();",
          q: '¿Qué pasa al llamar f()?',
          opts: ['Devuelve 1', 'TypeError', 'Devuelve NaN'],
          correct: 'TypeError',
          why: 'Medido: <code>TypeError: Cannot read properties of undefined (reading \'n\')</code>. El cuerpo de una <code>class</code> siempre es strict mode, así que <code>this</code> es <code>undefined</code> y explota al tocarlo.'
        },
        {
          code: "class Contador {\n  n = 0;\n  incArrow = () => { this.n++; return this.n; };\n}\nconst c = new Contador();\nconst f = c.incArrow;\nconsole.log(f());",
          q: 'Con un arrow class field, ¿qué pasa?',
          opts: ['Devuelve 1', 'TypeError', 'Devuelve NaN'],
          correct: 'Devuelve 1',
          why: 'La flecha no tiene <code>this</code> propio: lo toma del scope donde se creó, que es el constructor, o sea la instancia. Por eso sobrevive a que la extraigas.'
        },
        {
          code: "class Gato {\n  constructor(n) { this.nombre = n; }\n  maullar() { return 'miau'; }\n}\nconsole.log(Object.keys(Gato.prototype));",
          q: '¿Qué imprime?',
          opts: ['["maullar"]', '[]', '["constructor","maullar"]'],
          correct: '[]',
          why: 'Medido. Los métodos de una <code>class</code> son <b>no enumerables</b>. Con una función constructora y <code>Perro.prototype.ladrar = ...</code> el mismo <code>Object.keys</code> devuelve <code>["ladrar"]</code>. Es una de las diferencias reales entre las dos formas.'
        },
        {
          code: "class Base { saludar() { return 'base de ' + this.nombre; } }\nclass Hija extends Base {\n  constructor() { super(); this.nombre = 'hija'; }\n  saludar() { return 'hija sobre [' + super.saludar() + ']'; }\n}\nconst m = new Hija().saludar;\nm.call({ nombre: 'otro' });",
          q: 'Método extraído y llamado con otro this. ¿Funciona el super?',
          opts: ['Sí, super sigue funcionando', 'No, super se pierde', 'Tira SyntaxError'],
          correct: 'Sí, super sigue funcionando',
          why: 'Medido: devuelve <code>hija sobre [base de otro]</code>. <code>super</code> se resuelve por <code>[[HomeObject]]</code>, que es un slot interno de la <b>función</b> y viaja con ella. Lo que se rompe al extraer es <code>this</code>, no <code>super</code>.'
        },
        {
          code: "function Perro(n) { this.nombre = n; }\nPerro.prototype.ladrar = function () { return 'guau'; };\nconst fido = new Perro('Fido');\n\nPerro.prototype.correr = function () { return 'corre'; };\nconsole.log(fido.correr());",
          q: 'Agregué el método después de crear fido. ¿Qué pasa?',
          opts: ['"corre"', 'TypeError', 'undefined'],
          correct: '"corre"',
          why: 'La búsqueda es <b>delegación en vivo</b>, no copia. <code>fido</code> guarda un link a <code>Perro.prototype</code> y lo consulta en cada acceso, así que ve lo que le agregues después.'
        }
      ]
    },

    /* --------------------------------------------- 0103 · coercion ---- */
    coercion: {
      title: 'Predecí la salida · igualdad y coerción',
      items: [
        { code: "null == undefined", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: 'Es la <b>única</b> pareja de tipos distintos que el algoritmo declara iguales sin convertir nada. De acá sale <code>x == null</code>.' },
        { code: "null == 0", q: '¿true o false?', opts: ['true', 'false'], correct: 'false',
          why: '<code>null</code> solo es igual a <code>undefined</code> y a sí mismo. Con números, no.' },
        { code: "null >= 0", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: 'Medido, y es el favorito de las entrevistas malintencionadas. Los comparadores relacionales usan otro algoritmo que sí convierte a número, y <code>Number(null)</code> es 0. Entonces <code>null >= 0</code> es <code>true</code> pero <code>null == 0</code> es <code>false</code>.' },
        { code: "NaN == NaN", q: '¿true o false?', opts: ['true', 'false'], correct: 'false',
          why: 'Es el único valor distinto de sí mismo, por IEEE 754. Para compararlo, <code>Object.is(NaN, NaN)</code> devuelve <code>true</code>, o <code>Number.isNaN(x)</code>.' },
        { code: "Object.is(0, -0)", q: '¿true o false?', opts: ['true', 'false'], correct: 'false',
          why: '<code>Object.is</code> es <code>===</code> con dos parches: junta los dos <code>NaN</code> y <b>separa</b> el cero positivo del negativo. <code>0 === -0</code> sí es <code>true</code>.' },
        { code: "'' == 0", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: 'String contra número convierte el string a número, y <code>Number(\'\')</code> es 0.' },
        { code: "[] == false", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: '<code>false</code> pasa a 0, el array pasa por ToPrimitive y da <code>\'\'</code>, que pasa a 0. <code>0 == 0</code>.' },
        { code: "[] == ![]", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: 'El caso de póster. <code>![]</code> es <code>false</code> porque todo array es truthy. Después es el mismo camino de arriba: 0 contra 0.' },
        { code: "[1,2] == '1,2'", q: '¿true o false?', opts: ['true', 'false'], correct: 'true',
          why: 'ToPrimitive sobre un array llama a <code>join</code>. <code>[1,2].toString()</code> es <code>\'1,2\'</code>.' },
        { code: "true == 2", q: '¿true o false?', opts: ['true', 'false'], correct: 'false',
          why: 'Un booleano se convierte a número <b>antes</b> de comparar: <code>1 == 2</code>. Por eso <code>true == 1</code> sí, pero <code>true == 2</code> no. <code>==</code> no pregunta "¿es truthy?".' },
        {
          code: "const config = { reintentos: 0 };\nconsole.log(config.reintentos || 3);\nconsole.log(config.reintentos ?? 3);",
          q: '¿Qué imprime cada línea?',
          opts: ['3 y 0', '0 y 3', '3 y 3'],
          correct: '3 y 0',
          why: 'Medido. <code>||</code> pregunta por falsy y se come el cero. <code>??</code> pregunta solo por <code>null</code> o <code>undefined</code>. Con cantidades, precios o strings vacíos, <code>||</code> es un bug esperando.'
        },
        {
          code: "const copia = { ...original };\ncopia.anidado.n = 999;\nconsole.log(original.anidado.n);",
          q: 'El spread copió el objeto. ¿Qué imprime?',
          opts: ['El valor viejo', '999'],
          correct: '999',
          why: 'El spread copia <b>un nivel</b>. <code>copia.anidado</code> y <code>original.anidado</code> son la misma referencia, así que mutar una se ve en la otra.'
        },
        {
          code: "const clon = structuredClone(new Usuario('agus'));\nconsole.log(clon instanceof Usuario);\nclon.saludar();",
          q: '¿Qué pasa con una instancia de clase?',
          opts: ['true, y el método anda', 'false, y TypeError'],
          correct: 'false, y TypeError',
          why: 'Medido: <code>structuredClone</code> copia los datos propios y <b>descarta el prototipo</b>. Te queda un objeto plano: <code>clon.saludar is not a function</code>.'
        }
      ]
    },

    /* ------------------------------------------------- 0104 · async --- */
    async: {
      title: 'Predecí la salida · promesas y concurrencia',
      items: [
        {
          code: "const orden = [];\n(async () => {\n  orden.push('A');\n  await 1;             // un número, no una promesa\n  orden.push('C');\n})();\norden.push('B');",
          q: '¿En qué orden quedan?',
          opts: ['A, B, C', 'A, C, B', 'B, A, C'],
          correct: 'A, B, C',
          why: 'Medido. <code>await</code> sobre un valor plano <b>igual cede un tick</b>: la continuación se encola como microtask. Nunca es sincrónico, ni siquiera con un número.'
        },
        {
          code: "// 10 tareas independientes de 50 ms\nfor (const t of tareas) await t();",
          q: '¿Cuánto tarda?',
          opts: ['~50 ms', '~500 ms', '~150 ms'],
          correct: '~500 ms',
          why: 'Medido: 501 ms. Cada vuelta espera a la anterior. Con <code>Promise.all</code>: 50 ms. Con un pool de 3: 200 ms.'
        },
        {
          code: "const lenta = sleep(60).then(() => marcar('terminé'));\ntry {\n  await Promise.all([lenta, falla(10)]);\n} catch (e) { /* rechaza a los 10 ms */ }",
          q: 'Después del rechazo, ¿qué pasa con la lenta?',
          opts: ['Se cancela', 'Termina igual', 'Queda colgada'],
          correct: 'Termina igual',
          why: 'Medido: <code>all</code> rechazó a los 12 ms y la lenta igual marcó su "terminé" después. <b>No existe cancelación</b> de promesas. Para eso está <code>AbortController</code>, que corta la operación de abajo.'
        },
        {
          code: "await Promise.all([falla(10, 'A'), falla(40, 'B')]).catch(e => e);\n// ¿salta unhandledRejection por B?",
          q: '¿El rechazo tardío de B queda sin manejar?',
          opts: ['Sí, salta el warning', 'No, all lo escucha'],
          correct: 'No, all lo escucha',
          why: 'Medido, y corrige al corpus. <code>Promise.all</code> se suscribe a <b>todas</b>, así que ninguna queda huérfana. El warning aparece cuando armás promesas y <b>no</b> se las pasás: filtrar un array y pasarle solo una parte a <code>all</code> deja huérfanas a las otras.'
        },
        {
          code: "await Promise.any([falla(5), falla(6)]);",
          q: 'Si todas fallan, ¿con qué rechaza any?',
          opts: ['Con el primer Error', 'Con un AggregateError', 'Nunca rechaza'],
          correct: 'Con un AggregateError',
          why: 'Medido. Trae <code>e.errors</code> con el array de todos los motivos, en orden. <code>race</code>, en cambio, se queda con lo primero que pase, sea éxito o fracaso.'
        },
        {
          code: "// 8 pbkdf2 lanzados juntos, Node por defecto\ncrypto.pbkdf2(...)  x8",
          q: '¿Cómo terminan?',
          opts: ['Los 8 juntos', 'En dos tandas de 4', 'De a uno'],
          correct: 'En dos tandas de 4',
          why: 'Medido: 4 a los ~155 ms y 4 a los ~310 ms. El thread pool de libuv tiene <b>4 hilos por defecto</b>, y crypto, zlib, fs y <code>dns.lookup</code> se lo pelean. Se sube con <code>UV_THREADPOOL_SIZE</code>.'
        },
        {
          code: "// 200 conexiones TCP simultáneas\nawait Promise.all(conexiones);",
          q: '¿También pasan por el thread pool?',
          opts: ['Sí, de a 4', 'No, van por el kernel'],
          correct: 'No, van por el kernel',
          why: 'Medido: las 200 en 45 ms. El I/O de red es asincrónico de verdad a nivel sistema operativo (<code>epoll</code> en Linux), así que no toca el pool. El pool es para lo que <b>no</b> tiene API async: archivos, DNS por getaddrinfo, crypto, zlib.'
        }
      ]
    },

    /* -------------------------------------------- 0105 · frecuencia --- */
    frecuencia: {
      title: 'Predecí la salida · frecuencia y pereza',
      items: [
        {
          code: "// 20 eventos, uno cada 25 ms (medio segundo tecleando)\nconst d = debounce(guardar, 100);\nfor (...) d();",
          q: '¿Cuántas veces corre guardar?',
          opts: ['20 veces', '5 veces', '1 vez'],
          correct: '1 vez',
          why: 'Medido: una sola, a los 581 ms, o sea 100 ms después del último evento. El debounce espera el silencio.'
        },
        {
          code: "const t = throttle(guardar, 100);\nfor (...) t();   // los mismos 20 eventos",
          q: '¿Y con throttle?',
          opts: ['20 veces', '6 veces', '1 vez'],
          correct: '6 veces',
          why: 'Medido: a los 0, 100, 200, 300, 400 y 499 ms. El throttle garantiza un ritmo máximo mientras el stream siga vivo. Por eso sirve para scroll: querés feedback durante el gesto, no al final.'
        },
        {
          code: "// alguien teclea 1 segundo entero sin pausar 150 ms\nconst d = debounce(autosave, 150);",
          q: 'Al cumplirse el segundo, ¿cuántas veces guardó?',
          opts: ['Ninguna', 'Seis veces', 'Una vez'],
          correct: 'Ninguna',
          why: 'Medido: cero. Con input genuinamente continuo, un debounce puro <b>no dispara nunca</b>. Es el bug real detrás de "el autosave no guardó nada". Se arregla con <code>maxWait</code>: con 300 ms, en el mismo segundo guardó 2 veces.'
        },
        {
          code: "let ejecuciones = 0;\nfunction* infinito() {\n  let n = 0;\n  while (true) { ejecuciones++; yield n++; }\n}\nfor (const v of infinito()) { if (++tomados === 3) break; }",
          q: '¿Cuánto vale ejecuciones?',
          opts: ['3', 'Infinito, se cuelga', '100000'],
          correct: '3',
          why: 'Medido. El cuerpo del generador corre <b>solo cuando le pedís</b> el próximo valor. Un <code>while (true)</code> perezoso no se cuelga: es una secuencia infinita con memoria constante.'
        },
        {
          code: "let ejecuciones = 0;\nArray.from({ length: 100000 }, () => { ejecuciones++; return 1; })\n  .slice(0, 3);",
          q: 'La versión ansiosa. ¿Cuánto vale ejecuciones?',
          opts: ['3', '100000'],
          correct: '100000',
          why: 'Medido. Construís las cien mil y después tirás 99.997. Ese es el trabajo que la pereza no hace.'
        },
        {
          code: "async function* todos() { /* 4 páginas de 3 items */ }\nfor await (const item of todos()) {\n  if (++n === 4) break;\n}",
          q: 'Pidiendo 4 items, ¿cuántos requests salen?',
          opts: ['1 request', '2 requests', '4 requests'],
          correct: '2 requests',
          why: 'Medido. La segunda página se pide recién cuando pedís el cuarto item, y la tercera y la cuarta nunca salen. Consumiendo todo son 4 requests. Esta es la forma limpia de recorrer una API paginada.'
        },
        {
          code: "function* conLimpieza() {\n  try { yield 1; yield 2; yield 3; }\n  finally { cerrarArchivo(); }\n}\nfor (const v of conLimpieza()) if (v === 2) break;",
          q: '¿Corre el finally al salir con break?',
          opts: ['Sí, corre', 'No, queda colgado'],
          correct: 'Sí, corre',
          why: 'Medido. El <code>for...of</code> llama a <code>.return()</code> del iterador al salir, y eso ejecuta el <code>finally</code>. Por eso un generador es un buen lugar para tener un recurso abierto.'
        },
        {
          code: "// sumar 10 millones de enteros\nfor (let i = 0; i < N; i++) s += i;      // plano\nfor (const i of genRango(N)) s += i;     // generador\nfor (const i of Array.from(...)) s += i; // array intermedio",
          q: '¿Cuál es el orden de velocidad?',
          opts: ['plano < generador < array', 'plano < array < generador', 'generador < plano < array'],
          correct: 'plano < generador < array',
          why: 'Medido: 43 ms el plano, 235 ms el generador (5,4x), 612 ms materializando el array (14,1x). El generador es más lento que un <code>for</code>, sí, pero <b>más rápido que la alternativa ansiosa real</b>, que casi nunca es un for pelado.'
        }
      ]
    }
  };

  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function mount(root) {
    var drill = DRILLS[root.getAttribute('data-jslab')];
    if (!drill) return;

    // El bloque trae un fallback para cuando no hay JavaScript. Si llegamos
    // hasta acá, sobra.
    root.innerHTML = '';

    var idx = 0;
    var aciertos = 0;
    var fallados = [];

    var head = el('div', 'jslab-head');
    var titulo = el('span', null, drill.title);
    var progreso = el('span', 'jslab-progress');
    head.appendChild(titulo);
    head.appendChild(progreso);

    var body = el('div', 'jslab-body');
    root.appendChild(head);
    root.appendChild(body);

    function pintarProgreso() {
      progreso.textContent = idx < drill.items.length
        ? (idx + 1) + ' / ' + drill.items.length
        : drill.items.length + ' / ' + drill.items.length;
    }

    function final() {
      body.innerHTML = '';
      var caja = el('div', 'jslab-final');
      caja.appendChild(el('h4', null, aciertos + ' de ' + drill.items.length));

      var p = el('p');
      if (aciertos === drill.items.length) {
        p.textContent = 'Todas. Este bloque lo tenés: en la entrevista podés afirmarlo sin hedging.';
      } else if (fallados.length) {
        p.textContent = 'Las que fallaste son las que conviene decir en voz alta antes de cerrar la lección:';
      }
      caja.appendChild(p);

      if (fallados.length) {
        var ul = el('ul');
        fallados.forEach(function (f) {
          var li = document.createElement('li');
          li.innerHTML = '<code>' + f.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</code>';
          ul.appendChild(li);
        });
        caja.appendChild(ul);
      }

      var btn = el('button', 'jslab-btn', 'Empezar de nuevo');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        idx = 0; aciertos = 0; fallados = [];
        pregunta();
      });
      caja.appendChild(btn);
      body.appendChild(caja);
      pintarProgreso();
    }

    function pregunta() {
      if (idx >= drill.items.length) return final();
      pintarProgreso();

      var item = drill.items[idx];
      body.innerHTML = '';

      if (item.setup) {
        var s = el('p', 'jslab-setup');
        s.innerHTML = item.setup;
        body.appendChild(s);
      }

      var pre = el('pre');
      pre.appendChild(el('code', null, item.code));
      body.appendChild(pre);

      body.appendChild(el('p', 'jslab-q', item.q));

      var opts = el('div', 'jslab-opts');
      var botones = [];
      item.opts.forEach(function (texto) {
        var b = el('button', 'jslab-opt', texto);
        b.type = 'button';
        b.addEventListener('click', function () { responder(texto, botones, item); });
        botones.push(b);
        opts.appendChild(b);
      });
      body.appendChild(opts);
    }

    function responder(elegida, botones, item) {
      var bien = elegida === item.correct;
      if (bien) aciertos++; else fallados.push(item.correct);

      botones.forEach(function (b) {
        b.disabled = true;
        if (b.textContent === item.correct) b.classList.add('is-correct');
        else if (b.textContent === elegida) b.classList.add('is-wrong');
        else b.classList.add('is-dimmed');
      });

      var fb = el('div', 'jslab-feedback ' + (bien ? 'right' : 'wrong'));
      fb.innerHTML = '<p><b>' + (bien ? 'Bien.' : 'La respuesta es ' + escapar(item.correct) + '.') +
        '</b> ' + item.why + '</p>';
      body.appendChild(fb);

      var foot = el('div', 'jslab-foot');
      var btn = el('button', 'jslab-btn',
        idx === drill.items.length - 1 ? 'Ver el resultado' : 'Siguiente');
      btn.type = 'button';
      btn.addEventListener('click', function () { idx++; pregunta(); });
      foot.appendChild(btn);
      foot.appendChild(el('span', 'jslab-score', aciertos + ' de ' + (idx + 1) + ' hasta acá'));
      body.appendChild(foot);
    }

    function escapar(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    pregunta();
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-jslab]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
