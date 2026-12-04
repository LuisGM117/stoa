/* =========================================================
   STOA — core.js
   Común a todas las láminas: tema, marco, retícula viva,
   cursor de dibujante, revelados, cotas, navegación y
   transiciones entre páginas
   ========================================================= */
(function () {
  'use strict';

  var STOA = window.STOA = window.STOA || {};
  var S = STOA.S;
  var root = document.documentElement;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  S.injectDefs();

  /* ---------- Utilidades compartidas ---------- */
  STOA.pointer = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, active: false };

  STOA.pad = function (n, w) { n = String(Math.round(n)); while (n.length < (w || 2)) n = '0' + n; return n; };

  STOA.dayOfYear = function (d) {
    var start = Date.UTC(d.getFullYear(), 0, 1);
    var now = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.floor((now - start) / 864e5) + 1;
  };

  STOA.fmtDate = function (d, opts) {
    try {
      return d.toLocaleDateString('es-ES', opts || { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch (e) { return d.toDateString(); }
  };

  STOA.inkColor = function (a) {
    var v = getComputedStyle(root).getPropertyValue('--ink').trim().split(/\s+/).join(',');
    return 'rgba(' + v + ',' + (a == null ? 1 : a) + ')';
  };

  /* ---------- Tema claro / oscuro ----------
     Sin elección guardada se sigue el modo del sistema; al pulsar el botón,
     la elección se guarda y manda sobre el sistema. */
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function savedTheme() {
    try { var t = localStorage.getItem('stoa-theme'); return t === 'light' || t === 'dark' ? t : null; }
    catch (e) { return null; }
  }
  function currentTheme() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return darkMQ && darkMQ.matches ? 'dark' : 'light';
  }
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    document.dispatchEvent(new CustomEvent('stoa:theme', { detail: t }));
  }
  function setTheme(t) {
    try { localStorage.setItem('stoa-theme', t); } catch (e) { /* sin almacenamiento */ }
    applyTheme(t);
  }
  if (!root.getAttribute('data-theme')) applyTheme(currentTheme());
  if (darkMQ) {
    var onSystem = function (e) { if (!savedTheme()) applyTheme(e.matches ? 'dark' : 'light'); };
    if (darkMQ.addEventListener) darkMQ.addEventListener('change', onSystem);
    else if (darkMQ.addListener) darkMQ.addListener(onSystem);
  }
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var dark = currentTheme() === 'dark';
      var apply = function () { setTheme(dark ? 'light' : 'dark'); };
      if (document.startViewTransition && !S.reduced) document.startViewTransition(apply);
      else apply();
    });
  });

  /* ---------- Marco de lámina, regla, cursor, tooltip ---------- */
  function inject(html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = html.trim();
    var node = tpl.content.firstChild;
    document.body.appendChild(node);
    return node;
  }

  inject('<div class="sheet-frame" aria-hidden="true">' +
    '<span class="edge top"></span><span class="edge bottom"></span><span class="edge left"></span><span class="edge right"></span>' +
    '<span class="reg tl"><i></i></span><span class="reg tr"><i></i></span>' +
    '<span class="reg bl"><i></i></span><span class="reg br"><i></i></span></div>');

  var ruler = inject('<div class="scroll-ruler" aria-hidden="true"><div class="marker"><span>000</span></div></div>');
  var tip = inject('<div class="tip" role="status" aria-live="polite"></div>');

  STOA.tip = {
    show: function (text, x, y) {
      tip.textContent = text;
      tip.classList.add('is-on');
      STOA.tip.move(x, y);
    },
    move: function (x, y) {
      var w = tip.offsetWidth;
      var px = Math.min(innerWidth - w - 16, x + 18);
      tip.style.transform = 'translate(' + px + 'px,' + (y + 18) + 'px)';
    },
    hide: function () { tip.classList.remove('is-on'); }
  };

  /* ---------- Retícula viva (canvas) ---------- */
  var Grid = (function () {
    var cvs = document.createElement('canvas');
    cvs.className = 'grid-canvas';
    cvs.setAttribute('aria-hidden', 'true');
    document.body.prepend(cvs);
    var ctx = cvs.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var STEP = 24, MAJOR = 5;
    var mx = -9999, my = -9999, sx = -9999, sy = -9999, power = 0;
    var ink = '17,17,17';
    var running = false, last = 0;

    function readInk() {
      ink = getComputedStyle(root).getPropertyValue('--ink').trim().split(/\s+/).join(',');
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cvs.width = W * dpr; cvs.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      STEP = W < 600 ? 20 : 24;
      if (!running) render(performance.now());
    }

    var SIGMA = 120, STRENGTH = 16;
    function disp(x, y) {
      if (power < .01) return [x, y];
      var dx = x - sx, dy = y - sy;
      var d2 = dx * dx + dy * dy;
      if (d2 > 9 * SIGMA * SIGMA) return [x, y];
      var d = Math.sqrt(d2) || 1;
      var f = Math.exp(-d2 / (2 * SIGMA * SIGMA)) * STRENGTH * power;
      return [x + dx / d * f, y + dy / d * f];
    }

    function line(x1, y1, x2, y2, near) {
      ctx.moveTo(x1, y1);
      if (!near) { ctx.lineTo(x2, y2); return; }
      var len = Math.hypot(x2 - x1, y2 - y1);
      var n = Math.ceil(len / 14);
      for (var i = 1; i <= n; i++) {
        var t = i / n;
        var p = disp(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        ctx.lineTo(p[0], p[1]);
      }
    }

    function render(now) {
      ctx.clearRect(0, 0, W, H);
      var breath = S.reduced ? 1 : .82 + .18 * Math.sin(now / 2600);
      var oy = -(window.scrollY % (STEP * MAJOR));
      var ox = 0;
      var reach = SIGMA * 3;
      var hasMouse = power > .01;

      // Líneas menores y mayores
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(' + ink + ',' + ((pass ? .085 : .042) * breath) + ')';
        var cols = Math.ceil(W / STEP) + 1;
        for (var i = 0; i <= cols; i++) {
          var isMajor = i % MAJOR === 0;
          if (isMajor !== !!pass) continue;
          var x = Math.round(ox + i * STEP) + .5;
          line(x, -STEP, x, H + STEP, hasMouse && Math.abs(x - sx) < reach);
        }
        var rows = Math.ceil(H / STEP) + MAJOR + 1;
        for (var j = 0; j <= rows; j++) {
          var isMajorR = j % MAJOR === 0;
          if (isMajorR !== !!pass) continue;
          var y = Math.round(oy + j * STEP) + .5;
          if (y < -STEP || y > H + STEP) continue;
          line(-STEP, y, W + STEP, y, hasMouse && Math.abs(y - sy) < reach);
        }
        ctx.stroke();
      }

      // Cruces de registro en intersecciones mayores
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(' + ink + ',' + (.22 * breath) + ')';
      var big = STEP * MAJOR;
      for (var cx = ox; cx <= W + big; cx += big) {
        for (var cy = oy; cy <= H + big; cy += big) {
          var p = hasMouse ? disp(cx, cy) : [cx, cy];
          ctx.moveTo(p[0] - 3, p[1] + .5); ctx.lineTo(p[0] + 4, p[1] + .5);
          ctx.moveTo(p[0] + .5, p[1] - 3); ctx.lineTo(p[0] + .5, p[1] + 4);
        }
      }
      ctx.stroke();

      // Lupa de tinta alrededor del cursor
      if (hasMouse) {
        var g = ctx.createRadialGradient(sx, sy, 0, sx, sy, SIGMA * 1.6);
        g.addColorStop(0, 'rgba(' + ink + ',' + (.16 * power) + ')');
        g.addColorStop(1, 'rgba(' + ink + ',0)');
        ctx.beginPath();
        ctx.strokeStyle = g;
        var x0 = Math.floor((sx - SIGMA * 2) / STEP) * STEP, x1 = sx + SIGMA * 2;
        for (var gx = x0; gx < x1; gx += STEP) line(gx + .5, sy - SIGMA * 2, gx + .5, sy + SIGMA * 2, true);
        var y0 = Math.floor((sy - SIGMA * 2 - oy) / STEP) * STEP + oy, y1 = sy + SIGMA * 2;
        for (var gy = y0; gy < y1; gy += STEP) line(sx - SIGMA * 2, gy + .5, sx + SIGMA * 2, gy + .5, true);
        ctx.stroke();
      }
    }

    function loop(now) {
      if (!running) return;
      requestAnimationFrame(loop);
      if (now - last < 32) return; // ~30 fps es suficiente para el papel
      last = now;
      sx += (mx - sx) * .14;
      sy += (my - sy) * .14;
      var target = STOA.pointer.active && finePointer ? 1 : 0;
      power += (target - power) * .06;
      render(now);
    }

    function start() {
      if (running || S.reduced) return;
      running = true;
      requestAnimationFrame(loop);
    }
    function stop() { running = false; }

    readInk();
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('stoa:theme', function () { readInk(); render(performance.now()); });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    window.addEventListener('scroll', function () { if (!running) render(performance.now()); }, { passive: true });

    return {
      start: start,
      point: function (x, y) {
        if (sx < -9000) { sx = x; sy = y; }
        mx = x; my = y;
      }
    };
  })();
  Grid.start();

  /* ---------- Cursor de dibujante ---------- */
  var coordsEl = document.querySelector('[data-coords]');
  var cursor = null;
  if (finePointer) {
    cursor = inject('<div class="cursor is-hidden" aria-hidden="true">' +
      '<div class="cursor-h"></div><div class="cursor-v"></div>' +
      '<div class="cursor-ring"></div><div class="cursor-dot"></div>' +
      '<div class="cursor-label"></div></div>');
    root.classList.add('has-cursor');
  }

  (function () {
    var h, v, ring, dot, label;
    if (cursor) {
      h = cursor.querySelector('.cursor-h');
      v = cursor.querySelector('.cursor-v');
      ring = cursor.querySelector('.cursor-ring');
      dot = cursor.querySelector('.cursor-dot');
      label = cursor.querySelector('.cursor-label');
    }
    var rx = innerWidth / 2, ry = innerHeight / 2;
    var hoverText = '';

    function coordText(x, y) {
      return 'X ' + STOA.pad(x, 4) + ' · Y ' + STOA.pad(y + window.scrollY, 4);
    }

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var P = STOA.pointer;
      P.x = e.clientX; P.y = e.clientY;
      P.nx = (e.clientX / innerWidth) * 2 - 1;
      P.ny = (e.clientY / innerHeight) * 2 - 1;
      P.active = true;
      Grid.point(e.clientX, e.clientY);
      if (coordsEl) coordsEl.textContent = coordText(e.clientX, e.clientY);
      if (cursor) {
        cursor.classList.remove('is-hidden');
        h.style.transform = 'translateY(' + e.clientY + 'px)';
        v.style.transform = 'translateX(' + e.clientX + 'px)';
        dot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        label.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
        label.textContent = hoverText || coordText(e.clientX, e.clientY);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      STOA.pointer.active = false;
      if (cursor) cursor.classList.add('is-hidden');
    });
    document.documentElement.addEventListener('mouseleave', function () {
      STOA.pointer.active = false;
      if (cursor) cursor.classList.add('is-hidden');
    });

    if (!cursor) return;

    var SEL = 'a, button, [role="button"], [data-cursor], summary, label, select';
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest ? e.target.closest(SEL) : null;
      if (t) {
        cursor.classList.add('is-hover');
        hoverText = t.getAttribute('data-cursor') || (t.tagName === 'A' ? '→ ABRIR' : '● PULSAR');
        label.textContent = hoverText;
      }
    });
    document.addEventListener('pointerout', function (e) {
      var t = e.target.closest ? e.target.closest(SEL) : null;
      var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest(SEL) : null;
      if (t && t !== to) {
        cursor.classList.remove('is-hover');
        hoverText = '';
      }
    });
    document.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });

    (function follow() {
      rx += (STOA.pointer.x - rx) * .2;
      ry += (STOA.pointer.y - ry) * .2;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(follow);
    })();
  })();

  /* ---------- Revelado al hacer scroll ---------- */
  function reveal(el) {
    el.classList.add('is-in');
    if (el.hasAttribute('data-draw')) {
      S.draw(el, {
        speed: parseFloat(el.getAttribute('data-speed')) || 1,
        delay: parseFloat(el.getAttribute('data-delay')) || 0
      });
    }
    if (el.hasAttribute('data-type')) S.typewrite(el, { speed: parseFloat(el.getAttribute('data-type')) || 22 });
    el.dispatchEvent(new CustomEvent('stoa:reveal', { bubbles: true }));
  }

  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { io.unobserve(en.target); reveal(en.target); }
    });
  }, { threshold: .12, rootMargin: '0px 0px -6% 0px' }) : null;

  STOA.observe = function (scope) {
    (scope || document).querySelectorAll('[data-reveal],[data-draw],[data-type]').forEach(function (el) {
      if (el.__observed) return;
      el.__observed = true;
      if (el.hasAttribute('data-draw')) S.prepare(el);
      if (el.hasAttribute('data-type') && !S.reduced) {
        el.__fullText = el.textContent;
        el.style.minHeight = el.offsetHeight + 'px';
        el.textContent = ' ';
      }
      if (io) io.observe(el); else reveal(el);
    });
  };

  /* ---------- Cotas reactivas ---------- */
  STOA.dims = function (scope) {
    if (!finePointer) return;
    (scope || document).querySelectorAll('.dim').forEach(function (el) {
      if (el.__dim) return;
      el.__dim = true;
      var dx = document.createElement('span'); dx.className = 'dim-x'; dx.setAttribute('aria-hidden', 'true'); dx.innerHTML = '<b></b>';
      var dy = document.createElement('span'); dy.className = 'dim-y'; dy.setAttribute('aria-hidden', 'true'); dy.innerHTML = '<b></b>';
      el.appendChild(dx); el.appendChild(dy);
      el.addEventListener('mouseenter', function () {
        var r = el.getBoundingClientRect();
        var mm = function (px) { return (px * 25.4 / 96).toFixed(1).replace('.', ',') + ' mm'; };
        dx.firstChild.textContent = mm(r.width);
        dy.firstChild.textContent = mm(r.height);
      });
    });
  };

  /* ---------- Navegación ---------- */
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    var mt = nav.querySelector('.menu-toggle');
    if (mt) mt.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      mt.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('.nav-links a .t').forEach(function (t) {
      t.parentNode.addEventListener('mouseenter', function () { S.scramble(t); });
    });
  }

  /* ---------- Reloj y fecha en el cajetín ---------- */
  function tick() {
    var d = new Date();
    var clock = STOA.pad(d.getHours()) + ':' + STOA.pad(d.getMinutes()) + ':' + STOA.pad(d.getSeconds());
    document.querySelectorAll('[data-clock]').forEach(function (el) { el.textContent = clock; });
    if (coordsEl && !STOA.pointer.active) coordsEl.textContent = 'ATENAS · ' + clock;
  }
  var today = new Date();
  document.querySelectorAll('[data-today]').forEach(function (el) {
    el.textContent = STOA.pad(today.getDate()) + '.' + STOA.pad(today.getMonth() + 1) + '.' + today.getFullYear();
  });
  tick();
  setInterval(tick, 1000);

  /* ---------- Regla de desplazamiento y parallax ---------- */
  var marker = ruler.querySelector('.marker');
  var markerLabel = marker.querySelector('span');
  var parallaxEls = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;
  function onScrollFrame() {
    ticking = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    var h = ruler.offsetHeight;
    marker.style.transform = 'translateY(' + (p * h) + 'px)';
    markerLabel.textContent = STOA.pad(p * 100, 3);
    if (!S.reduced) {
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var k = parseFloat(el.getAttribute('data-parallax')) || .1;
        var off = (r.top + r.height / 2 - innerHeight / 2) * k;
        el.style.transform = 'translate3d(0,' + (-off).toFixed(1) + 'px,0)';
      });
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  }, { passive: true });
  window.addEventListener('resize', onScrollFrame);
  onScrollFrame();

  /* ---------- Atracción magnética sutil ---------- */
  if (finePointer && !S.reduced) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = 'translate(' + (x * 8).toFixed(1) + 'px,' + (y * 6).toFixed(1) + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1), color .45s';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 600);
      });
    });
  }

  /* ---------- Transición entre láminas (fallback sin View Transitions) ---------- */
  var nativeVT = 'CSSViewTransitionRule' in window;
  if (!nativeVT && !S.reduced) {
    var wipe = inject('<div class="sheet-wipe" aria-hidden="true"></div>');
    if (sessionStorage.getItem('stoa-wipe')) {
      sessionStorage.removeItem('stoa-wipe');
      wipe.classList.add('is-leaving');
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      wipe.classList.remove('is-leaving');
      wipe.classList.add('is-entering');
      try { sessionStorage.setItem('stoa-wipe', '1'); } catch (err) { /* nada */ }
      setTimeout(function () { location.href = a.href; }, 480);
    });
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) wipe.classList.remove('is-entering');
    });
  }

  /* ---------- Arranque ----------
     Se espera a DOMContentLoaded para que los scripts de cada lámina
     (cargados después) generen antes sus dibujos. */
  function boot() {
    document.querySelectorAll('[data-gear]').forEach(function (p) {
      var g = p.getAttribute('data-gear').split(/\s+/).map(Number);
      p.setAttribute('d', S.gearPath(g[0], g[1], g[2]));
    });
    document.querySelectorAll('[data-stagger]').forEach(function (group) {
      var step = parseFloat(group.getAttribute('data-stagger')) || .08;
      group.querySelectorAll(':scope > [data-reveal]').forEach(function (el, i) {
        el.style.setProperty('--d', (i * step).toFixed(2) + 's');
      });
    });
    STOA.observe();
    STOA.dims();
    onScrollFrame();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
