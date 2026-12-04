/* =========================================================
   STOA — valores.js
   Mecanismo de engranajes de las virtudes, ejercicio de la
   dicotomía del control y fichas de principios
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var $ = function (id) { return document.getElementById(id); };
  var V = STOA.virtudes;

  /* ---------------- Ficha de virtud ---------------- */
  var panel = $('virtue-panel');
  var active = 0;
  var gears = [];
  var tabs = [];

  function fillPanel(i) {
    var v = V[i];
    $('v-num').textContent = 'Virtud ' + v.n + ' / IV';
    $('v-name').textContent = v.name;
    $('v-greek').textContent = v.greek;
    $('v-translit').textContent = v.translit;
    $('v-def').textContent = v.def;
    $('v-parts').textContent = v.parts.join(' · ');
    $('v-vice').textContent = v.vice;
    $('v-practice').textContent = v.practice;
    $('v-quote').textContent = '«' + v.quote + '»';
    $('v-ref').textContent = v.ref;
  }

  function select(i, focus) {
    if (i === active && panel.__filled) return;
    active = i;
    gears.forEach(function (g, k) {
      g.node.classList.toggle('is-active', k === i);
      g.node.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      g.call.classList.toggle('is-active', k === i);
    });
    tabs.forEach(function (t, k) {
      t.classList.toggle('is-active', k === i);
      t.setAttribute('aria-selected', k === i ? 'true' : 'false');
    });
    if (!panel.__filled || S.reduced) {
      fillPanel(i);
      panel.__filled = true;
    } else {
      panel.classList.add('is-swapping');
      setTimeout(function () {
        fillPanel(i);
        panel.classList.remove('is-swapping');
        S.typewrite($('v-num'), { speed: 26 });
      }, 280);
    }
    if (gears[i]) gears[i].kick = 1;
    if (focus && gears[i]) gears[i].node.focus();
  }

  /* ---------------- Mecanismo de engranajes ---------------- */
  (function () {
    var svg = $('mechanism');
    svg.setAttribute('data-draw', '');
    svg.setAttribute('data-speed', '1.15');
    var TEETH = 14, RR = 64, RT = 78, C = 71;
    var TAU = 360 / TEETH;
    var centers = [[-C, -C], [C, -C], [-C, C], [C, C]];
    var labelPos = [[-252, -222, 'start'], [252, -222, 'end'], [-252, 212, 'start'], [252, 212, 'end']];

    var gC = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint dash-dot', x1: -255, y1: 0, x2: 255, y2: 0 }, gC);
    // Eje vertical interrumpido donde va el rótulo central (y = 196)
    el('path', { class: 's s-faint dash-dot', d: 'M0 -245V182M0 204V245' }, gC);
    centers.forEach(function (c) {
      el('circle', { class: 's s-faint dash', cx: c[0], cy: c[1], r: (RR + RT) / 2 }, gC);
      el('line', { class: 's s-faint', x1: c[0] - 96, y1: c[1], x2: c[0] + 96, y2: c[1] }, gC);
      el('line', { class: 's s-faint', x1: c[0], y1: c[1] - 96, x2: c[0], y2: c[1] + 96 }, gC);
    });
    // Bastidor (placa de montaje)
    var gFrame = el('g', { 'data-layer': 'o' }, svg);
    el('rect', { class: 's', x: -170, y: -170, width: 340, height: 340, rx: 18 }, gFrame);
    el('rect', { class: 's s-thin', x: -162, y: -162, width: 324, height: 324, rx: 12 }, gFrame);
    [[-150, -150], [150, -150], [-150, 150], [150, 150]].forEach(function (p) {
      el('circle', { class: 's', cx: p[0], cy: p[1], r: 6 }, gFrame);
      el('path', { class: 's s-thin', d: 'M' + (p[0] - 4) + ' ' + p[1] + 'h8M' + p[0] + ' ' + (p[1] - 4) + 'v8' }, gFrame);
    });

    var gearPath = S.gearPath(TEETH, RR, RT);
    V.forEach(function (v, i) {
      var c = centers[i];
      var g = el('g', {
        class: 'gear', transform: 'translate(' + c[0] + ' ' + c[1] + ')',
        tabindex: 0, role: 'button', 'aria-label': 'Virtud ' + v.n + ': ' + v.name, 'aria-pressed': 'false',
        'data-cursor': '⚙ ' + v.name.toUpperCase()
      }, svg);
      var rot = el('g', { 'data-layer': 'o' }, g);
      el('path', { class: 'gear-body gear-outline s s-2 f-paper', d: gearPath }, rot);
      el('path', { class: 'gear-shade f-hatch', d: gearPath, 'data-nodraw': '' }, rot);
      el('circle', { class: 's', r: 50 }, rot);
      el('circle', { class: 's s-thin', r: 45 }, rot);
      var spokes = '';
      for (var k = 0; k < 6; k++) {
        var a = k * 60;
        var p1 = S.polar(22, a), p2 = S.polar(45, a);
        var q1 = S.polar(22, a + 12), q2 = S.polar(45, a + 7);
        spokes += 'M' + S.fmt(p1[0]) + ' ' + S.fmt(p1[1]) + 'L' + S.fmt(p2[0]) + ' ' + S.fmt(p2[1]);
        spokes += 'M' + S.fmt(q1[0]) + ' ' + S.fmt(q1[1]) + 'L' + S.fmt(q2[0]) + ' ' + S.fmt(q2[1]);
      }
      el('path', { class: 's s-thin', d: spokes }, rot);
      el('circle', { class: 's s-2 f-paper', r: 22 }, rot);
      el('circle', { class: 'f-hatch-cross', r: 22 }, el('g', { 'data-layer': 'h' }, rot));
      el('path', { class: 's', d: 'M-3 -22v-6h6v6' }, rot); // chavetero
      // Numeral fijo (no gira)
      var lab = el('g', { 'data-layer': 't' }, g);
      el('circle', { class: 'gear-hub f-paper', r: 15, 'data-nodraw': '' }, lab);
      el('circle', { class: 'gear-ring s', r: 18.5, 'data-nodraw': '' }, lab);
      el('text', { class: 't t-serif gear-num', y: 6, 'text-anchor': 'middle', 'font-size': 17, style: 'letter-spacing:0;font-weight:600' }, lab).textContent = v.n;

      // Llamada con el nombre
      var lp = labelPos[i];
      var dirx = Math.sign(c[0]), diry = Math.sign(c[1]);
      var gA = el('g', { 'data-layer': 'x', class: 'gear-call' }, svg);
      var sx = c[0] + dirx * 58, sy = c[1] + diry * 58;
      el('circle', { class: 'f-ink', cx: sx, cy: sy, r: 2 }, gA);
      // La línea llega desde el engranaje por un lado de la repisa y los textos
      // quedan al otro (encima en las de arriba, debajo en las de abajo): nunca se cruzan
      var ly = lp[1] + (diry > 0 ? -10 : 10);
      el('path', { class: 's s-mid gear-lead', d: 'M' + sx + ' ' + sy + 'L' + (lp[0] - dirx * 96) + ' ' + ly + 'H' + lp[0] }, gA);
      el('text', { class: 't', x: lp[0], y: ly + (diry > 0 ? 12 : -22), 'text-anchor': lp[2] }, gA).textContent = v.n + ' · ' + v.name.toUpperCase();
      el('text', { class: 't t-mid t-serif', x: lp[0], y: ly + (diry > 0 ? 29 : -5), 'text-anchor': lp[2], 'font-size': 15 }, gA).textContent = v.greek;

      var gear = { node: g, call: gA, rot: rot, dir: (i === 0 || i === 3) ? 1 : -1, speed: 1, kick: 0, hover: false };
      g.addEventListener('click', function () { select(i); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select((i + 1) % 4, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select((i + 3) % 4, true); }
      });
      g.addEventListener('pointerenter', function () { gear.hover = true; });
      g.addEventListener('pointerleave', function () { gear.hover = false; });
      gears.push(gear);
    });

    // Centro: la virtud es una
    var gMid = el('g', { 'data-layer': 'x' }, svg);
    el('path', { class: 's f-paper', d: 'M0 -12L12 0L0 12L-12 0Z' }, gMid);
    el('circle', { class: 'f-ink', r: 2 }, gMid);
    el('text', { class: 't', y: 196, 'text-anchor': 'middle' }, gMid).textContent = 'ἈΡΕΤΗ · LA VIRTUD ES UNA';

    // Movimiento: los cuatro engranajes engranan entre sí
    var theta = 0, speed = 9, last = performance.now();
    function phase(i, th) {
      // Ángulos compatibles para dientes de igual módulo en cuadrado
      if (i === 0) return th;
      if (i === 1) return -th + 180 - TAU / 2;
      if (i === 2) return -th + 360 - TAU / 2;
      return th + 180;
    }
    function frame(now) {
      requestAnimationFrame(frame);
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var hover = gears.some(function (g) { return g.hover; });
      var kick = gears.reduce(function (m, g) { g.kick *= 0.95; return Math.max(m, g.kick); }, 0);
      var target = 9 + (hover ? 18 : 0) + kick * 90;
      speed += (target - speed) * Math.min(1, dt * 4);
      theta += speed * dt;
      gears.forEach(function (g, i) {
        g.rot.setAttribute('transform', 'rotate(' + S.fmt(phase(i, theta)) + ')');
      });
    }
    gears.forEach(function (g, i) { g.rot.setAttribute('transform', 'rotate(' + S.fmt(phase(i, 0)) + ')'); });
    if (!S.reduced) requestAnimationFrame(frame);
  })();

  // Pestañas accesibles
  (function () {
    var wrap = $('virtue-tabs');
    V.forEach(function (v, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn sm ghost';
      b.setAttribute('role', 'tab');
      b.textContent = v.n + ' · ' + v.name;
      b.addEventListener('click', function () { select(i); });
      wrap.appendChild(b);
      tabs.push(b);
    });
  })();

  select(0);

  /* ---------------- ¿Depende de mí? ---------------- */
  (function () {
    var diagram = $('control-diagram');
    var tray = $('tray');
    var why = $('control-why');
    var count = $('control-count');
    var items = STOA.control;
    var INNER = [33.5, 40, 46.5, 53.5, 60, 66.5].map(function (y) { return [50, y]; });
    var OUTER = [0, 55, 125, 180, 235, 305].map(function (a) {
      var r = 37;
      return [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)];
    });
    var used;

    function shuffle(a) {
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    function reset() {
      used = { inner: 0, outer: 0 };
      diagram.querySelectorAll('.chip').forEach(function (c) { c.remove(); });
      tray.textContent = '';
      shuffle(items.slice()).forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = it.t;
        b.setAttribute('data-cursor', '◎ CLASIFICAR');
        b.addEventListener('click', function () { place(b, it); });
        tray.appendChild(b);
      });
      why.textContent = 'Empieza por cualquiera.';
      update();
    }

    function update() {
      var n = used.inner + used.outer;
      count.textContent = n + ' / ' + items.length + ' clasificados';
      if (n === items.length) {
        why.textContent = 'Completado. Lo que queda dentro del círculo es tu campo de trabajo; lo de fuera, tu campo de aceptación.';
      }
    }

    function place(chip, it) {
      var zone = it.mine ? 'inner' : 'outer';
      var slot = (it.mine ? INNER : OUTER)[used[zone]++];
      var first = chip.getBoundingClientRect();
      chip.classList.add('placed', zone);
      chip.disabled = true;
      chip.removeAttribute('data-cursor');
      chip.style.left = slot[0] + '%';
      chip.style.top = slot[1] + '%';
      diagram.appendChild(chip);
      var lastR = chip.getBoundingClientRect();
      if (!S.reduced && chip.animate) {
        var dx = first.left - lastR.left, dy = first.top - lastR.top;
        chip.animate([
          { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px))' },
          { transform: 'translate(-50%, -50%)' }
        ], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' });
        // anillo que se expande en el destino
        var ring = document.createElement('span');
        ring.setAttribute('aria-hidden', 'true');
        ring.style.cssText = 'position:absolute;left:' + slot[0] + '%;top:' + slot[1] + '%;width:40px;height:40px;margin:-20px 0 0 -20px;border:1px solid var(--c-ink);border-radius:50%;pointer-events:none;animation:pulse-ring 1s cubic-bezier(.16,1,.3,1) .5s both';
        diagram.appendChild(ring);
        setTimeout(function () { ring.remove(); }, 1700);
      }
      why.textContent = (it.mine ? '✓ Depende de mí — ' : '✕ No depende de mí — ') + it.why;
      update();
      var next = tray.querySelector('.chip');
      if (next) next.focus({ preventScroll: true });
    }

    $('control-reset').addEventListener('click', reset);
    reset();
  })();

  /* ---------------- Principios ---------------- */
  (function () {
    var wrap = $('principles');
    function icon(type) {
      var svg = el('svg', { class: 'ink-svg p-icon', viewBox: '0 0 96 96', 'data-draw': '', 'aria-hidden': 'true' });
      var c = el('g', { 'data-layer': 'c' }, svg);
      el('circle', { class: 's s-faint dash', cx: 48, cy: 48, r: 44 }, c);
      el('line', { class: 's s-faint', x1: 0, y1: 48, x2: 96, y2: 48 }, c);
      var o = el('g', { 'data-layer': 'o' }, svg);
      var h = el('g', { 'data-layer': 'h' }, svg);
      switch (type) {
        case 'split':
          el('circle', { class: 's s-2', cx: 48, cy: 48, r: 30 }, o);
          el('circle', { class: 's anim anim-pulse', cx: 48, cy: 48, r: 14 }, o);
          el('path', { class: 'f-hatch', d: 'M48 18a30 30 0 0 0 0 60a30 30 0 0 0 0-60zM48 34a14 14 0 0 1 0 28a14 14 0 0 1 0-28z', 'fill-rule': 'evenodd' }, h);
          el('circle', { class: 'f-hatch-cross', cx: 48, cy: 48, r: 14 }, h);
          break;
        case 'loop':
          var gl = el('g', { class: 'anim anim-spin' }, o);
          el('path', { class: 's s-2', d: 'M78 48A30 30 0 1 1 69.2 26.8', 'marker-end': 'url(#arrow)' }, gl);
          el('circle', { class: 's', cx: 48, cy: 48, r: 18 }, o);
          el('circle', { class: 'f-hatch-dense', cx: 48, cy: 48, r: 18 }, h);
          break;
        case 'hourglass':
          var gh = el('g', { class: 'anim anim-flip' }, o);
          el('path', { class: 's s-2', d: 'M30 16H66M30 80H66' }, gh);
          el('path', { class: 's', d: 'M34 16C34 36 46 42 46 48C46 54 34 60 34 80M62 16C62 36 50 42 50 48C50 54 62 60 62 80' }, gh);
          el('path', { class: 'f-hatch-dense', d: 'M36 80C38 68 46 64 48 58C50 64 58 68 60 80Z' }, gh);
          break;
        case 'storm':
          el('path', { class: 's s-2', d: 'M54 12L38 46H52L42 80L64 40H50Z' }, o);
          el('path', { class: 's s-thin', d: 'M10 70q6-5 12 0t12 0M62 70q6-5 12 0t12 0M14 80q6-5 12 0t12 0M58 80q6-5 12 0t12 0' }, o);
          el('circle', { class: 's anim anim-pulse', cx: 48, cy: 46, r: 16 }, o);
          el('path', { class: 'f-hatch', d: 'M54 12L38 46H52L42 80L64 40H50Z' }, h);
          break;
        case 'orbit':
          el('circle', { class: 's', cx: 48, cy: 48, r: 9 }, o);
          el('circle', { class: 'f-hatch-dense', cx: 48, cy: 48, r: 9 }, h);
          var go = el('g', { class: 'anim anim-spin' }, o);
          el('ellipse', { class: 's', cx: 48, cy: 48, rx: 38, ry: 16, transform: 'rotate(-20 48 48)' }, go);
          el('circle', { class: 's f-paper', cx: 84, cy: 36, r: 3 }, go);
          el('path', { class: 's s-thin dash', d: 'M48 4V20M48 76V92' }, o);
          break;
        case 'circles':
          [10, 18, 26, 34, 42].forEach(function (r, k) {
            el('circle', { class: 's' + (k === 4 ? ' anim anim-pulse' : '') + (k === 0 ? ' s-2' : ''), cx: 48, cy: 48, r: r }, o);
          });
          el('circle', { class: 'f-hatch-cross', cx: 48, cy: 48, r: 10 }, h);
          break;
        case 'wave':
          el('path', { class: 's s-2', d: 'M6 60C18 44 26 44 36 60S56 76 66 60S82 44 90 52' }, o);
          var gs = el('g', { class: 'anim anim-spin' }, o);
          el('circle', { class: 's', cx: 48, cy: 30, r: 10 }, gs);
          el('path', { class: 's s-thin', d: 'M48 14V8M48 46V52M32 30H26M64 30H70M36.7 18.7L32.5 14.5M59.3 18.7L63.5 14.5M36.7 41.3L32.5 45.5M59.3 41.3L63.5 45.5' }, gs);
          el('path', { class: 'f-hatch', d: 'M6 60C18 44 26 44 36 60S56 76 66 60S82 44 90 52V88H6Z' }, h);
          break;
        case 'eye':
          el('path', { class: 's s-2', d: 'M8 48C24 24 72 24 88 48C72 72 24 72 8 48Z' }, o);
          el('circle', { class: 's', cx: 48, cy: 48, r: 15 }, o);
          el('circle', { class: 'f-ink', cx: 48, cy: 48, r: 5 }, o);
          el('circle', { class: 's anim anim-pulse', cx: 48, cy: 48, r: 15 }, o);
          el('circle', { class: 'f-hatch-dense', cx: 48, cy: 48, r: 15 }, h);
          break;
      }
      return svg;
    }

    STOA.principios.forEach(function (p, i) {
      var card = document.createElement('article');
      card.className = 'principle card dim';
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--d', ((i % 2) * 0.1) + 's');
      card.appendChild(icon(p.icon));
      var body = document.createElement('div');
      var term = document.createElement('span');
      term.className = 'p-term';
      term.textContent = STOA.pad(i + 1) + ' · ' + p.latin;
      var h3 = document.createElement('h3'); h3.textContent = p.term;
      var def = document.createElement('p'); def.textContent = p.def;
      var pr = document.createElement('p'); pr.className = 'p-practice';
      var b = document.createElement('b'); b.textContent = 'Práctica';
      pr.appendChild(b); pr.appendChild(document.createTextNode(p.practice));
      var ref = document.createElement('p'); ref.className = 'p-ref'; ref.textContent = p.ref;
      [term, h3, def, pr, ref].forEach(function (n) { body.appendChild(n); });
      card.appendChild(body);
      wrap.appendChild(card);
    });
  })();
})();
