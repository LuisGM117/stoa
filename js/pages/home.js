/* =========================================================
   STOA — home.js
   Portada: esfera armilar 3D, pasaje de hoy, marquesina y
   columna dórica en vista explosionada ligada al scroll
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var D2R = Math.PI / 180;

  /* ---------------- Pasaje de hoy ---------------- */
  (function () {
    if (!STOA.pasajes) return;
    var now = new Date();
    var res = STOA.passageFor(now);
    var p = res.p;
    document.getElementById('today-date').textContent = STOA.fmtDate(now);
    document.getElementById('today-num').textContent =
      'Día ' + STOA.pad(STOA.dayOfYear(now), 3) + ' · Pasaje ' + STOA.pad(res.index + 1, 3) + '/' + STOA.pasajes.length;
    var tq = document.getElementById('today-quote');
    tq.textContent = p.t;
    tq.classList.toggle('is-long', p.t.length > 220);
    var cite = document.getElementById('today-cite');
    cite.textContent = p.a + ', ';
    var b = document.createElement('b'); b.textContent = p.o;
    cite.appendChild(b);
    cite.appendChild(document.createTextNode(' ' + p.r));
  })();

  /* ---------------- Esfera armilar ---------------- */
  (function () {
    var svg = document.getElementById('armillary');
    if (!svg) return;
    var R = 165;
    var LAT = 37.97;              // Atenas
    var TILT = -(90 - LAT) * D2R; // inclinación del eje en el plano meridiano
    var EPS = 23.44 * D2R;        // oblicuidad de la eclíptica
    var N = 96;

    /* --- capa estática dibujada (construcción, soporte, anotaciones) --- */
    var gDraw = el('g', null, svg);
    var gC = el('g', { 'data-layer': 'c' }, gDraw);
    el('line', { class: 's s-faint dash-dot', x1: -290, y1: 0, x2: 290, y2: 0 }, gC);
    el('line', { class: 's s-faint dash-dot', x1: 0, y1: -320, x2: 0, y2: 340 }, gC);
    el('circle', { class: 's s-faint', r: R * 1.42 }, gC);
    el('circle', { class: 's s-faint dash', r: R }, gC);
    var axDir = [Math.sin(-TILT), Math.cos(-TILT)];
    el('line', { class: 's s-faint dash', x1: -axDir[0] * 300, y1: axDir[1] * 300, x2: axDir[0] * 300, y2: -axDir[1] * 300 }, gC);

    // Soporte (balaustre y peana)
    var gStand = el('g', { 'data-layer': 'o' }, gDraw);
    var top = R * 1.16;
    el('rect', { class: 's f-paper', x: -13, y: top, width: 26, height: 12 }, gStand);
    var bal = 'M-7 ' + (top + 12) + 'V' + (top + 30) +
      'C-40 ' + (top + 44) + ' -42 ' + (top + 84) + ' -14 ' + (top + 96) +
      'V' + (top + 108) + 'H14V' + (top + 96) +
      'C42 ' + (top + 84) + ' 40 ' + (top + 44) + ' 7 ' + (top + 30) + 'V' + (top + 12) + 'Z';
    el('path', { class: 's s-2 f-paper', d: bal }, gStand);
    var balShade = 'M7 ' + (top + 30) + 'C40 ' + (top + 44) + ' 42 ' + (top + 84) + ' 14 ' + (top + 96) +
      'H4C26 ' + (top + 84) + ' 26 ' + (top + 50) + ' 2 ' + (top + 34) + 'Z';
    var by = top + 108;
    el('ellipse', { class: 's f-paper', cx: 0, cy: by + 4, rx: 70, ry: 12 }, gStand);
    el('path', { class: 's', d: 'M-70 ' + (by + 4) + 'v10a70 12 0 0 0 140 0v-10' }, gStand);
    el('ellipse', { class: 's s-2', cx: 0, cy: by + 26, rx: 108, ry: 17 }, gStand);
    el('path', { class: 's', d: 'M-108 ' + (by + 26) + 'v12a108 17 0 0 0 216 0v-12' }, gStand);
    var gStandH = el('g', { 'data-layer': 'h' }, gDraw);
    el('path', { class: 'f-hatch-dense', d: balShade }, gStandH);
    el('path', { class: 'f-hatch', d: 'M-70 ' + (by + 4) + 'v10a70 12 0 0 0 140 0v-10a70 12 0 0 1-140 0z' }, gStandH);
    el('path', { class: 'f-hatch-cross', d: 'M-108 ' + (by + 26) + 'v12a108 17 0 0 0 216 0v-12a108 17 0 0 1-216 0z' }, gStandH);
    // Suelo
    el('line', { class: 's', x1: -260, y1: by + 56, x2: 260, y2: by + 56 }, gStand);
    for (var gx = -250; gx < 260; gx += 12) {
      el('line', { class: 's s-faint', x1: gx, y1: by + 56, x2: gx - 8, y2: by + 64 }, gStandH);
    }

    // Anotaciones
    var gA = el('g', { 'data-layer': 'x' }, gDraw);
    // Llamada: punto → codo → línea horizontal hasta el margen, texto encima
    function callout(x1, y1, x2, y2, label, left) {
      var edge = left ? -292 : 292;
      el('circle', { class: 'f-ink', cx: S.fmt(x1), cy: S.fmt(y1), r: 2 }, gA);
      el('path', { class: 's s-mid', d: 'M' + S.fmt(x1) + ' ' + S.fmt(y1) + 'L' + x2 + ' ' + y2 + 'H' + edge }, gA);
      el('text', { class: 't', x: edge, y: y2 - 6, 'text-anchor': left ? 'start' : 'end' }, gA).textContent = label;
    }
    var poleX = axDir[0] * R * 1.3, poleY = -axDir[1] * R * 1.3 * Math.cos(14 * D2R);
    callout(poleX, poleY, 205, -212, '① POLO · EJE DEL MUNDO');
    callout(R * 0.96, 34, 222, 140, '② ECLÍPTICA · ε 23,44°');
    callout(-R * 1.27, 14, -250, 74, '③ HORIZONTE', true);
    callout(-R * 0.82, -R * 0.83, -205, -238, '④ MERIDIANO', true);
    // Cota horizontal del diámetro
    var dR = R * 1.16;
    el('line', { class: 's s-mid', x1: -dR, y1: -300, x2: dR, y2: -300, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, gA);
    el('line', { class: 's s-faint', x1: -dR, y1: -312, x2: -dR, y2: -4 }, gA);
    el('line', { class: 's s-faint', x1: dR, y1: -312, x2: dR, y2: -4 }, gA);
    el('text', { class: 't', x: 0, y: -306, 'text-anchor': 'middle' }, gA).textContent = 'Ø 2R · ESFERA CELESTE';
    // Arco de latitud (elevación del polo sobre el horizonte)
    var arcR = R * 1.42;
    var a1 = [axDir[0] * arcR, -axDir[1] * arcR];
    el('path', { class: 's s-mid', d: 'M' + S.fmt(arcR) + ' 0A' + arcR + ' ' + arcR + ' 0 0 0 ' + S.fmt(a1[0]) + ' ' + S.fmt(a1[1]), 'marker-end': 'url(#arrow)' }, gA);
    el('text', { class: 't', x: 296, y: -16, 'text-anchor': 'end' }, gA).textContent = 'φ 37°58′ N';

    /* --- capas dinámicas --- */
    var gBack = el('g', { 'data-nodraw': '' }, svg);
    var gGlobe = el('g', { 'data-nodraw': '' }, svg);
    var gFront = el('g', { 'data-nodraw': '' }, svg);
    // El soporte va detrás de la esfera
    svg.insertBefore(gBack, gDraw);
    svg.insertBefore(gDraw, gGlobe);

    var Rg = R * 0.2;
    var globeCircle = el('circle', { class: 's s-2 f-paper', r: Rg }, gGlobe);
    var globeShade = el('path', { class: 'f-hatch-dense', d: 'M0 ' + (-Rg) + 'A' + Rg + ' ' + Rg + ' 0 0 1 0 ' + Rg + 'A' + (Rg * 0.55) + ' ' + Rg + ' 0 0 0 0 ' + (-Rg) + 'Z', transform: 'rotate(-30)' }, gGlobe);

    // Definición de anillos
    function smallCircle(a, b, r) { // círculo de latitud b en un marco girado a sobre x
      return function (u) {
        var x = Math.cos(b) * Math.cos(u), y = Math.sin(b), z = Math.cos(b) * Math.sin(u);
        var y2 = y * Math.cos(a) - z * Math.sin(a);
        var z2 = y * Math.sin(a) + z * Math.cos(a);
        return [x * r, y2 * r, z2 * r];
      };
    }
    function meridian(lon, r) {
      return function (u) {
        return [Math.cos(u) * Math.cos(lon) * r, Math.sin(u) * r, Math.cos(u) * Math.sin(lon) * r];
      };
    }
    function worldXY(r) { return function (u) { return [Math.cos(u) * r, Math.sin(u) * r, 0]; }; }
    function worldXZ(r) { return function (u) { return [Math.cos(u) * r, 0, Math.sin(u) * r]; }; }

    var rings = [
      // mundo (fijos): meridiano y horizonte
      { f: worldXY(R * 1.08), world: true, cls: 's s-2' },
      { f: worldXY(R * 1.16), world: true, cls: 's' },
      { f: worldXZ(R * 1.22), world: true, cls: 's s-2', band: 'h1' },
      { f: worldXZ(R * 1.34), world: true, cls: 's', band: 'h2' },
      // esfera (giran)
      { f: smallCircle(0, 0, R), cls: 's s-2' },
      { f: smallCircle(0, 23.44 * D2R, R), cls: 's' },
      { f: smallCircle(0, -23.44 * D2R, R), cls: 's' },
      { f: smallCircle(0, 66.56 * D2R, R), cls: 's s-thin' },
      { f: smallCircle(0, -66.56 * D2R, R), cls: 's s-thin' },
      { f: meridian(0, R), cls: 's s-2' },
      { f: meridian(Math.PI / 2, R), cls: 's' },
      { f: smallCircle(EPS, 8 * D2R, R), cls: 's', band: 'e1' },
      { f: smallCircle(EPS, -8 * D2R, R), cls: 's', band: 'e2' },
      { f: smallCircle(EPS, 0, R), cls: 's s-thin' },
      // globo terrestre
      { f: meridian(0, Rg), cls: 's s-thin', globe: true },
      { f: meridian(Math.PI / 3, Rg), cls: 's s-thin', globe: true },
      { f: meridian(-Math.PI / 3, Rg), cls: 's s-thin', globe: true },
      { f: smallCircle(0, 0, Rg), cls: 's s-thin', globe: true }
    ];
    rings.forEach(function (r) {
      if (!r.globe) r.back = el('path', { class: r.cls + ' s-faint' }, gBack);
      r.front = el('path', { class: r.cls }, gFront);
    });
    // Bandas con trama (horizonte y zodiaco)
    var bandH = { front: el('path', { class: 'f-hatch' }, gFront), back: el('path', { class: 'f-hatch', opacity: .35 }, gBack) };
    var bandE = { front: el('path', { class: 'f-hatch-cross' }, gFront) };
    // El horizonte delantero debe quedar encima de los anillos de la esfera: se reordena
    gFront.insertBefore(bandE.front, gFront.firstChild);
    gFront.insertBefore(bandH.front, gFront.firstChild);
    // Eje y polos
    var axis = el('path', { class: 's s-2' }, gFront);
    var poleN = el('circle', { class: 's f-paper', r: 4.5 }, gFront);
    var poleS = el('circle', { class: 's f-paper', r: 4.5 }, gFront);
    // Marcas de grados en el meridiano
    var ticks = el('path', { class: 's s-thin' }, gFront);

    var state = { phi: 0, vel: 0.22, az: 0, el: 14 * D2R, start: null, dragging: false, lastX: 0 };

    function view(p, world, phi) {
      var x = p[0], y = p[1], z = p[2], t;
      if (!world) {
        // rotación diaria alrededor del eje polar (y)
        t = x * Math.cos(phi) + z * Math.sin(phi);
        z = -x * Math.sin(phi) + z * Math.cos(phi);
        x = t;
        // inclinación del eje en el plano meridiano (z)
        t = x * Math.cos(TILT) - y * Math.sin(TILT);
        y = x * Math.sin(TILT) + y * Math.cos(TILT);
        x = t;
      }
      // vista: acimut (y) y elevación (x)
      t = x * Math.cos(state.az) + z * Math.sin(state.az);
      z = -x * Math.sin(state.az) + z * Math.cos(state.az);
      x = t;
      t = y * Math.cos(state.el) - z * Math.sin(state.el);
      z = y * Math.sin(state.el) + z * Math.cos(state.el);
      y = t;
      return [x, -y, z];
    }

    function sample(ring, prog) {
      var pts = [];
      var n = Math.max(2, Math.round(N * prog));
      for (var i = 0; i <= n; i++) {
        var u = (i / N) * Math.PI * 2;
        pts.push(view(ring.f(u), ring.world, state.phi));
      }
      return pts;
    }

    // Separa una polilínea en tramos delanteros (z>=0) y traseros
    function runs(pts, closed) {
      var out = { front: [], back: [] };
      if (pts.length < 2) return out;
      var order = pts;
      if (closed) {
        // el último punto repite el primero: se recorre el ciclo empezando en un cambio de lado
        var m = pts.length - 1, start = 0;
        for (var k = 0; k < m; k++) {
          if ((pts[k][2] >= 0) !== (pts[(k - 1 + m) % m][2] >= 0)) { start = k; break; }
        }
        order = [];
        for (var i = 0; i <= m; i++) order.push(pts[(start + i) % m]);
      }
      var cur = null, curFront = null;
      for (var j = 0; j < order.length; j++) {
        var p = order[j];
        var f = p[2] >= 0;
        if (cur === null || f !== curFront) {
          if (cur) cur.push(p); // une el tramo anterior sin huecos
          cur = [p];
          curFront = f;
          (f ? out.front : out.back).push(cur);
        } else cur.push(p);
      }
      return out;
    }

    function d(list) {
      var s = '';
      list.forEach(function (run) {
        if (run.length < 2) return;
        s += 'M' + S.fmt(run[0][0]) + ' ' + S.fmt(run[0][1]);
        for (var i = 1; i < run.length; i++) s += 'L' + S.fmt(run[i][0]) + ' ' + S.fmt(run[i][1]);
      });
      return s;
    }

    function bandPath(outer, inner, wantFront) {
      // Polígono entre dos anillos, sólo en la mitad indicada
      var s = '';
      var n = Math.min(outer.length, inner.length);
      var seg = [];
      function flush() {
        if (seg.length > 1) {
          s += 'M' + seg.map(function (i) { return S.fmt(outer[i][0]) + ' ' + S.fmt(outer[i][1]); }).join('L');
          s += 'L' + seg.slice().reverse().map(function (i) { return S.fmt(inner[i][0]) + ' ' + S.fmt(inner[i][1]); }).join('L') + 'Z';
        }
        seg = [];
      }
      for (var i = 0; i < n; i++) {
        var f = (outer[i][2] + inner[i][2]) / 2 >= 0;
        if (f === wantFront) seg.push(i); else flush();
      }
      flush();
      return s;
    }

    // Ángulos de vista con los que se dibujaron por última vez las piezas fijas
    var drawn = { az: NaN, el: NaN };
    function render(now) {
      var t = state.start == null ? 0 : (now - state.start) / 1000;
      var cache = {};
      // Las piezas fijas (meridiano, horizonte, eje, marcas) solo cambian con la vista:
      // tras la entrada se recalculan únicamente si el acimut o la elevación se mueven
      var fresh = S.reduced || t < 3 ||
        Math.abs(state.az - drawn.az) > 1e-4 || Math.abs(state.el - drawn.el) > 1e-4;
      if (fresh) { drawn.az = state.az; drawn.el = state.el; }
      rings.forEach(function (r, i) {
        if (r.world && !fresh) return;
        var prog = S.reduced ? 1 : Math.min(1, Math.max(0, (t - i * 0.07) / 1.5));
        prog = 1 - Math.pow(1 - prog, 3);
        if (prog <= 0) { r.front.setAttribute('d', ''); if (r.back) r.back.setAttribute('d', ''); return; }
        var pts = sample(r, prog);
        if (r.band) cache[r.band] = pts;
        var sp = runs(pts, prog >= 1);
        if (r.globe) {
          r.front.setAttribute('d', d(sp.front));
        } else {
          r.front.setAttribute('d', d(sp.front));
          r.back.setAttribute('d', d(sp.back));
        }
      });
      var bandOn = S.reduced || t > 1.8;
      if (fresh && cache.h1 && cache.h2 && bandOn) {
        bandH.front.setAttribute('d', bandPath(cache.h2, cache.h1, true));
        bandH.back.setAttribute('d', bandPath(cache.h2, cache.h1, false));
      }
      if (cache.e1 && cache.e2 && bandOn) {
        bandE.front.setAttribute('d', bandPath(cache.e1, cache.e2, true));
      }
      if (!fresh) return;
      // eje
      var ap = Math.min(1, Math.max(0, (t - 0.9) / 1));
      if (S.reduced) ap = 1;
      var pN = view([0, R * 1.3 * ap, 0], false, 0);
      var pS = view([0, -R * 1.3 * ap, 0], false, 0);
      axis.setAttribute('d', 'M' + S.fmt(pS[0]) + ' ' + S.fmt(pS[1]) + 'L' + S.fmt(pN[0]) + ' ' + S.fmt(pN[1]));
      poleN.setAttribute('cx', pN[0]); poleN.setAttribute('cy', pN[1]);
      poleS.setAttribute('cx', pS[0]); poleS.setAttribute('cy', pS[1]);
      poleN.style.opacity = poleS.style.opacity = ap;
      // marcas de grados del meridiano
      if (t > 1.2 || S.reduced) {
        var tk = '';
        for (var g = 0; g < 360; g += 5) {
          var u = g * D2R;
          var r2 = g % 30 === 0 ? R * 1.16 : R * 1.12;
          var a = view([Math.cos(u) * R * 1.08, Math.sin(u) * R * 1.08, 0], true);
          var b = view([Math.cos(u) * r2, Math.sin(u) * r2, 0], true);
          tk += 'M' + S.fmt(a[0]) + ' ' + S.fmt(a[1]) + 'L' + S.fmt(b[0]) + ' ' + S.fmt(b[1]);
        }
        ticks.setAttribute('d', tk);
      }
      globeShade.style.opacity = globeCircle.style.opacity = Math.min(1, t / 1.2) || (S.reduced ? 1 : 0);
    }

    var last = performance.now(), lastDraw = 0;
    var visible = true;
    function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || document.hidden) { last = now; return; }
      // ~30 fps: el giro es lento y no necesita más
      if (now - lastDraw < 32) return;
      lastDraw = now;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!state.dragging) {
        state.vel += (0.22 - state.vel) * Math.min(1, dt * 1.5);
        state.phi += state.vel * dt;
      }
      var P = STOA.pointer;
      var tAz = P.active ? P.nx * 18 * D2R : 0;
      var tEl = (14 + (P.active ? P.ny * 8 : 0)) * D2R;
      state.az += (tAz - state.az) * Math.min(1, dt * 3);
      state.el += (tEl - state.el) * Math.min(1, dt * 3);
      render(now);
    }

    // Arrastrar para girar
    svg.addEventListener('pointerdown', function (e) {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastT = performance.now();
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      var dx = e.clientX - state.lastX;
      var now = performance.now();
      var dt = Math.max(1, now - state.lastT) / 1000;
      state.phi += dx * 0.012;
      state.vel = (dx * 0.012) / dt;
      state.lastX = e.clientX;
      state.lastT = now;
      if (S.reduced) render(now);
    });
    function endDrag() { state.dragging = false; }
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(svg);
    }

    S.prepare(gDraw);
    function begin() {
      state.start = performance.now();
      S.draw(gDraw, { speed: 1.1, delay: .2 });
      if (S.reduced) { render(performance.now()); return; }
      requestAnimationFrame(loop);
    }
    // Empieza al cargar (la portada está siempre en pantalla)
    setTimeout(begin, 150);
  })();

  /* ---------------- Marquesina ---------------- */
  (function () {
    var track = document.getElementById('marquee');
    if (!track || S.reduced) return;
    var html = track.innerHTML;
    track.innerHTML = html + html + html + html;
    var x = 0, lastY = window.scrollY, boost = 0, last = performance.now();
    // El ancho se mide solo al cargar fuentes o redimensionar, no en cada fotograma
    var half = 0;
    function measure() { half = track.scrollWidth / 2; }
    measure();
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    // Pausa fuera de pantalla
    var onScreen = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; }).observe(track.parentNode);
    }
    (function frame(now) {
      requestAnimationFrame(frame);
      if (!onScreen) { last = now; lastY = window.scrollY; return; }
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      var dy = window.scrollY - lastY;
      lastY = window.scrollY;
      boost += (Math.abs(dy) * 6 - boost) * 0.08;
      x -= (36 + boost) * dt;
      if (half > 0 && -x > half) x += half;
      track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)';
    })(last);
  })();

  /* ---------------- Columna dórica explosionada ---------------- */
  (function () {
    var svg = document.getElementById('column');
    if (!svg) return;
    var CX = 200;
    svg.setAttribute('data-draw', '');
    svg.setAttribute('data-speed', '1.2');

    var gC = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint dash-dot', x1: CX, y1: 0, x2: CX, y2: 860 }, gC);
    for (var gy = 40; gy < 860; gy += 120) {
      el('line', { class: 's s-faint', x1: CX - 150, y1: gy, x2: CX + 150, y2: gy, 'stroke-dasharray': '2 6' }, gC);
    }

    var parts = [];
    function part(offset, label, labelY) {
      var g = el('g', { 'data-layer': 'o' }, svg);
      parts.push({ g: g, offset: offset });
      if (label) {
        var gl = el('g', { 'data-layer': 'x' }, g);
        el('circle', { class: 'f-ink', cx: 316, cy: labelY, r: 2 }, gl);
        el('line', { class: 's s-mid', x1: 316, y1: labelY, x2: 352, y2: labelY }, gl);
        el('text', { class: 't', x: 358, y: labelY + 3 }, gl).textContent = label;
      }
      return g;
    }

    // Ábaco
    var gAb = part(-132, '① ÁBACO', 131);
    el('rect', { class: 's s-2 f-paper', x: 108, y: 120, width: 184, height: 22 }, gAb);
    el('path', { class: 'f-hatch', d: 'M250 120H292V142H250Z' }, el('g', { 'data-layer': 'h' }, gAb));
    el('line', { class: 's s-faint', x1: 292, y1: 131, x2: 316, y2: 131 }, gAb);

    // Equino
    var gEq = part(-96, '② EQUINO', 158);
    el('path', { class: 's s-2 f-paper', d: 'M114 142Q118 166 138 172H262Q282 166 286 142Z' }, gEq);
    el('path', { class: 's s-thin', d: 'M140 176H260M142 180H258' }, gEq);
    el('path', { class: 'f-hatch-dense', d: 'M250 142H286Q282 166 262 172H240Q256 160 250 142Z' }, el('g', { 'data-layer': 'h' }, gEq));
    el('line', { class: 's s-faint', x1: 284, y1: 158, x2: 316, y2: 158 }, gEq);

    // Tambores del fuste
    function rAt(y) { return 60 + (y - 184) / (700 - 184) * 12; }
    function drum(y0, y1, offset, label) {
      var g = part(offset, label, (y0 + y1) / 2);
      var r0 = rAt(y0), r1 = rAt(y1);
      el('path', {
        class: 's s-2 f-paper',
        d: 'M' + (CX - r0) + ' ' + y0 + 'H' + (CX + r0) + 'L' + (CX + r1) + ' ' + y1 + 'H' + (CX - r1) + 'Z'
      }, g);
      // junta inferior como elipse (vista ligeramente superior)
      el('path', { class: 's s-thin', d: 'M' + (CX - r1) + ' ' + y1 + 'A' + r1 + ' 5 0 0 0 ' + (CX + r1) + ' ' + y1 }, g);
      // estrías
      var fl = '';
      for (var k = 1; k < 10; k++) {
        var th = (-90 + k * 18) * D2R;
        fl += 'M' + S.fmt(CX + r0 * Math.sin(th)) + ' ' + y0 + 'L' + S.fmt(CX + r1 * Math.sin(th)) + ' ' + y1;
      }
      el('path', { class: 's s-thin', d: fl }, g);
      // sombreado de grabado a la derecha
      var gh = el('g', { 'data-layer': 'h' }, g);
      function strip(a, b, cls) {
        var ta = a * D2R, tb = b * D2R;
        el('path', {
          class: cls,
          d: 'M' + S.fmt(CX + r0 * Math.sin(ta)) + ' ' + y0 + 'L' + S.fmt(CX + r0 * Math.sin(tb)) + ' ' + y0 +
            'L' + S.fmt(CX + r1 * Math.sin(tb)) + ' ' + y1 + 'L' + S.fmt(CX + r1 * Math.sin(ta)) + ' ' + y1 + 'Z'
        }, gh);
      }
      strip(18, 54, 'f-hatch-v');
      strip(54, 90, 'f-hatch-dense');
      strip(-90, -72, 'f-hatch-v');
      el('line', { class: 's s-faint', x1: CX + r1 + 4, y1: (y0 + y1) / 2, x2: 316, y2: (y0 + y1) / 2 }, g);
      return g;
    }
    drum(184, 356, -60, '③ TAMBOR I');
    drum(356, 528, -24, '④ TAMBOR II');
    drum(528, 700, 12, '⑤ TAMBOR III');

    // Crepidoma (gradas) y suelo
    var gSt = part(60, '⑥ CREPIDOMA', 711);
    el('rect', { class: 's s-2 f-paper', x: 92, y: 700, width: 216, height: 22 }, gSt);
    el('rect', { class: 's s-2 f-paper', x: 72, y: 722, width: 256, height: 22 }, gSt);
    el('rect', { class: 's s-2 f-paper', x: 52, y: 744, width: 296, height: 22 }, gSt);
    var gStH = el('g', { 'data-layer': 'h' }, gSt);
    el('path', { class: 'f-hatch', d: 'M270 700H308V722H270ZM290 722H328V744H290ZM310 744H348V766H310Z' }, gStH);
    el('line', { class: 's', x1: 10, y1: 766, x2: 430, y2: 766 }, gSt);
    for (var sx = 14; sx < 430; sx += 10) el('line', { class: 's s-faint', x1: sx, y1: 766, x2: sx - 7, y2: 773 }, gStH);
    el('line', { class: 's s-faint', x1: 308, y1: 711, x2: 316, y2: 711 }, gSt);

    // Cota dinámica (no se dibuja con trazo)
    var gDim = el('g', { 'data-nodraw': '' }, svg);
    var dimLine = el('line', { class: 's s-mid', x1: 30, x2: 30, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, gDim);
    var dimT1 = el('line', { class: 's s-faint', x1: 22, x2: 104 }, gDim);
    var dimT2 = el('line', { class: 's s-faint', x1: 22, x2: 50 }, gDim);
    var dimText = el('text', { class: 't', 'text-anchor': 'middle' }, gDim);
    var readout = el('text', { class: 't t-mid', x: 10, y: 850 }, gDim);
    gDim.style.opacity = 0;

    var sec = document.getElementById('stoa-sec');
    var cur = 1, target = 1;
    function compute() {
      var r = sec.getBoundingClientRect();
      var span = Math.max(1, r.height - innerHeight * 0.6);
      var p = (innerHeight * 0.55 - r.top) / span;
      p = Math.min(1, Math.max(0, (p - 0.08) / 0.62));
      p = p * p * (3 - 2 * p);
      target = 1 - p;
    }
    function apply() {
      parts.forEach(function (pt) {
        pt.g.setAttribute('transform', 'translate(0 ' + S.fmt(pt.offset * cur) + ')');
      });
      var yTop = 120 + parts[0].offset * cur;
      var yBot = 766 + parts[parts.length - 1].offset * cur;
      dimLine.setAttribute('y1', yTop); dimLine.setAttribute('y2', yBot);
      dimT1.setAttribute('y1', yTop); dimT1.setAttribute('y2', yTop);
      dimT1.setAttribute('x2', 104);
      dimT2.setAttribute('y1', yBot); dimT2.setAttribute('y2', yBot);
      var mid = (yTop + yBot) / 2;
      dimText.setAttribute('x', 22);
      dimText.setAttribute('y', mid);
      dimText.setAttribute('transform', 'rotate(-90 22 ' + S.fmt(mid) + ')');
      dimText.textContent = 'H = ' + ((yBot - yTop) / 100).toFixed(2).replace('.', ',') + ' m';
      readout.textContent = 'ENSAMBLAJE ' + STOA.pad((1 - cur) * 100, 3) + ' %';
    }
    if (S.reduced) { cur = 0; apply(); gDim.style.opacity = 1; return; }
    compute(); cur = target; apply();
    svg.addEventListener('stoa:reveal', function () {
      setTimeout(function () { gDim.style.transition = 'opacity .8s'; gDim.style.opacity = 1; }, 1400);
    });
    window.addEventListener('scroll', compute, { passive: true });
    window.addEventListener('resize', compute);
    (function frame() {
      requestAnimationFrame(frame);
      if (Math.abs(target - cur) < 0.0005) return;
      cur += (target - cur) * 0.12;
      apply();
    })();
  })();
})();
