/* =========================================================
   STOA — bust.js
   Retratos a plumilla en tres cuartos, generados por código.
   Una cabeza base (girada hacia la derecha) que se completa
   con rasgos: pelo en mechones con rizos, barba, ojos, cejas,
   arrugas, sombreado que sigue la forma y túnica. Todo es
   trazo vectorial en capas, para la animación de dibujo
   (c → o → h → x).
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA;
  var S = STOA.S;
  var el = S.el;
  var f = S.fmt;
  var PI = Math.PI;

  function P(p) { return f(p[0]) + ' ' + f(p[1]); }

  // Aleatorio determinista: cada filósofo se dibuja siempre igual
  function rng(seed) {
    var s = 0;
    for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) | 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Geometría: curvas Catmull-Rom ---------- */
  function nb(pts, i, closed) {
    var n = pts.length;
    return closed ? pts[(i % n + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  }
  function crPoint(a, b, c, d, t) {
    var t2 = t * t, t3 = t2 * t;
    return [0, 1].map(function (k) {
      return .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
    });
  }
  function sample(pts, step, closed) {
    var out = [], n = pts.length, segs = closed ? n : n - 1;
    for (var i = 0; i < segs; i++) {
      var a = nb(pts, i - 1, closed), b = pts[i], c = nb(pts, i + 1, closed), d = nb(pts, i + 2, closed);
      var k = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
      for (var j = 0; j < k; j++) out.push(crPoint(a, b, c, d, j / k));
    }
    out.push(closed ? pts[0] : pts[n - 1]);
    return out;
  }
  // Curva suave que pasa por todos los puntos
  function curve(pts, closed) {
    var d = 'M' + P(pts[0]), n = pts.length, segs = closed ? n : n - 1;
    for (var i = 0; i < segs; i++) {
      var a = nb(pts, i - 1, closed), b = pts[i], c = nb(pts, i + 1, closed), e = nb(pts, i + 2, closed);
      d += 'C' + P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]) + ' ' +
        P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6]) + ' ' + P(c);
    }
    return d + (closed ? 'Z' : '');
  }
  // N+1 puntos repartidos por igual a lo largo de una curva abierta
  function resample(pts, N) {
    if (N === 0) return [pts[0]];
    var s = sample(pts, .5, false), acc = [0];
    for (var i = 1; i < s.length; i++) acc.push(acc[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    var out = [], j = 0, total = acc[acc.length - 1];
    for (var k = 0; k <= N; k++) {
      var target = total * k / N;
      while (j < acc.length - 2 && acc[j + 1] < target) j++;
      var t = (target - acc[j]) / ((acc[j + 1] - acc[j]) || 1);
      out.push([s[j][0] + (s[j + 1][0] - s[j][0]) * t, s[j][1] + (s[j + 1][1] - s[j][1]) * t]);
    }
    return out;
  }
  // Contorno festoneado (borde de barba)
  function scallop(pts, step, amp) {
    var s = sample(pts, step, true), d = 'M' + P(s[0]);
    for (var i = 1; i < s.length; i++) {
      var a = s[i - 1], b = s[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      d += 'Q' + P([(a[0] + b[0]) / 2 + dy / L * amp, (a[1] + b[1]) / 2 - dx / L * amp]) + ' ' + P(b);
    }
    return d + 'Z';
  }
  // Banda de anchura variable a lo largo de una curva (cintas)
  function ribbon(pts, w0, w1) {
    var s = sample(pts, 2, false), L = [], R = [];
    for (var i = 0; i < s.length; i++) {
      var a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      var w = w0 + (w1 - w0) * i / (s.length - 1);
      L.push([s[i][0] + dy / l * w, s[i][1] - dx / l * w]);
      R.push([s[i][0] - dy / l * w, s[i][1] + dx / l * w]);
    }
    return 'M' + L.map(P).join('L') + 'L' + R.reverse().map(P).join('L') + 'Z';
  }
  // Caja aproximada de un trazado (para dimensionar las tramas)
  function boxOf(d) {
    var n = d.match(/-?\d*\.?\d+/g).map(Number), xs = [], ys = [];
    for (var i = 0; i + 1 < n.length; i += 2) { xs.push(n[i]); ys.push(n[i + 1]); }
    return [Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys)];
  }

  /* ---------- Plumilla: tramas y rizos ---------- */
  // Líneas paralelas (algo curvas e irregulares) que cubren una caja
  function hatch(box, ang, gap, rand, bow) {
    var a = ang * PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    var cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    var R = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2, d = '';
    for (var o = -R; o <= R; o += gap) {
      var j = (rand() - .5) * gap * .5, s0 = -R * (.7 + rand() * .3), s1 = R * (.7 + rand() * .3);
      var p0 = [cx + nx * (o + j) + ux * s0, cy + ny * (o + j) + uy * s0];
      var p1 = [cx + nx * (o + j) + ux * s1, cy + ny * (o + j) + uy * s1];
      var b = (bow || 0) * R;
      d += 'M' + P(p0) + 'Q' + P([(p0[0] + p1[0]) / 2 + nx * b, (p0[1] + p1[1]) / 2 + ny * b]) + ' ' + P(p1);
    }
    return d;
  }
  // Iris: líneas radiales
  function rays(cx, cy, r) {
    var d = '';
    for (var k = 0; k < 22; k++) {
      var a = k / 22 * 2 * PI;
      d += 'M' + P([cx + Math.cos(a) * r * .45, cy + Math.sin(a) * r * .45]) + 'L' + P([cx + Math.cos(a) * r * .95, cy + Math.sin(a) * r * .95]);
    }
    return d;
  }
  // Rizo: espiral que sigue la dirección `th` y gira hacia el lado `s`
  function spiral(p, th, r, turns, s) {
    var nx = -Math.sin(th) * s, ny = Math.cos(th) * s;
    var c = [p[0] + nx * r, p[1] + ny * r];
    var a0 = Math.atan2(p[1] - c[1], p[0] - c[0]), pts = [], K = Math.max(6, Math.round(turns * 9));
    for (var k = 0; k <= K; k++) {
      var t = k / K, a = a0 + s * t * turns * 2 * PI, rr = r * (1 - .6 * t);
      pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]);
    }
    return { pts: pts, c: c };
  }
  function curls(box, step, r, rand) {
    var d = '', row = 0;
    for (var y = box[1]; y <= box[3]; y += step * .8, row++) {
      for (var x = box[0] + (row % 2) * step / 2; x <= box[2]; x += step) {
        var p = [x + (rand() - .5) * step * .5, y + (rand() - .5) * step * .5];
        var sp = spiral(p, rand() * 2 * PI, r * (.7 + rand() * .6), .7 + rand() * .3, rand() < .5 ? 1 : -1);
        d += curve(sp.pts, false);
      }
    }
    return d;
  }

  // Mechón: haz de hebras de root a tip que se enrosca al final.
  // o: w (ancho), bulge (comba hacia fuera), wave, curl (vueltas), cr (radio), s (sentido)
  var HEAD_C = [-5, -40];
  function lock(parent, root, tip, o, rand) {
    var mx = (root[0] + tip[0]) / 2, my = (root[1] + tip[1]) / 2, ctl;
    if (o.bend != null) {
      var lx = tip[0] - root[0], ly = tip[1] - root[1], ll = Math.hypot(lx, ly) || 1;
      ctl = [mx - ly / ll * o.bend, my + lx / ll * o.bend];
    } else {
      var C = o.center || HEAD_C, ox = mx - C[0], oy = my - C[1], ol = Math.hypot(ox, oy) || 1;
      ctl = [mx + ox / ol * o.bulge, my + oy / ol * o.bulge];
    }
    var N = 14, ph = rand() * PI * 2, sp = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N, u = 1 - t;
      sp.push([u * u * root[0] + 2 * u * t * ctl[0] + t * t * tip[0], u * u * root[1] + 2 * u * t * ctl[1] + t * t * tip[1]]);
    }
    // Ondulación perpendicular
    var nrm = sp.map(function (p, i) {
      var a = sp[Math.max(0, i - 1)], b = sp[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l];
    });
    sp = sp.map(function (p, i) {
      var t = i / N, w = Math.sin(t * PI * 2 + ph) * o.wave * Math.sin(t * PI);
      return [p[0] + nrm[i][0] * w, p[1] + nrm[i][1] * w];
    });
    var lines = [-1, -.45, .1, .6, 1].map(function (u) {
      return sp.map(function (p, i) {
        var t = i / N, w = o.w * (1 - t * .8) * (.85 + .15 * Math.sin(t * 5 + ph));
        return [p[0] + nrm[i][0] * w * u, p[1] + nrm[i][1] * w * u];
      });
    });
    var g = el('g', null, parent);
    var fill = 'M' + lines[0].map(P).join('L') + 'L' + lines[4].slice().reverse().map(P).join('L') + 'Z';
    var end = sp[N], pre = sp[N - 1], th = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
    var cl = null;
    if (o.curl) {
      cl = spiral(end, th, o.cr * (.8 + rand() * .4), o.curl, o.s);
      var rr = f(o.cr * .9);
      fill += 'M' + f(cl.c[0] + o.cr * .9) + ' ' + f(cl.c[1]) + 'a' + rr + ' ' + rr + ' 0 1 0 ' + f(-2 * o.cr * .9) + ' 0a' + rr + ' ' + rr + ' 0 1 0 ' + f(2 * o.cr * .9) + ' 0Z';
    }
    el('path', { class: 'f-paper', d: fill }, g);
    el('path', { class: 's ' + (o.line || 's-thin'), d: curve(lines[0], false) + curve(lines[4], false) + (cl ? curve(cl.pts, false) : '') }, g);
    var inner = curve(lines[1], false) + curve(lines[3], false);
    if (cl) inner += curve(spiral(lines[2][N], th, o.cr * .55, o.curl * .8, o.s).pts, false);
    el('path', { class: 's s-fine', d: inner }, g);
  }

  function inside(pt, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  // Puebla una región de mechones que nacen en una retícula irregular y caen
  // alejándose de W (gravedad + apertura). Se dibujan de abajo arriba para que
  // los de encima cubran a los de debajo, como el pelo real.
  function locksIn(parent, poly, W, o, rand) {
    var xs = poly.map(function (p) { return p[0]; }), ys = poly.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var pts = [], row = 0;
    for (var y = y0 + o.sp * .4; y <= y1; y += o.sp * .82, row++) {
      for (var x = x0 + (row % 2) * o.sp / 2; x <= x1; x += o.sp) {
        var p = [x + (rand() - .5) * o.sp * .6, y + (rand() - .5) * o.sp * .6];
        if (inside(p, poly)) pts.push(p);
      }
    }
    pts.sort(function (a, b) { return b[1] - a[1]; });
    pts.forEach(function (p) {
      var dx = p[0] - W[0], dy = p[1] - W[1], l = Math.hypot(dx, dy) || 1;
      var a = Math.atan2(dy, dx) + (rand() - .5) * .5, len = o.len[0] + rand() * (o.len[1] - o.len[0]);
      var s = rand() < .5 ? 1 : -1;
      lock(parent, p, [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len], {
        w: o.w * (.8 + rand() * .4), bend: s * len * (.08 + rand() * .12), wave: o.wave,
        curl: o.curl * (.7 + rand() * .5), cr: o.cr * (.8 + rand() * .4), s: s
      }, rand);
    });
  }

  /* ---------- Forma de la cabeza y transformación de trazados ---------- */
  function smooth(a, b, v) { var t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }
  // shape: w (ancho del rostro), jaw (mandíbula), chin (largo del mentón), fore (alto de la frente)
  function makeWarp(sh) {
    sh = sh || {};
    var kw = sh.w || 1, jaw = sh.jaw || 1, chin = sh.chin || 0, fore = sh.fore || 0, cx = -4;
    return function (p) {
      var x = p[0], y = p[1], k = kw * (1 + (jaw - 1) * smooth(-5, 50, y));
      return [cx + (x - cx) * k, y + chin * smooth(5, 52, y) - fore * smooth(-35, -110, y)];
    };
  }
  // Aplica fn a cada punto de un trazado (M L C Q S T H V Z, absolutos o relativos)
  var ARITY = { M: 2, L: 2, T: 2, C: 6, S: 4, Q: 4, H: 1, V: 1, Z: 0 };
  function tf(d, fn) {
    var tk = d.match(/[a-zA-Z]|-?\d*\.?\d+/g), i = 0, out = '', cmd = 'M', cur = [0, 0], st = [0, 0];
    while (i < tk.length) {
      if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
      var U = cmd.toUpperCase(), rel = cmd !== U, n = ARITY[U], pts = [];
      if (U === 'Z') { out += 'Z'; cur = st.slice(); continue; }
      var v = tk.slice(i, i + n).map(Number);
      i += n;
      if (U === 'H') pts = [[rel ? cur[0] + v[0] : v[0], cur[1]]];
      else if (U === 'V') pts = [[cur[0], rel ? cur[1] + v[0] : v[0]]];
      else for (var k = 0; k < n; k += 2) pts.push([rel ? cur[0] + v[k] : v[k], rel ? cur[1] + v[k + 1] : v[k + 1]]);
      out += (U === 'H' || U === 'V' ? 'L' : U) + pts.map(function (p) { return P(fn(p)); }).join(' ');
      cur = pts[pts.length - 1];
      if (U === 'M') { st = cur.slice(); cmd = rel ? 'l' : 'L'; }
    }
    return out;
  }
  function about(c, sx, sy) {
    return function (p) { return [c[0] + (p[0] - c[0]) * sx, c[1] + (p[1] - c[1]) * sy]; };
  }

  /* ---------- Cabeza base (tres cuartos, mirando a la derecha) ---------- */
  var SKULL = 'M42 -70C40 -100 18 -121 -10 -121C-44 -121 -69 -96 -69 -60C-69 -42 -63 -30 -58 -20Z';
  var FACE_FILL = 'M-60 -74C-30 -84 10 -86 42 -76C46 -62 46 -48 45 -44C48 -40 49 -35 47 -31C45 -26 45 -22 47 -17' +
    'C51 -7 51 4 47 14C43 27 36 38 30 45C26 50 21 52 15 52C2 52 -14 48 -28 40C-42 31 -51 20 -55 8' +
    'C-57 0 -57 -10 -57 -20C-58 -36 -61 -56 -60 -74Z';
  var FAR = 'M42 -76C46 -62 46 -48 45 -44C48 -40 49 -35 47 -31C45 -26 45 -22 47 -17C51 -7 51 4 47 14' +
    'C43 27 36 38 30 45C26 50 21 52 15 52';
  var NEAR_JAW = 'M15 52C2 52 -14 48 -28 40C-42 31 -51 20 -55 8';
  var NEAR_TEMPLE = 'M-57 -22C-58 -38 -61 -56 -60 -74';
  var CHIN = 'M6 42C10 46 18 47 24 43';
  var EAR = 'M-56 -30C-62 -38 -73 -34 -74 -22C-75 -10 -70 0 -64 7C-61 11 -56 11 -55 6';
  var EAR_IN = 'M-59 -25C-65 -29 -70 -22 -69 -14C-68 -7 -65 -2 -61 1M-62 -14C-60 -12 -59 -9 -60 -6';

  // Ojos: cercano (izq.) y lejano (der.)
  var EYE = [
    { c: [-16, -25.5], shape: 'M-31 -23C-24 -32 -10 -34 -2 -26C-9 -18 -22 -16 -31 -23Z', lid: 'M-32 -23C-25 -33 -10 -35 -1 -26',
      low: 'M-29 -21C-21 -16 -10 -17 -3 -24', crease: 'M-31 -28C-24 -39 -8 -39 0 -31', iris: [-12, -26], r: 6.6 },
    { c: [34, -26.5], shape: 'M26 -26C30 -32 38 -32 42 -27C38 -21 31 -20 26 -26Z', lid: 'M26 -26C30 -33 38 -33 43 -27',
      low: 'M27 -24C31 -20 37 -20 41 -25', crease: 'M25 -30C30 -37 39 -36 44 -31', iris: [35, -26.5], r: 5.2 }
  ];
  var EYE_OPEN = { normal: 1, heavy: .74, deep: .92, narrow: .7, wide: 1.15 };
  var HEAVY_LID = 'M-33 -27C-24 -36 -8 -36 1 -28M24 -28.5C30 -34.5 38 -34.5 44.5 -29.5';
  var DEEP_SH = 'M-34 -29C-25 -42 -6 -42 2 -31C-6 -36 -24 -36 -34 -29ZM23 -31C30 -40 40 -39 46 -32C40 -36 30 -36 23 -31Z';
  var BROW_N = [[-36, -35], [-27, -42], [-16, -45], [-5, -43], [3, -38]];
  var BROW_F = [[22, -39], [30, -44], [39, -43], [47, -37]];

  // Narices: dorso (b), punta (t), aletas (w) y lado en sombra (s)
  var NOSES = {
    normal: { b: 'M22 -32C24 -20 29 -10 34 -3', t: 'M34 -3C38 0 39 5 36 8C34 10 30 10 28 8' },
    broken: { b: 'M22 -32C24 -24 28 -21 27 -16C29 -10 31 -7 34 -3', t: 'M34 -3C38 0 39 5 36 8C34 10 30 10 28 8',
      w: 'M8 -3C1 1 1 9 7 11C11 13 16 12 19 9M19 9C22 7 25 7 28 8' },
    aquiline: { b: 'M22 -32C25 -26 33 -15 36 -5', t: 'M36 -5C39 0 37 8 32 10C30 11 28 10.5 27 9' },
    long: { b: 'M22 -32C24 -18 30 -6 35 2', t: 'M35 2C38 5 38 10 34 12C32 13 29 13 27 11.5',
      w: 'M10 2C6 6 6 11 10 13C13 14 17 13 20 11.5M20 11.5C22 10.5 25 10.5 27 11.5', s: 'M4 -30C8 -16 10 -6 10 2' },
    broad: { b: 'M22 -32C23 -22 27 -12 32 -4', t: 'M32 -4C38 -1 40 6 36 9C33 11 29 10 27 8',
      w: 'M7 -3C0 1 0 9 7 11C11 13 16 12 19 9M19 9C22 7 24 7 27 8', s: 'M3 -30C6 -18 8 -10 8 -3' },
    straight: { b: 'M19 -42C23 -28 30 -12 34 -3', t: 'M34 -3C38 0 39 5 36 8C34 10 30 10 28 8' }
  };
  var NOSE_W = 'M10 -2C6 2 5 8 9 10C12 12 16 11 19 9M19 9C22 7 25 7 28 8';
  var NOSE_S = 'M4 -30C8 -18 10 -9 10 -2';

  var MOUTHS = {
    normal: 'M5 24C10 22 15 23 20 21.5C24 21 28 22 33 20.5M9 30C15 33 24 33 30 27.5',
    thin: 'M6 24C12 23 18 23.5 22 23C26 23 29 23.5 33 22.5M11 28.5C16 29.8 23 29.8 29 27',
    full: 'M5 24C10 21.5 15 22.5 20 21C24 20.5 28 21.5 33 20M8 31.5C14 37 25 37 31 28.5M12 28.6C17 30.6 23 30.6 28 27.6',
    down: 'M4 27C9 23.5 15 23 20 22C25 22 29 23 34 26M9 31.5C15 33.5 24 33.5 30 30M2 28C1 30 1.5 32 3 33'
  };
  var CHEEKS = {
    hollow: 'M-44 -6C-38 4 -36 14 -38 26M41 -4C37 4 36 12 38 20',
    full: 'M-50 4C-46 16 -38 24 -28 29M44 18C42 26 38 32 33 36'
  };
  var AGE = [
    '',
    'M3 3C-5 11 -7 20 -3 30M40 9C44 15 42 23 37 27M-33 -22l-7 -3M-33 -19l-7 1M-27 -14C-20 -9 -10 -10 -4 -16',
    'M-30 -60C-12 -65 10 -65 34 -59M-24 -53C-8 -57 8 -57 28 -52M-36 -67C-20 -72 0 -73 20 -71M-32 -16l-6 4' +
      'M-26 -10C-18 -5 -8 -6 -2 -12M30 -16C34 -13 38 -14 41 -18',
    'M-36 -12C-28 -4 -14 -4 -6 -10M-42 0l-6 2M-40 4l-5 5M24 -12C28 -8 34 -8 40 -12M-28 -46C-10 -50 10 -50 30 -46' +
      'M-2 33C2 38 4 42 4 46M-52 -36l-4 -6M-50 -30l-6 -2'
  ];
  var FROWN = 'M7 -43C9 -38 10 -33 9 -28M13 -44C15 -40 15 -35 14 -31';
  var JOWL = 'M-30 34C-22 42 -12 46 -2 47M38 34C35 40 32 44 28 46M-6 36C0 40 6 41 12 40';

  // Sombras (regiones que se rayan a plumilla): [región, ángulo, separación]
  var SH = {
    temple: ['M-60 -74C-52 -62 -50 -46 -55 -32C-59 -44 -61 -60 -60 -74Z', -70, 2.6],
    cheek: ['M-57 -20C-48 -12 -42 4 -44 22C-50 14 -55 2 -57 -8Z', 65, 2.6],
    nose: ['M4 -30C9 -18 12 -8 11 0C7 -3 5 -10 3 -20Z', 75, 2],
    socket: ['M-3 -36C2 -32 3 -27 0 -23C-3 -26 -6 -30 -9 -34Z', 30, 1.8],
    farcheek: ['M47 -15C41 -6 37 4 39 14C44 6 48 -4 49 -10Z', 70, 2.4],
    lip: ['M10 31C16 35 24 35 30 28C24 38 16 38 10 31Z', 0, 1.6],
    hollow: ['M-46 -8C-38 2 -34 14 -36 26C-42 18 -46 6 -48 -4ZM42 -6C37 2 35 12 37 20C40 12 42 4 44 -2Z', 60, 2],
    deep: [DEEP_SH, 15, 1.5],
    neck: ['M-46 8C-44 36 -46 60 -52 82L-32 84C-32 62 -32 44 -36 28Z', 80, 2.6]
  };

  /* ---------- Cuello y vestimenta ---------- */
  var NECK_FILL = 'M-50 4C-48 36 -48 60 -54 82L42 80C36 66 33 54 32 42Z';
  var NECK_LINES = 'M-49 18C-47 44 -48 64 -55 82M32 44C31 58 34 70 41 79M-38 30C-30 50 -18 68 -8 84';
  var NECK_RINGS = 'M-20 56C-8 60 8 60 22 54M-24 66C-10 70 8 70 24 64M2 54C5 58 7 62 6 68';
  var DRESS = 'M-105 152V112C-96 96 -76 84 -54 80C-30 90 10 92 42 79C62 82 86 92 105 108V152Z';
  var DRESS_LINE = 'M-105 112C-96 96 -76 84 -54 80M42 79C62 82 86 92 105 108';
  var HEM = 'M-58 80C-40 96 -6 105 20 97C31 93 38 86 43 79M-60 84C-42 101 -6 110 22 102C33 98 40 90 45 83';
  var MANTLE = [[-100, 102], [-64, 118], [-24, 128], [30, 140], [70, 147], [104, 151]];

  // Cenefa de grecas a lo largo de una curva (unidades de 8 x h)
  function meander(pts, h) {
    var s = resample(pts, 160), acc = [0];
    for (var i = 1; i < s.length; i++) acc.push(acc[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
    var total = acc[acc.length - 1];
    function at(u, v) {
      var j = 0;
      while (j < acc.length - 2 && acc[j + 1] < u) j++;
      var a = s[j], b = s[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = (u - acc[j]) / l;
      return [a[0] + dx * t - dy / l * v, a[1] + dy * t + dx / l * v];
    }
    var d = '', U = 8, k = h / 5;
    for (var u = 0; u + U <= total; u += U) {
      d += 'M' + [[0, 5], [0, 0], [6, 0], [6, 3.4], [2.8, 3.4], [2.8, 1.8]].map(function (q) { return P(at(u + q[0], q[1] * k)); }).join('L');
    }
    [5, -1.5, 6.5].forEach(function (v) {
      var line = [];
      for (var q = 0; q <= 40; q++) line.push(P(at(total * q / 40, v * k)));
      d += 'M' + line.join('L');
    });
    return d;
  }
  // Puntadas: pequeños trazos perpendiculares a lo largo de un contorno cerrado
  function stitches(pts) {
    var s = sample(pts, 2.6, true), d = '';
    for (var i = 1; i < s.length; i++) {
      var a = s[i - 1], b = s[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      var m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      d += 'M' + P([m[0] - dy / l * 1.4, m[1] + dx / l * 1.4]) + 'L' + P([m[0] + dy / l * 1.4, m[1] - dx / l * 1.4]);
    }
    return d;
  }
  // Textura de tejido basto: trazos cortos en direcciones cercanas
  function rough(box, step, rand) {
    var d = '';
    for (var y = box[1]; y < box[3]; y += step) {
      for (var x = box[0]; x < box[2]; x += step) {
        var a = (55 + (rand() - .5) * 50) * PI / 180, l = 1.6 + rand() * 1.6, p = [x + rand() * step, y + rand() * step];
        d += 'M' + P(p) + 'l' + f(Math.cos(a) * l) + ' ' + f(Math.sin(a) * l);
      }
    }
    return d;
  }
  function zigzag(pts, amp) {
    var s = sample(pts, 2.2, false), d = 'M' + P(s[0]);
    for (var i = 1; i < s.length; i++) {
      var a = s[i - 1], b = s[i], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = (i % 2 ? amp : -amp);
      d += 'L' + P([b[0] - dy / l * o, b[1] + dx / l * o]);
    }
    return d;
  }

  // Prendas. Cada una recibe o: fill(d), line(d, grosor), hz(trama, región), knot, button
  var DRESSES = {
    // Himation envolvente, de pliegues amplios (Crisipo)
    himation: function (o) {
      o.line(HEM);
      o.line('M-92 100C-62 118 -24 128 30 140M-80 92C-50 108 -10 118 40 124M-74 102C-64 116 -60 130 -62 152' +
        'M-34 116C-30 128 -28 140 -30 152M8 112C16 122 20 136 18 152M54 96C62 110 68 128 70 152M76 100C84 114 90 132 92 152', 1);
      o.hz(hatch([-105, 92, 40, 140], 28, 3, o.rand, .1), 'M-100 98C-60 114 -10 124 40 128L40 140C-24 128 -64 118 -100 104Z');
    },
    // Tribon: manto basto de cínico, de borde deshilachado (Zenón)
    tribon: function (o) {
      var m = 'M-105 106C-64 118 -24 128 30 140C60 146 90 150 105 151V152H-105Z';
      o.line(HEM);
      o.fill(m);
      o.line(zigzag(MANTLE, 1.2));
      o.line('M-70 120C-66 132 -64 142 -66 152M-20 132C-18 140 -18 146 -20 152M36 144L38 152', 1);
      o.hz(rough([-105, 100, 105, 152], 3.6, o.rand), m, 1);
    },
    // Exomis de trabajador: hombro lejano descubierto, nudo en el cercano (Cleantes)
    exomis: function (o) {
      o.line('M-40 88C-24 94 -8 96 6 94M14 92C26 90 36 88 48 86M70 94C84 102 94 116 98 134M8 108C24 118 44 120 62 114M6 96C8 108 8 118 6 126', 1);
      o.hz(hatch([8, 104, 64, 126], 70, 2.2, o.rand), 'M8 108C24 118 44 120 62 114C50 126 26 128 8 118Z');
      o.hz(hatch([70, 94, 105, 152], 100, 2.4, o.rand), 'M70 94C84 102 94 116 98 134L105 152H96C94 130 86 110 70 94Z');
      var cloth = 'M-105 152V112C-96 96 -76 84 -54 80C-46 83 -40 88 -36 94C-18 112 20 128 70 138C86 141 98 146 105 150V152Z';
      o.fill(cloth);
      o.line('M-54 80C-46 83 -40 88 -36 94C-18 112 20 128 70 138C86 141 98 146 105 150M-36 98C-18 116 20 132 70 142');
      o.line('M-56 84C-60 104 -66 128 -70 152M-56 84C-46 106 -36 130 -32 152M-56 84C-36 112 -4 134 20 152', 1);
      o.hz(hatch([-105, 84, -40, 152], 75, 2.6, o.rand, .1), cloth);
      o.knot([-56, 84], 'M-57 88C-59 94 -63 98 -67 100M-55 88C-52 95 -50 99 -46 102');
    },
    // Himation de aristócrata con cenefa de grecas (Panecio)
    border: function (o) {
      o.line(HEM);
      o.fill('M-105 100C-64 118 -24 128 30 140C50 144 70 146 105 152V152H-105Z');
      o.line(meander([[-104, 98], [-64, 116], [-24, 126], [30, 138], [70, 145], [106, 150]], 6), 1);
      o.line('M-80 114C-74 128 -72 140 -74 152M-30 132C-28 140 -28 146 -30 152', 1);
      o.hz(hatch([-105, 104, 105, 152], 30, 3, o.rand), 'M-105 110C-64 128 -24 138 30 150L30 152H-105Z');
    },
    // Quitón jonio con la manga abotonada y manto en el hombro cercano (Posidonio)
    chiton: function (o) {
      o.line(HEM);
      var bt = resample([[48, 84], [66, 88], [84, 96], [100, 106]], 4), gat = '';
      bt.forEach(function (b) {
        gat += 'M' + P(b) + 'C' + P([b[0] - 4, b[1] + 8]) + ' ' + P([b[0] - 6, b[1] + 14]) + ' ' + P([b[0] - 7, b[1] + 22]);
        gat += 'M' + P(b) + 'C' + P([b[0] + 2, b[1] + 8]) + ' ' + P([b[0] + 3, b[1] + 14]) + ' ' + P([b[0] + 3, b[1] + 22]);
      });
      o.line(gat, 1);
      bt.forEach(function (b) { o.button(b, 1.9); });
      var m = 'M-105 112C-96 96 -76 84 -54 80C-50 90 -48 100 -46 112C-44 126 -46 140 -50 152H-105Z';
      o.fill(m);
      o.line('M-54 80C-50 90 -48 100 -46 112C-44 126 -46 140 -50 152M-50 82C-46 92 -44 104 -42 116');
      o.line('M-88 98C-84 112 -82 130 -84 152M-70 90C-66 106 -66 128 -68 152', 1);
      o.hz(hatch([-105, 80, -46, 152], 80, 2.4, o.rand, .1), m);
    },
    // Toga romana: balteus cruzado y pliegues en U del sinus (Séneca)
    toga: function (o) {
      o.line('M-50 82C-30 100 -10 110 4 112C16 104 30 92 40 80');
      var bal = 'M-96 98C-60 100 -20 116 20 134C40 143 60 150 74 152H104C84 146 56 134 30 120C-6 100 -48 86 -84 86Z';
      o.fill(bal);
      o.line('M-96 98C-60 100 -20 116 20 134C40 143 60 150 74 152M-84 86C-48 86 -6 100 30 120C56 134 84 146 104 152');
      o.line('M-90 92C-54 93 -12 108 26 127C48 138 70 147 90 152M-88 89C-52 90 -10 104 28 123M-92 95C-56 96 -16 112 22 131', 1);
      o.line('M-100 118C-80 136 -58 142 -36 138M-100 130C-78 148 -50 152 -26 150M-96 142C-82 150 -70 152 -60 152', 1);
      o.hz(hatch([-105, 100, 105, 152], 25, 2.6, o.rand, .1), 'M-105 104C-60 108 -20 124 20 142L40 152H-105Z');
    },
    // Paenula: capa de viaje con capucha recogida y cierre de botones (Musonio)
    paenula: function (o) {
      var hood = 'M-58 82C-70 70 -86 74 -92 90C-94 100 -90 108 -84 112C-76 98 -66 90 -54 86Z';
      o.fill(hood);
      o.line(hood);
      o.line('M-62 84C-72 80 -82 84 -86 96M-60 86C-68 86 -76 92 -78 102', 1);
      o.hz(hatch([-94, 70, -52, 114], 60, 1.8, o.rand), hood);
      o.line('M-62 80C-42 97 -6 105 22 97C34 93 42 87 48 79M-58 86C-40 103 -6 112 24 103C36 99 44 92 50 85');
      o.line('M10 107V152');
      [116, 130, 144].forEach(function (y) { o.line('M5 ' + y + 'h10v3h-10Z', 1); });
      o.line('M-30 110C-34 126 -36 140 -36 152M50 104C56 120 58 136 58 152', 1);
      o.hz(hatch([-105, 96, -60, 152], 70, 2.6, o.rand, .1) + hatch([66, 96, 105, 152], 110, 2.6, o.rand, .1), DRESS);
    },
    // Túnica humilde, remendada (Epicteto, que nació esclavo)
    patched: function (o) {
      o.line('M-58 80C-40 96 -6 105 20 97C31 93 38 86 43 79');
      o.line(zigzag([[-58, 82], [-40, 98], [-6, 107], [20, 99], [43, 81]], .8), 1);
      [[[34, 110], [56, 106], [60, 126], [37, 130]], [[-84, 100], [-66, 96], [-62, 112], [-82, 116]]].forEach(function (q) {
        var d = 'M' + q.map(P).join('L') + 'Z';
        o.fill(d);
        o.line(d);
        o.line(stitches(q), 2);
        o.hz(hatch([q[0][0] - 4, q[1][1] - 4, q[2][0] + 4, q[3][1] + 4], 45, 1.8, o.rand), d);
      });
      o.line('M-40 112C-42 128 -44 140 -44 152M14 118C16 132 16 142 14 152M70 110C74 124 76 138 76 152', 1);
    },
    // Coraza de escamas bajo el paludamentum con fíbula (Marco Aurelio, emperador en campaña)
    paludamentum: function (o) {
      o.line('M-50 82C-26 94 12 96 40 82M-52 88C-26 100 12 102 42 88');
      o.line('M-30 116C-16 126 0 126 8 118M8 118C16 126 30 128 40 120M8 104V150', 1);
      var sc = '', row = 0;
      for (var y = 96; y < 152; y += 5, row++) {
        for (var x = -104 + (row % 2) * 4; x < -54; x += 8) sc += 'M' + f(x) + ' ' + f(y) + 'a4 4 0 0 0 8 0';
      }
      o.hz(sc, 'M-105 112C-96 96 -76 84 -54 80L-50 152H-105Z', 1);
      var cloak = 'M42 79C62 82 86 92 105 108V152H56C60 130 54 110 40 96Z';
      o.fill(cloak);
      o.line('M40 96C54 110 60 130 56 152M42 79C62 82 86 92 105 108');
      o.line('M42 96C58 112 70 132 72 152M42 96C64 110 82 128 90 152M42 96C66 104 88 116 104 130', 1);
      o.hz(hatch([40, 80, 105, 152], 105, 2.4, o.rand, .1), cloak);
      o.button([42, 96], 5, true);
    }
  };

  /* ---------- Estilos de pelo ----------
     env: silueta exterior del pelo (de la nuca, por arriba, hasta la sien lejana)
     line: nacimiento del pelo (de la sien lejana, por la frente, hasta la nuca)
     Mechones: sp (separación), len, w, wave, curl (vueltas), cr (radio del rizo) */
  var FRONT_LINE = [[46, -70], [30, -80], [10, -84], [-10, -84], [-30, -80], [-50, -72]];
  var HAIR = {
    curly: {
      env: [[-74, 24], [-90, -4], [-94, -40], [-86, -80], [-62, -112], [-28, -128], [6, -128], [34, -114], [52, -92], [56, -70]],
      line: FRONT_LINE.concat([[-60, -50], [-64, -20], [-66, 10], [-70, 26]]),
      sp: 14, len: [20, 30], w: 7, wave: 1.2, curl: 1, cr: 5.4
    },
    short: {
      env: [[-62, -14], [-72, -36], [-76, -66], [-70, -96], [-50, -116], [-20, -125], [10, -123], [33, -110], [45, -90], [48, -74]],
      line: FRONT_LINE.concat([[-58, -50], [-58, -30], [-60, -14]]),
      sp: 10, len: [11, 16], w: 4.8, wave: .5, curl: .8, cr: 3
    },
    cropped: {
      env: [[-61, -16], [-70, -38], [-73, -66], [-67, -96], [-48, -114], [-20, -122], [10, -120], [32, -108], [43, -90], [46, -76]],
      line: [[44, -74], [30, -84], [10, -88], [-10, -88], [-30, -84], [-50, -76], [-58, -50], [-58, -30], [-60, -16]],
      sp: 8, len: [7, 10], w: 3.6, wave: .2, curl: .35, cr: 2
    },
    wavy: {
      env: [[-80, 44], [-94, 8], [-97, -34], [-88, -80], [-64, -114], [-28, -132], [8, -132], [36, -116], [54, -92], [57, -70]],
      line: FRONT_LINE.concat([[-60, -50], [-64, -20], [-68, 14], [-72, 40]]),
      sp: 15, len: [26, 38], w: 7, wave: 2.6, curl: .5, cr: 4
    },
    receding: {
      env: [[-62, -10], [-74, -36], [-79, -66], [-72, -96], [-54, -115], [-30, -125]],
      line: [[-26, -120], [-40, -106], [-52, -86], [-58, -62], [-58, -36], [-60, -12]],
      sp: 10, len: [11, 15], w: 4.8, wave: .6, curl: .75, cr: 3
    },
    bald: {
      env: [[-62, -4], [-74, -26], [-79, -52], [-74, -78], [-64, -92]],
      line: [[-58, -86], [-60, -62], [-58, -38], [-59, -10]],
      sp: 9, len: [10, 13], w: 4.2, wave: .8, curl: .6, cr: 2.6
    }
  };
  var HAIR_W = [-8, -175];   // las melenas caen alejándose de este punto

  /* ---------- Barbas: borde superior (mejillas y boca) + borde exterior ---------- */
  var BEARD_TOP = [[-57, -18], [-51, -2], [-37, 8], [-21, 14], [-5, 18], [2, 26], [9, 34], [19, 36], [28, 33], [34, 24], [40, 14], [47, 9]];
  var BEARD = {
    short: [[48, 14], [43, 32], [33, 48], [19, 56], [2, 58], [-16, 54], [-34, 44], [-48, 26], [-56, 4]],
    curly: [[49, 14], [47, 34], [39, 54], [25, 68], [5, 74], [-17, 70], [-38, 56], [-52, 34], [-58, 8]],
    long: [[49, 14], [47, 40], [41, 70], [29, 96], [12, 108], [-6, 104], [-24, 88], [-42, 62], [-54, 30], [-58, 2]],
    pointed: [[48, 14], [44, 36], [36, 58], [24, 80], [14, 94], [4, 82], [-14, 64], [-34, 46], [-50, 24], [-57, 2]]
  };
  var BEARD_LOCK = {
    short: { sp: 7.5, len: [9, 12], w: 3.6, wave: .3, curl: .8, cr: 2.2 },
    curly: { sp: 9, len: [12, 17], w: 4.4, wave: .6, curl: 1, cr: 3.2 },
    long: { sp: 10, len: [24, 34], w: 5, wave: 2.4, curl: .5, cr: 3 },
    pointed: { sp: 8.5, len: [16, 24], w: 4, wave: 1.4, curl: .6, cr: 2.4 }
  };
  var BEARD_W = [10, -60];
  var WREATH = [[-72, -66], [-56, -92], [-30, -105], [0, -105], [26, -97], [44, -83], [53, -70]];
  var WREATH_TIES = [[[-72, -66], [-80, -40], [-76, -14], [-84, 10]], [[-72, -66], [-88, -48], [-94, -24], [-100, -4]]];
  var BAND = [[-70, -62], [-52, -87], [-26, -97], [2, -97], [26, -91], [42, -80], [50, -70]];
  var BAND_TIES = [[[-70, -62], [-78, -38], [-74, -16]], [[-70, -62], [-86, -44], [-90, -22]]];

  /* ---------- Composición ----------
     viewBox "-105 -140 210 295". face: hair, beard, shape, tilt, nose, eyes,
     brows, mouth, cheeks, age, frown, jowl, neck, wreath, band, dress */
  STOA.bust = function (svg, id, face, opts) {
    face = face || {};
    opts = opts || {};
    var rand = rng(id);
    var W = makeWarp(face.shape);
    function w(d) { return tf(d, W); }
    var rot = face.tilt ? 'rotate(' + face.tilt + ' -4 60)' : null;
    var g = el('g', { transform: opts.mirror ? 'scale(-1 1)' : null }, svg);
    function layer(k, body) { return el('g', { 'data-layer': k, transform: body ? null : rot }, g); }
    var nClip = 0;
    function clipped(d, k, body) {
      var cid = 'c' + (nClip++) + '-' + id;
      el('path', { d: d }, el('clipPath', { id: cid }, svg));
      var outer = el('g', { transform: body ? null : rot }, g);
      return el('g', { 'data-layer': k || 'h', 'clip-path': 'url(#' + cid + ')' }, outer);
    }
    function shade(key) {
      var s = SH[key], d = w(s[0]);
      el('path', { class: 's s-thin', d: hatch(boxOf(d), s[1], s[2], rand, .08) }, clipped(d));
    }

    // Construcción: óvalo de la cabeza, eje del rostro y líneas de ojos, nariz y mentón
    var c = layer('c', true);
    el('ellipse', { class: 's s-faint dash', cx: -8, cy: -40, rx: 58, ry: 82 }, c);
    el('path', { class: 's s-thin s-faint dash', d: 'M-100 -26H100M-100 8H100M-100 52H100' }, c);
    el('path', { class: 's s-faint dash-dot', d: w('M2 -128C10 -60 24 0 18 60') }, c);

    var hs = HAIR[face.hair] || HAIR.short;
    var hairPts = hs.env.concat(hs.line).map(W);

    // Cráneo (visible en calvas y entradas) y fondo oscuro del pelo
    el('path', { class: 's f-paper', d: w(SKULL) }, layer('o'));
    el('path', { class: 'f-hatch', d: curve(hairPts, true) }, layer('h'));

    // Cuello
    var kw = (face.shape && face.shape.w || 1) * (face.neck === 'thick' ? 1.14 : 1);
    var nf = function (d) { return tf(d, about([-4, 0], kw, 1)); };
    var nkG = layer('o');
    el('path', { class: 'f-paper', d: nf(NECK_FILL) }, nkG);
    el('path', { class: 's', d: nf(NECK_LINES) }, nkG);
    el('path', { class: 's s-thin', d: nf(NECK_RINGS) }, layer('h'));
    var nsh = nf(SH.neck[0]);
    el('path', { class: 's s-thin', d: hatch(boxOf(nsh), 80, 2.6, rand, .08) }, clipped(nsh));

    // Vestimenta (no gira con la cabeza)
    var kind = DRESSES[face.dress] ? face.dress : 'himation';
    var dr = layer('o', true);
    el('path', { class: 'f-paper', d: DRESS }, dr);
    el('path', { class: 's', d: DRESS_LINE }, dr);
    el('path', {
      class: 's s-thin', d: hatch([-105, 84, -72, 152], 60, 2.8, rand, .1) + hatch([-105, 96, -92, 152], -20, 3.6, rand) +
        hatch([72, 84, 105, 152], 120, 2.8, rand, .1) + hatch([92, 96, 105, 152], 20, 3.6, rand)
    }, clipped(DRESS, 'h', true));
    var dx = layer('o', true);
    DRESSES[kind]({
      rand: rand,
      fill: function (d) { el('path', { class: 'f-paper', d: d }, dx); },
      line: function (d, thin) { el('path', { class: 's' + (thin === 1 ? ' s-thin' : thin === 2 ? ' s-fine' : ''), d: d }, dx); },
      hz: function (d, region, thick) {
        el('path', { class: 's ' + (thick ? 's-thin' : 's-fine'), d: d }, clipped(region, 'h', true));
      },
      knot: function (p, ties) {
        el('path', { class: 's s-thin', d: ties }, dx);
        el('circle', { class: 's f-paper', cx: p[0], cy: p[1], r: 4.5 }, dx);
        el('path', { class: 's s-fine', d: 'M' + (p[0] - 3) + ' ' + (p[1] - 1) + 'C' + (p[0] - 1) + ' ' + (p[1] + 2) + ' ' + (p[0] + 1) + ' ' + (p[1] - 2) + ' ' + (p[0] + 3) + ' ' + (p[1] + 1) }, dx);
      },
      button: function (p, r, big) {
        el('circle', { class: 's f-paper', cx: f(p[0]), cy: f(p[1]), r: r }, dx);
        if (big) el('circle', { class: 's s-thin f-hatch-cross', cx: f(p[0]), cy: f(p[1]), r: r * .55 }, dx);
      }
    });

    // Rostro
    var fo = layer('o');
    el('path', { class: 'f-paper', d: w(FACE_FILL) }, fo);
    el('path', { class: 's', d: w(FAR + NEAR_TEMPLE + (face.beard ? '' : NEAR_JAW)) }, fo);
    if (!face.beard) el('path', { class: 's s-thin', d: w(CHIN) }, fo);

    // Oreja
    var ea = layer('o');
    el('path', { class: 'f-paper', d: w(EAR + 'Z') }, ea);
    el('path', { class: 's', d: w(EAR) }, ea);
    el('path', { class: 's s-thin', d: w(EAR_IN) }, ea);

    // Sombreado a plumilla del rostro
    ['temple', 'cheek', 'nose', 'socket', 'farcheek'].forEach(shade);
    if (!face.beard) shade('lip');
    if (face.cheeks === 'hollow') shade('hollow');
    if (face.eyes === 'deep') shade('deep');

    // Ojos: abertura según el tipo (párpado pesado, hundidos, rasgados, abiertos)
    var open = EYE_OPEN[face.eyes] || 1;
    var ey = layer('o'), shapes = '', parts = [];
    EYE.forEach(function (e) {
      var fe = function (p) { return W(about(e.c, 1, open)(p)); };
      shapes += tf(e.shape, fe);
      parts.push({ lid: tf(e.lid, fe), low: tf(e.low, fe), crease: tf(e.crease, W), iris: W(e.iris), r: e.r });
    });
    el('path', { class: 'f-paper', d: shapes }, ey);
    var ir = clipped(shapes, 'o');
    parts.forEach(function (e) {
      var ic = e.iris;
      el('circle', { class: 's s-thin f-paper', cx: f(ic[0]), cy: f(ic[1]), r: e.r }, ir);
      el('path', { class: 's s-fine', d: rays(ic[0], ic[1], e.r) }, ir);
      el('circle', { class: 'f-ink', cx: f(ic[0] + .4), cy: f(ic[1]), r: f(e.r * .42) }, ir);
      el('circle', { class: 'f-paper', cx: f(ic[0] + e.r * .25), cy: f(ic[1] - e.r * .3), r: f(e.r * .15) }, ir);
      el('path', { class: 's s-2', d: e.lid }, ey);
      el('path', { class: 's s-thin', d: e.low + e.crease }, ey);
    });
    if (face.eyes === 'heavy') el('path', { class: 's s-2', d: w(HEAVY_LID) }, ey);

    // Cejas: trazos cortos de pelo a lo largo del arco
    var bv = face.brows || 'normal', brows = '';
    var bk = { normal: [1, 1.3], heavy: [1.5, 1], thin: [.7, 1.9], raised: [1, 1.3], knit: [1.15, 1.2] }[bv] || [1, 1.3];
    [BROW_N, BROW_F].forEach(function (b, bi) {
      var bp = b.map(function (p, k) {
        var t = k / (b.length - 1), inner = bi ? 1 - t : t, y = p[1];
        if (bv === 'heavy') y += 2;
        if (bv === 'raised') y -= 4 * Math.sin(PI * t);
        if (bv === 'knit') y += inner > .7 ? 4 * (inner - .7) / .3 : -1;
        return W([p[0], y]);
      });
      var pts = sample(bp, bk[1], false);
      pts.forEach(function (p, k) {
        var t = k / (pts.length - 1), len = ((bi ? 4 : 5.5) * Math.sin(PI * (.15 + .7 * t)) + 1.5) * bk[0];
        var a = (-60 + t * 70 + (rand() - .5) * 20) * PI / 180;
        var q = [p[0] + (rand() - .5) * 1.6, p[1] + 1.8 + (rand() - .5) * 1.6];
        brows += 'M' + P(q) + 'l' + f(Math.cos(a) * len) + ' ' + f(Math.sin(a) * len);
      });
    });
    el('path', { class: 's ' + (bv === 'heavy' ? 's-thin' : 's-fine'), d: brows }, layer('h'));

    // Nariz, arrugas, mejillas y boca
    var nz = NOSES[face.nose] || NOSES.normal;
    var ft = layer('o');
    el('path', { class: 's', d: w(nz.b + nz.t + (nz.w || NOSE_W) + (nz.s || NOSE_S)) }, ft);
    var age = AGE.slice(1, (face.age || 0) + 1).join('');
    if (age) el('path', { class: 's s-thin', d: w(age) }, ft);
    if (face.frown) el('path', { class: 's s-thin', d: w(FROWN) }, ft);
    if (face.jowl) el('path', { class: 's s-thin', d: w(JOWL) }, ft);
    if (CHEEKS[face.cheeks]) el('path', { class: 's s-thin', d: w(CHEEKS[face.cheeks]) }, ft);
    var mouth = MOUTHS[face.mouth] || MOUTHS.normal;
    if (!face.beard) el('path', { class: 's', d: w(mouth) }, ft);

    // Barba: fondo oscuro y mechones que caen desde las mejillas
    if (face.beard && BEARD[face.beard]) {
      var bpts = BEARD_TOP.concat(BEARD[face.beard]).map(W);
      el('path', { class: 'f-paper', d: curve(bpts, true) }, layer('o'));
      el('path', { class: 'f-hatch', d: scallop(bpts, 4, -1.2) }, layer('h'));
      locksIn(layer('o'), sample(bpts, 3, true), W(BEARD_W), BEARD_LOCK[face.beard], rand);
      // Bigote: mechones que se abren desde la nariz; boca por encima
      var mu = layer('o');
      var my0 = nz === NOSES.long ? 15 : 12;
      for (var m = 0; m < 6; m++) {
        var r0 = W([8 + m * 5, my0 + Math.abs(m - 2.5) * .6]), side = m < 3 ? -1 : 1;
        var tipM = [r0[0] + side * (8 + rand() * 3), r0[1] + 9 + rand() * 3];
        lock(mu, r0, tipM, { w: 3, bend: side * 1.5, wave: .3, curl: .6, cr: 1.6, s: side }, rand);
      }
      el('path', { class: 's', d: w(tf(mouth, about([19, 26], .8, .8))) }, mu);
    }

    // Pelo
    locksIn(layer('o'), sample(hairPts, 3, true), HAIR_W, hs, rand);

    // Corona de laurel
    if (face.wreath) {
      var wr = layer('x'), WRP = WREATH.map(W);
      WREATH_TIES.forEach(function (tp) { el('path', { class: 's s-thin f-paper', d: ribbon(tp.map(W), 2.2, 1.2) }, wr); });
      el('path', { class: 's s-thin', d: curve(WRP, false) }, wr);
      var sm = sample(WRP, 6, false), ribs = '';
      for (var i2 = 1; i2 < sm.length; i2++) {
        var A = sm[i2 - 1], B = sm[i2];
        var ddx = B[0] - A[0], ddy = B[1] - A[1], L = Math.hypot(ddx, ddy) || 1, ux = ddx / L, uy = ddy / L;
        [1, -1].forEach(function (sd) {
          var nx = uy * sd, ny = -ux * sd;
          var base = [A[0] + nx * 1.6, A[1] + ny * 1.6];
          var tipL = [base[0] + ux * 11 + nx * 4.5, base[1] + uy * 11 + ny * 4.5];
          var mx = (base[0] + tipL[0]) / 2, my = (base[1] + tipL[1]) / 2;
          var qx = -(tipL[1] - base[1]) / 11 * 3, qy = (tipL[0] - base[0]) / 11 * 3;
          el('path', {
            class: 's s-thin f-paper',
            d: 'M' + P(base) + 'Q' + P([mx + qx, my + qy]) + ' ' + P(tipL) + 'Q' + P([mx - qx, my - qy]) + ' ' + P(base) + 'Z'
          }, wr);
          ribs += 'M' + P(base) + 'L' + P([mx + (tipL[0] - mx) * .7, my + (tipL[1] - my) * .7]);
        });
      }
      el('path', { class: 's s-thin', d: ribs }, wr);
      var kn = W([-72, -66]);
      el('circle', { class: 's s-thin f-hatch-cross', cx: f(kn[0]), cy: f(kn[1]), r: 3.4 }, wr);
    }

    // Cinta (taenia)
    if (face.band) {
      var bn = layer('x');
      BAND_TIES.forEach(function (tp) { el('path', { class: 's s-thin f-paper', d: ribbon(tp.map(W), 2, 1.4) }, bn); });
      el('path', { class: 's s-thin f-paper', d: ribbon(BAND.map(W), 2.2, 2.2) }, bn);
      var bk2 = W([-70, -62]);
      el('circle', { class: 's s-thin f-hatch', cx: f(bk2[0]), cy: f(bk2[1]), r: 3 }, bn);
    }
  };
})();
