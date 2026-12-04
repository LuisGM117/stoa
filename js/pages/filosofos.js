/* =========================================================
   STOA — filosofos.js
   Regla del tiempo interactiva, retratos a plumilla
   generados por código (ver bust.js) y fichas técnicas de cada filósofo
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var F = STOA.filosofos;
  var PER = {};
  STOA.periodos.forEach(function (p) { PER[p.id] = p; });

  function yearTxt(y) {
    if (y < 0) return (-y) + ' a. C.';
    if (y === 0) return '1 a. C. | 1 d. C.';
    return y + ' d. C.';
  }
  function lifeTxt(p) {
    var c = p.approx ? 'c. ' : '';
    if (p.born < 0 && p.died < 0) return c + (-p.born) + ' – ' + c + (-p.died) + ' a. C.';
    if (p.born > 0) return c + p.born + ' – ' + c + p.died + ' d. C.';
    return c + yearTxt(p.born) + ' – ' + c + yearTxt(p.died);
  }

  /* ---------------- Regla del tiempo ---------------- */
  (function () {
    var svg = document.getElementById('timeline');
    svg.setAttribute('data-draw', '');
    var Y0 = -350, Y1 = 200, XL = 60, XR = 1140;
    var X = function (y) { return XL + (y - Y0) / (Y1 - Y0) * (XR - XL); };
    var YR = function (x) { return Y0 + (x - XL) / (XR - XL) * (Y1 - Y0); };
    var BASE = 50, ROW0 = 156, STEP = 29;

    var gR = el('g', { 'data-layer': 'o' }, svg);
    el('line', { class: 's s-2', x1: XL, y1: BASE, x2: XR, y2: BASE }, gR);
    var minor = '', major = '';
    for (var y = Y0; y <= Y1; y += 10) {
      var x = S.fmt(X(y));
      if (y % 50 === 0) major += 'M' + x + ' ' + BASE + 'V' + (BASE + 14);
      else minor += 'M' + x + ' ' + BASE + 'V' + (BASE + (y % 25 === 0 ? 9 : 6));
    }
    el('path', { class: 's s-thin', d: minor }, gR);
    el('path', { class: 's', d: major }, gR);
    var gT = el('g', { 'data-layer': 't' }, svg);
    for (var yl = Y0; yl <= Y1; yl += 50) {
      el('text', { class: 't', x: S.fmt(X(yl)), y: BASE + 30, 'text-anchor': 'middle' }, gT).textContent =
        yl === 0 ? '0' : (yl < 0 ? -yl + ' a.C.' : yl + ' d.C.');
    }
    el('text', { class: 't t-mid', x: XL, y: BASE - 12 }, gT).textContent = 'AÑOS · ESCALA 1 : 0,5';

    // Periodos
    var gP = el('g', { 'data-layer': 'c' }, svg);
    var fills = ['f-dots', 'f-hatch', ''];
    STOA.periodos.forEach(function (p, i) {
      var x0 = X(p.from), x1 = X(p.to);
      el('rect', { class: 's ' + fills[i], x: S.fmt(x0), y: 98, width: S.fmt(x1 - x0), height: 8 }, gP);
      el('line', { class: 's s-faint dash', x1: S.fmt(x0), y1: 98, x2: S.fmt(x0), y2: 418 }, gP);
      el('text', { class: 't', x: S.fmt(x0 + 6), y: 124 }, gT).textContent = p.name.toUpperCase();
    });

    // Barras
    var bars = [];
    F.forEach(function (p, i) {
      var cy = ROW0 + i * STEP;
      var x0 = X(p.born), x1 = X(p.died);
      var g = el('g', { class: 'bar', tabindex: 0, role: 'link', 'aria-label': p.name + ', ' + lifeTxt(p) + '. Ir a la ficha', 'data-cursor': '→ ' + p.name.toUpperCase() }, svg);
      var go = el('g', { 'data-layer': 'o' }, g);
      if (p.approx) {
        el('path', { class: 's s-faint dash', d: 'M' + S.fmt(x0 - 12) + ' ' + cy + 'H' + S.fmt(x0) + 'M' + S.fmt(x1) + ' ' + cy + 'H' + S.fmt(x1 + 12) }, go);
      }
      el('rect', { class: 's bar-fill f-paper', x: S.fmt(x0), y: cy - 5, width: S.fmt(x1 - x0), height: 10 }, go);
      el('path', { class: 's', d: 'M' + S.fmt(x0) + ' ' + (cy - 9) + 'V' + (cy + 9) + 'M' + S.fmt(x1) + ' ' + (cy - 9) + 'V' + (cy + 9) }, go);
      var right = x1 < 900;
      var tx = right ? x1 + 18 : x0 - 18;
      var gt = el('g', { 'data-layer': 't' }, g);
      var t = el('text', { class: 't t-serif bar-name', x: S.fmt(tx), y: cy + 5, 'text-anchor': right ? 'start' : 'end', 'font-size': 16, style: 'letter-spacing:0' }, gt);
      t.textContent = p.name;
      var t2 = el('text', { class: 't t-mid', x: S.fmt(tx + (right ? 0 : 0)), y: cy + 5, 'text-anchor': right ? 'start' : 'end' }, gt);
      t2.textContent = lifeTxt(p);
      bars.push({ g: g, p: p, t: t, t2: t2, right: right, tx: tx });
      function open() {
        var card = document.getElementById('phil-' + p.id);
        if (card) card.scrollIntoView({ behavior: S.reduced ? 'auto' : 'smooth', block: 'start' });
      }
      g.addEventListener('click', open);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    // Coloca los años junto al nombre una vez medido
    requestAnimationFrame(function () {
      bars.forEach(function (b) {
        var w = 0;
        try { w = b.t.getComputedTextLength(); } catch (e) { w = 120; }
        b.t2.setAttribute('x', S.fmt(b.right ? b.tx + w + 12 : b.tx - w - 12));
      });
    });

    // Cursor de año (dinámico)
    var gCur = el('g', { 'data-nodraw': '', class: 'cursor-year' }, svg);
    gCur.style.opacity = 0;
    var cLine = el('line', { class: 's s-mid', y1: BASE - 4, y2: 418, 'stroke-dasharray': '3 4' }, gCur);
    var cTri = el('path', { class: 'f-ink', d: 'M0 0l-5 -9h10z' }, gCur);
    var cBox = el('rect', { class: 'f-ink', y: 2, height: 18, width: 100 }, gCur);
    var cTxt = el('text', { class: 't', y: 15, 'text-anchor': 'middle', style: 'fill:var(--c-paper)' }, gCur);
    var cAlive = el('text', { class: 't t-mid', x: XL, y: 428 }, gCur);

    function track(clientX) {
      var pt = svg.createSVGPoint();
      pt.x = clientX; pt.y = 0;
      var x = pt.matrixTransform(svg.getScreenCTM().inverse()).x;
      x = Math.max(XL, Math.min(XR, x));
      var yr = Math.round(YR(x));
      gCur.style.opacity = 1;
      cLine.setAttribute('x1', x); cLine.setAttribute('x2', x);
      cTri.setAttribute('transform', 'translate(' + S.fmt(x) + ' ' + (BASE - 2) + ')');
      cTxt.textContent = 'AÑO ' + yearTxt(yr);
      var w = Math.max(90, cTxt.getComputedTextLength() + 16);
      var bx = Math.max(XL - 30, Math.min(XR + 30 - w, x - w / 2));
      cBox.setAttribute('x', S.fmt(bx)); cBox.setAttribute('width', S.fmt(w));
      cTxt.setAttribute('x', S.fmt(bx + w / 2));
      var alive = [];
      bars.forEach(function (b) {
        var on = yr >= b.p.born && yr <= b.p.died;
        b.g.classList.toggle('is-alive', on);
        if (on) alive.push(b.p.name);
      });
      cAlive.textContent = alive.length ? 'VIVOS EN ESE AÑO: ' + alive.join(' · ').toUpperCase() : 'NINGÚN ESCOLARCA CONOCIDO VIVO EN ESE AÑO';
    }
    svg.addEventListener('pointermove', function (e) { track(e.clientX); });
    svg.addEventListener('pointerleave', function () {
      gCur.style.opacity = 0;
      bars.forEach(function (b) { b.g.classList.remove('is-alive'); });
    });
  })();

  /* ---------------- Retrato a plumilla ---------------- */
  // En las fichas pares la figura va a la derecha: el rostro mira hacia el texto.
  // Los retratos (cientos de trazos cada uno) se dibujan solo al acercarse a la
  // pantalla: generarlos los nueve al cargar bloqueaba la página ~0,7 s.
  // El viewBox reserva ya su hueco, así que no hay saltos de maquetación.
  var pending = [];
  function build(svg) {
    if (svg.__built) return;
    svg.__built = true;
    STOA.bust(svg, svg.__p.id, svg.__p.face, { mirror: svg.__mirror });
    svg.setAttribute('data-draw', '');
    STOA.observe(svg.parentNode);
  }
  var near = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { near.unobserve(en.target); build(en.target); }
    });
  }, { rootMargin: '600px 0px' }) : null;

  function portrait(p, i) {
    var svg = el('svg', {
      class: 'bust-svg ink-svg', viewBox: '-105 -140 210 295', 'data-speed': '1.6',
      role: 'img', 'aria-label': 'Retrato a plumilla de ' + p.name
    });
    svg.__p = p;
    svg.__mirror = i % 2 === 1;
    pending.push(svg);
    return svg;
  }
  // Tras montar las fichas: vigilar cada retrato (sin IntersectionObserver, dibujarlos ya)
  function watchPortraits() {
    pending.forEach(function (svg) { if (near) near.observe(svg); else build(svg); });
  }

  /* ---------------- Fichas ---------------- */
  (function () {
    var list = document.getElementById('phil-list');
        F.forEach(function (p, i) {
      var art = document.createElement('article');
      art.className = 'phil';
      art.id = 'phil-' + p.id;
      art.setAttribute('data-reveal', '');

      var fig = document.createElement('figure');
      fig.className = 'bust-fig';
      fig.appendChild(portrait(p, i));
      var cap = document.createElement('figcaption');
      cap.className = 'label';
      cap.textContent = 'Retrato Nº ' + STOA.pad(i + 1) + ' · ' + PER[p.periodo].name;
      fig.appendChild(cap);
      art.appendChild(fig);

      var body = document.createElement('div');
      body.className = 'phil-body';
      body.innerHTML =
        '<header class="phil-head"><span class="label"></span><h3></h3><p class="role"></p></header>' +
        '<dl class="spec"><dt>Vida</dt><dd data-k="life"></dd><dt>Origen</dt><dd data-k="origin"></dd>' +
        '<dt>Periodo</dt><dd data-k="periodo"></dd><dt>Obras</dt><dd data-k="works"></dd></dl>' +
        '<p class="idea"></p>' +
        '<p class="fact"><span class="callout-n" aria-hidden="true">i</span><span class="fact-t"></span></p>' +
        '<blockquote><span class="q"></span><cite></cite></blockquote>';
      body.querySelector('.phil-head .label').textContent = 'Nº ' + STOA.pad(i + 1) + ' · ' + PER[p.periodo].name;
      body.querySelector('h3').textContent = p.name;
      body.querySelector('.role').textContent = p.role;
      body.querySelector('[data-k="life"]').textContent = lifeTxt(p);
      body.querySelector('[data-k="origin"]').textContent = p.origin;
      body.querySelector('[data-k="periodo"]').textContent = PER[p.periodo].name;
      body.querySelector('[data-k="works"]').textContent = p.works;
      body.querySelector('.idea').textContent = p.idea;
      body.querySelector('.fact-t').textContent = p.fact;
      body.querySelector('.q').textContent = p.paraphrase ? p.quote : '«' + p.quote + '»';
      body.querySelector('cite').textContent = p.ref;
      art.appendChild(body);
      list.appendChild(art);
    });
    watchPortraits();
  })();

  /* ---------------- Herederos ---------------- */
  (function () {
    var ol = document.getElementById('heirs');
    STOA.herederos.forEach(function (h) {
      var li = document.createElement('li');
      li.setAttribute('data-reveal', '');
      li.innerHTML = '<span class="label"></span><h4></h4><p></p>';
      li.querySelector('.label').textContent = h.years;
      li.querySelector('h4').textContent = h.name;
      li.querySelector('p').textContent = h.note;
      ol.appendChild(li);
    });
    // data-stagger se aplica antes de que existan los elementos: se asigna aquí
    ol.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--d', (i * 0.08).toFixed(2) + 's'); });
  })();
})();
