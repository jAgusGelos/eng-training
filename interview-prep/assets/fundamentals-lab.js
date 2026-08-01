/* ============================================================================
   fundamentals-lab.js · tres componentes del tema Fundamentals.

   Todos leen su configuración de un <script type="application/json"> que vive
   adentro del propio contenedor. Ningún dato vive acá: así el mismo componente
   sirve para cualquier lección sin tocar este archivo.

   1) Mediciones con barras
      <div class="flab" data-flab>
        <script type="application/json">{
          "titulo": "...", "sub": "...", "unidad": "ms", "nota": "...",
          "vistas": [{
            "nombre": "push contra unshift",
            "grupos": [{ "label": "n = 100.000",
                         "barras": [{ "n": "push", "v": 0.87, "tono": "fast" },
                                    { "n": "unshift", "v": 507.85, "tono": "slow" }] }]
          }]
        }</script>
      </div>

   2) Árbol de decisión
      <div class="ftree" data-ftree>
        <script type="application/json">{
          "titulo": "...", "start": "q1",
          "nodos": {
            "q1": { "q": "…", "opts": [{ "label": "…", "hint": "…", "to": "x" }] },
            "x":  { "veredicto": "…", "tono": "good", "html": "<p>…</p>" }
          }
        }</script>
      </div>

   3) Secuencia paso a paso
      <div class="fseq" data-fseq>
        <script type="application/json">{
          "titulo": "…",
          "pasos": [{ "lineas": ["…"], "nota": "…" }]
        }</script>
      </div>

   Las líneas de fseq admiten <b>, <em> y <span class="ok|no|mid">.
   ========================================================================= */

(function () {
  'use strict';

  function leerJSON(root) {
    var tag = root.querySelector('script[type="application/json"]');
    if (!tag) return null;
    try { return JSON.parse(tag.textContent); } catch (e) {
      root.innerHTML = '<p class="flab-sub">No se pudo leer la configuración: ' + e.message + '</p>';
      return null;
    }
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* --- 1. Mediciones ---------------------------------------------------- */

  function initFlab(root) {
    var cfg = leerJSON(root);
    if (!cfg) return;

    var vistas = cfg.vistas || [];
    if (!vistas.length) return;

    root.textContent = '';

    var head = el('div', 'flab-head');
    if (cfg.titulo) head.appendChild(el('p', 'flab-title', cfg.titulo));
    if (cfg.sub) head.appendChild(el('p', 'flab-sub', cfg.sub));
    root.appendChild(head);

    var tabs = null;
    if (vistas.length > 1) {
      tabs = el('div', 'flab-tabs');
      root.appendChild(tabs);
    }

    var cuerpo = el('div', 'flab-body');
    root.appendChild(cuerpo);

    if (cfg.nota) {
      var foot = el('p', 'flab-foot');
      foot.innerHTML = cfg.nota;
      root.appendChild(foot);
    }

    function pintar(i) {
      cuerpo.textContent = '';
      var vista = vistas[i];
      var unidad = vista.unidad || cfg.unidad || '';

      (vista.grupos || []).forEach(function (g) {
        var wrap = el('div', 'flab-group');
        if (g.label) wrap.appendChild(el('p', 'flab-group-label', g.label));

        var max = 0;
        (g.barras || []).forEach(function (b) { if (b.v > max) max = b.v; });

        (g.barras || []).forEach(function (b) {
          var row = el('div', 'flab-bar-row' + (b.tono ? ' is-' + b.tono : ''));
          row.appendChild(el('div', 'flab-bar-name', b.n));

          var track = el('div', 'flab-bar-track');
          var fill = el('div', 'flab-bar-fill');
          // Raíz cuadrada: sin esto, una barra de 500 contra una de 0,8 deja
          // la segunda invisible y se pierde la comparación.
          var prop = max > 0 ? Math.sqrt(b.v / max) : 0;
          fill.style.width = Math.max(0.6, prop * 100) + '%';
          track.appendChild(fill);
          row.appendChild(track);

          row.appendChild(el('div', 'flab-bar-value',
            (b.texto != null ? b.texto : b.v) + (unidad ? ' ' + unidad : '')));
          wrap.appendChild(row);
        });

        cuerpo.appendChild(wrap);
      });

      if (tabs) {
        Array.prototype.forEach.call(tabs.children, function (t, k) {
          t.classList.toggle('is-on', k === i);
        });
      }
    }

    if (tabs) {
      vistas.forEach(function (v, i) {
        var b = el('button', 'flab-tab', v.nombre || 'Vista ' + (i + 1));
        b.type = 'button';
        b.addEventListener('click', function () { pintar(i); });
        tabs.appendChild(b);
      });
    }

    pintar(0);
  }

  /* --- 2. Árbol de decisión --------------------------------------------- */

  function initFtree(root) {
    var cfg = leerJSON(root);
    if (!cfg || !cfg.nodos) return;

    root.textContent = '';
    if (cfg.titulo) root.appendChild(el('p', 'ftree-head', cfg.titulo));

    var camino = el('p', 'ftree-path');
    var cuerpo = el('div', 'ftree-body');
    root.appendChild(camino);
    root.appendChild(cuerpo);

    var recorrido = [];

    function ir(id) {
      var nodo = cfg.nodos[id];
      if (!nodo) return;
      cuerpo.textContent = '';

      camino.textContent = '';
      recorrido.forEach(function (p) { camino.appendChild(el('span', null, p)); });

      if (nodo.veredicto) {
        var v = el('div', 'ftree-verdict' + (nodo.tono && nodo.tono !== 'good' ? ' ' + nodo.tono : ''));
        v.appendChild(el('h4', null, nodo.veredicto));
        var extra = el('div');
        extra.innerHTML = nodo.html || '';
        while (extra.firstChild) v.appendChild(extra.firstChild);
        cuerpo.appendChild(v);

        var reset = el('button', 'ftree-reset', 'Volver a empezar');
        reset.type = 'button';
        reset.addEventListener('click', function () { recorrido = []; ir(cfg.start); });
        cuerpo.appendChild(reset);
        return;
      }

      cuerpo.appendChild(el('p', 'ftree-q', nodo.q));
      var opts = el('div', 'ftree-opts');
      (nodo.opts || []).forEach(function (o) {
        var b = el('button', 'ftree-opt');
        b.type = 'button';
        b.appendChild(document.createTextNode(o.label));
        if (o.hint) b.appendChild(el('small', null, o.hint));
        b.addEventListener('click', function () {
          recorrido.push(o.label);
          ir(o.to);
        });
        opts.appendChild(b);
      });
      cuerpo.appendChild(opts);
    }

    ir(cfg.start);
  }

  /* --- 3. Secuencia paso a paso ----------------------------------------- */

  function initFseq(root) {
    var cfg = leerJSON(root);
    if (!cfg || !cfg.pasos || !cfg.pasos.length) return;

    root.textContent = '';
    if (cfg.titulo) root.appendChild(el('p', 'fseq-head', cfg.titulo));

    var escenario = el('div', 'fseq-stage');
    var nota = el('p', 'fseq-note');
    var controles = el('div', 'fseq-controls');
    var anterior = el('button', 'fseq-btn', 'Anterior');
    var siguiente = el('button', 'fseq-btn primary', 'Siguiente');
    var contador = el('span', 'fseq-counter');
    var reiniciar = el('button', 'fseq-btn', 'Reiniciar');

    anterior.type = siguiente.type = reiniciar.type = 'button';
    controles.appendChild(anterior);
    controles.appendChild(siguiente);
    controles.appendChild(contador);
    controles.appendChild(reiniciar);

    root.appendChild(escenario);
    root.appendChild(nota);
    root.appendChild(controles);

    var i = 0;

    function pintar() {
      var paso = cfg.pasos[i];
      escenario.textContent = '';
      (paso.lineas || []).forEach(function (l) {
        var linea = el('span', 'fseq-line');
        linea.innerHTML = l === '' ? '&nbsp;' : l;
        escenario.appendChild(linea);
      });
      nota.innerHTML = paso.nota || '';
      contador.textContent = 'paso ' + (i + 1) + ' de ' + cfg.pasos.length;
      anterior.disabled = i === 0;
      siguiente.disabled = i === cfg.pasos.length - 1;
    }

    anterior.addEventListener('click', function () { if (i > 0) { i--; pintar(); } });
    siguiente.addEventListener('click', function () { if (i < cfg.pasos.length - 1) { i++; pintar(); } });
    reiniciar.addEventListener('click', function () { i = 0; pintar(); });

    pintar();
  }

  /* --- Arranque --------------------------------------------------------- */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-flab]'), initFlab);
    Array.prototype.forEach.call(document.querySelectorAll('[data-ftree]'), initFtree);
    Array.prototype.forEach.call(document.querySelectorAll('[data-fseq]'), initFseq);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
