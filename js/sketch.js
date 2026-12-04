/* =========================================================
   STOA — sketch.js
   Utilidades de dibujo: creación de SVG, tramas de grabado,
   animación de trazo (stroke-dashoffset), engranajes y textos
   ========================================================= */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  var S = {
    NS: NS,
    get reduced() { return reducedMQ.matches; }
  };

  /* ---------- Creación de elementos SVG ---------- */
  S.el = function (tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] === null || attrs[k] === undefined) continue;
        // font-size como estilo: la hoja de estilos (.t) ganaría al atributo
        if (k !== 'font-size') e.setAttribute(k, attrs[k]);
      }
      if (attrs['font-size'] != null) e.style.fontSize = attrs['font-size'] + 'px';
    }
    if (parent) parent.appendChild(e);
    return e;
  };

  S.polar = function (r, deg, cx, cy) {
    var a = (deg - 90) * Math.PI / 180;
    return [(cx || 0) + r * Math.cos(a), (cy || 0) + r * Math.sin(a)];
  };

  S.fmt = function (n) { return Math.round(n * 100) / 100; };

  /* ---------- Definiciones globales: tramas, filtros, flechas ---------- */
  S.injectDefs = function () {
    if (document.getElementById('stoa-defs')) return;
    var svg = S.el('svg', {
      id: 'stoa-defs', width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false'
    });
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;color:var(--c-ink)';
    svg.innerHTML =
      '<defs>' +
      '<pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width=".7" opacity=".6"/></pattern>' +
      '<pattern id="hatch-dense" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="2.6" stroke="currentColor" stroke-width=".6" opacity=".8"/></pattern>' +
      '<pattern id="hatch-cross" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" stroke-width=".6" opacity=".7"/>' +
      '<line x1="0" y1="0" x2="5" y2="0" stroke="currentColor" stroke-width=".6" opacity=".5"/></pattern>' +
      '<pattern id="hatch-v" width="3.2" height="4" patternUnits="userSpaceOnUse">' +
      '<line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" stroke-width=".55" opacity=".7"/></pattern>' +
      '<pattern id="stipple" width="6" height="6" patternUnits="userSpaceOnUse">' +
      '<circle cx="1.5" cy="1.5" r=".55" fill="currentColor" opacity=".7"/>' +
      '<circle cx="4.5" cy="4.5" r=".45" fill="currentColor" opacity=".6"/></pattern>' +
      '<filter id="rough" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">' +
      '<path d="M0,1.5 L9.5,5 L0,8.5" fill="none" stroke="currentColor" stroke-width="1.1"/></marker>' +
      '<marker id="tick" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="8" markerHeight="8" orient="auto">' +
      '<path d="M2,9 L8,1" fill="none" stroke="currentColor" stroke-width="1.1"/></marker>' +
      '<marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5">' +
      '<circle cx="5" cy="5" r="4" fill="currentColor"/></marker>' +
      '</defs>';
    document.body.prepend(svg);
  };

  /* ---------- Animación de trazado ---------- */
  var LAYERS = { c: 0, o: .35, h: 1.05, t: 1.2, x: 1.6 };

  function isNone(v) {
    return !v || v === 'none' || v === 'transparent' || /rgba\(.*,\s*0\)$/.test(v);
  }

  S.prepare = function (root) {
    if (!root || root.__prepared) return;
    root.__prepared = true;
    if (S.reduced) { root.classList.add('is-drawn'); root.style.visibility = 'visible'; return; }
    var items = [];
    var els = root.querySelectorAll('path,line,circle,ellipse,rect,polyline,polygon,text');
    // 1.ª pasada: solo lecturas. Mezclar lecturas de estilo con escrituras obligaba
    // al navegador a recalcular estilos en cada elemento (miles en los retratos).
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.closest('[data-nodraw],defs,pattern,clipPath,mask,marker')) continue;
      var layerEl = el.closest('[data-layer]');
      var layer = layerEl ? layerEl.getAttribute('data-layer') : 'o';
      if (el.tagName === 'text') {
        items.push({ el: el, kind: 'fade', layer: layer });
        continue;
      }
      var cs = getComputedStyle(el);
      var hasStroke = !isNone(cs.stroke);
      var hasFill = !isNone(cs.fill);
      var dashed = cs.strokeDasharray && cs.strokeDasharray !== 'none';
      if (hasStroke && !dashed) {
        var len = 0;
        try { len = el.getTotalLength(); } catch (e) { len = 0; }
        if (len > 0 && isFinite(len)) items.push({ el: el, kind: 'stroke', layer: layer, len: len });
      } else if (hasStroke && dashed) {
        items.push({ el: el, kind: 'fade', layer: layer });
      }
      if (hasFill) items.push({ el: el, kind: 'fill', layer: layer });
    }
    // 2.ª pasada: solo escrituras
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (it.kind === 'stroke') {
        it.el.style.strokeDasharray = it.len + ' ' + it.len;
        it.el.style.strokeDashoffset = it.len;
      } else if (it.kind === 'fill') {
        it.el.style.fillOpacity = 0;
      } else {
        it.el.style.opacity = 0;
      }
    }
    root.__items = items;
    root.style.visibility = 'visible';
  };

  S.draw = function (root, opts) {
    if (!root) return;
    opts = opts || {};
    if (!root.__prepared) S.prepare(root);
    if (root.__drawn) return;
    root.__drawn = true;
    root.classList.add('is-drawn');
    if (S.reduced || !root.__items) return;

    var speed = opts.speed || 1;
    var base = opts.delay || 0;
    var stagger = opts.stagger != null ? opts.stagger : .012;
    var counts = {};
    var maxEnd = 0;

    root.__items.forEach(function (it) {
      var n = counts[it.layer] = (counts[it.layer] || 0) + 1;
      var d = base + (LAYERS[it.layer] || 0) / speed + Math.min(n * stagger, 1.1) / speed;
      var el = it.el;
      var dur;
      if (it.kind === 'stroke') {
        dur = Math.min(2.2, .5 + it.len / 520) / speed;
        el.style.transition = 'stroke-dashoffset ' + dur + 's cubic-bezier(.65,.05,.25,1) ' + d + 's';
      } else if (it.kind === 'fill') {
        dur = .9 / speed;
        d += .5 / speed;
        el.style.transition = 'fill-opacity ' + dur + 's ease ' + d + 's' +
          (el.style.strokeDasharray ? ', stroke-dashoffset ' + Math.min(2.2, .5 + (it.len || 300) / 520) / speed + 's cubic-bezier(.65,.05,.25,1) ' + (d - .5 / speed) + 's' : '');
      } else {
        dur = .8 / speed;
        el.style.transition = 'opacity ' + dur + 's ease ' + d + 's';
      }
      maxEnd = Math.max(maxEnd, d + dur);
    });

    // Forzar reflow y lanzar
    root.getBoundingClientRect();
    requestAnimationFrame(function () {
      root.__items.forEach(function (it) {
        if (it.kind === 'stroke') it.el.style.strokeDashoffset = 0;
        else if (it.kind === 'fill') it.el.style.fillOpacity = '';
        else it.el.style.opacity = '';
      });
    });

    // Limpiar los guiones para que las formas puedan cambiar después
    setTimeout(function () {
      root.__items.forEach(function (it) {
        it.el.style.transition = '';
        if (it.kind === 'stroke') {
          it.el.style.strokeDasharray = '';
          it.el.style.strokeDashoffset = '';
        }
      });
      if (opts.done) opts.done();
    }, (maxEnd + .2) * 1000);
  };

  /* ---------- Engranaje ---------- */
  S.gearPath = function (teeth, rRoot, rTip) {
    var tau = Math.PI * 2 / teeth;
    var baseHalf = tau * .27;
    var tipHalf = tau * .15;
    var d = '';
    function p(r, a) { return S.fmt(r * Math.cos(a)) + ' ' + S.fmt(r * Math.sin(a)); }
    for (var i = 0; i < teeth; i++) {
      var a = i * tau;
      if (i === 0) d += 'M' + p(rRoot, a - baseHalf);
      d += ' L' + p(rTip, a - tipHalf);
      d += ' A' + rTip + ' ' + rTip + ' 0 0 1 ' + p(rTip, a + tipHalf);
      d += ' L' + p(rRoot, a + baseHalf);
      d += ' A' + rRoot + ' ' + rRoot + ' 0 0 1 ' + p(rRoot, a + tau - baseHalf);
    }
    return d + ' Z';
  };

  /* ---------- Texto: máquina de escribir ---------- */
  S.typewrite = function (el, opts) {
    opts = opts || {};
    var text = opts.text != null ? opts.text : (el.__fullText || el.textContent);
    el.__fullText = text;
    if (el.__typeTimer) clearTimeout(el.__typeTimer);
    if (S.reduced) { el.textContent = text; return; }
    var i = 0;
    var speed = opts.speed || 22;
    el.textContent = '';
    el.classList.add('type-caret');
    (function step() {
      i++;
      el.textContent = text.slice(0, i);
      if (i < text.length) el.__typeTimer = setTimeout(step, speed + Math.random() * speed * .6);
      else el.__typeTimer = setTimeout(function () { el.classList.remove('type-caret'); }, 900);
    })();
  };

  /* ---------- Texto: mezcla técnica (scramble) ---------- */
  var GLYPHS = 'ΑΒΓΔΕΖΗΘΛΞΠΣΦΨΩ0123456789/+-=<>';
  S.scramble = function (el, opts) {
    if (S.reduced) return;
    opts = opts || {};
    var text = el.__scrambleText || (el.__scrambleText = el.textContent);
    if (el.__scrambleRaf) cancelAnimationFrame(el.__scrambleRaf);
    var start = performance.now();
    var dur = opts.duration || 420;
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var out = '';
      for (var i = 0; i < text.length; i++) {
        var ch = text[i];
        if (ch === ' ' || i / text.length < t) out += ch;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) el.__scrambleRaf = requestAnimationFrame(frame);
      else el.textContent = text;
    }
    el.__scrambleRaf = requestAnimationFrame(frame);
  };

  /* ---------- Texto: palabras que se asientan como tinta ---------- */
  S.inkWords = function (el, text, opts) {
    opts = opts || {};
    el.textContent = '';
    var words = text.split(/(\s+)/);
    var spans = [];
    words.forEach(function (w) {
      if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(' ')); return; }
      if (!w) return;
      var s = document.createElement('span');
      s.className = 'ink-word';
      s.textContent = w;
      el.appendChild(s);
      spans.push(s);
    });
    var step = opts.step || 28;
    var delay = opts.delay || 0;
    spans.forEach(function (s, i) {
      s.style.transitionDelay = (delay + i * step) / 1000 + 's';
    });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        spans.forEach(function (s) { s.classList.add('is-in'); });
      });
    });
    return spans;
  };

  window.STOA = window.STOA || {};
  window.STOA.S = S;
})();
