/* AI solutions and R&D. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   One arc of cards that swings round on springs and never ends (a vanilla port of the "Chained Spring Arc Carousel"
   from Cue Foundations on 21st.dev: same physics, but it lives in its box, never takes over the page's scroll wheel,
   and loops). The stills are every brand's work mixed together, one from each brand in turn; the brand a still belongs
   to shows quietly at the foot, with a link to its case study.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.brands) return;
    var B = C.brands, reduce = !!api.reduce;

    // the mix: one still from each brand in turn, until every brand has run out
    var P = [], slugs = Object.keys(B).filter(function (s) { return (M[s] || []).length; });
    for (var r = 0, more = true; more; r++) {
      more = false;
      slugs.forEach(function (s) { var p = M[s][r]; if (p) { P.push({ src: p.src, cap: p.cap, b: s }); more = true; } });
    }
    var N = P.length;
    if (!N) return;

    root.innerHTML = '<div class="mx"><div class="arc" tabindex="0"><div class="arc-arch"></div>' +
      '<div class="arc-label" aria-live="polite"><span class="arc-num"></span><span class="arc-cap"></span></div>' +
      '<div class="arc-pivot"></div>' +
      '<p class="arc-brand"><span class="arc-name"></span><a class="arc-open"></a></p>' +
      '<button type="button" class="arc-btn prev" aria-label="Previous">&larr;</button><button type="button" class="arc-btn next" aria-label="Next">&rarr;</button></div></div>';

    var arc = root.querySelector('.arc'), pivot = arc.querySelector('.arc-pivot'), num = arc.querySelector('.arc-num'), cap = arc.querySelector('.arc-cap'),
      name = arc.querySelector('.arc-name'), open = arc.querySelector('.arc-open');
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
    }
    function paint() {
      for (var k in A.live) { var c = A.live[k]; c.el.style.transform = 'rotate(' + c.a.toFixed(3) + 'deg) translateY(calc(var(--R) * -1))'; }
    }
    function deal() {                                                   // the first hand: the cards rise in a stack, then fan out
      pivot.innerHTML = ''; A.live = {};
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
      if (A.vis && !A.user && !A.intro && !document.hidden) go(A.active + 1);
    }, 3200);

    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { geom(); kick(); }, 150); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          A.vis = e.isIntersecting;
          if (A.vis && !A.seen) { A.seen = true; deal(); }               // the arc rises when the section arrives
          if (A.vis) kick();
        });
      }, { threshold: .2 }).observe(arc);
    } else { A.vis = A.seen = true; deal(); }
  };
})();
