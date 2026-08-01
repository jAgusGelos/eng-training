/* ============================================================================
   course.js · componentes compartidos por todas las lecciones.

   Se activa solo, leyendo atributos data-* del HTML. Ninguna lección debería
   escribir JavaScript propio para estas tres cosas:

     1. Tema claro/oscuro con memoria (localStorage).
     2. Quiz de opción múltiple con feedback inmediato por opción.
     3. Tarjetas de recall (tapan la respuesta hasta que la pedís).

   Marcado esperado del quiz:

     <div class="quiz" data-quiz>
       <p class="quiz-kicker">Recall</p>
       <p class="q">¿Pregunta?</p>
       <div class="opts">
         <button class="opt" data-correct
                 data-explain="por qué es esta">Opción A</button>
         <button class="opt"
                 data-explain="por qué no es esta">Opción B</button>
       </div>
     </div>

   Marcado esperado del recall:

     <div class="recall" data-recall>
       <p class="prompt">Decilo en voz alta antes de abrir.</p>
       <button class="reveal-btn">Ver la respuesta</button>
       <div class="hidden-body"> … </div>
     </div>
   ========================================================================= */

(function () {
  'use strict';

  /* --- Tema ------------------------------------------------------------ */

  function initTheme() {
    var KEY = 'interview-prep-theme';
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* modo privado */ }
    if (saved === 'dark' || saved === 'light') {
      document.documentElement.setAttribute('data-theme', saved);
    }

    var btn = document.createElement('button');
    btn.className = 'theme-toggle';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Cambiar entre tema claro y oscuro');

    // El curso es oscuro por defecto: sin atributo explícito, estamos en oscuro.
    function currentIsDark() {
      return document.documentElement.getAttribute('data-theme') !== 'light';
    }

    function paint() { btn.textContent = currentIsDark() ? 'Claro' : 'Oscuro'; }

    btn.addEventListener('click', function () {
      var next = currentIsDark() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* noop */ }
      paint();
    });

    paint();
    document.body.appendChild(btn);
  }

  /* --- Quiz ------------------------------------------------------------ */

  function initQuiz(root) {
    var opts = Array.prototype.slice.call(root.querySelectorAll('.opt'));
    if (!opts.length) return;

    var feedback = root.querySelector('.quiz-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'quiz-feedback';
      root.appendChild(feedback);
    }

    var answered = false;

    opts.forEach(function (opt) {
      opt.type = 'button';
      opt.addEventListener('click', function () {
        if (answered) return;
        answered = true;

        var isRight = opt.hasAttribute('data-correct');

        opts.forEach(function (o) {
          o.disabled = true;
          if (o.hasAttribute('data-correct')) {
            o.classList.add('is-correct');
          } else if (o === opt) {
            o.classList.add('is-wrong');
          } else {
            o.classList.add('is-dimmed');
          }
        });

        var head = isRight
          ? '<p><strong>Correcto.</strong> ' + (opt.getAttribute('data-explain') || '') + '</p>'
          : '<p><strong>No.</strong> ' + (opt.getAttribute('data-explain') || '') + '</p>';

        var extra = '';
        if (!isRight) {
          var right = root.querySelector('.opt[data-correct]');
          if (right && right.getAttribute('data-explain')) {
            extra = '<p><strong>La correcta era la otra:</strong> ' +
                    right.getAttribute('data-explain') + '</p>';
          }
        }

        var more = root.getAttribute('data-note');
        if (more) extra += '<p>' + more + '</p>';

        feedback.innerHTML = head + extra;
        feedback.className = 'quiz-feedback show ' + (isRight ? 'right' : 'wrong');
      });
    });
  }

  /* --- Recall ---------------------------------------------------------- */

  function initRecall(root) {
    var btn = root.querySelector('.reveal-btn');
    if (!btn) return;
    btn.type = 'button';
    btn.addEventListener('click', function () { root.classList.add('is-open'); });
  }

  /* --- Arranque -------------------------------------------------------- */

  function boot() {
    initTheme();
    Array.prototype.forEach.call(document.querySelectorAll('[data-quiz]'), initQuiz);
    Array.prototype.forEach.call(document.querySelectorAll('[data-recall]'), initRecall);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
