/* AI solutions and R&D. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   Three tabs, one per kind of work: Enterprise solutions, Creative AI, Creative operations. The brands that work was
   done for are named small at the top right. Each tab has two sides:
     The output     an arc of cards that swings round on springs and never ends (a vanilla port of the "Chained Spring
                    Arc Carousel" from Cue Foundations on 21st.dev: same physics, but it lives in its box, never takes
                    over the page's scroll wheel, and loops). The stills are the tab's brands mixed, one from each in
                    turn; the brand of the card in front shows quietly at the foot, with a link to its case study.
     The machinery  how the brand in front was made, printed like a run on a white pane: a command line, a line that
                    counts what the run holds, then the workflow as a node graph in four stages (Discover, Design,
                    Build, Deliver), each step tagged [in], [tool], [human], [step] or [out], with the step it goes
                    back to when something fails and a few notes at the foot of the stages. Nothing is cut short: titles
                    wrap and every line shows in full. A brand's name at the top right picks that brand.
   The pane is one height, always: for both sides, every tab and every brand. A stage with more steps than fit carries
   them on into another column beside it, so a long workflow gets wider and never taller.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.kinds || !C.brands) return;
    var K = C.kinds, B = C.brands, ST = C.stages || ['Discover', 'Design', 'Build', 'Deliver'], reduce = !!api.reduce;
    var STAGE = { discover: 0, design: 1, build: 2, deliver: 3 };

    root.innerHTML = '<div class="mx">' +
      '<div class="mx-head"><div class="mx-modes" role="tablist">' + K.map(function (k, i) {
        return '<button type="button" class="mx-mode" role="tab" aria-selected="false" data-m="' + i + '">' + esc(k.title) + '</button>';
      }).join('') + '</div><div class="mx-logos" role="group"></div></div>' +
      '<div class="mx-pane">' +
        '<div class="mx-views" role="group"><button type="button" class="mx-view" data-v="output" aria-pressed="true">' + esc((C.views || {}).output || 'The output') + '</button>' +
          '<button type="button" class="mx-view" data-v="machinery" aria-pressed="false">' + esc((C.views || {}).machinery || 'The machinery') + '</button></div>' +
        '<div class="arc" tabindex="0"><div class="arc-arch"></div>' +
          '<div class="arc-label" aria-live="polite"><span class="arc-num"></span><span class="arc-cap"></span></div>' +
          '<div class="arc-pivot"></div>' +
          '<p class="arc-brand"><span class="arc-name"></span><a class="arc-open"></a></p>' +
          '<button type="button" class="arc-btn prev" aria-label="Previous">&larr;</button><button type="button" class="arc-btn next" aria-label="Next">&rarr;</button></div>' +
        '<div class="mx-mach" hidden><p class="mg-cmd" aria-live="polite"><span class="mg-ps">$</span><span class="mg-run"></span><i class="mg-caret"></i></p><p class="mg-log"></p><div class="mg-scroll"><div class="mg"><div class="mg-cols">' + ST.map(function (s, i) {
          return '<div class="mg-col"><p class="mg-stage"><b class="mg-name"><span>' + (i < 9 ? '0' : '') + (i + 1) + ' &#9472;&#9472;</span>' + esc(s) + '</b></p><div class="mg-nodes" data-s="' + i + '"></div></div>';
        }).join('') + '</div><svg class="mg-wires" aria-hidden="true"></svg></div></div>' +
        '<p class="mg-swipe">' + esc(C.swipe || '') + '</p></div>' +
      '</div></div>';

    var mx = root.firstChild, $ = function (s) { return mx.querySelector(s); }, $$ = function (s) { return [].slice.call(mx.querySelectorAll(s)); };
    var arc = $('.arc'), pivot = $('.arc-pivot'), num = $('.arc-num'), cap = $('.arc-cap'), name = $('.arc-name'), open = $('.arc-open'),
      modes = $$('.mx-mode'), logos = $('.mx-logos'), views = $$('.mx-view'), mach = $('.mx-mach');
    var mode = -1, view = 'output', brand = null;                       // brand: the one in front on the arc, or the one picked at the top right
    var P = [], N = 0;                                                  // the tab's mix: one still from each of its brands in turn, until every brand has run out
    function mix(list) {
      var slugs = list.filter(function (s) { return (M[s] || []).length; }), out = [];
      for (var r = 0, more = true; more; r++) {
        more = false;
        slugs.forEach(function (s) { var p = M[s][r]; if (p) { out.push({ src: p.src, cap: p.cap, b: s }); more = true; } });
      }
      return out;
    }
    var W = 4;                                                          // cards kept either side of the one in front; the rest are off the arc
    // live: the cards on the arc now, by their place in the endless row (any whole number; the still is place mod N)
    var A = { live: {}, active: 0, intro: true, fanning: false, raf: 0, gap: 15, auto: 0, user: false, vis: false, seen: false, fanT: 0 };
    function pic(j) { return P[((j % N) + N) % N]; }
    function geom() {
      var narrow = arc.offsetWidth < 560;
      A.gap = narrow ? 13 : 15;
      arc.style.setProperty('--R', (narrow ? 520 : 780) + 'px');
    }
    function add(j, a) {
      var p = pic(j), el = document.createElement('button');
      el.type = 'button'; el.className = 'arc-card'; el.dataset.j = j; el.setAttribute('aria-label', p.cap || '');
      el.innerHTML = '<span class="arc-in"><img src="' + p.src + '" alt="" decoding="async"></span>';
      pivot.appendChild(el);
      A.live[j] = { a: a, v: 0, el: el };
    }
    function order() {                                                  // the live places, lowest first
      return Object.keys(A.live).map(Number).sort(function (x, y) { return x - y; });
    }
    function sync() {                                                   // deal in the cards that have come into range, lift out the ones that have left
      var js = order(), lo = js[0], hi = js[js.length - 1], j;
      for (j = hi + 1; j <= A.active + W; j++) add(j, A.live[j - 1].a + A.gap);
      for (j = lo - 1; j >= A.active - W; j--) add(j, A.live[j + 1].a - A.gap);
      order().forEach(function (k) {
        var c = A.live[k];
        if (Math.abs(k - A.active) > W + 1) { pivot.removeChild(c.el); delete A.live[k]; return; }
        c.el.style.zIndex = String(50 - Math.abs(k - A.active)); c.el.classList.toggle('on', k === A.active);
      });
      new Image().src = pic(A.active + W + 1).src;                      // the next one in is ready before it is dealt
    }
    function label() {
      var p = pic(A.active), b = B[p.b] || {}, i = ((A.active % N) + N) % N;
      num.textContent = (i < 9 ? '0' : '') + (i + 1);
      cap.textContent = p.cap || '';
      name.textContent = b.label || '';
      open.href = ROOT + (b.link || ''); open.innerHTML = esc(C.open || 'Read the case study') + ' &rarr;';
      if (view === 'output') mark(p.b);
    }
    function paint() {
      for (var k in A.live) { var c = A.live[k]; c.el.style.transform = 'rotate(' + c.a.toFixed(3) + 'deg) translateY(calc(var(--R) * -1))'; }
    }
    function deal() {                                                   // a new hand: the cards rise in a stack, then fan out
      pivot.innerHTML = ''; A.live = {}; A.active = 0;
      for (var j = A.active - W; j <= A.active + W; j++) add(j, reduce ? (j - A.active) * A.gap : 0);
      geom(); sync(); label();
      if (reduce) { A.intro = false; paint(); arc.classList.add('up', 'fanned'); return; }
      A.intro = true; A.fanning = false; arc.classList.remove('fanned', 'up'); paint();
      void arc.offsetWidth; arc.classList.add('up');
      clearTimeout(A.fanT); A.fanT = setTimeout(function () { A.fanning = true; arc.classList.add('fanned'); kick(); }, 650);   // the number and caption come in as the cards open
      kick();
    }
    function stepArc() {
      var js = order(), n = js.length, moving = false, i, c, t;
      if (A.intro) {
        if (A.fanning) {
          var settled = true;
          js.forEach(function (k) {
            var c = A.live[k], t = (k - A.active) * A.gap; c.v += (t - c.a) * .01; c.v *= .88; c.a += c.v;
            if (Math.abs(t - c.a) > .3 || Math.abs(c.v) > .3) settled = false;
          });
          if (settled) A.intro = false;
        }
        moving = true;
      } else {
        // chained springs: the last card leads, each one before it follows the one after, a gap behind
        c = A.live[js[n - 1]]; t = (js[n - 1] - A.active) * A.gap;
        c.v += (t - c.a) * .2; c.v *= .4; c.a += c.v;
        for (i = n - 2; i >= 0; i--) { c = A.live[js[i]]; t = A.live[js[i + 1]].a - A.gap; c.v += (t - c.a) * .2; c.v *= .4; c.a += c.v; }
        js.forEach(function (k) { var c = A.live[k]; if (Math.abs((k - A.active) * A.gap - c.a) > .05 || Math.abs(c.v) > .05) moving = true; });
      }
      paint();
      return moving;
    }
    function kick() {
      if (A.raf || !A.vis) return;
      (function loop() { A.raf = stepArc() ? requestAnimationFrame(loop) : 0; })();
    }
    function go(j) {
      if (j === A.active) return;
      A.active = j; sync(); label();
      if (reduce) { for (var k in A.live) A.live[k].a = (k - j) * A.gap; paint(); return; }
      A.intro = false; arc.classList.add('fanned'); kick();
    }
    function user() { A.user = true; clearTimeout(A.auto); A.auto = setTimeout(function () { A.user = false; }, 9000); }   // it waits a while after a visitor's own turn, then carries on
    arc.querySelector('.arc-btn.prev').addEventListener('click', function () { user(); go(A.active - 1); });
    arc.querySelector('.arc-btn.next').addEventListener('click', function () { user(); go(A.active + 1); });
    pivot.addEventListener('click', function (e) { var c = e.target.closest('.arc-card'); if (c) { user(); go(+c.dataset.j); } });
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
    if (!reduce) setInterval(function () {                              // on its own it turns one card at a time, always onward, and never reaches an end
      if (A.vis && !A.user && !A.intro && !document.hidden && view === 'output' && N > 1) go(A.active + 1);
    }, 3200);

    /* ---------- the machinery: the node graph ---------- */
    var mg = $('.mg'), scr = $('.mg-scroll'), svg = $('.mg-wires'), cols = $$('.mg-nodes');
    var TAG = { input: 'in', tool: 'tool', human: 'human', step: 'step', output: 'out' };   // what each step is, as a terminal would print it
    function graph(slug) {
      var b = B[slug] || {}, nodes = b.nodes || [];
      cols.forEach(function (c) { c.innerHTML = ''; });
      nodes.forEach(function (n) {
        var col = cols[STAGE[n.stage] != null ? STAGE[n.stage] : 0];
        var el = document.createElement('div');
        el.className = 'mn t-' + (n.type || 'step'); el.dataset.id = n.id;
        el.style.setProperty('--i', col.children.length + (STAGE[n.stage] || 0) * 2);   // they print in turn, stage by stage
        el.innerHTML = '<p class="mn-h"><span class="mn-t">[' + (TAG[n.type] || TAG.step) + ']</span>' + esc(n.title) + '</p>' +
          (n.detail ? '<p class="mn-d">' + esc(n.detail) + '</p>' : '') + '<i class="port in"></i><i class="port out"></i>';
        col.appendChild(el);
      });
      (b.notes || []).forEach(function (n, i) {                         // a few notes, at the foot of the stage they are about
        var col = cols[STAGE[n.stage] || 0], el = document.createElement('p');
        el.className = 'mnote'; el.style.setProperty('--i', 9 + i);
        el.innerHTML = '<b>' + esc(C.note || 'Note') + '</b>' + esc(n.text);
        col.appendChild(el);
      });
      var E = b.edges || [], L = C.count || {}, loops = E.filter(function (e) { return e[2] === 'loop'; }).length;
      function of(t) { return nodes.filter(function (n) { return n.type === t; }).length; }
      $('.mg-log').innerHTML = [[nodes.length, L.steps], [E.length, L.wires], [of('tool'), L.tools], [of('human'), L.people], [loops, L.loops, 'k-loop']].map(function (c) {
        return c[0] && c[1] ? '<span' + (c[2] ? ' class="' + c[2] + '"' : '') + '>' + c[0] + ' ' + esc(c[1][c[0] === 1 ? 0 : 1]) + '</span>' : '';   // what the run holds; nothing that is not there
      }).join(' ');
      scr.scrollLeft = 0;
      fit();
    }
    // the pane never changes height: each stage is packed into as many columns as its steps need at that height
    function fit() {
      if (mach.hidden || !brand) return;
      var narrow = mx.offsetWidth < 560, items = cols.map(function (c) { return [].slice.call(c.querySelectorAll('.mn, .mnote')); });
      var room = scr.clientHeight - cols[0].offsetTop - 26, wide = scr.clientWidth - 10, n = ST.length, was = 0, pass, gap, w;   // 26: room below for a wire that goes back
      for (pass = 0; pass < 5 && n !== was; pass++) {                   // more columns make each one narrower, and its text taller, so go again until it settles
        was = n; gap = narrow ? 30 : n > ST.length ? 32 : 46;
        w = narrow ? Math.min(270, Math.round(wide * .8)) : Math.max(190, Math.floor((wide - gap * (n - 1)) / n));
        mg.style.setProperty('--w', w + 'px'); mg.style.setProperty('--g', gap + 'px');
        n = 0;
        cols.forEach(function (c, s) {
          var sub = null, used = 0;
          c.innerHTML = '';
          items[s].forEach(function (el) {
            if (!sub) { sub = document.createElement('div'); sub.className = 'mg-sub'; sub.dataset.k = n++; c.appendChild(sub); }
            sub.appendChild(el); used = el.offsetTop + el.offsetHeight - sub.offsetTop;
            if (used > room && sub.children.length > 1) {
              sub = document.createElement('div'); sub.className = 'mg-sub'; sub.dataset.k = n++; c.appendChild(sub); sub.appendChild(el);
            }
          });
          if (!sub) n++;
        });
      }
      wires();
    }
    function wires() {
      if (mach.hidden || !brand) return;
      var b = B[brand] || {}, E = b.edges || [], W = mg.offsetWidth, H = mg.offsetHeight, d = '', loops = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      function box(id) {
        var el = mg.querySelector('.mn[data-id="' + id + '"]'); if (!el) return null;
        var x = 0, y = 0, n = el; while (n && n !== mg) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
        return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight, p: y + el.querySelector('.port').offsetTop, col: +el.parentNode.dataset.k };   // the column it stands in, counted across the whole run
      }
      E.forEach(function (e) {
        var a = box(e[0]), z = box(e[1]); if (!a || !z) return;
        var loop = e[2] === 'loop', p;
        if (loop && a.col === z.col) {                                  // back a step inside one column: up the left side, dashed
          var lx = a.x, ly1 = a.p, ly2 = z.p;
          p = 'M' + lx + ' ' + ly1 + ' C' + (lx - 16) + ' ' + ly1 + ' ' + (lx - 16) + ' ' + ly2 + ' ' + lx + ' ' + ly2;
          loops += '<path class="mw loop" d="' + p + '"/>';
        } else if (loop) {                                              // back a step: out of the bottom, round underneath, into the bottom
          var x1 = a.x + a.w * .5, y1 = a.y + a.h, x2 = z.x + z.w * .5, y2 = z.y + z.h, low = Math.max(y1, y2) + 24;
          p = 'M' + x1 + ' ' + y1 + ' C' + x1 + ' ' + low + ' ' + x2 + ' ' + low + ' ' + x2 + ' ' + y2;
          loops += '<path class="mw loop" d="' + p + '"/>';
        } else if (a.col === z.col) {                                   // the same column: straight down inside it, so it never reads as a wire into the next stage
          if (z.y - a.y - a.h > 40) {                                   // a step skipped: a tight bracket hugging the column's right edge
            var bx = a.x + a.w, by1 = a.p, by2 = z.p;
            p = 'M' + bx + ' ' + by1 + ' C' + (bx + 12) + ' ' + by1 + ' ' + (bx + 12) + ' ' + by2 + ' ' + bx + ' ' + by2;
          } else { var vx = a.x + 30; p = 'M' + vx + ' ' + (a.y + a.h) + ' L' + vx + ' ' + z.y; }
          d += '<path class="mw" pathLength="1" style="--i:' + (a.col * 2 + 3) + '" d="' + p + '"/>';
        } else if (z.col < a.col) {                                     // the step it feeds stands in the column before: out of its left side, into that one's right
          var bk = Math.max(14, (a.x - z.x - z.w) * .5);
          p = 'M' + a.x + ' ' + a.p + ' C' + (a.x - bk) + ' ' + a.p + ' ' + (z.x + z.w + bk) + ' ' + z.p + ' ' + (z.x + z.w) + ' ' + z.p;
          d += '<path class="mw" pathLength="1" style="--i:' + (a.col * 2 + 3) + '" d="' + p + '"/>';
        } else {
          var ax = a.x + a.w, ay = a.p, zx = z.x, zy = z.p, k = Math.max(30, (zx - ax) * .5);      // port to port, at the node's title
          p = 'M' + ax + ' ' + ay + ' C' + (ax + k) + ' ' + ay + ' ' + (zx - k) + ' ' + zy + ' ' + zx + ' ' + zy;
          d += '<path class="mw" pathLength="1" style="--i:' + (a.col * 2 + 3) + '" d="' + p + '"/>';
        }
      });
      svg.innerHTML = d + loops;
    }

    /* ---------- tabs, brands and the two sides ---------- */
    function logo(slug, i) {
      var b = B[slug]; if (!b) return '';
      var img = b.logo ? '<img src="' + ROOT + b.logo + '" alt="" class="' + (b.mark ? 'mk' : 'wm') + '">' : '';
      var text = !b.logo || b.mark ? '<span>' + esc(b.label) + '</span>' : '<span class="vh">' + esc(b.label) + '</span>';
      return '<button type="button" class="mx-logo" data-b="' + slug + '" style="--i:' + i + '" aria-pressed="false">' + img + text + '</button>';
    }
    function mark(slug) {                                               // the brand in front, or picked: its name stands out at the top right
      brand = slug;
      $$('.mx-logo').forEach(function (l) { l.setAttribute('aria-pressed', l.dataset.b === slug ? 'true' : 'false'); });
    }
    var typeT = 0;
    function workflow(slug) {
      var b = B[slug] || {};
      mark(slug);
      var line = ' ' + (C.run || 'run workflow') + ' --brand "' + (b.label || slug) + '"', run = $('.mg-run'), n = 0;
      clearInterval(typeT);
      if (reduce) run.textContent = line;
      else { run.textContent = ''; typeT = setInterval(function () { run.textContent = line.slice(0, ++n); if (n >= line.length) clearInterval(typeT); }, 22); }   // the command types itself, then the steps print
      mach.classList.remove('run'); void mach.offsetWidth; mach.classList.add('run');
      graph(slug);
    }
    function setView(v) {
      view = v;
      views.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v ? 'true' : 'false'); });
      mx.classList.toggle('show-mach', v === 'machinery');
      arc.hidden = v !== 'output'; mach.hidden = v !== 'machinery';
      if (v === 'machinery') workflow(brand);
      else {                                                            // back on the arc: turn to the brand that was being read, if it has stills
        var j = A.active, k;
        if (N && pic(j).b !== brand) for (k = 1; k <= N; k++) if (pic(j + k).b === brand) { j += k; break; }
        geom(); if (j !== A.active) go(j); else if (N) mark(pic(j).b); kick();
      }
    }
    function pick(slug) {                                               // a name at the top right: the arc turns to that brand's next still, or its workflow opens
      if (!B[slug]) return;
      user();
      if (view === 'machinery' || !(M[slug] || []).length) { brand = slug; if (view === 'machinery') workflow(slug); else setView('machinery'); return; }
      for (var k = 1; k <= N; k++) if (pic(A.active + k).b === slug) { go(A.active + k); break; }
    }
    function setMode(m) {
      if (m === mode) return;
      mode = m;
      modes.forEach(function (b, k) { b.setAttribute('aria-selected', k === m ? 'true' : 'false'); });
      logos.innerHTML = K[m].brands.map(logo).join('');
      P = mix(K[m].brands); N = P.length;
      views[0].disabled = !N;
      brand = N ? P[0].b : K[m].brands[0];
      if (N && A.seen) deal(); else if (!N) pivot.innerHTML = '';
      if (view === 'machinery' || !N) setView('machinery'); else mark(brand);
    }
    modes.forEach(function (b, k) {
      b.addEventListener('click', function () { setMode(k); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = (k + d + modes.length) % modes.length; modes[n].focus(); modes[n].click();
      });
    });
    logos.addEventListener('click', function (e) { var l = e.target.closest('.mx-logo'); if (l) pick(l.dataset.b); });
    views.forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) setView(b.dataset.v); }); });

    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { geom(); kick(); fit(); }, 150); });

    setMode(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          A.vis = e.isIntersecting;
          if (A.vis && !A.seen) { A.seen = true; if (N) deal(); }        // the arc rises when the section arrives
          if (A.vis) kick();
        });
      }, { threshold: .2 }).observe(mx.querySelector('.mx-pane'));
    } else { A.vis = A.seen = true; if (N) deal(); }
  };
})();
