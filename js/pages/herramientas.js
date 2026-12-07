/* =========================================================
   STOA — herramientas.js
   Lámina 04: caja de herramientas de bandejas articuladas que
   se abre con el scroll, ficha técnica de cada pieza con su
   despiece y la jornada del artesano
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var f = S.fmt;
  var $ = function (id) { return document.getElementById(id); };
  var P = STOA.principios;
  var TRAY = {};
  STOA.bandejas.forEach(function (b) { TRAY[b.id] = b; });
  P.forEach(function (p, i) { p.i = i; p.n = STOA.pad(i + 1); });

  function lay(parent, k) { return el('g', { 'data-layer': k }, parent); }
  // En mayúsculas griegas no se escriben acentos ni espíritus
  function greekCaps(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(t) { return t * t * (3 - 2 * t); }

  /* =========================================================
     Dibujante de herramientas
     Coordenadas locales: x −50…50, y −50…50 (base en y = 50).
     Las clases .ta-* llevan la microanimación de cada pieza.
     ========================================================= */
  var PARTS = {
    tamiz: [[-41, 4, 'Aro de madera'], [-26, -9, 'Malla'], [10, -7, 'Lo que queda: lo tuyo'], [6, 40, 'Lo que pasa: lo ajeno']],
    lupa: [[-30, -30, 'Lente'], [20, 6, 'Virola'], [40, 40, 'Mango']],
    reloj: [[-28, -47, 'Placa'], [-8, -18, 'Arena por caer'], [3, 2, 'Cuello'], [12, 38, 'Arena caída']],
    barometro: [[-24, -24, 'Tempestad'], [24, -24, 'Buen tiempo'], [0, -22, 'Aguja'], [16, 46, 'Peana']],
    astrolabio: [[0, -44, 'Anilla'], [-36, 8, 'Limbo graduado'], [20, -8, 'Red de estrellas'], [22, 32, 'Alidada']],
    compas: [[0, -38, 'Charnela'], [-27, 44, 'Punta fija: tú'], [24, 42, 'Punta que traza'], [-9, 37, 'Círculos de Hierocles']],
    yunque: [[-46, -8, 'Bigornia'], [12, -14, 'Pieza'], [-10, -28, 'Martillo'], [30, 44, 'Base']],
    plomada: [[-20, -48, 'Clavo y travesaño'], [0, -6, 'Hilo'], [6, 34, 'Plomo'], [0, 54, 'Vertical']]
  };

  var DRAW = {
    tamiz: function (g, d) {
      var sh = el('g', { class: 'ta ta-shake' }, g);
      var o = lay(sh, 'o'), h = lay(sh, 'h');
      el('path', { class: 's s-2 f-paper', d: 'M-42 -8V12A42 12 0 0 0 42 12V-8' }, o);
      el('path', { class: 's s-thin', d: 'M-42 3A42 12 0 0 0 42 3' }, o);
      el('ellipse', { class: 's s-2 f-paper', cx: 0, cy: -8, rx: 42, ry: 12 }, o);
      el('ellipse', { class: 's', cx: 0, cy: -8, rx: 36, ry: 9.5 }, o);
      el('ellipse', { class: 'f-hatch-cross', cx: 0, cy: -8, rx: 36, ry: 9.5 }, h);
      el('path', { class: 'f-hatch', d: 'M22 2.2V22.2A42 12 0 0 0 42 12V-8A42 12 0 0 1 22 2.2Z' }, h);
      // Lo que no pasa por la malla: lo que depende de ti
      el('circle', { class: 's f-paper', cx: -12, cy: -10, r: 4.2 }, o);
      el('circle', { class: 's f-paper', cx: 8, cy: -6, r: 3.4 }, o);
      el('circle', { class: 's f-paper', cx: 20, cy: -11, r: 2.6 }, o);
      // Lo que cae: lo que no depende de ti
      var gr = lay(el('g', { class: 'ta-grains' }, g), 'o');
      [[-16, 30], [-6, 36], [6, 31], [15, 39], [-10, 44], [2, 46], [11, 47], [-2, 28]].forEach(function (p, k) {
        var c = el('circle', { class: 'f-ink ta-grain', cx: p[0], cy: p[1], r: 1.1 }, gr);
        c.style.animationDelay = (k * 0.17).toFixed(2) + 's';
      });
    },
    lupa: function (g, d) {
      var sc = el('g', { class: 'ta ta-scan' }, g);
      var o = lay(sc, 'o'), h = lay(sc, 'h');
      el('path', { class: 's f-paper', d: 'M17 10L24 3L47 39Q49 46 43 48Q38 49 36 45Z' }, o);
      el('path', { class: 'f-hatch-dense', d: 'M21 7L24 3L47 39Q49 46 43 48Z' }, h);
      el('path', { class: 's s-2 f-paper', d: 'M10 2L16 -4L26 6L20 12Z' }, o);
      el('circle', { class: 's s-2 f-paper', cx: -8, cy: -16, r: 28 }, o);
      el('circle', { class: 's s-thin', cx: -8, cy: -16, r: 23.5 }, o);
      el('path', { class: 'f-hatch', d: 'M-8 -44A28 28 0 0 1 -8 12A23.5 23.5 0 0 0 -8 -39.5Z' }, h);
      el('path', { class: 's s-thin', d: 'M-27 -24A20 20 0 0 1 -16 -35' }, o);
      // Lo que se ve de cerca: una opinión
      el('text', { class: 't t-serif', x: -8, y: -11, 'text-anchor': 'middle', 'font-size': 15, style: 'font-style:italic' }, lay(sc, 'x')).textContent = 'δόξα';
    },
    reloj: function (g, d) {
      var fl = el('g', { class: 'ta ta-flip' }, g);
      var o = lay(fl, 'o'), h = lay(fl, 'h');
      el('path', { class: 's', d: 'M-20 -43C-20 -16 -3 -8 -3 0C-3 8 -20 16 -20 43M20 -43C20 -16 3 -8 3 0C3 8 20 16 20 43' }, o);
      el('path', { class: 'f-hatch-dense', d: 'M-12 -22C-8 -14 -3 -9 0 -5C3 -9 8 -14 12 -22Z' }, h);
      el('path', { class: 'f-hatch-dense', d: 'M-19 43C-16 31 -5 27 0 19C5 27 16 31 19 43Z' }, h);
      el('path', { class: 's s-thin', d: 'M0 -5V19' }, o);
      el('path', { class: 's s-2', d: 'M-27 -43V43M27 -43V43' }, o);
      el('rect', { class: 's s-2 f-paper', x: -32, y: -50, width: 64, height: 7 }, o);
      el('rect', { class: 's s-2 f-paper', x: -32, y: 43, width: 64, height: 7 }, o);
      el('rect', { class: 'f-hatch', x: 14, y: -50, width: 18, height: 7 }, h);
      el('rect', { class: 'f-hatch', x: 14, y: 43, width: 18, height: 7 }, h);
    },
    barometro: function (g, d) {
      var o = lay(g, 'o'), h = lay(g, 'h'), x = lay(g, 'x');
      el('path', { class: 's s-2 f-paper', d: 'M-22 50L-16 40H16L22 50Z' }, o);
      el('path', { class: 's f-paper', d: 'M-6 28L-8 40H8L6 28Z' }, o);
      el('circle', { class: 's s-2 f-paper', cx: 0, cy: -8, r: 38 }, o);
      el('circle', { class: 's s-thin', cx: 0, cy: -8, r: 32 }, o);
      el('path', { class: 'f-hatch', d: 'M0 -46A38 38 0 0 1 0 30A30 38 0 0 0 0 -46Z' }, h);
      var ticks = '';
      for (var a = -120; a <= 120; a += 10) {
        var p1 = S.polar(a % 60 === 0 ? 23 : 27, a, 0, -8), p2 = S.polar(31, a, 0, -8);
        ticks += 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'L' + f(p2[0]) + ' ' + f(p2[1]);
      }
      el('path', { class: 's s-thin', d: ticks }, o);
      // Rayo (tempestad) y sol (buen tiempo)
      el('path', { class: 's f-hatch-dense', d: 'M-15 -20L-20 -11H-16L-19 -3L-11 -14H-15L-12 -20Z' }, o);
      el('circle', { class: 's', cx: 15, cy: -13, r: 4 }, o);
      el('path', { class: 's s-thin', d: 'M15 -20V-22M15 -6V-4M8 -13H6M22 -13H24M10 -18L9 -19M20 -18L21 -19M10 -8L9 -7M20 -8L21 -7' }, o);
      if (d) {
        el('text', { class: 't t-mid', x: -14, y: 14, 'text-anchor': 'middle', 'font-size': 3.6 }, x).textContent = 'TEMPESTAD';
        el('text', { class: 't t-mid', x: 0, y: -25, 'text-anchor': 'middle', 'font-size': 3.6 }, x).textContent = 'VARIABLE';
        el('text', { class: 't t-mid', x: 14, y: 14, 'text-anchor': 'middle', 'font-size': 3.6 }, x).textContent = 'BUEN TIEMPO';
      }
      var nd = el('g', { transform: 'translate(0 -8) rotate(-55)' }, o);
      var nn = el('g', { class: 'ta ta-needle' }, nd);
      el('path', { class: 'f-ink', d: 'M0 -26L2 -2L0 4L-2 -2Z' }, nn);
      el('path', { class: 's', d: 'M0 4V20' }, nn);
      el('circle', { class: 's f-paper', cx: 0, cy: 22, r: 4 }, nn);
      el('circle', { class: 's f-paper', cx: 0, cy: -8, r: 3 }, o);
    },
    astrolabio: function (g, d) {
      var o = lay(g, 'o'), h = lay(g, 'h');
      el('circle', { class: 's', cx: 0, cy: -44, r: 5.5 }, o);
      el('path', { class: 's s-2 f-paper', d: 'M-9 -36Q-9 -42 0 -42Q9 -42 9 -36Z' }, o);
      el('circle', { class: 's s-2 f-paper', cx: 0, cy: 4, r: 40 }, o);
      el('circle', { class: 's', cx: 0, cy: 4, r: 34 }, o);
      el('path', { class: 'f-hatch', d: 'M0 -36A40 40 0 0 1 0 44A34 40 0 0 0 0 -36Z' }, h);
      var ticks = '';
      for (var a = 0; a < 360; a += 10) {
        var p1 = S.polar(a % 30 === 0 ? 31 : 34, a, 0, 4), p2 = S.polar(40, a, 0, 4);
        ticks += 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'L' + f(p2[0]) + ' ' + f(p2[1]);
      }
      el('path', { class: 's s-thin', d: ticks }, o);
      el('path', { class: 's s-thin', d: 'M-34 4H34' }, o);
      el('circle', { class: 's s-thin', cx: 0, cy: 4, r: 15 }, o);
      // Red (rete): gira sobre la madre
      var rt = el('g', { transform: 'translate(0 4)' }, o);
      var sp = el('g', { class: 'ta ta-spin' }, rt);
      el('circle', { class: 's s-thin', r: 30 }, sp);
      el('circle', { class: 's', cx: 7, cy: -7, r: 21 }, sp);
      [[0, 30], [55, 26], [120, 29], [200, 24], [270, 28], [320, 22]].forEach(function (s) {
        var p = S.polar(s[1], s[0]), q = S.polar(s[1] - 6, s[0] - 7), r = S.polar(s[1] - 6, s[0] + 7);
        el('path', { class: 's f-paper', d: 'M' + f(p[0]) + ' ' + f(p[1]) + 'L' + f(q[0]) + ' ' + f(q[1]) + 'L' + f(r[0]) + ' ' + f(r[1]) + 'Z' }, sp);
      });
      // Alidada
      var a1 = S.polar(37, 60, 0, 4), a2 = S.polar(37, 240, 0, 4);
      el('path', { class: 's s-2', d: 'M' + f(a1[0]) + ' ' + f(a1[1]) + 'L' + f(a2[0]) + ' ' + f(a2[1]) }, o);
      el('circle', { class: 's f-paper', cx: 0, cy: 4, r: 3 }, o);
    },
    compas: function (g, d) {
      var o = lay(g, 'o'), h = lay(g, 'h'), c = lay(g, 'c');
      // Círculos de Hierocles en torno a la punta fija
      [12, 24].forEach(function (r) {
        el('ellipse', { class: 's s-faint dash', cx: -27, cy: 46, rx: r, ry: r * 0.18 }, c);
      });
      el('path', { class: 's ta-arc', pathLength: 100, d: 'M-9 37.6A53 9.6 0 0 1 26 46A53 9.6 0 0 1 -9 54.4', 'data-nodraw': '' }, o);
      el('path', { class: 's f-paper', d: 'M-4 -36L-28 46L-25 46L3 -34Z' }, o);
      el('path', { class: 's f-paper', d: 'M4 -36L26 46L23 46L-3 -34Z' }, o);
      el('path', { class: 'f-hatch-dense', d: 'M-1 -35L-26.5 46L-25 46L3 -34Z' }, h);
      el('path', { class: 'f-ink', d: 'M23.4 40L26 46L23 46Z' }, o);
      el('rect', { class: 's f-paper', x: -2.5, y: -50, width: 5, height: 8 }, o);
      el('circle', { class: 's s-2 f-paper', cx: 0, cy: -38, r: 7 }, o);
      el('circle', { class: 'f-ink', cx: 0, cy: -38, r: 2.2 }, o);
    },
    yunque: function (g, d) {
      var o = lay(g, 'o'), h = lay(g, 'h');
      el('path', { class: 's s-2 f-paper', d: 'M-28 50L-22 34H34L40 50Z' }, o);
      el('path', { class: 's s-2 f-paper', d: 'M-22 -12H38V0H24C18 4 15 12 15 20H26L32 28V34H-24V28L-18 20C-18 12 -20 6 -25 2C-34 0 -44 -4 -50 -9C-40 -11 -30 -12 -22 -12Z' }, o);
      el('path', { class: 's s-thin', d: 'M-22 -8H38M-24 28H32' }, o);
      el('path', { class: 'f-hatch', d: 'M28 -12H38V0H28ZM20 34H34L40 50H24Z' }, h);
      el('path', { class: 'f-hatch-dense', d: 'M15 20H26L32 28H18Z' }, h);
      el('rect', { class: 's f-hatch-dense', x: -6, y: -17, width: 26, height: 5 }, o);
      // Chispas del golpe
      var sk = lay(el('g', { class: 'ta-sparks' }, g), 'o');
      el('path', { class: 's s-thin', d: 'M-8 -18L-17 -25M-4 -19L-7 -30M10 -19L15 -29M14 -16L25 -21' }, sk);
      // Martillo: gira desde el extremo del mango
      var hm = el('g', { class: 'ta ta-strike' }, g);
      var ho = lay(hm, 'o'), hh = lay(hm, 'h');
      el('path', { class: 's f-paper', d: 'M-2 -31L45 -50L47 -46L0 -26Z' }, ho);
      el('path', { class: 'f-hatch-dense', d: 'M-1 -28L46 -48L47 -46L0 -26Z' }, hh);
      el('rect', { class: 's s-2 f-paper', x: -12, y: -36, width: 20, height: 15 }, ho);
      el('rect', { class: 'f-hatch-cross', x: -12, y: -36, width: 20, height: 15 }, hh);
    },
    plomada: function (g, d) {
      var o = lay(g, 'o'), h = lay(g, 'h'), c = lay(g, 'c');
      el('path', { class: 's s-faint dash-dot', d: 'M0 -44V56' }, c);
      el('rect', { class: 's s-2 f-paper', x: -26, y: -50, width: 52, height: 5 }, o);
      el('rect', { class: 'f-hatch', x: -26, y: -50, width: 52, height: 5 }, h);
      var sw = el('g', { class: 'ta ta-swing' }, g);
      var so = lay(sw, 'o'), shh = lay(sw, 'h');
      el('path', { class: 's s-thin', d: 'M0 -45V14' }, so);
      el('rect', { class: 's f-paper', x: -5, y: 14, width: 10, height: 5 }, so);
      el('path', { class: 's s-2 f-paper', d: 'M-11 19H11V24C11 34 4 42 0 50C-4 42 -11 34 -11 24Z' }, so);
      el('path', { class: 'f-hatch-dense', d: 'M2 19H11V24C11 34 4 42 0 50C1 42 2 34 2 24Z' }, shh);
      el('circle', { class: 's f-paper', cx: 0, cy: -45, r: 2.2 }, o);
    }
  };

  function drawTool(kind, parent, detail) {
    var g = el('g', { class: 'tool tool-' + kind }, parent);
    DRAW[kind](g, !!detail);
    return g;
  }

  /* =========================================================
     Fig. 01 — La caja de herramientas
     Perspectiva caballera: profundidad (70, −45). Cada bandeja
     va montada sobre un paralelogramo articulado: se traslada
     R·(cos φ − cos φ0, −(sin φ − sin φ0)) sin girar.
     ========================================================= */
  var DX = 70, DY = -45;
  var TW = 200, TH = 44;
  var L1 = { R: 125, a0: 20, a1: 110, pivots: [[-190, 165], [-130, 175]] };   // base → C / D
  var L2 = { R: 110, a0: 10, a1: 100, pivots: [[-185, 112], [-125, 122]] };   // C → A / D → B
  var BOX_LIFT = { plomada: 14, yunque: 6 };
  var boxTools = [];
  var boxApi = null;

  function link(L, phi) {
    var r = Math.PI / 180;
    return [L.R * (Math.cos(phi * r) - Math.cos(L.a0 * r)), -L.R * (Math.sin(phi * r) - Math.sin(L.a0 * r))];
  }

  function para(x, y, w, h) {
    // cara delantera (x, y, w, h) → polígonos de tapa y lateral
    return {
      top: 'M' + x + ' ' + y + 'H' + (x + w) + 'L' + (x + w + DX) + ' ' + (y + DY) + 'H' + (x + DX) + 'Z',
      side: 'M' + (x + w) + ' ' + y + 'L' + (x + w + DX) + ' ' + (y + DY) + 'V' + (y + DY + h) + 'L' + (x + w) + ' ' + (y + h) + 'Z'
    };
  }

  (function () {
    var svg = $('toolbox');
    if (!svg) return;
    svg.setAttribute('data-draw', '');
    svg.setAttribute('data-speed', '1.25');

    // Construcción y suelo
    var gC = lay(svg, 'c');
    el('line', { class: 's s-faint dash-dot', x1: 35, y1: -200, x2: 35, y2: 330 }, gC);
    el('line', { class: 's s-faint', x1: -500, y1: 300, x2: 570, y2: 300 }, gC);

    /* ----- Base: interior, Enquiridión, frente y lateral ----- */
    var gBase = el('g', { class: 'tb-base' }, svg);
    var bo = lay(gBase, 'o'), bh = lay(gBase, 'h');
    var bp = para(-200, 150, 400, 150);
    el('path', { class: 's s-2 f-paper', d: bp.top }, bo);
    el('path', { class: 'f-dots', d: 'M-188 147H188L248 108H-128Z' }, bh);
    el('path', { class: 's s-thin', d: 'M-188 147H188L248 108H-128Z' }, bo);

    // El manual en el fondo de la caja
    var book = el('a', {
      class: 'tb-book', href: 'lecturas.html', 'aria-label': 'Enquiridión de Epicteto: ver en Lecturas',
      'data-cursor': '→ ENQUIRIDIÓN', tabindex: -1
    }, gBase);
    var ko = lay(book, 'o'), kh = lay(book, 'h'), kx = lay(book, 'x');
    var bx = -112, by = 140, bw = 150, bd = 0.62;
    var kdx = DX * bd, kdy = DY * bd;
    el('path', { class: 's f-paper', d: 'M' + bx + ' ' + by + 'V' + (by + 6) + 'H' + (bx + bw) + 'V' + by + 'Z' }, ko);
    el('path', { class: 's s-2 f-paper', d: 'M' + bx + ' ' + by + 'H' + (bx + bw) + 'L' + f(bx + bw + kdx) + ' ' + f(by + kdy) + 'H' + f(bx + kdx) + 'Z' }, ko);
    el('path', { class: 's f-paper', d: 'M' + (bx + bw) + ' ' + by + 'L' + f(bx + bw + kdx) + ' ' + f(by + kdy) + 'V' + f(by + kdy + 6) + 'L' + (bx + bw) + ' ' + (by + 6) + 'Z' }, ko);
    el('path', { class: 'f-hatch-dense', d: 'M' + (bx + bw) + ' ' + by + 'L' + f(bx + bw + kdx) + ' ' + f(by + kdy) + 'V' + f(by + kdy + 6) + 'L' + (bx + bw) + ' ' + (by + 6) + 'Z' }, kh);
    el('path', { class: 's s-thin', d: 'M' + (bx + 8) + ' ' + (by - 3) + 'H' + (bx + bw - 6) + 'L' + f(bx + bw - 6 + kdx * .82) + ' ' + f(by - 3 + kdy * .82) + 'H' + f(bx + 8 + kdx * .82) + 'Z' }, ko);
    var cx = bx + bw / 2 + kdx / 2, cy = by + kdy / 2;
    var tm = 'matrix(1 0 -0.78 0.5 ' + f(cx + 2) + ' ' + f(cy + 2) + ')';
    el('text', { class: 't t-serif', x: 0, y: 0, 'text-anchor': 'middle', 'font-size': 17, transform: tm, style: 'letter-spacing:.12em;font-weight:600' }, kx).textContent = 'ΕΓΧΕΙΡΙΔΙΟΝ';
    el('text', { class: 't t-mid', x: 0, y: 14, 'text-anchor': 'middle', 'font-size': 8, transform: tm }, kx).textContent = 'EPICTETO · ARRIANO';

    // Frente de la base con placa y cantoneras
    el('path', { class: 's f-paper', d: bp.side }, bo);
    el('path', { class: 'f-hatch', d: bp.side }, bh);
    el('rect', { class: 's s-2 f-paper', x: -200, y: 150, width: 400, height: 150 }, bo);
    el('rect', { class: 's s-thin', x: -190, y: 160, width: 380, height: 130 }, bo);
    // Placa: ancha para que quepa la segunda línea (~250 de ancho). El x desplazado
    // compensa el letter-spacing (.14em) que queda tras la última letra.
    el('rect', { class: 's f-paper', x: -140, y: 196, width: 280, height: 48 }, bo);
    el('rect', { class: 's s-thin', x: -134, y: 201, width: 268, height: 38 }, bo);
    el('text', { class: 't', x: 0.77, y: 217.5, 'text-anchor': 'middle', 'font-size': 11 }, lay(gBase, 'x')).textContent = 'STOA · INSTRUMENTA VIRTUTIS';
    el('text', { class: 't t-mid', x: 0.6, y: 231.5, 'text-anchor': 'middle', 'font-size': 8.5 }, lay(gBase, 'x')).textContent = 'Nº 300 a. C. · VIII PIEZAS · IV BANDEJAS';
    var corners = '';
    [[-200, 150, 1, 1], [200, 150, -1, 1], [-200, 300, 1, -1], [200, 300, -1, -1]].forEach(function (k) {
      corners += 'M' + (k[0] + k[2] * 22) + ' ' + k[1] + 'V' + (k[1] + k[3] * 6) + 'H' + (k[0] + k[2] * 6) + 'V' + (k[1] + k[3] * 22) + 'H' + k[0];
    });
    el('path', { class: 's', d: corners }, bo);
    [[-180, 280], [180, 280], [-180, 170], [180, 170]].forEach(function (r) {
      el('circle', { class: 's f-paper', cx: r[0], cy: r[1], r: 2.6 }, bo);
    });
    el('path', { class: 'f-hatch', d: 'M-200 292H200V300H-200Z' }, bh);

    // Brazos articulados, por detrás de las bandejas (se recalculan en cada fotograma)
    var gArms = el('g', { class: 'tb-arms', 'data-nodraw': '' }, svg);
    var arms = [];
    [['C', L1, null], ['A', L2, 'C'], ['D', L1, null], ['B', L2, 'D']].forEach(function (a) {
      var side = TRAY[a[0]].side;
      a[1].pivots.forEach(function (pv) {
        var g = el('g', {}, gArms);
        var bar = el('line', { class: 'tb-arm' }, g);
        var core = el('line', { class: 'tb-arm-core' }, g);
        var c1 = el('circle', { class: 's f-paper', r: 3.4 }, g);
        var c2 = el('circle', { class: 's f-paper', r: 3.4 }, g);
        arms.push({ tray: a[0], L: a[1], parent: a[2], side: side, p: pv, bar: bar, core: core, c1: c1, c2: c2 });
      });
    });

    /* ----- Bandejas ----- */
    var trays = {};
    function buildTray(id) {
      var t = TRAY[id];
      var x = t.side < 0 ? -200 : 0;
      var y = t.tier === 1 ? 106 : 62;
      var g = el('g', { class: 'tb-tray', 'data-tray': id }, svg);
      var o = lay(g, 'o'), h = lay(g, 'h');
      var pp = para(x, y, TW, TH);
      el('path', { class: 's f-paper', d: pp.side }, o);
      el('path', { class: 'f-hatch', d: pp.side }, h);
      el('path', { class: 's s-2 f-paper', d: pp.top }, o);
      el('path', { class: 'f-dots', d: 'M' + (x + 8) + ' ' + (y - 3) + 'H' + (x + TW - 8) + 'L' + (x + TW - 8 + DX * .9) + ' ' + (y - 3 + DY * .9) + 'H' + (x + 8 + DX * .9) + 'Z' }, h);
      el('path', { class: 's s-thin', d: 'M' + (x + TW / 2) + ' ' + y + 'L' + (x + TW / 2 + DX) + ' ' + (y + DY) }, o);
      // Herramientas en sus compartimentos
      var tg = el('g', { class: 'tb-tools' }, g);
      var items = P.filter(function (p) { return p.tray === id; });
      items.forEach(function (p, k) {
        var ax = x + TW / 4 + k * TW / 2 + DX / 2;
        // Base de la pieza a media profundidad, oculta tras el frente; las piezas bajas asoman algo más
        var ay = y - 23.5 - (BOX_LIFT[p.tool] || 0);
        var wrap = el('g', {
          class: 'tb-tool', transform: 'translate(' + f(ax) + ' ' + ay + ') scale(.9)',
          role: 'button', tabindex: -1, 'aria-hidden': 'true',
          'aria-label': 'Pieza ' + p.n + ': ' + p.toolName + ' — ' + p.term,
          'data-cursor': '⚒ ' + p.toolName.toUpperCase()
        }, tg);
        var inner = el('g', { class: 'tb-tool-in' }, wrap);
        inner.style.transitionDelay = (k * 0.12) + 's';
        var hov = el('g', { class: 'tb-tool-hover' }, inner);
        el('rect', { class: 'tb-hit', x: -48, y: -56, width: 96, height: 108, 'data-nodraw': '' }, hov);
        drawTool(p.tool, hov);
        // Número de pieza
        // Arriba, sobre la pieza; en las bandejas bajas, a su lado para no chocar con la bandeja de encima
        var bpos = t.tier === 2 ? [ax, y - 86] : [ax + 44, y - 52];
        var bdg = el('g', { class: 'tb-badge', 'data-layer': 'x', transform: 'translate(' + f(bpos[0]) + ' ' + bpos[1] + ')' }, g);
        el('circle', { class: 's f-paper tb-badge-c', r: 10 }, bdg);
        el('text', { class: 't tb-badge-t', y: 4, 'text-anchor': 'middle', 'font-size': 10.5, style: 'letter-spacing:0' }, bdg).textContent = p.n;
        wrap.addEventListener('click', function () { select(p.i, { scroll: true }); });
        wrap.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(p.i, { scroll: true }); }
        });
        boxTools[p.i] = { node: wrap, badge: bdg, tray: id };
      });
      // Frente con rótulo grabado: en un grupo propio, posterior a las piezas, para taparles el pie
      var fo = lay(g, 'o');
      el('rect', { class: 's s-2 f-paper', x: x, y: y, width: TW, height: TH }, fo);
      el('rect', { class: 's s-thin', x: x + 6, y: y + 6, width: TW - 12, height: TH - 12 }, fo);
      el('text', { class: 't', x: x + TW / 2, y: y + 26, 'text-anchor': 'middle', 'font-size': 10.5 }, lay(g, 'x')).textContent =
        id + ' · ' + t.name.toUpperCase() + ' · ' + greekCaps(t.greek);
      trays[id] = { g: g, open: 0, isOpen: false };
    }
    ['C', 'A', 'D', 'B'].forEach(buildTray);

    // Cierres: abrazan la base y la bandeja inferior; giran hacia abajo al abrir
    var latches = [-150, 150].map(function (lx) {
      var g = el('g', { class: 'tb-latch' }, svg);
      var lo = lay(g, 'o');
      el('rect', { class: 's s-2 f-paper', x: lx - 9, y: 138, width: 18, height: 26, rx: 2 }, lo);
      el('circle', { class: 's f-paper', cx: lx, cy: 145, r: 3 }, lo);
      el('path', { class: 's s-thin', d: 'M' + (lx - 5) + ' 158H' + (lx + 5) }, lo);
      return { g: g, x: lx };
    });

    // Cota de anchura (dinámica) y lectura de apertura
    var gDim = el('g', { class: 'tb-dim', 'data-nodraw': '' }, svg);
    var dimL = el('line', { class: 's s-mid', y1: 340, y2: 340, 'marker-start': 'url(#arrow)', 'marker-end': 'url(#arrow)' }, gDim);
    var dimA = el('line', { class: 's s-faint', y1: 326, y2: 348 }, gDim);
    var dimB = el('line', { class: 's s-faint', y1: 326, y2: 348 }, gDim);
    var dimT = el('text', { class: 't', y: 334, 'text-anchor': 'middle', 'font-size': 11 }, gDim);
    // Sobre el suelo, a la izquierda: queda en el hueco bajo las bandejas C y A
    var readout = el('text', { class: 't t-mid', x: -488, y: 290, 'font-size': 11 }, gDim);

    var steps = [].slice.call(document.querySelectorAll('#tb-steps > li'));
    var STEP_AT = [0, .14, .28, .42, .56, .72];
    var activeStep = -1;

    function apply(p) {
      var phase = {
        latch: ease(clamp((p - .05) / .08)),
        A: ease(clamp((p - .14) / .14)),
        B: ease(clamp((p - .28) / .14)),
        C: ease(clamp((p - .42) / .14)),
        D: ease(clamp((p - .56) / .14))
      };
      var off = {};
      ['C', 'D'].forEach(function (id) {
        var v = link(L1, L1.a0 + (L1.a1 - L1.a0) * phase[id]);
        off[id] = [v[0] * TRAY[id].side * -1, v[1]];
      });
      [['A', 'C'], ['B', 'D']].forEach(function (pr) {
        var v = link(L2, L2.a0 + (L2.a1 - L2.a0) * phase[pr[0]]);
        var base = off[pr[1]];
        off[pr[0]] = [base[0] + v[0] * TRAY[pr[0]].side * -1, base[1] + v[1]];
      });
      Object.keys(trays).forEach(function (id) {
        var t = trays[id];
        t.g.setAttribute('transform', 'translate(' + f(off[id][0]) + ' ' + f(off[id][1]) + ')');
        var open = phase[id] > .72;
        if (open !== t.isOpen) {
          t.isOpen = open;
          t.g.classList.toggle('is-open', open);
          t.g.querySelectorAll('.tb-tool').forEach(function (n) {
            n.setAttribute('tabindex', open ? 0 : -1);
            n.setAttribute('aria-hidden', open ? 'false' : 'true');
          });
        }
      });
      // Brazos
      arms.forEach(function (a) {
        var r = Math.PI / 180;
        var phi = a.L.a0 + (a.L.a1 - a.L.a0) * phase[a.tray];
        var po = a.parent ? off[a.parent] : [0, 0];
        var px = a.p[0] * a.side * -1 + po[0], py = a.p[1] + po[1];
        var qx = px + a.L.R * Math.cos(phi * r) * a.side * -1, qy = py - a.L.R * Math.sin(phi * r);
        [a.bar, a.core].forEach(function (ln) {
          ln.setAttribute('x1', f(px)); ln.setAttribute('y1', f(py));
          ln.setAttribute('x2', f(qx)); ln.setAttribute('y2', f(qy));
        });
        a.c1.setAttribute('cx', f(px)); a.c1.setAttribute('cy', f(py));
        a.c2.setAttribute('cx', f(qx)); a.c2.setAttribute('cy', f(qy));
      });
      // Cierres
      latches.forEach(function (l) {
        l.g.setAttribute('transform', 'rotate(' + f(phase.latch * 180 * (l.x < 0 ? -1 : 1)) + ' ' + l.x + ' 162)');
      });
      // Fondo: el Enquiridión queda a la vista
      var bookOpen = p > .72;
      if (bookOpen !== gBase.__open) {
        gBase.__open = bookOpen;
        gBase.classList.toggle('is-open', bookOpen);
        book.setAttribute('tabindex', bookOpen ? 0 : -1);
      }
      // Cota de anchura
      var x0 = Math.min(-200, -200 + off.A[0], -200 + off.C[0]);
      var x1 = Math.max(200 + DX, TW + DX + off.B[0], TW + DX + off.D[0]);
      dimL.setAttribute('x1', f(x0)); dimL.setAttribute('x2', f(x1));
      dimA.setAttribute('x1', f(x0)); dimA.setAttribute('x2', f(x0));
      dimB.setAttribute('x1', f(x1)); dimB.setAttribute('x2', f(x1));
      dimT.setAttribute('x', f((x0 + x1) / 2));
      dimT.textContent = 'ANCHO ' + STOA.pad(x1 - x0, 4) + ' MM';
      readout.textContent = 'APERTURA ' + STOA.pad(p * 100, 3) + ' %';
      // Paso activo del relato
      var s = 0;
      for (var i = 0; i < STEP_AT.length; i++) if (p >= STEP_AT[i] - .01) s = i;
      if (s !== activeStep) {
        activeStep = s;
        steps.forEach(function (li, k) {
          li.classList.toggle('is-active', k === s);
          li.classList.toggle('is-past', k < s);
        });
        svg.setAttribute('data-step', s);
      }
    }

    /* ----- Progreso: scroll (escritorio) o tiempo (móvil) ----- */
    var sec = $('caja');
    var wide = window.matchMedia('(min-width: 901px)');
    var cur = 0, target = 0, running = false, onScreen = false;
    var timeStart = 0, revealed = false;

    function scrollMode() { return wide.matches && !S.reduced; }

    function compute() {
      if (!scrollMode()) return;
      var r = sec.getBoundingClientRect();
      var span = Math.max(1, r.height - innerHeight);
      target = clamp((-r.top + innerHeight * .08) / (span * .86));
    }

    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (!scrollMode()) {
        if (!revealed) return;
        if (!timeStart) timeStart = now - cur * 4200;
        target = clamp((now - timeStart) / 4200);
      } else {
        timeStart = 0;
      }
      var d = target - cur;
      if (Math.abs(d) < .0004) { if (cur !== target) { cur = target; apply(cur); } return; }
      cur += d * .12;
      apply(cur);
    }

    function start() {
      if (running) return;
      running = true;
      requestAnimationFrame(frame);
    }

    apply(0);
    if (S.reduced) {
      cur = target = 1;
      apply(1);
    } else {
      window.addEventListener('scroll', compute, { passive: true });
      window.addEventListener('resize', compute);
      svg.addEventListener('stoa:reveal', function () { revealed = true; });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          onScreen = en[0].isIntersecting;
          if (onScreen) { compute(); start(); } else running = false;
        }).observe(sec);
      } else {
        revealed = true;
        compute();
        start();
      }
    }

    // Saltar a un paso del relato
    steps.forEach(function (li, k) {
      var b = li.querySelector('.tb-step-go');
      if (!b) return;
      b.addEventListener('click', function () {
        if (S.reduced) {
          // Sin movimiento la caja ya está abierta: solo se despliega el texto del paso
          steps.forEach(function (o, j) { o.classList.toggle('is-active', j === k); });
          return;
        }
        if (!scrollMode()) {
          // Modo temporizado: se salta a ese paso y la apertura continúa desde ahí
          revealed = true;
          timeStart = performance.now() - (STEP_AT[k] + .06) * 4200;
          start();
          return;
        }
        var r = sec.getBoundingClientRect();
        var span = Math.max(1, r.height - innerHeight);
        var y = window.scrollY + r.top - innerHeight * .08 + (STEP_AT[k] + .08) * span * .86;
        window.scrollTo({ top: y, behavior: 'smooth' });
      });
    });

    boxApi = { apply: apply };
  })();

  /* =========================================================
     Fig. 02 — Ficha técnica con despiece
     ========================================================= */
  var panel = $('tool-panel');
  var figWrap = $('tool-fig');
  var rows = [];
  var active = -1;

  var BIG = 2.4;
  function bigDefs(svg) {
    // Tramas más finas: la pieza se dibuja ampliada ×BIG
    var k = BIG;
    var d = el('defs', {}, svg);
    d.innerHTML =
      '<pattern id="tb-hatch" width="' + 5 / k + '" height="' + 5 / k + '" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="' + 5 / k + '" stroke="currentColor" stroke-width="' + .7 / k + '" opacity=".6"/></pattern>' +
      '<pattern id="tb-hatch-dense" width="' + 2.6 / k + '" height="' + 2.6 / k + '" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="' + 2.6 / k + '" stroke="currentColor" stroke-width="' + .6 / k + '" opacity=".8"/></pattern>' +
      '<pattern id="tb-hatch-cross" width="' + 5 / k + '" height="' + 5 / k + '" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="' + 5 / k + '" stroke="currentColor" stroke-width="' + .6 / k + '" opacity=".7"/>' +
      '<line x1="0" y1="0" x2="' + 5 / k + '" y2="0" stroke="currentColor" stroke-width="' + .6 / k + '" opacity=".5"/></pattern>';
  }

  function buildFig(p) {
    figWrap.querySelectorAll('svg').forEach(function (n) { n.remove(); });
    var svg = el('svg', {
      class: 'ink-svg tool-big', viewBox: '-262 -140 524 290', role: 'img',
      'aria-label': 'Despiece de la pieza ' + p.n + ': ' + p.toolName + '.', 'data-draw': '', 'data-speed': '1.5'
    });
    figWrap.insertBefore(svg, figWrap.firstChild);
    bigDefs(svg);
    var c = lay(svg, 'c');
    el('circle', { class: 's s-faint dash', r: 134 }, c);
    el('line', { class: 's s-faint dash-dot', x1: -140, y1: 0, x2: 140, y2: 0 }, c);
    el('line', { class: 's s-faint dash-dot', x1: 0, y1: -134, x2: 0, y2: 134 }, c);
    var tg = el('g', { transform: 'scale(' + BIG + ')' }, svg);
    drawTool(p.tool, tg, true);

    // Llamadas numeradas a izquierda y derecha, sin solaparse
    var parts = PARTS[p.tool].map(function (q, k) { return { x: q[0] * BIG, y: q[1] * BIG, t: q[2], k: k + 1 }; });
    var gx = lay(svg, 'x');
    [-1, 1].forEach(function (side) {
      var list = parts.filter(function (q) { return side < 0 ? q.x < 0 || (q.x === 0 && q.k % 2) : q.x > 0 || (q.x === 0 && !(q.k % 2)); });
      list.sort(function (a, b) { return a.y - b.y; });
      var lastY = -999;
      list.forEach(function (q) {
        var ly = Math.min(130, Math.max(-124, q.y, lastY + 24));
        lastY = ly;
        el('circle', { class: 'f-ink', cx: f(q.x), cy: f(q.y), r: 2.4 }, gx);
        el('path', { class: 's s-mid', d: 'M' + f(q.x) + ' ' + f(q.y) + 'L' + side * 150 + ' ' + f(ly) + 'H' + side * 245 }, gx);
        el('circle', { class: 's f-paper', cx: side * 252, cy: f(ly), r: 7 }, gx);
        el('text', { class: 't', x: side * 252, y: f(ly + 3), 'text-anchor': 'middle', 'font-size': 8.5, style: 'letter-spacing:0' }, gx).textContent = q.k;
        el('text', { class: 't', x: side * 242, y: f(ly - 5), 'text-anchor': side < 0 ? 'start' : 'end', 'font-size': 7.5 }, gx).textContent = q.t.toUpperCase();
      });
    });
    // Escala gráfica
    var gs = lay(svg, 'x');
    el('path', { class: 's s-mid', d: 'M-60 138H60M-60 134V142M-30 136V140M0 134V142M30 136V140M60 134V142' }, gs);
    el('text', { class: 't t-mid', x: 70, y: 141, 'font-size': 8 }, gs).textContent = 'ESC. 2:1';
    STOA.observe(figWrap);
  }

  function fillPanel(p) {
    var t = TRAY[p.tray];
    var m = STOA.momentos[p.when];
    $('t-num').textContent = 'Pieza ' + p.n + ' / 08 · Bandeja ' + t.id + ' — ' + t.name;
    $('t-name').textContent = p.toolName;
    $('t-latin').textContent = p.latin;
    $('t-term').textContent = p.term;
    $('t-def').textContent = p.def;
    $('t-practice').textContent = p.practice;
    $('t-why').textContent = p.why;
    $('t-when').textContent = m.n + ' · ' + m.name;
    $('t-ref').textContent = p.ref;
    $('tool-cap').textContent = 'Fig. 02 — Pieza ' + p.n + ' · ' + p.toolName + ' · despiece';
  }

  function select(i, opts) {
    opts = opts || {};
    i = (i + P.length) % P.length;
    var p = P[i];
    var changed = i !== active;
    active = i;
    rows.forEach(function (r, k) {
      r.classList.toggle('is-active', k === i);
      r.setAttribute('aria-selected', k === i ? 'true' : 'false');
      r.setAttribute('tabindex', k === i ? 0 : -1);
    });
    boxTools.forEach(function (b, k) {
      if (!b) return;
      b.node.classList.toggle('is-active', k === i);
      b.badge.classList.toggle('is-active', k === i);
    });
    document.querySelectorAll('.bench-tool').forEach(function (b) {
      b.classList.toggle('is-active', +b.getAttribute('data-i') === i);
    });
    if (changed) {
      if (!panel.__filled || S.reduced) {
        fillPanel(p);
        buildFig(p);
        panel.__filled = true;
      } else {
        panel.classList.add('is-swapping');
        figWrap.classList.add('is-swapping');
        setTimeout(function () {
          fillPanel(p);
          buildFig(p);
          panel.classList.remove('is-swapping');
          figWrap.classList.remove('is-swapping');
          // Texto explícito: typewrite guarda el primer texto que escribe y lo repetiría
          S.typewrite($('t-num'), { speed: 22, text: $('t-num').textContent });
        }, 280);
      }
      if (opts.hash !== false && history.replaceState) history.replaceState(null, '', '#' + p.id);
    }
    if (opts.scroll) {
      var sec = $('ficha');
      var y = sec.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 60) - 24;
      window.scrollTo({ top: y, behavior: S.reduced ? 'auto' : 'smooth' });
    }
    if (opts.focus && rows[i]) rows[i].focus();
  }

  // Lista de piezas (hace de pestañas)
  (function () {
    var list = $('parts-list');
    P.forEach(function (p, i) {
      var t = TRAY[p.tray];
      var m = STOA.momentos[p.when];
      var li = document.createElement('li');
      li.setAttribute('role', 'presentation');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'part-row';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'tool-panel');
      b.setAttribute('data-cursor', '⚒ PIEZA ' + p.n);
      b.innerHTML = '<span class="pr-n"></span><span class="pr-tool"></span><span class="pr-term"></span><span class="pr-latin"></span><span class="pr-tray"></span><span class="pr-when"></span>';
      b.querySelector('.pr-n').textContent = p.n;
      b.querySelector('.pr-tool').textContent = p.toolName;
      b.querySelector('.pr-term').textContent = p.term;
      b.querySelector('.pr-latin').textContent = p.latin;
      b.querySelector('.pr-tray').textContent = t.id + ' · ' + t.name;
      b.querySelector('.pr-when').textContent = m.short;
      b.addEventListener('click', function () { select(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select(i + 1, { focus: true }); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select(i - 1, { focus: true }); }
        if (e.key === 'Home') { e.preventDefault(); select(0, { focus: true }); }
        if (e.key === 'End') { e.preventDefault(); select(P.length - 1, { focus: true }); }
      });
      li.appendChild(b);
      list.appendChild(li);
      rows.push(b);
    });
    $('t-prev').addEventListener('click', function () { select(active - 1); });
    $('t-next').addEventListener('click', function () { select(active + 1); });
  })();

  /* =========================================================
     Fig. 03 — La jornada del artesano
     ========================================================= */
  (function () {
    var wrap = $('benches');
    if (!wrap) return;
    var SKY = {
      manana: function (g) {
        el('path', { class: 's s-2', d: 'M14 34A16 16 0 0 1 46 34' }, g);
        el('path', { class: 's s-thin', d: 'M30 12V7M14 20L10 16M46 20L50 16M7 30H3M53 30H57' }, g);
        el('path', { class: 'f-hatch', d: 'M14 34A16 16 0 0 1 46 34Z' }, g);
      },
      dia: function (g) {
        el('circle', { class: 's s-2 f-paper', cx: 30, cy: 18, r: 9 }, g);
        el('circle', { class: 'f-hatch-dense', cx: 30, cy: 18, r: 9 }, g);
        var r = '';
        for (var a = 0; a < 360; a += 45) {
          var p1 = S.polar(12, a, 30, 18), p2 = S.polar(16, a, 30, 18);
          r += 'M' + f(p1[0]) + ' ' + f(p1[1]) + 'L' + f(p2[0]) + ' ' + f(p2[1]);
        }
        el('path', { class: 's s-thin', d: r }, g);
      },
      noche: function (g) {
        el('path', { class: 's s-2 f-paper', d: 'M34 6A13 13 0 1 0 44 26A10 10 0 1 1 34 6Z' }, g);
        el('path', { class: 'f-hatch-dense', d: 'M34 6A13 13 0 1 0 44 26A10 10 0 1 1 34 6Z' }, g);
        el('path', { class: 's s-thin', d: 'M10 10l2 2m0-2l-2 2M50 8l2 2m0-2l-2 2M54 24l2 2m0-2l-2 2' }, g);
      }
    };
    var TEXT = {
      manana: 'Antes de salir de casa: prever lo que puede torcerse y comprobar que vas a plomo con lo que eres.',
      dia: 'En plena faena: separar lo tuyo de lo ajeno, mirar de cerca cada juicio, aceptar el golpe y tratar bien al de al lado.',
      noche: 'Al apagar la luz: ver pasar la arena y mirar el día desde lo alto, para devolver a cada cosa su tamaño.'
    };
    Object.keys(STOA.momentos).forEach(function (key, k) {
      var m = STOA.momentos[key];
      var card = document.createElement('article');
      card.className = 'bench card';
      card.setAttribute('data-reveal', '');
      card.style.setProperty('--d', (k * 0.12) + 's');
      var sky = el('svg', { class: 'ink-svg bench-sky', viewBox: '0 0 60 40', 'data-draw': '', 'aria-hidden': 'true' });
      el('line', { class: 's s-faint', x1: 0, y1: 34.5, x2: 60, y2: 34.5 }, lay(sky, 'c'));
      SKY[key](lay(sky, 'o'));
      var head = document.createElement('div');
      head.className = 'bench-head';
      var lab = document.createElement('span');
      lab.className = 'label';
      lab.textContent = m.n + ' · ' + m.name;
      var h3 = document.createElement('h3');
      h3.textContent = m.verb;
      var txt = document.createElement('div');
      txt.appendChild(lab);
      txt.appendChild(h3);
      head.appendChild(txt);
      head.appendChild(sky);
      var p = document.createElement('p');
      p.textContent = TEXT[key];
      var ul = document.createElement('ul');
      ul.className = 'bench-tools';
      P.forEach(function (t) {
        if (t.when !== key) return;
        var li = document.createElement('li');
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bench-tool';
        b.setAttribute('data-i', t.i);
        b.setAttribute('data-cursor', '⚒ ' + t.toolName.toUpperCase());
        var mini = el('svg', { class: 'ink-svg mini', viewBox: '-58 -58 116 116', 'data-draw': '', 'data-speed': '1.6', 'aria-hidden': 'true' });
        drawTool(t.tool, mini);
        var tx = document.createElement('span');
        tx.className = 'bt-text';
        tx.innerHTML = '<span class="bt-n"></span><span class="bt-name"></span><span class="bt-term"></span>';
        tx.querySelector('.bt-n').textContent = 'Pieza ' + t.n;
        tx.querySelector('.bt-name').textContent = t.toolName;
        tx.querySelector('.bt-term').textContent = t.term;
        b.appendChild(mini);
        b.appendChild(tx);
        b.addEventListener('click', function () { select(t.i, { scroll: true }); });
        li.appendChild(b);
        ul.appendChild(li);
      });
      [head, p, ul].forEach(function (n) { card.appendChild(n); });
      wrap.appendChild(card);
    });
  })();

  /* =========================================================
     Herramienta del día y selección inicial
     ========================================================= */
  var today = (STOA.dayOfYear(new Date()) - 1) % P.length;
  (function () {
    var b = $('tool-today');
    if (!b) return;
    $('today-name').textContent = P[today].n + ' · ' + P[today].toolName;
    b.addEventListener('click', function () { select(today, { scroll: true }); });
  })();

  var fromHash = -1;
  var h = (location.hash || '').slice(1);
  P.forEach(function (p, i) { if (p.id === h) fromHash = i; });
  select(fromHash >= 0 ? fromHash : today, { hash: false });
  if (fromHash >= 0) {
    window.addEventListener('load', function () { select(fromHash, { scroll: true, hash: false }); });
  }
})();
