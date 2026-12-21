/* The machinery behind the magic. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   Three tabs, one per kind of work: Enterprise solutions, Creative AI, Creative operations. Each holds one big card with
   the brands that kind of work was done for, as pills (with their logos where the site has them). Pick a brand and the
   card has two sides:
     The output     what was made, on an arc of cards that swings round on springs (a vanilla port of the "Chained
                    Spring Arc Carousel" from Cue Foundations on 21st.dev: same physics, but it lives in its box, never
                    takes over the page's scroll wheel, and shows the brand's own work).
     The machinery  how it was made: the workflow as a node graph in four stages (Discover, Design, Build, Deliver),
                    with the inputs, tools, people's decisions and outputs the case study names, and the step it goes
                    back to when something fails.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.kinds || !C.brands) return;
    var K = C.kinds, B = C.brands, ST = C.stages || ['Discover', 'Design', 'Build', 'Deliver'], reduce = !!api.reduce;
    var STAGE = { discover: 0, design: 1, build: 2, deliver: 3 };

    function pill(slug) {
      var b = B[slug]; if (!b) return '';
      var logo = b.logo ? '<img src="' + ROOT + b.logo + '" alt="" class="' + (b.mark ? 'mk' : 'wm') + '">' : '';
      var name = !b.logo || b.mark ? '<span>' + esc(b.label) + '</span>' : '<span class="vh">' + esc(b.label) + '</span>';
      return '<button type="button" class="mx-pill' + (b.logo && !b.mark ? ' logo' : '') + '" data-b="' + slug + '" aria-pressed="false">' + logo + name + '</button>';
    }

    var h = '<div class="mx">';
    h += '<div class="mx-modes" role="tablist">' + K.map(function (k, i) {
      return '<button type="button" class="mx-mode" role="tab" aria-selected="false" data-m="' + i + '">' + esc(k.title) + '</button>';
    }).join('') + '</div>';
    h += '<div class="mx-card">' +
      '<div class="mx-top"><p class="mx-kline"></p><div class="mx-pills" role="group"></div></div>' +
      '<div class="mx-bar"><div class="mx-who"><b class="mx-name"></b><span class="mx-what"></span></div>' +
        '<div class="mx-views" role="group"><button type="button" class="mx-view" data-v="output" aria-pressed="true">' + esc((C.views || {}).output || 'The output') + '</button>' +
        '<button type="button" class="mx-view" data-v="machinery" aria-pressed="false">' + esc((C.views || {}).machinery || 'The machinery') + '</button></div></div>' +
      '<div class="mx-stage">' +
        '<div class="mx-out"><div class="arc"><div class="arc-arch"></div><div class="arc-label" aria-live="polite"><span class="arc-num"></span><span class="arc-cap"></span></div>' +
          '<div class="arc-pivot"></div>' +
          '<button type="button" class="arc-btn prev" aria-label="Previous">&larr;</button><button type="button" class="arc-btn next" aria-label="Next">&rarr;</button></div></div>' +
        '<div class="mx-mach" hidden><div class="mg-scroll"><div class="mg"><div class="mg-cols">' + ST.map(function (s, i) {
          return '<div class="mg-col"><p class="mg-stage"><span>' + (i < 9 ? '0' : '') + (i + 1) + '</span>' + esc(s) + '</p><div class="mg-nodes" data-s="' + i + '"></div></div>';
        }).join('') + '</div><svg class="mg-wires" aria-hidden="true"></svg></div></div>' +
        '<p class="mg-key">' + ['input', 'tool', 'human', 'output'].map(function (t) { return '<span class="k-' + t + '"><i></i>' + esc((C.key || {})[t] || t) + '</span>'; }).join('') +
          '<span class="k-loop"><i></i>' + esc((C.key || {}).loop || 'goes back a step') + '</span></p>' +
        '<p class="mg-swipe">' + esc(C.swipe || '') + '</p></div>' +
      '</div>' +
      '<p class="mx-credit"><span></span> <a class="mx-open"></a></p>' +
    '</div></div>';
    root.innerHTML = h;

    var mx = root.firstChild, $ = function (s) { return mx.querySelector(s); }, $$ = function (s) { return [].slice.call(mx.querySelectorAll(s)); };
    var modes = $$('.mx-mode'), pillsEl = $('.mx-pills'), views = $$('.mx-view'), out = $('.mx-out'), mach = $('.mx-mach');
    var mode = -1, brand = null, view = 'output', want = 'output', seen = false;   // want: the side the visitor picked (a brand with no stills only borrows The machinery)

    /* ---------- the output: the arc ---------- */
    var arc = $('.arc'), pivot = $('.arc-pivot'), num = $('.arc-num'), cap = $('.arc-cap');
    var A = { cards: [], els: [], pics: [], active: 0, intro: true, fanning: false, raf: 0, gap: 16, R: 760, auto: 0, user: false, dir: 1, vis: false };
    function geom() {
      var w = arc.offsetWidth, narrow = w < 560;
      A.gap = narrow ? 13 : 15; A.R = narrow ? 520 : 780;
      arc.style.setProperty('--R', A.R + 'px');
    }
    function arcLoad(slug) {
      var list = M[slug] || [];
      A.pics = list; A.active = Math.floor((list.length - 1) / 2);
      pivot.innerHTML = list.map(function (p, i) {
        return '<button type="button" class="arc-card" data-i="' + i + '" aria-label="' + esc(p.cap || '') + '"><span class="arc-in"><img src="' + p.src + '" alt="" decoding="async"' + (i > 3 && Math.abs(i - A.active) > 2 ? ' loading="lazy"' : '') + '></span></button>';
      }).join('');
      A.els = [].slice.call(pivot.children);
      A.cards = list.map(function () { return { a: 0, v: 0 }; });
      geom(); label();
      A.els.forEach(function (el, i) { el.style.zIndex = String(list.length - Math.abs(i - A.active)); el.classList.toggle('on', i === A.active); });
      if (reduce) { A.cards.forEach(function (c, i) { c.a = (i - A.active) * A.gap; }); A.intro = false; paint(); arc.classList.add('fanned'); return; }
      A.intro = true; A.fanning = false; arc.classList.remove('fanned', 'up'); paint();
      void arc.offsetWidth; arc.classList.add('up');                     // the cards rise into place, then fan out
      clearTimeout(A.fanT); A.fanT = setTimeout(function () { A.fanning = true; arc.classList.add('fanned'); kick(); }, 650);   // the number and caption come in as the cards open
      kick();
    }
    function label() {
      var p = A.pics[A.active] || {};
      num.textContent = A.pics.length ? (A.active < 9 ? '0' : '') + (A.active + 1) : '';
      cap.textContent = p.cap || '';
    }
    function paint() {
      A.cards.forEach(function (c, i) { var el = A.els[i]; if (el) el.style.transform = 'rotate(' + c.a.toFixed(3) + 'deg) translateY(calc(var(--R) * -1))'; });
    }
    function stepArc() {
      var cs = A.cards, n = cs.length, moving = false;
      if (!n) return false;
      if (A.intro) {
        if (A.fanning) {
          var settled = true;
          cs.forEach(function (c, i) {
            var t = (i - A.active) * A.gap; c.v += (t - c.a) * .01; c.v *= .88; c.a += c.v;
            if (Math.abs(t - c.a) > .3 || Math.abs(c.v) > .3) settled = false;
          });
          if (settled) A.intro = false;
        }
        moving = true;
      } else {
        // chained springs: the last card leads, each one before it follows the one after, a gap behind
        var L = cs[n - 1], lt = (n - 1 - A.active) * A.gap;
        L.v += (lt - L.a) * .2; L.v *= .4; L.a += L.v;
        for (var i = n - 2; i >= 0; i--) { var c = cs[i], t = cs[i + 1].a - A.gap; c.v += (t - c.a) * .2; c.v *= .4; c.a += c.v; }
        cs.forEach(function (c, i) { if (Math.abs((i - A.active) * A.gap - c.a) > .05 || Math.abs(c.v) > .05) moving = true; });
      }
      paint();
      return moving;
    }
    function kick() {
      if (A.raf || !A.vis) return;
      (function loop() { A.raf = stepArc() ? requestAnimationFrame(loop) : 0; })();
    }
    function go(i) {
      if (!A.cards.length) return;
      i = Math.max(0, Math.min(A.cards.length - 1, i));
      if (i === A.active) return;
      A.active = i;
      A.els.forEach(function (el, k) { el.style.zIndex = String(A.cards.length - Math.abs(k - i)); el.classList.toggle('on', k === i); });
      label();
      if (reduce) { A.cards.forEach(function (c, k) { c.a = (k - i) * A.gap; }); paint(); return; }
      A.intro = false; arc.classList.add('fanned'); kick();
    }
    function user() { A.user = true; clearInterval(A.auto); }
    $('.arc-btn.prev').addEventListener('click', function () { user(); go(A.active - 1); });
    $('.arc-btn.next').addEventListener('click', function () { user(); go(A.active + 1); });
    pivot.addEventListener('click', function (e) { var c = e.target.closest('.arc-card'); if (c) { user(); go(+c.dataset.i); } });
    arc.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { user(); go(A.active - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { user(); go(A.active + 1); e.preventDefault(); }
    });
    var sx = null;                                                      // a sideways swipe or drag turns the arc
    arc.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    arc.addEventListener('pointerup', function (e) { if (sx == null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) { user(); go(A.active + (d < 0 ? 1 : -1)); } });
    var wheelAt = 0;                                                    // only a sideways trackpad swipe: the page's own scroll is left alone
    arc.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 15) return;
      e.preventDefault(); var now = performance.now(); if (now - wheelAt < 380) return; wheelAt = now;
      user(); go(A.active + (e.deltaX > 0 ? 1 : -1));
    }, { passive: false });
    function autoplay() {                                              // on its own it swings one card at a time, back and forth
      clearInterval(A.auto);
      if (reduce || A.user) return;
      A.auto = setInterval(function () {
        if (!A.vis || view !== 'output') return;
        var n = A.cards.length; if (n < 2) return;
        if (A.active + A.dir > n - 1 || A.active + A.dir < 0) A.dir *= -1;
        go(A.active + A.dir);
      }, 3200);
    }

    /* ---------- the machinery: the node graph ---------- */
    var mg = $('.mg'), svg = $('.mg-wires'), cols = $$('.mg-nodes');
    var ICON = {
      input: '<path d="M4 4h9l3 3v9H4z"/><path d="M7 9h6M7 12h4"/>',
      tool: '<circle cx="10" cy="10" r="2.6"/><path d="M10 3v2.2M10 14.8V17M3 10h2.2M14.8 10H17M5 5l1.6 1.6M13.4 13.4 15 15M5 15l1.6-1.6M13.4 6.6 15 5"/>',
      human: '<circle cx="10" cy="7" r="3"/><path d="M4.5 16.5c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/>',
      step: '<path d="M4 10h10M10 6l4 4-4 4"/>',
      output: '<rect x="3.5" y="4.5" width="13" height="11" rx="1.5"/><path d="m3.5 13 4-3.5 3 2.5 2.5-2 3.5 3"/>'
    };
    function graph(slug) {
      var b = B[slug] || {}, nodes = b.nodes || [];
      cols.forEach(function (c) { c.innerHTML = ''; });
      nodes.forEach(function (n) {
        var col = cols[STAGE[n.stage] != null ? STAGE[n.stage] : 0];
        var el = document.createElement('div');
        el.className = 'mn t-' + (n.type || 'step'); el.dataset.id = n.id;
        el.innerHTML = '<p class="mn-h"><svg viewBox="0 0 20 20" aria-hidden="true">' + (ICON[n.type] || ICON.step) + '</svg>' + esc(n.title) + '</p>' +
          (n.detail ? '<p class="mn-d">' + esc(n.detail) + '</p>' : '') + '<i class="port in"></i><i class="port out"></i>';
        col.appendChild(el);
      });
      wires();
    }
    function wires() {
      if (mach.hidden || !brand) return;
      var b = B[brand] || {}, E = b.edges || [], W = mg.offsetWidth, H = mg.offsetHeight, d = '', loops = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      function box(id) {
        var el = mg.querySelector('.mn[data-id="' + id + '"]'); if (!el) return null;
        var x = 0, y = 0, n = el; while (n && n !== mg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight, col: +el.parentNode.dataset.s };
      }
      E.forEach(function (e) {
        var a = box(e[0]), z = box(e[1]); if (!a || !z) return;
        var loop = e[2] === 'loop', p;
        if (loop && a.col === z.col) {                                  // back a step inside one stage: up the left side, dashed
          var lx = a.x, ly1 = a.y + 19, ly2 = z.y + 19;
          p = 'M' + lx + ' ' + ly1 + ' C' + (lx - 16) + ' ' + ly1 + ' ' + (lx - 16) + ' ' + ly2 + ' ' + lx + ' ' + ly2;
          loops += '<path class="mw loop" d="' + p + '"/>';
        } else if (loop) {                                              // back a step: out of the bottom, round underneath, into the bottom
          var x1 = a.x + a.w * .5, y1 = a.y + a.h, x2 = z.x + z.w * .5, y2 = z.y + z.h, low = Math.max(y1, y2) + 34;
          p = 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + low + ' ' + x2 + ' ' + low + ' ' + x2 + ' ' + y2;
          loops += '<path class="mw loop" d="' + p + '"/>';
        } else if (a.col === z.col) {                                   // the same stage: straight down inside the column, so it never reads as a wire into the next stage
          if (z.y - a.y - a.h > 40) {                                   // a step skipped: a tight bracket hugging the column's right edge
            var bx = a.x + a.w, by1 = a.y + 19, by2 = z.y + 19;
            p = 'M' + bx + ' ' + by1 + ' C' + (bx + 12) + ' ' + by1 + ' ' + (bx + 12) + ' ' + by2 + ' ' + bx + ' ' + by2;
          } else { var vx = a.x + 30; p = 'M' + vx + ' ' + (a.y + a.h) + ' L' + vx + ' ' + z.y; }
          d += '<path class="mw" d="' + p + '"/>';
        } else {
          var ax = a.x + a.w, ay = a.y + 19, zx = z.x, zy = z.y + 19, k = Math.max(30, (zx - ax) * .5);      // port to port, at the node's title
          p = 'M' + ax + ' ' + ay + ' C' + (ax + k) + ' ' + ay + ' ' + (zx - k) + ' ' + zy + ' ' + zx + ' ' + zy;
          d += '<path class="mw" d="' + p + '"/>';
        }
      });
      svg.innerHTML = d + loops;
    }

    /* ---------- tabs, brands and the two sides ---------- */
    function setView(v) {
      view = v;
      views.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
      mx.classList.toggle('show-mach', v === 'machinery');
      out.hidden = v !== 'output'; mach.hidden = v !== 'machinery';
      if (v === 'machinery') wires(); else { geom(); kick(); }
    }
    function setBrand(slug) {
      if (!B[slug]) return;
      brand = slug;
      $$('.mx-pill').forEach(function (p) { p.setAttribute('aria-pressed', p.dataset.b === slug ? 'true' : 'false'); });
      var b = B[slug];
      $('.mx-name').textContent = b.label; $('.mx-what').textContent = b.kind || '';
      $('.mx-credit span').textContent = b.credit || '';
      var open = $('.mx-open'); open.href = ROOT + b.link; open.innerHTML = esc(C.open || 'Read the case study') + ' &rarr;';
      var hasOut = (M[slug] || []).length > 0;
      views[0].disabled = !hasOut;
      arcLoad(slug); graph(slug);
      setView(hasOut ? want : 'machinery');
      A.user = false; autoplay();
    }
    function setMode(m) {
      if (m === mode) return;
      mode = m;
      modes.forEach(function (b, k) { b.setAttribute('aria-selected', k === m ? 'true' : 'false'); });
      $('.mx-kline').textContent = K[m].line || '';
      pillsEl.innerHTML = K[m].brands.map(pill).join('');
      setBrand(K[m].brands[0]);
    }
    modes.forEach(function (b, k) {
      b.addEventListener('click', function () { setMode(k); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = (k + d + modes.length) % modes.length; modes[n].focus(); modes[n].click();
      });
    });
    pillsEl.addEventListener('click', function (e) { var p = e.target.closest('.mx-pill'); if (p) setBrand(p.dataset.b); });
    views.forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) { want = b.dataset.v; setView(want); } }); });

    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { geom(); kick(); wires(); }, 150); });

    A.vis = !('IntersectionObserver' in window);
    setMode(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          A.vis = e.isIntersecting;
          if (A.vis && !seen) { seen = true; arcLoad(brand); }            // the first arc rises when the section arrives
          if (A.vis) kick();
        });
      }, { threshold: .2 }).observe(arc);
    }
  };
})();
