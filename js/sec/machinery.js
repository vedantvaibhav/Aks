/* AI solutions and R&D. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   One block, no tabs: a large picture cut by a line you can drag. Left of the line is what the job started with (a studio
   photo, a green screen, a storyboard, a Blender file); right of it is what it became. When the section arrives the source
   shows whole, then the line crosses to the middle once. The small pictures underneath change the project.

   The block is one height for every project: the pictures share one frame, and all the captions share one cell. On phones
   each project has its own square crop. Everything comes from content.js (machinery) and media.js (machinery). */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '', reduce = !!api.reduce;
    if (!C || !C.jobs) return;
    var J = C.jobs.filter(function (j) { return M[j.id]; });
    if (!J.length) return;

    function pic(p, cls, alt) {
      return '<picture class="' + cls + '"><source media="(max-width: 640px)" srcset="' + p.m + '"><img src="' + p.src + '" alt="' + esc(alt) + '" loading="lazy" decoding="async" draggable="false"></picture>';
    }
    root.innerHTML = '<div class="sf">' +
      '<div class="sf-pane">' + J.map(function (j) {
        var p = M[j.id];
        return '<div class="sf-shot">' + pic(p.made, 'sf-made', j.brand + ', ' + j.made) + pic(p.source, 'sf-source', j.brand + ', ' + j.source) +
          '<span class="sf-tag is-source">' + esc(j.source) + '</span><span class="sf-tag is-made">' + esc(j.made) + '</span></div>';
      }).join('') +
        '<div class="sf-line"><button type="button" class="sf-grip" role="slider" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(C.drag) + '">' +
          '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/></svg></button></div></div>' +
      '<div class="sf-foot"><div class="sf-caps" aria-live="polite">' + J.map(function (j) {
        return '<p class="sf-cap"><b>' + esc(j.brand) + '</b><span>' + esc(j.line) + '</span><a class="sf-open" href="' + ROOT + j.link + '">' + esc(C.open) + ' &rarr;</a></p>';
      }).join('') + '</div>' +
      '<div class="sf-picks" role="group">' + J.map(function (j, i) {
        return '<button type="button" class="sf-pick" data-i="' + i + '" aria-pressed="false" aria-label="' + esc(j.brand) + '"><img src="' + M[j.id].thumb + '" alt="" width="280" height="200" loading="lazy" decoding="async"></button>';
      }).join('') + '</div></div></div>';

    var pane = root.querySelector('.sf-pane'), grip = root.querySelector('.sf-grip'), line = root.querySelector('.sf-line');
    function all(s) { return [].slice.call(root.querySelectorAll(s)); }
    var shots = all('.sf-shot'), caps = all('.sf-cap'), picks = all('.sf-pick');
    var at = -1, cut = 100, raf = 0, wait = 0, REST = 50;

    function set(c) {                                                   // where the line stands: how much of the source shows, in %
      cut = Math.max(0, Math.min(100, c));
      var s = shots[at];
      s.style.setProperty('--cut', cut + '%'); line.style.left = cut + '%';
      s.classList.toggle('no-source', cut < 22); s.classList.toggle('no-made', cut > 78);   // a label leaves before the line reaches it
      grip.setAttribute('aria-valuenow', Math.round(cut));
    }
    function halt() { cancelAnimationFrame(raf); clearTimeout(wait); }
    function glide(to, ms) {
      halt();
      if (reduce) { set(to); return; }
      var from = cut, t0 = 0;
      raf = requestAnimationFrame(function step(t) {
        t0 = t0 || t; var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        set(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      });
    }
    function ready(s, done) {                                           // both pictures are in before the line moves
      var left = 0;
      [].forEach.call(s.querySelectorAll('img'), function (m) {
        if (m.complete) return;
        left++; function one() { m.removeEventListener('load', one); m.removeEventListener('error', one); if (!--left) done(); }
        m.addEventListener('load', one); m.addEventListener('error', one);
      });
      if (!left) done();
    }
    function show(i, play) {
      halt(); at = i;
      shots.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      caps.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      picks.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      set(reduce ? REST : 100);
      if (play && !reduce) ready(shots[i], function () { if (at === i) { clearTimeout(wait); wait = setTimeout(function () { glide(REST, 1500); }, 700); } });   // the source first, whole; then what it became
    }

    picks.forEach(function (b, i) { b.addEventListener('click', function () { if (i !== at) show(i, true); }); });

    /* drag anywhere on the picture, or tap to send the line there; an up or down swipe still scrolls the page */
    var hold = null;
    function where(e) { var r = pane.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    pane.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      hold = { id: e.pointerId, x: e.clientX, off: Math.abs(e.clientX - grip.getBoundingClientRect().left - 26) < 30 ? cut - where(e) : 0, moved: false };
    });
    pane.addEventListener('pointermove', function (e) {
      if (!hold || e.pointerId !== hold.id) return;
      if (!hold.moved) { if (Math.abs(e.clientX - hold.x) < 5) return; hold.moved = true; halt(); pane.setPointerCapture(e.pointerId); pane.classList.add('drag'); }
      set(where(e) + hold.off);
    });
    function drop(e) {
      if (!hold || e.pointerId !== hold.id) return;
      if (!hold.moved && e.type === 'pointerup' && !e.target.closest('.sf-grip')) glide(where(e), 450);
      hold = null; pane.classList.remove('drag');
    }
    pane.addEventListener('pointerup', drop); pane.addEventListener('pointercancel', drop);
    grip.addEventListener('keydown', function (e) {
      var to = { ArrowLeft: cut - 5, ArrowDown: cut - 5, ArrowRight: cut + 5, ArrowUp: cut + 5, Home: 0, End: 100 }[e.key];
      if (to == null) return;
      e.preventDefault(); halt(); set(to);
    });

    show(0, false);
    if (reduce) return;
    if (!('IntersectionObserver' in window)) { show(0, true); return; }
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      if (at === 0 && cut === 100) show(0, true);
    }, { threshold: .45 });
    io.observe(pane);
  };
})();
