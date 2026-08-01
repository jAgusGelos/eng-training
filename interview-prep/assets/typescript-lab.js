/* ============================================================================
   typescript-lab.js · banco de pruebas del compilador.

   La idea: un mismo snippet en varias variantes, y al lado la salida REAL de
   `tsc` para cada una. El alumno cambia de variante y ve qué dijo el
   compilador de verdad, con el código de error incluido.

   El contenido no vive acá: cada lección lo declara en un bloque JSON adentro
   del propio div, así este archivo sirve para cualquier tema sin tocarlo.

   Uso:

     <div class="tslab full" data-tslab>
       <script type="application/json">
       {
         "title": "Excess property check",
         "version": "tsc 7.0.2 · --strict",
         "cases": [
           { "label": "literal inline",
             "code": "const q: Point = {x: 1, y: 2, z: 3};",
             "out": "error TS2353: Object literal may only specify known ...",
             "status": "error",
             "note": "Texto opcional al pie. Admite <code>HTML</code> simple." }
         ]
       }
       </script>
     </div>

   `status` es "error" u "ok". Si falta, se deduce de si `out` menciona "error".
   ========================================================================= */

(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function mount(root) {
    var raw = root.querySelector('script[type="application/json"]');
    if (!raw) return;

    var data;
    try {
      data = JSON.parse(raw.textContent);
    } catch (e) {
      root.appendChild(el('p', 'tslab-note', 'No se pudo leer el JSON de este banco de pruebas.'));
      return;
    }

    var cases = (data.cases || []).filter(Boolean);
    if (!cases.length) return;

    /* --- cabecera --- */
    var head = el('div', 'tslab-head');
    head.appendChild(el('span', null, data.title || 'Banco de pruebas'));
    if (data.version) head.appendChild(el('span', 'tslab-ver', data.version));
    root.appendChild(head);

    /* --- solapas: una por variante --- */
    var tabs = el('div', 'tslab-tabs');
    var body = el('div', 'tslab-body');
    root.appendChild(tabs);
    root.appendChild(body);

    var panels = [];
    var buttons = [];

    cases.forEach(function (c, i) {
      var btn = el('button', 'tslab-tab', c.label || 'variante ' + (i + 1));
      btn.type = 'button';
      btn.addEventListener('click', function () { show(i); });
      tabs.appendChild(btn);
      buttons.push(btn);

      /* Panel: código, salida del compilador, nota. */
      var panel = el('div', 'tslab-case');

      var pre = el('pre');
      pre.appendChild(el('code', null, c.code || ''));
      panel.appendChild(pre);

      if (c.out != null) {
        panel.appendChild(el('span', 'tslab-outlabel', c.outLabel || 'salida del compilador'));
        var isErr = c.status
          ? c.status === 'error'
          : /error TS\d+/.test(String(c.out));
        var out = el('pre', 'tslab-out ' + (isErr ? 'is-err' : 'is-ok'), c.out);
        panel.appendChild(out);
      }

      if (c.note) {
        var note = el('p', 'tslab-note');
        note.innerHTML = c.note;   // la nota la escribe la lección, no el usuario
        panel.appendChild(note);
      }

      body.appendChild(panel);
      panels.push(panel);
    });

    function show(active) {
      panels.forEach(function (p, i) {
        p.hidden = i !== active;
        buttons[i].classList.toggle('is-on', i === active);
        buttons[i].setAttribute('aria-pressed', String(i === active));
      });
    }

    show(0);
  }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tslab]'), mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
