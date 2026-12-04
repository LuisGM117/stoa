/* =========================================================
   STOA — pasaje.js
   Pasaje del día, navegación por fechas, cuaderno local y
   reloj de sol anual interactivo
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;

  var MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  var $ = function (id) { return document.getElementById(id); };

  var today = new Date();
  today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  var current = fromHash() || today;

  function fromHash() {
    var m = /^#(\d{4})-(\d{2})-(\d{2})$/.exec(location.hash);
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? null : d;
  }
  function iso(d) { return d.getFullYear() + '-' + STOA.pad(d.getMonth() + 1) + '-' + STOA.pad(d.getDate()); }
  function daysInYear(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365; }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

  /* ---------------- Pasaje ---------------- */
  var quoteEl = $('p-quote');
  var firstRender = true;

  function renderPassage(animate) {
    var res = STOA.passageFor(current);
    var p = res.p;
    var doy = STOA.dayOfYear(current);
    var n = daysInYear(current.getFullYear());

    $('p-date').textContent = STOA.pad(current.getDate()) + '.' + STOA.pad(current.getMonth() + 1) + '.' + current.getFullYear() + (sameDay(current, today) ? ' · HOY' : '');
    $('p-doy').textContent = STOA.pad(doy, 3) + ' / ' + n;
    $('p-num').textContent = STOA.pad(res.index + 1, 3) + ' / ' + STOA.pad(STOA.pasajes.length, 3);
    $('p-author').textContent = p.a;
    $('p-work').textContent = p.o;
    $('p-ref').textContent = p.r;

    var cite = $('p-cite');
    cite.textContent = '';
    cite.appendChild(document.createTextNode(p.a + ', '));
    var em = document.createElement('span');
    em.style.fontStyle = 'normal';
    em.textContent = p.o + ' ' + p.r;
    cite.appendChild(em);

    var q = $('p-q');
    q.textContent = p.q;

    // Cita con capitular grabada
    function write() {
      quoteEl.textContent = '';
      quoteEl.classList.toggle('is-long', p.t.length > 220);
      var text = p.t;
      if (/^[A-Za-zÁÉÍÓÚÑ]/.test(text)) {
        var cap = document.createElement('span');
        cap.className = 'dropcap';
        cap.setAttribute('aria-hidden', 'true');
        cap.textContent = text[0];
        quoteEl.appendChild(cap);
        var sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = text[0];
        quoteEl.appendChild(sr);
        text = text.slice(1);
      }
      var body = document.createElement('span');
      quoteEl.appendChild(body);
      S.inkWords(body, text, { step: firstRender ? 34 : 22, delay: firstRender ? 300 : 0 });
      firstRender = false;
    }
    var old = quoteEl.querySelectorAll('.ink-word');
    if (animate && old.length && !S.reduced) {
      old.forEach(function (w, i) { w.style.transitionDelay = (i * 6) + 'ms'; w.classList.add('is-out'); });
      setTimeout(write, 320);
    } else write();

    loadNotes();
    Dial.set(current);
    try { history.replaceState(null, '', sameDay(current, today) ? location.pathname : '#' + iso(current)); } catch (e) { /* file:// */ }
    document.title = 'STOA — Pasaje del ' + STOA.fmtDate(current, { day: 'numeric', month: 'long' });
  }

  function go(d) {
    if (sameDay(d, current)) return;
    current = d;
    renderPassage(true);
  }

  $('p-prev').addEventListener('click', function () { go(addDays(current, -1)); });
  $('p-next').addEventListener('click', function () { go(addDays(current, 1)); });
  $('p-today').addEventListener('click', function () { go(today); });
  $('p-random').addEventListener('click', function () {
    var n = daysInYear(current.getFullYear());
    var d;
    do { d = new Date(current.getFullYear(), 0, 1 + Math.floor(Math.random() * n)); } while (sameDay(d, current));
    go(d);
  });
  $('p-copy').addEventListener('click', function () {
    var p = STOA.passageFor(current).p;
    var text = '«' + p.t + '» — ' + p.a + ', ' + p.o + ' ' + p.r;
    var btn = this;
    function done(ok) {
      btn.textContent = ok ? 'Copiado ✓' : 'No se pudo copiar';
      setTimeout(function () { btn.textContent = 'Copiar'; }, 1600);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      done(ok);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.closest('textarea, input, #dial')) return;
    if (e.key === 'ArrowLeft') go(addDays(current, -1));
    if (e.key === 'ArrowRight') go(addDays(current, 1));
  });
  window.addEventListener('hashchange', function () {
    var d = fromHash();
    if (d) go(d);
  });

  /* ---------------- Cuaderno (localStorage) ---------------- */
  var notes = $('p-notes');
  var saved = $('p-saved');
  var saveTimer;
  function key() { return 'stoa-notes-' + iso(current); }
  function loadNotes() {
    var v = '';
    try { v = localStorage.getItem(key()) || ''; } catch (e) { v = ''; }
    notes.value = v;
    saved.textContent = v ? 'Nota guardada para el ' + STOA.fmtDate(current, { day: 'numeric', month: 'long' }) : ' ';
  }
  notes.addEventListener('input', function () {
    clearTimeout(saveTimer);
    saved.textContent = 'Escribiendo…';
    saveTimer = setTimeout(function () {
      try {
        if (notes.value.trim()) localStorage.setItem(key(), notes.value);
        else localStorage.removeItem(key());
        var d = new Date();
        saved.textContent = 'Guardado · ' + STOA.pad(d.getHours()) + ':' + STOA.pad(d.getMinutes());
      } catch (e) {
        saved.textContent = 'Este navegador no permite guardar notas';
      }
    }, 500);
  });

  /* ---------------- Reloj de sol anual ---------------- */
  var Dial = (function () {
    var svg = $('dial');
    svg.setAttribute('data-draw', '');
    var year = null, N = 365;

    var gC = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint dash-dot', x1: -265, y1: 0, x2: 265, y2: 0 }, gC);
    el('line', { class: 's s-faint dash-dot', x1: 0, y1: -265, x2: 0, y2: 265 }, gC);
    el('circle', { class: 's s-faint dash', r: 256 }, gC);
    el('circle', { class: 's s-faint', r: 120 }, gC);

    var gO = el('g', { 'data-layer': 'o' }, svg);
    el('circle', { class: 's s-2', r: 236 }, gO);
    el('circle', { class: 's', r: 230 }, gO);
    el('circle', { class: 's s-2', r: 200 }, gO);
    el('circle', { class: 's', r: 160 }, gO);
    el('circle', { class: 's s-thin', r: 154 }, gO);

    var ticksPath = el('path', { class: 's s-thin' }, gO);
    var monthPath = el('path', { class: 's' }, gO);
    var gMonths = el('g', { 'data-layer': 't' }, svg);
    var gSeasons = el('g', { 'data-layer': 'x' }, svg);

    // Sector de sombra: avance del año (dinámico)
    var gDyn = el('g', { 'data-nodraw': '' }, svg);
    var shade = el('path', { class: 'f-hatch' }, gDyn);
    var todayMark = el('g', null, gDyn);
    el('path', { class: 'f-ink', d: 'M0 -238 L-6 -250 L6 -250 Z' }, todayMark);
    el('text', { class: 't', x: 0, y: -256, 'text-anchor': 'middle' }, todayMark).textContent = 'HOY';

    // Aguja / gnomon
    var needle = el('g', { class: 'needle' }, gDyn);
    el('line', { class: 's s-2', x1: 0, y1: 10, x2: 0, y2: -196 }, needle);
    el('path', { class: 's f-ink', d: 'M0 -200 L-7 -182 L7 -182 Z' }, needle);
    el('line', { class: 's', x1: 0, y1: 10, x2: 0, y2: 26 }, needle);
    el('circle', { class: 's f-paper', cy: 30, r: 5 }, needle);
    el('circle', { class: 's s-2 f-paper', r: 10 }, gDyn);
    el('circle', { class: 'f-ink', r: 3 }, gDyn);

    // Lectura central
    var gRead = el('g', { 'data-nodraw': '' }, svg);
    var tDay = el('text', { class: 't t-serif', x: 0, y: 72, 'text-anchor': 'middle', 'font-size': 58, style: 'letter-spacing:0' }, gRead);
    var tMonth = el('text', { class: 't', x: 0, y: 96, 'text-anchor': 'middle' }, gRead);
    var tDoy = el('text', { class: 't t-mid', x: 0, y: -66, 'text-anchor': 'middle' }, gRead);
    var tYear = el('text', { class: 't t-mid', x: 0, y: -50, 'text-anchor': 'middle' }, gRead);

    var angle = 0, shownAngle = 0, raf = null;

    function dayAngle(doy) { return (doy - 1) / N * 360; }

    function build(y) {
      year = y;
      N = daysInYear(y);
      svg.setAttribute('aria-valuemax', N);
      var t = '';
      for (var i = 0; i < N; i++) {
        var a = i / N * 360;
        var d = new Date(y, 0, 1 + i);
        var long = d.getDay() === 1 ? 212 : 207; // lunes más largos
        var p1 = S.polar(200, a), p2 = S.polar(long, a);
        t += 'M' + S.fmt(p1[0]) + ' ' + S.fmt(p1[1]) + 'L' + S.fmt(p2[0]) + ' ' + S.fmt(p2[1]);
      }
      ticksPath.setAttribute('d', t);
      var m = '';
      gMonths.textContent = '';
      for (var k = 0; k < 12; k++) {
        var start = STOA.dayOfYear(new Date(y, k, 1));
        var end = STOA.dayOfYear(new Date(y, k + 1, 0));
        var a0 = dayAngle(start);
        var q1 = S.polar(160, a0), q2 = S.polar(236, a0);
        m += 'M' + S.fmt(q1[0]) + ' ' + S.fmt(q1[1]) + 'L' + S.fmt(q2[0]) + ' ' + S.fmt(q2[1]);
        var mid = dayAngle((start + end) / 2);
        var lp = S.polar(220, mid);
        var rot = mid > 90 && mid < 270 ? mid + 180 : mid;
        var tx = el('text', {
          class: 't', x: S.fmt(lp[0]), y: S.fmt(lp[1]), 'text-anchor': 'middle', 'dominant-baseline': 'middle',
          transform: 'rotate(' + S.fmt(rot) + ' ' + S.fmt(lp[0]) + ' ' + S.fmt(lp[1]) + ')'
        }, gMonths);
        tx.textContent = MONTHS[k];
        // números romanos de mes en el anillo interior
        var rp = S.polar(140, mid);
        var rn = el('text', { class: 't t-mid', x: S.fmt(rp[0]), y: S.fmt(rp[1]), 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 8 }, gMonths);
        rn.textContent = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][k];
      }
      monthPath.setAttribute('d', m);
      // Solsticios y equinoccios (fechas aproximadas)
      gSeasons.textContent = '';
      [[2, 20, 'EQUINOCCIO'], [5, 21, 'SOLSTICIO'], [8, 22, 'EQUINOCCIO'], [11, 21, 'SOLSTICIO']].forEach(function (s) {
        var a = dayAngle(STOA.dayOfYear(new Date(y, s[0], s[1])));
        var p = S.polar(178, a);
        el('path', { class: 's f-paper', d: 'M' + S.fmt(p[0]) + ' ' + S.fmt(p[1] - 5) + 'l5 5l-5 5l-5-5z' }, gSeasons);
        var lp = S.polar(168, a);
        var rot = a > 90 && a < 270 ? a + 180 : a;
        var tt = el('text', {
          class: 't t-mid', x: S.fmt(lp[0]), y: S.fmt(lp[1]), 'text-anchor': 'middle', 'font-size': 6.5,
          transform: 'rotate(' + S.fmt(rot) + ' ' + S.fmt(lp[0]) + ' ' + S.fmt(lp[1]) + ')',
          dy: a > 90 && a < 270 ? 8 : -2
        }, gSeasons);
        tt.textContent = s[2];
      });
    }

    function drawAngle(a) {
      needle.setAttribute('transform', 'rotate(' + S.fmt(a) + ')');
      if (a <= 0.01) { shade.setAttribute('d', ''); return; }
      var large = a > 180 ? 1 : 0;
      var o0 = S.polar(200, 0), o1 = S.polar(200, a), i1 = S.polar(160, a), i0 = S.polar(160, 0);
      shade.setAttribute('d',
        'M' + S.fmt(o0[0]) + ' ' + S.fmt(o0[1]) + 'A200 200 0 ' + large + ' 1 ' + S.fmt(o1[0]) + ' ' + S.fmt(o1[1]) +
        'L' + S.fmt(i1[0]) + ' ' + S.fmt(i1[1]) + 'A160 160 0 ' + large + ' 0 ' + S.fmt(i0[0]) + ' ' + S.fmt(i0[1]) + 'Z');
    }

    function animate() {
      raf = null;
      var diff = angle - shownAngle;
      if (Math.abs(diff) < 0.05 || S.reduced) { shownAngle = angle; drawAngle(angle); return; }
      shownAngle += diff * 0.16;
      drawAngle(shownAngle);
      raf = requestAnimationFrame(animate);
    }

    function set(d) {
      if (d.getFullYear() !== year) build(d.getFullYear());
      var doy = STOA.dayOfYear(d);
      angle = dayAngle(doy);
      if (!raf) raf = requestAnimationFrame(animate);
      tDay.textContent = d.getDate();
      tMonth.textContent = STOA.fmtDate(d, { month: 'long' }).toUpperCase();
      tDoy.textContent = 'DÍA ' + STOA.pad(doy, 3) + ' / ' + N;
      tYear.textContent = 'AÑO ' + d.getFullYear();
      svg.setAttribute('aria-valuenow', doy);
      svg.setAttribute('aria-valuetext', STOA.fmtDate(d));
      if (today.getFullYear() === year) {
        todayMark.style.display = '';
        todayMark.setAttribute('transform', 'rotate(' + S.fmt(dayAngle(STOA.dayOfYear(today))) + ')');
      } else todayMark.style.display = 'none';
    }

    // Interacción
    var dragging = false;
    function pick(e) {
      var pt = svg.createSVGPoint();
      pt.x = e.clientX; pt.y = e.clientY;
      var p = pt.matrixTransform(svg.getScreenCTM().inverse());
      var a = Math.atan2(p.x, -p.y) * 180 / Math.PI;
      if (a < 0) a += 360;
      var doy = Math.min(N, Math.floor(a / 360 * N) + 1);
      go(new Date(year, 0, doy));
    }
    svg.addEventListener('pointerdown', function (e) {
      dragging = true;
      svg.setPointerCapture(e.pointerId);
      pick(e);
    });
    svg.addEventListener('pointermove', function (e) {
      if (dragging) pick(e);
      else if (e.pointerType === 'mouse') {
        var pt = svg.createSVGPoint();
        pt.x = e.clientX; pt.y = e.clientY;
        var p = pt.matrixTransform(svg.getScreenCTM().inverse());
        var a = Math.atan2(p.x, -p.y) * 180 / Math.PI;
        if (a < 0) a += 360;
        var doy = Math.min(N, Math.floor(a / 360 * N) + 1);
        var r = Math.hypot(p.x, p.y);
        if (r > 140 && r < 250) STOA.tip.show(STOA.fmtDate(new Date(year, 0, doy), { day: 'numeric', month: 'long' }), e.clientX, e.clientY);
        else STOA.tip.hide();
      }
    });
    svg.addEventListener('pointerleave', function () { STOA.tip.hide(); });
    function stop() { dragging = false; }
    svg.addEventListener('pointerup', stop);
    svg.addEventListener('pointercancel', stop);
    svg.addEventListener('keydown', function (e) {
      var map = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 7, PageDown: -7 };
      if (map[e.key]) { e.preventDefault(); go(addDays(current, map[e.key])); }
      if (e.key === 'Home') { e.preventDefault(); go(today); }
    });

    return { set: set };
  })();

  renderPassage(false);
})();
