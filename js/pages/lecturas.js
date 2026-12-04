/* =========================================================
   STOA — lecturas.js
   Ruta de lectura, inventario de libros dibujados en
   perspectiva caballera y filtros por nivel y tipo
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var L = STOA.lecturas;
  var BY_ID = {};
  L.forEach(function (b, i) { b.n = i + 1; BY_ID[b.id] = b; });

  var NIVEL = { inicial: ['●○○', 'Inicial'], intermedio: ['●●○', 'Intermedio'], avanzado: ['●●●', 'Avanzado'] };
  var TIPO = { clasico: 'Clásico', moderno: 'Moderno' };
  var MAXP = 600;

  /* ---------------- Libro en perspectiva caballera ---------------- */
  function bookSvg(b) {
    var svg = el('svg', { class: 'book-svg ink-svg', viewBox: '0 0 170 210', 'data-draw': '', 'data-speed': '1.4', 'aria-hidden': 'true' });
    var t = 8 + Math.min(1, b.pages / MAXP) * 40;
    var W = 84, H = 120;
    var dx = t * .78, dy = -t * .5;
    var x0 = 20, y0 = 34 + t * .5;
    function P(x, y) { return S.fmt(x) + ' ' + S.fmt(y); }

    var c = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint dash-dot', x1: x0 + W / 2, y1: 6, x2: x0 + W / 2, y2: y0 + H + 18 }, c);
    el('line', { class: 's s-faint', x1: x0 + W, y1: y0 + H, x2: x0 + W + dx + 18, y2: y0 + H + dy - 18 * .64 }, c);

    var o = el('g', { 'data-layer': 'o' }, svg);
    // canto de páginas (derecha) y cabeza (arriba)
    el('path', { class: 's f-paper', d: 'M' + P(x0 + W, y0) + 'L' + P(x0 + W + dx, y0 + dy) + 'L' + P(x0 + W + dx, y0 + H + dy) + 'L' + P(x0 + W, y0 + H) + 'Z' }, o);
    el('path', { class: 's f-paper', d: 'M' + P(x0, y0) + 'L' + P(x0 + dx, y0 + dy) + 'L' + P(x0 + W + dx, y0 + dy) + 'L' + P(x0 + W, y0) + 'Z' }, o);
    var pages = '', top = '';
    var n = Math.max(3, Math.round(t / 2.2));
    for (var k = 1; k < n; k++) {
      var f = k / n;
      var px = x0 + W + dx * f, py = y0 + dy * f;
      pages += 'M' + P(px, py + 2) + 'L' + P(px, py + H - 2);
      top += 'M' + P(x0 + dx * f + 2, py) + 'L' + P(x0 + W + dx * f - 2, py);
    }
    el('path', { class: 's s-thin s-mid', d: pages }, o);
    el('path', { class: 's s-thin s-mid', d: top }, o);
    // tapa
    el('rect', { class: 's s-2 f-paper', x: x0, y: y0, width: W, height: H }, o);
    el('rect', { class: 's s-thin', x: x0 + 7, y: y0 + 7, width: W - 14, height: H - 14 }, o);
    el('line', { class: 's s-thin', x1: x0 + 6, y1: y0, x2: x0 + 6, y2: y0 + H }, o); // charnela

    var h = el('g', { 'data-layer': 'h' }, svg);
    el('path', { class: 'f-hatch', d: 'M' + P(x0 + W, y0) + 'L' + P(x0 + W + dx, y0 + dy) + 'L' + P(x0 + W + dx, y0 + H + dy) + 'L' + P(x0 + W, y0 + H) + 'Z' }, h);
    if (b.tipo === 'clasico') {
      el('rect', { class: 'f-hatch-cross', x: x0 + 7, y: y0 + 7, width: W - 14, height: 22 }, h);
      el('line', { class: 's', x1: x0 + 7, y1: y0 + 29, x2: x0 + W - 7, y2: y0 + 29 }, o);
    } else {
      el('path', { class: 's s-thin', d: 'M' + P(x0 + 16, y0 + 22) + 'H' + S.fmt(x0 + W - 16) + 'M' + P(x0 + 22, y0 + 28) + 'H' + S.fmt(x0 + W - 22) }, o);
    }
    var tx = el('g', { 'data-layer': 'x' }, svg);
    el('text', {
      class: 't t-serif', x: x0 + W / 2, y: y0 + H / 2 + 20, 'text-anchor': 'middle', 'font-size': 50,
      style: 'letter-spacing:0;font-weight:500'
    }, tx).textContent = b.title.charAt(0);
    el('text', { class: 't t-mid', x: x0 + W / 2, y: y0 + H - 14, 'text-anchor': 'middle', 'font-size': 7 }, tx).textContent = 'Nº ' + STOA.pad(b.n);
    // cota inferior
    el('line', { class: 's s-mid', x1: x0, y1: y0 + H + 16, x2: x0 + W, y2: y0 + H + 16, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, tx);
    el('text', { class: 't t-mid', x: x0 + W / 2, y: y0 + H + 30, 'text-anchor': 'middle', 'font-size': 7.5 }, tx).textContent = '≈ ' + b.pages + ' PÁGS.';
    // cota de grosor
    el('line', { class: 's s-mid', x1: x0 + W + 6, y1: y0 + H + 6, x2: x0 + W + dx + 6, y2: y0 + H + dy + 6, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, tx);
    return svg;
  }

  /* ---------------- Inventario ---------------- */
  var list = document.getElementById('books');
  var wraps = [];
  L.forEach(function (b) {
    var li = document.createElement('li');
    li.className = 'book-wrap';
    li.setAttribute('data-nivel', b.nivel);
    li.setAttribute('data-tipo', b.tipo);
    var art = document.createElement('article');
    art.className = 'book';
    art.id = 'book-' + b.id;
    art.setAttribute('data-reveal', '');
    art.appendChild(bookSvg(b));

    var body = document.createElement('div');
    body.innerHTML = '<span class="label"></span><h3></h3><span class="sub"></span><p class="by"></p><p class="why"></p><p class="start"><b>Empieza por</b><span></span></p>';
    body.querySelector('.label').textContent = 'Pieza Nº ' + STOA.pad(b.n) + ' · ' + TIPO[b.tipo];
    body.querySelector('h3').textContent = b.title;
    body.querySelector('.sub').textContent = b.subtitle;
    body.querySelector('.by').textContent = b.author + ' · ' + b.date;
    body.querySelector('.why').textContent = b.why;
    body.querySelector('.start span').textContent = b.start;
    art.appendChild(body);

    var spec = document.createElement('dl');
    spec.className = 'spec';
    spec.innerHTML = '<dt>Nivel</dt><dd><span class="level-dots" aria-hidden="true"></span> <span class="lv"></span></dd>' +
      '<dt>Tipo</dt><dd class="tp"></dd><dt>Época</dt><dd class="ep"></dd>' +
      '<dt>Extensión</dt><dd><span class="gauge"><i></i><span class="pg"></span></span></dd>';
    spec.querySelector('.level-dots').textContent = NIVEL[b.nivel][0];
    spec.querySelector('.lv').textContent = NIVEL[b.nivel][1];
    spec.querySelector('.tp').textContent = TIPO[b.tipo];
    spec.querySelector('.ep').textContent = b.date;
    spec.querySelector('.pg').textContent = '≈ ' + b.pages + ' p.';
    var gauge = spec.querySelector('.gauge i');
    art.appendChild(spec);
    art.addEventListener('stoa:reveal', function () {
      gauge.style.setProperty('--w', Math.min(100, b.pages / MAXP * 100).toFixed(1) + '%');
    });

    li.appendChild(art);
    list.appendChild(li);
    wraps.push(li);
  });

  /* ---------------- Filtros ---------------- */
  var filterBtns = document.querySelectorAll('#filters [data-filter]');
  var countEl = document.getElementById('books-count');
  var currentFilter = 'todos';
  function applyFilter(f) {
    currentFilter = f;
    var shown = 0;
    filterBtns.forEach(function (b) {
      var on = b.getAttribute('data-filter') === f;
      b.classList.toggle('is-active', on);
      b.classList.toggle('ghost', !on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    wraps.forEach(function (li) {
      var ok = f === 'todos' || li.getAttribute('data-nivel') === f || li.getAttribute('data-tipo') === f;
      li.classList.toggle('is-hidden', !ok);
      if (ok) { li.removeAttribute('inert'); li.removeAttribute('aria-hidden'); shown++; }
      else { li.setAttribute('inert', ''); li.setAttribute('aria-hidden', 'true'); }
      // al mostrarse, asegurar que el contenido revelado sea visible
      if (ok) {
        var art = li.querySelector('.book');
        if (art && !art.classList.contains('is-in')) {
          var r = art.getBoundingClientRect();
          if (r.top < innerHeight) art.classList.add('is-in');
        }
      }
    });
    countEl.textContent = STOA.pad(shown) + ' / ' + STOA.pad(L.length) + ' piezas';
  }
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyFilter(b.getAttribute('data-filter')); });
  });
  applyFilter('todos');

  /* ---------------- Ruta recomendada ---------------- */
  (function () {
    var route = document.getElementById('route');
    STOA.ruta.forEach(function (id, i) {
      var b = BY_ID[id];
      var li = document.createElement('li');
      li.style.setProperty('--cd', (0.25 + i * 0.18).toFixed(2) + 's');
      var a = document.createElement('a');
      a.href = '#book-' + id;
      a.setAttribute('data-cursor', '↓ FICHA');
      a.innerHTML = '<span class="label"></span><span class="r-title"></span><span class="r-author"></span>';
      a.querySelector('.label').textContent = 'Paso ' + STOA.pad(i + 1);
      a.querySelector('.r-title').textContent = b.title;
      a.querySelector('.r-author').textContent = b.author.replace(/ \(.*\)/, '');
      a.addEventListener('click', function (e) {
        e.preventDefault();
        if (currentFilter !== 'todos') applyFilter('todos');
        var target = document.getElementById('book-' + id);
        target.classList.add('is-in');
        target.scrollIntoView({ behavior: S.reduced ? 'auto' : 'smooth', block: 'center' });
        target.classList.remove('is-flash');
        void target.offsetWidth;
        target.classList.add('is-flash');
      });
      li.appendChild(a);
      route.appendChild(li);
    });
  })();
})();
