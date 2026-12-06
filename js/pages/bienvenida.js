/* =========================================================
   STOA — bienvenida.js
   Lámina 00: alzado de la Stoa Poikile (cada intercolumnio
   enlaza con una lámina) y el recorrido de un día estoico
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var f = S.fmt;

  /* ---------------- Portada: «Χαῖρε» con sus líneas de construcción ----------------
     Las guías se miden sobre la fuente real (canvas.measureText), así que
     siguen a la palabra a cualquier tamaño. */
  (function () {
    var box = document.getElementById('wh-type');
    if (!box) return;
    var hero = box.closest('.wh');
    var word = document.getElementById('wh-title');
    var guides = document.getElementById('wh-guides');
    var chars = [].slice.call(word.querySelectorAll('.ch'));
    chars.forEach(function (c, i) { c.style.setProperty('--i', i); });
    var base = document.createElement('span');
    base.setAttribute('aria-hidden', 'true');
    base.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    word.appendChild(base);
    var ctx = document.createElement('canvas').getContext('2d');
    var tags = [];

    function em(v, size) { return (v / size).toFixed(2).replace('.', ','); }

    function layout() {
      var cs = getComputedStyle(word);
      var size = parseFloat(cs.fontSize);
      ctx.font = cs.fontWeight + ' ' + size + 'px ' + cs.fontFamily;
      var bx = box.getBoundingClientRect();
      var by = base.getBoundingClientRect().top - bx.top;
      var m = function (s) { return ctx.measureText(s); };
      var cap = m('Χ').actualBoundingBoxAscent;
      var xh = m('α').actualBoundingBoxAscent;
      var desc = m('ρ').actualBoundingBoxDescent;
      guides.innerHTML = '';
      tags = [];
      [
        [by - cap, 'Alt. mayúscula', em(cap, size) + ' em'],
        [by - xh, 'Altura x', em(xh, size) + ' em'],
        [by, 'Línea base', '0'],
        [by + desc, 'Descendente', '−' + em(desc, size) + ' em']
      ].forEach(function (g, i) {
        var d = document.createElement('div');
        d.className = 'wh-line' + (i === 2 ? ' is-base' : '');
        d.style.top = g[0].toFixed(1) + 'px';
        d.style.transitionDelay = (.25 + i * .12) + 's';
        d.innerHTML = '<span>' + g[1] + '<b>' + g[2] + '</b></span>';
        guides.appendChild(d);
      });
      // Nombre de cada letra bajo el descendente
      chars.forEach(function (c, i) {
        var r = c.getBoundingClientRect();
        var t = document.createElement('div');
        t.className = 'wh-tag';
        t.style.setProperty('--i', i);
        t.style.left = (r.left + r.width / 2 - bx.left).toFixed(1) + 'px';
        t.style.top = (by + desc + 8).toFixed(1) + 'px';
        t.textContent = c.getAttribute('data-name');
        guides.appendChild(t);
        tags.push(t);
      });
      // Cota viva: altura de la mayúscula en píxeles
      var wr = word.getBoundingClientRect();
      var dim = document.createElement('div');
      dim.className = 'wh-dim';
      dim.style.left = (wr.right - bx.left + Math.max(18, size * .08)).toFixed(1) + 'px';
      dim.style.top = (by - cap).toFixed(1) + 'px';
      dim.style.height = cap.toFixed(1) + 'px';
      dim.innerHTML = '<span>H ' + Math.round(cap) + ' PX</span>';
      guides.appendChild(dim);
    }

    // Al pasar por una letra se dibuja en hueco y se resalta su nombre
    chars.forEach(function (c, i) {
      c.addEventListener('pointerenter', function () { c.classList.add('is-hot'); if (tags[i]) tags[i].classList.add('is-hot'); });
      c.addEventListener('pointerleave', function () { c.classList.remove('is-hot'); if (tags[i]) tags[i].classList.remove('is-hot'); });
    });

    var raf = 0;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(layout);
    });
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      layout();
      requestAnimationFrame(function () { hero.classList.add('is-ready'); });
    });
  })();

  /* ---------------- Alzado de la Stoa ---------------- */
  (function () {
    var svg = document.getElementById('elevation');
    if (!svg) return;
    svg.setAttribute('data-draw', '');
    svg.setAttribute('data-speed', '1.3');

    var W = 1388, L = 40, R = W - 40, GY = 486, SY = 450;  // ancho, extremos, suelo, estilóbato
    var CT = 196, AB = 170, AR = 130, FR = 86, CO = 70, RF = 34;  // alturas: fuste, ábaco, arquitrabe, friso, cornisa, tejado
    var STEP = 188, COLS = [130, 318, 506, 694, 882, 1070, 1258];
    var BAYS = [
      { n: '00', t: 'Bienvenida', sub: 'Estás aquí', href: null, icon: 'hello' },
      { n: '01', t: 'Pasaje diario', sub: '365 pasajes', href: 'pasaje.html', icon: 'sundial' },
      { n: '02', t: 'Filósofos', sub: 'IX maestros', href: 'filosofos.html', icon: 'phi' },
      { n: '03', t: 'Virtudes', sub: 'IV cardinales', href: 'valores.html', icon: 'gear' },
      { n: '04', t: 'Herramientas', sub: 'VIII piezas', href: 'herramientas.html', icon: 'toolbox' },
      { n: '05', t: 'Lecturas', sub: 'XIV obras', href: 'lecturas.html', icon: 'book' }
    ];

    // Construcción: suelo prolongado, ejes de columna y líneas de nivel
    var gC = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint', x1: 0, y1: GY, x2: W, y2: GY }, gC);
    var axes = '';
    COLS.forEach(function (x) { axes += 'M' + x + ' ' + (FR - 20) + 'V' + (GY + 14); });
    el('path', { class: 's s-faint dash-dot', d: axes }, gC);
    el('path', { class: 's s-faint dash', d: 'M0 ' + SY + 'H' + L + 'M' + R + ' ' + SY + 'H' + W + 'M0 ' + AR + 'H' + L + 'M' + R + ' ' + AR + 'H' + W }, gC);

    // Muro del fondo (interior en sombra) y gradas
    var gO = el('g', { 'data-layer': 'o' }, svg);
    var gH = el('g', { 'data-layer': 'h' }, svg);
    el('rect', { class: 's s-thin f-paper', x: L + 10, y: AB, width: R - L - 20, height: SY - AB }, gO);
    el('rect', { class: 'f-dots', x: L + 10, y: AB, width: R - L - 20, height: SY - AB }, gH);
    for (var k = 0; k < 3; k++) {
      var yy = GY - 12 * (k + 1);
      el('rect', { class: 's f-paper', x: L - 14 + 7 * k, y: yy, width: R - L + 28 - 14 * k, height: 12 }, gO);
    }
    el('path', { class: 'f-hatch', d: 'M' + (L - 14) + ' ' + (GY - 6) + 'H' + (R + 14) + 'V' + GY + 'H' + (L - 14) + 'Z' }, gH);

    // Paneles pintados (uno por intercolumnio) y enlaces
    var gT = el('g', { 'data-layer': 't' }, svg);
    BAYS.forEach(function (b, i) {
      var cx = (COLS[i] + COLS[i + 1]) / 2;
      var link = el(b.href ? 'a' : 'g', {
        class: 'bay' + (b.href ? '' : ' is-here'), href: b.href,
        'aria-label': b.href ? 'Lámina ' + b.n + ': ' + b.t : null,
        'aria-current': b.href ? null : 'page',
        'data-cursor': b.href ? '→ LÁMINA ' + b.n : null
      }, svg);
      el('rect', { class: 'bay-hit', x: COLS[i] + 30, y: AB, width: STEP - 60, height: GY + 70 - AB, 'data-nodraw': '' }, link);
      var pg = el('g', { 'data-layer': 'o' }, link);
      el('rect', { class: 's s-2 bay-bg f-paper', x: cx - 58, y: 236, width: 116, height: 134 }, pg);
      el('rect', { class: 's s-thin', x: cx - 52, y: 242, width: 104, height: 122 }, pg);
      icon(b.icon, cx, 296, el('g', { class: 'bay-icon', 'data-layer': 'o' }, link));
      var lt = el('g', { 'data-layer': 't' }, link);
      el('text', { class: 't bay-n', x: cx, y: GY + 30, 'text-anchor': 'middle' }, lt).textContent = b.n + ' · ' + b.t.toUpperCase();
      el('text', { class: 't t-mid bay-sub', x: cx, y: GY + 48, 'text-anchor': 'middle' }, lt).textContent = b.sub.toUpperCase();
      el('path', { class: 's s-mid', d: 'M' + (cx - 40) + ' ' + (GY + 14) + 'H' + (cx + 40) }, el('g', { 'data-layer': 'x' }, link));
      if (!b.href) {
        el('path', { class: 'f-ink', d: 'M' + cx + ' ' + (GY + 60) + 'l-6 10h12z' }, el('g', { 'data-layer': 'x' }, link));
      }
    });

    // Columnas dóricas: fuste con éntasis y estrías, equino y ábaco
    COLS.forEach(function (x) {
      var g = el('g', { 'data-layer': 'o' }, svg);
      var sh = 'M' + (x - 25) + ' ' + SY + 'C' + (x - 26) + ' 360 ' + (x - 23) + ' 260 ' + (x - 20) + ' ' + CT +
        'H' + (x + 20) + 'C' + (x + 23) + ' 260 ' + (x + 26) + ' 360 ' + (x + 25) + ' ' + SY + 'Z';
      el('path', { class: 's f-paper', d: sh }, g);
      var fl = '';
      [-.62, -.3, 0, .3, .62].forEach(function (t) { fl += 'M' + f(x + t * 25) + ' ' + SY + 'L' + f(x + t * 20) + ' ' + CT; });
      el('path', { class: 's s-thin', d: fl }, g);
      el('path', { class: 's', d: 'M' + (x - 20) + ' ' + CT + 'C' + (x - 22) + ' ' + (CT - 8) + ' ' + (x - 32) + ' ' + (CT - 12) + ' ' + (x - 33) + ' ' + (AB + 8) +
        'H' + (x + 33) + 'C' + (x + 32) + ' ' + (CT - 12) + ' ' + (x + 22) + ' ' + (CT - 8) + ' ' + (x + 20) + ' ' + CT }, g);
      el('path', { class: 's s-thin', d: 'M' + (x - 20) + ' ' + (CT + 6) + 'H' + (x + 20) + 'M' + (x - 20) + ' ' + (CT + 10) + 'H' + (x + 20) }, g);
      el('rect', { class: 's f-paper', x: x - 36, y: AB, width: 72, height: 8 }, g);
      el('path', { class: 'f-hatch', d: 'M' + (x + 8) + ' ' + SY + 'C' + (x + 12) + ' 360 ' + (x + 12) + ' 260 ' + (x + 10) + ' ' + CT + 'H' + (x + 20) +
        'C' + (x + 23) + ' 260 ' + (x + 26) + ' 360 ' + (x + 25) + ' ' + SY + 'Z' }, el('g', { 'data-layer': 'h' }, svg));
    });

    // Entablamento: arquitrabe, friso de triglifos y metopas, cornisa y tejado
    var gE = el('g', { 'data-layer': 'o' }, svg);
    el('rect', { class: 's f-paper', x: L, y: AR, width: R - L, height: AB - AR }, gE);
    el('path', { class: 's s-thin', d: 'M' + L + ' ' + (AR + 6) + 'H' + R }, gE);
    el('rect', { class: 's f-paper', x: L, y: FR, width: R - L, height: AR - FR }, gE);
    var tri = '', gut = '', met = '';
    var tx = [];
    for (var j = 0; j < COLS.length; j++) {
      tx.push(COLS[j]);
      if (j < COLS.length - 1) tx.push((COLS[j] + COLS[j + 1]) / 2);
    }
    tx.unshift(L + 14); tx.push(R - 14);
    tx.forEach(function (x, i) {
      tri += 'M' + (x - 14) + ' ' + FR + 'V' + AR + 'M' + (x + 14) + ' ' + FR + 'V' + AR +
        'M' + (x - 5) + ' ' + (FR + 6) + 'V' + AR + 'M' + (x + 5) + ' ' + (FR + 6) + 'V' + AR;
      for (var q = -10; q <= 10; q += 5) gut += 'M' + (x + q) + ' ' + (AR + 6) + 'v4';
      if (i < tx.length - 1) {
        var m0 = x + 14, m1 = tx[i + 1] - 14;
        met += 'M' + (m0 + 6) + ' ' + (FR + 6) + 'H' + (m1 - 6) + 'V' + (AR - 6) + 'H' + (m0 + 6) + 'Z';
      }
    });
    el('path', { class: 's', d: tri }, gE);
    el('path', { class: 's s-thin', d: gut + met }, gE);
    tx.forEach(function (x) {
      el('rect', { class: 'f-hatch-dense', x: x - 14, y: FR, width: 9, height: AR - FR }, gH);
      el('rect', { class: 'f-hatch-dense', x: x + 5, y: FR, width: 9, height: AR - FR }, gH);
    });
    el('path', { class: 's f-paper', d: 'M' + (L - 16) + ' ' + FR + 'H' + (R + 16) + 'V' + (FR - 10) + 'L' + (R + 10) + ' ' + CO + 'H' + (L - 10) + 'L' + (L - 16) + ' ' + (FR - 10) + 'Z' }, gE);
    el('path', { class: 'f-hatch', d: 'M' + (L - 16) + ' ' + FR + 'H' + (R + 16) + 'V' + (FR - 5) + 'H' + (L - 16) + 'Z' }, gH);
    // Tejado de tejas con antefijas
    el('path', { class: 's f-paper', d: 'M' + (L - 10) + ' ' + CO + 'L' + (L + 30) + ' ' + RF + 'H' + (R - 30) + 'L' + (R + 10) + ' ' + CO + 'Z' }, gE);
    var tiles = '', ante = '';
    for (var x2 = L + 4; x2 <= R - 4; x2 += 14) {
      var top = x2 < L + 30 ? CO - (x2 - L + 10) * (CO - RF) / 40 : x2 > R - 30 ? CO - (R + 10 - x2) * (CO - RF) / 40 : RF;
      tiles += 'M' + x2 + ' ' + CO + 'V' + f(top);
    }
    for (var x3 = L + 6; x3 <= R - 6; x3 += 28) ante += 'M' + (x3 - 5) + ' ' + CO + 'Q' + x3 + ' ' + (CO - 14) + ' ' + (x3 + 5) + ' ' + CO;
    el('path', { class: 's s-thin', d: tiles }, gE);
    el('path', { class: 's', d: ante }, gE);

    // Cotas y rótulo
    var gX = el('g', { 'data-layer': 'x' }, svg);
    var cy = 14;
    el('path', { class: 's s-mid', d: 'M' + L + ' ' + (cy - 6) + 'V' + (cy + 12) + 'M' + R + ' ' + (cy - 6) + 'V' + (cy + 12) }, gX);
    el('line', { class: 's s-mid', x1: L, y1: cy + 3, x2: W / 2 - 155, y2: cy + 3, 'marker-start': 'url(#arrow)' }, gX);
    el('line', { class: 's s-mid', x1: W / 2 + 155, y1: cy + 3, x2: R, y2: cy + 3, 'marker-end': 'url(#arrow)' }, gX);
    el('text', { class: 't', x: W / 2, y: cy + 7, 'text-anchor': 'middle' }, gX).textContent = 'STOA POIKILE · ALZADO · ESC. 1:200';
    var dimY = GY + 90;
    el('line', { class: 's s-mid', x1: COLS[0], y1: dimY, x2: COLS[1], y2: dimY, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, gX);
    el('text', { class: 't t-mid', x: COLS[1] + 12, y: dimY + 4 }, gX).textContent = 'INTERCOLUMNIO = UNA LÁMINA';
  })();

  // Iconos de cada panel (centrados en cx, cy)
  function icon(kind, cx, cy, g) {
    if (kind === 'hello') {
      el('text', { class: 't t-serif', x: cx, y: cy + 2, 'text-anchor': 'middle', 'font-size': 26, style: 'letter-spacing:.06em' }, g).textContent = 'ΧΑΙΡΕ';
      el('line', { class: 's', x1: cx - 26, y1: cy + 24, x2: cx + 26, y2: cy + 24, 'marker-end': 'url(#arrow)' }, g);
      el('text', { class: 't t-mid', x: cx, y: cy + 46, 'text-anchor': 'middle' }, g).textContent = 'ENTRA';
    } else if (kind === 'sundial') {
      var rays = '';
      for (var a = 0; a <= 180; a += 30) {
        var p = S.polar(36, a - 90, cx, cy + 22);
        rays += 'M' + cx + ' ' + (cy + 22) + 'L' + f(p[0]) + ' ' + f(p[1]);
      }
      el('path', { class: 's s-2', d: 'M' + (cx - 40) + ' ' + (cy + 22) + 'A40 40 0 0 1 ' + (cx + 40) + ' ' + (cy + 22) + 'Z' }, g);
      el('path', { class: 's s-thin', d: rays }, g);
      el('path', { class: 's f-hatch', d: 'M' + cx + ' ' + (cy + 22) + 'V' + (cy - 26) + 'L' + (cx + 22) + ' ' + (cy + 22) + 'Z' }, g);
      el('path', { class: 's', d: 'M' + (cx - 44) + ' ' + (cy + 22) + 'H' + (cx + 44) }, g);
    } else if (kind === 'phi') {
      el('circle', { class: 's s-2', cx: cx, cy: cy, r: 38 }, g);
      el('circle', { class: 's dash', cx: cx, cy: cy, r: 33 }, g);
      el('text', { class: 't t-serif', x: cx, y: cy + 15, 'text-anchor': 'middle', 'font-size': 42, style: 'letter-spacing:0' }, g).textContent = 'Φ';
    } else if (kind === 'book') {
      var b = 'M' + cx + ' ' + (cy - 20) + 'C' + (cx - 12) + ' ' + (cy - 28) + ' ' + (cx - 30) + ' ' + (cy - 30) + ' ' + (cx - 44) + ' ' + (cy - 26) +
        'V' + (cy + 30) + 'C' + (cx - 30) + ' ' + (cy + 26) + ' ' + (cx - 12) + ' ' + (cy + 28) + ' ' + cx + ' ' + (cy + 36) +
        'C' + (cx + 12) + ' ' + (cy + 28) + ' ' + (cx + 30) + ' ' + (cy + 26) + ' ' + (cx + 44) + ' ' + (cy + 30) +
        'V' + (cy - 26) + 'C' + (cx + 30) + ' ' + (cy - 30) + ' ' + (cx + 12) + ' ' + (cy - 28) + ' ' + cx + ' ' + (cy - 20) + 'Z';
      el('path', { class: 's s-2 f-paper', d: b }, g);
      el('path', { class: 's', d: 'M' + cx + ' ' + (cy - 20) + 'V' + (cy + 36) }, g);
      var ln = '';
      for (var r = 0; r < 5; r++) {
        var y = cy - 12 + r * 9;
        ln += 'M' + (cx - 36) + ' ' + y + 'C' + (cx - 26) + ' ' + (y - 2) + ' ' + (cx - 16) + ' ' + (y - 1) + ' ' + (cx - 8) + ' ' + (y + 3);
        ln += 'M' + (cx + 36) + ' ' + y + 'C' + (cx + 26) + ' ' + (y - 2) + ' ' + (cx + 16) + ' ' + (y - 1) + ' ' + (cx + 8) + ' ' + (y + 3);
      }
      el('path', { class: 's s-thin', d: ln }, g);
    } else if (kind === 'toolbox') {
      // Caja de bandejas en caballera con las dos bandejas desplegadas
      var tb = el('g', { transform: 'translate(' + (cx - 59) + ' ' + (cy - 56) + ') scale(.93)' }, g);
      el('path', { class: 's f-paper', d: 'M86 66L102 56V90L86 100Z' }, tb);
      el('path', { class: 'f-hatch', d: 'M86 66L102 56V90L86 100Z' }, tb);
      el('path', { class: 's f-paper', d: 'M34 66L50 56H102L86 66Z' }, tb);
      el('rect', { class: 's s-2 f-paper', x: 34, y: 66, width: 52, height: 34 }, tb);
      el('rect', { class: 's s-thin', x: 46, y: 77, width: 28, height: 11 }, tb);
      var tl = el('g', { class: 'lift-on-hover' }, tb);
      el('path', { class: 's s-2', d: 'M26.2 27.8L32 21' }, tl);
      el('circle', { class: 's f-paper', cx: 22, cy: 32, r: 6 }, tl);
      el('path', { class: 's f-paper', d: 'M40 46L56 36V48L40 58Z' }, tl);
      el('path', { class: 's f-paper', d: 'M8 46L24 36H56L40 46Z' }, tl);
      el('rect', { class: 's s-2 f-paper', x: 8, y: 46, width: 32, height: 12 }, tl);
      var tr = el('g', { class: 'lift-on-hover r' }, tb);
      el('path', { class: 's', d: 'M88 17H98M88 32H98M90 17C90 23 95 23 95 25C95 27 90 27 90 32M96 17C96 23 91 23 91 25C91 27 96 27 96 32' }, tr);
      el('path', { class: 's f-paper', d: 'M104 40L118 31V43L104 52Z' }, tr);
      el('path', { class: 's f-paper', d: 'M74 40L88 31H118L104 40Z' }, tr);
      el('rect', { class: 's s-2 f-paper', x: 74, y: 40, width: 30, height: 12 }, tr);
      el('path', { class: 's s-2', d: 'M42 70L30 56M50 74L38 58M78 70L84 52M70 74L78 52' }, tb);
    } else if (kind === 'gear') {
      var gg = el('g', { transform: 'translate(' + cx + ' ' + cy + ')' }, g);
      el('path', { class: 's s-2 f-paper bay-spin', d: S.gearPath(12, 30, 40) }, gg);
      el('circle', { class: 's', r: 20 }, gg);
      el('circle', { class: 's f-hatch-cross', r: 7 }, gg);
    }
  }

  /* ---------------- Un día estoico ---------------- */
  (function () {
    var svg = document.getElementById('day');
    if (!svg) return;
    svg.setAttribute('data-draw', '');
    var H = 292, CX = 450, RX = 380, RY = 226;
    function at(deg) { var a = deg * Math.PI / 180; return [CX + RX * Math.cos(a), H - RY * Math.sin(a)]; }

    var gC = el('g', { 'data-layer': 'c' }, svg);
    el('line', { class: 's s-faint dash-dot', x1: CX, y1: 30, x2: CX, y2: H + 20 }, gC);
    el('path', { class: 's s-faint dash', d: 'M' + (CX - RX + 60) + ' ' + H + 'A' + (RX - 60) + ' ' + (RY - 50) + ' 0 0 1 ' + (CX + RX - 60) + ' ' + H }, gC);

    var gO = el('g', { 'data-layer': 'o' }, svg);
    el('path', { class: 's s-2', d: 'M' + (CX - RX) + ' ' + H + 'A' + RX + ' ' + RY + ' 0 0 1 ' + (CX + RX) + ' ' + H }, gO);
    el('line', { class: 's s-2', x1: 20, y1: H, x2: 880, y2: H }, gO);
    var ticks = '';
    for (var d = 0; d <= 180; d += 15) {
      var p = at(d), q = [CX + (RX - (d % 45 ? 8 : 14)) * Math.cos(d * Math.PI / 180), H - (RY - (d % 45 ? 8 : 14)) * Math.sin(d * Math.PI / 180)];
      ticks += 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]);
    }
    el('path', { class: 's s-thin', d: ticks }, gO);
    el('path', { class: 'f-hatch', d: 'M20 ' + H + 'H880V' + (H + 16) + 'H20Z' }, el('g', { 'data-layer': 'h' }, svg));

    var gT = el('g', { 'data-layer': 't' }, svg);
    [['6 H', 180], ['12 H', 90], ['18 H', 0]].forEach(function (h) {
      var p = at(h[1]);
      el('text', { class: 't t-mid', x: f(p[0]), y: H + 34, 'text-anchor': 'middle' }, gT).textContent = h[0];
    });

    // Estaciones de la práctica
    var ST = [
      { deg: 152, n: 'I', t: 'AMANECER · PREPARAR', anchor: 'end', dx: -30 },
      { deg: 90, n: 'II', t: 'MEDIODÍA · ATENDER', anchor: 'middle', dx: 0 },
      { deg: 28, n: 'III', t: 'ANOCHECER · REVISAR', anchor: 'start', dx: 30 }
    ];
    var nodes = ST.map(function (s, i) {
      var p = at(s.deg);
      var g = el('g', { class: 'station', 'data-layer': 'x' }, svg);
      el('circle', { class: 's s-2 f-paper st-disc', cx: f(p[0]), cy: f(p[1]), r: 19 }, g);
      el('text', { class: 't t-serif st-n', x: f(p[0]), y: f(p[1] + 6), 'text-anchor': 'middle', 'font-size': 17, style: 'letter-spacing:0;font-weight:600' }, g).textContent = s.n;
      var ly = s.anchor === 'middle' ? p[1] - 34 : p[1] - 2;
      el('text', { class: 't st-label', x: f(p[0] + s.dx), y: f(ly), 'text-anchor': s.anchor }, g).textContent = s.t;
      g.addEventListener('pointerenter', function () { light(i, true); });
      g.addEventListener('pointerleave', function () { light(i, false); });
      return g;
    });

    var cards = [].slice.call(document.querySelectorAll('.day-step'));
    function light(i, on) {
      nodes[i].classList.toggle('is-on', on);
      if (cards[i]) cards[i].classList.toggle('is-on', on);
    }
    cards.forEach(function (c, i) {
      c.addEventListener('pointerenter', function () { light(i, true); });
      c.addEventListener('pointerleave', function () { light(i, false); });
    });

    // Sol que recorre el arco (se detiene con movimiento reducido)
    var sun = el('g', { class: 'sun', 'data-nodraw': '' }, svg);
    var rays = '';
    for (var a = 0; a < 360; a += 45) {
      var r0 = S.polar(10, a), r1 = S.polar(15, a);
      rays += 'M' + f(r0[0]) + ' ' + f(r0[1]) + 'L' + f(r1[0]) + ' ' + f(r1[1]);
    }
    el('path', { class: 's s-thin', d: rays }, sun);
    el('circle', { class: 's f-hatch-cross', r: 7 }, sun);
    function place(deg) { var p = at(deg); sun.setAttribute('transform', 'translate(' + f(p[0]) + ' ' + f(p[1]) + ')'); }
    place(120);
    if (S.reduced) return;
    var visible = false, t0 = performance.now();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(svg);
    } else visible = true;
    (function loop(now) {
      if (visible) place(180 - ((now - t0) / 30000 % 1) * 180);
      requestAnimationFrame(loop);
    })(t0);
  })();
})();
