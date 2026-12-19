/* The education section: three books, one per degree, laid out as a set (oldest first). The row is quiet: a book only
   lifts a little under the pointer. Click one (or tap it, or press Enter on it) and it comes off the row to the middle
   of the screen, grows, and opens: the cover swings over on its spine, the endpaper follows, and the first page shows
   what that degree left him with. Click anywhere else, press Escape or scroll on, and it shuts and goes back.
   Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  AKS.sections.education = function (root, api) {
    var C = api.C, M = api.M, esc = api.esc, clamp = api.clamp;
    var KIND = { 'Prayag Sangeet Samiti': 'music', 'Thapar Institute': 'eng', 'IIM Ahmedabad': 'mgmt' }, SPARE = ['music', 'eng', 'mgmt'];
    var items = (C.education.items || []).slice();      // as content.js lists them: IIM Ahmedabad, then Thapar, then Prayag Sangeet Samiti
    var who = (C.person && C.person.short) || '';
    // pen lines from the earlier book (on the right) to the later one: a loop, then a wave, each ending in its arrowhead
    var LINKS = [
      '<path class="ed-pen" pathLength="1" d="M204 58C170 84 132 86 112 66C98 50 108 30 124 34C140 38 138 62 118 72C84 88 44 78 10 52"/><path class="ed-pen ed-tip" pathLength="1" d="M16.2 65.6L10 52L24.8 54.5"/>',
      '<path class="ed-pen" pathLength="1" d="M204 44C168 70 128 74 104 58C80 42 46 44 10 62"/><path class="ed-pen ed-tip" pathLength="1" d="M25 62.4L10 62L18.7 49.8"/>'
    ];
    var data = items.map(function (e, i) {
      var parts = String(e.detail || '').split(' · ');
      return { place: e.place, logo: e.logo || '', full: e.full || e.place, cred: e.credential || parts[0] || '', notes: e.notes || [], course: parts[0] || '', gave: parts[1] || '', years: String(e.years || '').replace(/\s*[–—-]\s*/, ' to '),
        book: e.book, kind: KIND[e.place] || SPARE[i % SPARE.length], art: (M.sleeves || {})[e.place] };
    });
    // the front board: the publisher's line, the title, the picture
    function front(d, now) {
      return '<span class="ed-front">' +
        '<span class="ed-band"><span class="ed-pub"><span>' + esc(d.place) + '</span><span>' + esc(d.years) + '</span></span><span class="ed-title">' + esc(d.course) + '</span></span>' +
        '<span class="ed-art">' + (d.art ? '<img src="' + api.ROOT + d.art + '" alt="" ' + (now ? 'decoding="sync"' : 'loading="lazy" decoding="async"') + ' draggable="false">' : '') + '</span>' +
        (now ? '<span class="ed-dk"></span>' : '') + '</span>';
    }

    root.classList.add('ed');
    if (api.reduce) root.classList.add('ed-still');

    root.innerHTML = '<ul class="ed-row">' + data.map(function (d, i) {
      return (i ? '<li class="ed-link ed-link-' + i + '" aria-hidden="true"><svg viewBox="0 0 212 110" fill="none">' + LINKS[(i - 1) % LINKS.length] + '</svg></li>' : '') +
        '<li class="ed-item ed-' + d.kind + '" style="--ed-i:' + i + '">' +
          '<div class="ed-stage"><button type="button" class="ed-book" aria-haspopup="dialog" aria-label="' + esc(d.course + ', ' + d.place + ', ' + d.years + '. Open the book') + '">' +
            '<span class="ed-back"></span><span class="ed-pages"></span><span class="ed-ribbon"></span>' +
            '<span class="ed-cover" aria-hidden="true">' + front(d) + '</span>' +
          '</button><span class="ed-hint" aria-hidden="true">click me<svg viewBox="0 0 34 30"><path d="M30 3C22 5 12 10 8 24"/><path d="M2 16L8 25L15 18"/></svg></span></div>' +
          '<div class="ed-cap">' + (d.logo ? '<img class="ed-logo" src="' + api.ROOT + d.logo + '" alt="">' : '<span class="ed-logo"></span>') + '<p class="ed-yr">' + esc(d.years) + '</p><h3 class="ed-place"><span class="ed-full">' + esc(d.full) + '</span><span class="ed-short">' + esc(d.place) + '</span></h3><p class="ed-course">' + esc(d.cred) + '</p>' +
            (d.notes.length ? '<ul class="ed-notes">' + d.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') +
            (d.gave ? '<p class="ed-gave">' + esc(d.gave) + '<svg viewBox="0 0 200 8" preserveAspectRatio="none" fill="none" aria-hidden="true"><path class="ed-pen" pathLength="1" d="M2 5c32-3 64-4 98-3 34 1 66 1 98-1"/></svg></p>' : '') + '</div>' +
        '</li>';
    }).join('') + '</ul>';

    var row = root.firstChild, lis = api.$$('.ed-item', root);
    var slots = lis.map(function (li) { return li.querySelector('.ed-stage'); });
    var books = lis.map(function (li) { return li.querySelector('.ed-book'); });

    /* ---------- the book that is out ---------- */
    var N = 1;                                     // a leaf is one flat sheet: strips hinged to one another could bend, but their joins showed as lines on the paper
    var DEPTH = 9;                                 // the eye sits this many book widths above the spine: far enough that a rising page barely grows
    var BEND = 4;                                  // how far each strip trails the one before it (degrees), where a leaf has more than one
    function bez(x1, y1, x2, y2) {                 // a cubic-bezier timing function, as in CSS
      var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
      return function (t) {
        if (t <= 0) return 0; if (t >= 1) return 1;
        var u = t, i, x, dx;
        for (i = 0; i < 8; i++) { x = ((ax * u + bx) * u + cx) * u - t; if (Math.abs(x) < 1e-5) break; dx = (3 * ax * u + 2 * bx) * u + cx; if (Math.abs(dx) < 1e-6) break; u -= x / dx; }
        return ((ay * u + by) * u + cy) * u;
      };
    }
    var EASE = bez(.16, 1, .3, 1);                 // var(--ease): the flight
    var SWING = bez(.4, 0, .16, 1);                // the same landing with a soft start, for things that turn on a hinge
    function rad(a) { return a * Math.PI / 180; }

    var live = null, raf = 0, lastW = innerWidth;

    function leafHTML(id, recto, verso) {
      for (var h = '', i = N - 1; i >= 0; i--) h = '<span class="ed-seg' + (i === N - 1 ? ' ed-tip' : '') + '" style="--i:' + i + '">' +
        '<span class="ed-face ed-rf"><span class="ed-slice">' + recto + '</span><span class="ed-dk"></span></span>' +
        '<span class="ed-face ed-vf"><span class="ed-slice">' + verso + '</span><span class="ed-dk"></span></span>' + h + '</span>';
      return '<span class="ed-leaf ed-leaf-' + id + '" aria-hidden="true" style="--n:' + N + ';--ed-eye:' + DEPTH + '">' + h + '</span>';
    }
    function leafParts(el) {
      var segs = api.$$('.ed-seg', el);
      return { segs: segs, rf: segs.map(function (s) { return s.children[0].lastChild; }), vf: segs.map(function (s) { return s.children[1].lastChild; }), was: [], shade: [] };
    }
    // lay a leaf out: A[i] is how far strip i has turned (0 flat on the right, 180 flat on the left); under is how dark the
    // thing above leaves its face
    function setLeaf(L, A, under) {
      var i, s = [], a, b, v;
      for (i = 0; i < N; i++) {
        v = Math.round((A[i] - (i ? A[i - 1] : 0)) * 100) / 100;
        if (L.was[i] !== v) { L.was[i] = v; L.segs[i].style.transform = 'rotateY(' + (-v) + 'deg)'; }
        s[i] = A[i] < 90 ? under + .1 * Math.sin(rad(A[i])) : .36 * Math.pow((180 - A[i]) / 90, 1.3);
      }
      for (i = 0; i < N; i++) {                    // shade each strip from the one before to the one after, so the bend reads as a curve
        a = Math.round((i ? (s[i - 1] + s[i]) / 2 : s[i]) * 1000) / 1000; b = Math.round((i < N - 1 ? (s[i] + s[i + 1]) / 2 : s[i]) * 1000) / 1000;
        v = (A[i] < 90 ? 'r' : 'v') + a + '_' + b;
        if (L.shade[i] === v) continue; L.shade[i] = v;
        (A[i] < 90 ? L.rf : L.vf)[i].style.background = 'linear-gradient(' + (A[i] < 90 ? 90 : 270) + 'deg, rgba(0,0,0,' + a + '), rgba(0,0,0,' + b + '))';
      }
    }

    function go(name, to, delay, dur, ease) { var t = live.T[name]; t.a = t.v; t.b = to; t.t0 = performance.now() + delay; t.d = dur; t.e = ease || EASE; }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now) {
      raf = 0;
      if (!live) return;
      var busy = false, key, t, q;
      for (key in live.T) { t = live.T[key]; q = t.d > 0 ? clamp((now - t.t0) / t.d, 0, 1) : 1; t.v = t.a + (t.b - t.a) * t.e(q); t.q = q; if (q < 1) busy = true; }
      draw();
      if (!live.closing && !live.landed && live.T.c.q >= 1) {      // the cover has come to rest
        live.landed = true; live.veil.classList.add('is-landed'); api.landed(books[live.k]);
      }
      if (busy) raf = requestAnimationFrame(tick);
      else if (live.closing) teardown();
      else live.veil.classList.add('is-rest');                     // everything lies flat: the moving leaves hand over to still ones
    }

    function draw() {
      var S = live, T = S.T, f = T.f.v, c = T.c.v, C = 180 * c, i, A = [];
      // where the book belongs in the row, read each frame so it finds its place even while the page moves under it
      var sr = slots[S.k].getBoundingClientRect(), k = S.closing ? 0 : 1;
      var x = (sr.left + sr.width / 2 + S.off.x * k - S.cx) * (1 - f) + S.mid * f * (1 - T.s.v);
      var y = (sr.top + sr.height / 2 + S.off.y * k - S.cy) * (1 - f);
      S.fly.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) rotate(' + ((S.r0 + S.off.r * k) * (1 - f)).toFixed(3) + 'deg) scale(' + (S.s0 + (1 - S.s0) * f).toFixed(4) + ')';
      S.dim.style.opacity = f.toFixed(3);
      S.loft.style.opacity = (4 * f * (1 - f) * (1 - c)).toFixed(3);
      // the cover, the light on its two faces, and the shadow it throws beside the book once it is over the spine
      S.cover.style.transform = 'perspective(' + S.P + 'px) rotateY(' + (-C).toFixed(2) + 'deg)';
      if (S.over !== (C > 90)) { S.over = C > 90; S.cover.style.zIndex = S.over ? 2 : 8; }
      S.dkFront.style.opacity = (C < 90 ? .3 * Math.sin(rad(C)) : 0).toFixed(3);
      S.dkInside.style.opacity = (C > 90 ? .42 * Math.pow((180 - C) / 90, 1.4) : 0).toFixed(3);
      S.cast.style.transform = 'scaleX(' + (C > 90 ? .06 + .98 * -Math.cos(rad(C)) : .06).toFixed(3) + ')';
      S.cast.style.opacity = (C > 90 ? .62 * Math.pow(Math.sin(rad(C)), .7) : 0).toFixed(3);
      S.bed.style.opacity = clamp((C - 125) / 55, 0, 1).toFixed(3);
      // the endpaper turns after the cover and never passes it; each strip trails the one nearer the spine
      var th = 180 * T.l.v, bend = BEND * Math.sin(Math.PI * T.l.v) * (S.closing ? -1 : 1), top = Math.max(0, Math.min(180, C - 5));
      for (i = 0; i < N; i++) A[i] = clamp(th - bend * i, 0, top);
      setLeaf(S.la, A, .26 * clamp(1 - C / 100, 0, 1));
    }

    // Cue, if it is sitting by this section's title, glances at the middle of the screen where the book has gone
    function glance() {
      var Cue = api.Cue, sec = root.closest('section'), seat = sec && sec.querySelector('.seat');
      try {
        if (!Cue || !Cue.gaze || !seat || (Cue.at && Cue.at() !== seat)) return;
        var a = (seat.querySelector('.seat-slot') || seat).getBoundingClientRect();
        var dx = innerWidth / 2 - (a.left + a.width / 2), dy = innerHeight / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 1100);
      } catch (err) {}
    }

    function open(k) {
      if (live) return;
      var d = data[k], li = lis[k], book = books[k];
      var vw = document.documentElement.clientWidth, vh = innerHeight;
      var sr = slots[k].getBoundingClientRect(), br = book.getBoundingClientRect(), w0 = sr.width;
      if (!w0) return;
      // the size it grows to: both pages, always, so the whole open book is in sight; on a phone that is a small book
      // that fills the width of the screen
      var both = (vw - (vw <= 640 ? 20 : 48)) / 2.056, room = (vh - 130) / 1.428;
      var W = Math.max(120, Math.round(Math.min(Math.max(w0 * 1.75, 250), both, room)));
      var left = Math.round(vw / 2), topY = Math.round((vh - W * 1.428) / 2);
      // how it is lying right now (it may be lifted under the pointer)
      var m = /matrix(?:3d)?\(([^)]+)\)/.exec(getComputedStyle(book).transform), mv = m ? m[1].split(',') : null;
      var r0 = parseFloat(getComputedStyle(li).getPropertyValue('--ed-r')) || 0, rNow = mv ? Math.atan2(+mv[1], +mv[0]) * 180 / Math.PI : r0;
      var s0 = w0 / W;

      var sheet = '<span class="ed-sheet"><span class="ed-gist"><span>' + esc(d.gave).replace(/ (&amp;) /g, ' $1 ') + '</span><svg viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" aria-hidden="true"><path class="ed-pen" pathLength="1" d="M3 9c30-5 62-6 96-4 34 2 66 1 98-3"/></svg></span>' +
        '<span class="ed-fine"><span>' + esc(d.course) + '</span><span>' + esc(d.place + ', ' + d.years) + '</span></span></span>';
      var pages = d.book && d.book.pages.map(function (photos, index) {
        return '<span class="ed-sheet ed-photo-page ed-collage-' + (index % 4) + (photos.length === 1 ? ' ed-photo-single' : '') + '">' + photos.map(function (photo) {
          return '<span class="ed-photo-print"><img src="' + esc(api.ROOT + photo[0]) + '" alt="' + esc(photo[1]) + '"></span>';
        }).join('') + '</span>';
      });
      var step = 2, spread = 0;
      var signed = '<span class="ed-end ed-end-v"><span class="ed-sign">' + esc((who ? who + ', ' : '') + d.years) + '</span></span>';
      if (pages) {
        if (pages.length % 2) pages.push('<span class="ed-sheet ed-photo-page"></span>');      // an odd number of pages: the last right-hand page is plain paper
        sheet = pages[step - 1];
        signed = pages[0];
      }
      var bx = left + W * 1.028 + 16, by = topY - 4;                                     // the way out: beside the top of the page, or above it where there is no room
      if (bx + 40 > vw - 12) { bx = left + W * 1.028 - 40; by = topY - 54; }

      var veil = document.createElement('div');
      veil.className = 'ed-veil ed-' + d.kind + (api.reduce ? ' ed-calm' : '');
      veil.setAttribute('role', 'dialog'); veil.setAttribute('aria-modal', 'true');
      veil.setAttribute('aria-label', d.course + ', ' + d.place + ', ' + d.years);
      veil.innerHTML = '<div class="ed-dim"></div>' +
        '<div class="ed-fly" style="left:' + left + 'px;top:' + topY + 'px;--ed-w:' + W + 'px;--ed-px:' + (1 / s0).toFixed(3) + 'px">' +
          '<span class="ed-loft"></span>' +
          '<div class="ed-tome">' +
            '<span class="ed-cast"></span><span class="ed-bed"></span><span class="ed-back"></span><span class="ed-pages"></span><span class="ed-ribbon"></span>' +
            '<span class="ed-page">' + sheet + '</span>' +
            leafHTML('a', '<span class="ed-end"></span>', signed) +
            '<span class="ed-verso">' + signed + '</span>' +
            '<span class="ed-cover" aria-hidden="true">' + front(d, true) + '<span class="ed-inside"><span class="ed-dk"></span></span></span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="ed-x" aria-label="Close the book" style="left:' + Math.round(bx) + 'px;top:' + Math.round(Math.max(10, by)) + 'px"><svg viewBox="0 0 15 15" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l8 8M11.5 3.5l-8 8"/></svg></button>';

      if (pages) {
        veil.insertAdjacentHTML('beforeend', '<nav class="ed-turn" aria-label="Photo pages">' +
          '<button type="button" data-ed-turn="-1" aria-label="Previous page" disabled>‹</button>' +
          '<button type="button" data-ed-turn="1" aria-label="Next page">›</button></nav>');
        var prev = veil.querySelector('[data-ed-turn="-1"]'), next = veil.querySelector('[data-ed-turn="1"]');
        function turn(direction) {
          if (!veil.classList.contains('is-rest')) return;
          var to = spread + direction * step;
          if (to < 0 || to >= pages.length) return;
          spread = to;
          veil.querySelector('.ed-page').innerHTML = pages[spread + step - 1];
          veil.querySelector('.ed-verso').innerHTML = pages[spread];
          // the leaf that turns when the book shuts carries the page that is showing, so nothing changes under it
          veil.querySelectorAll('.ed-leaf-a .ed-vf > .ed-slice').forEach(function (slice) { slice.innerHTML = pages[spread]; });
          if (!api.reduce && veil.animate) veil.querySelectorAll('.ed-page .ed-photo-page, .ed-verso .ed-photo-page').forEach(function (page) {
            page.animate([{ opacity: .3, transform: 'translateX(' + (direction * 9) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 190, easing: 'ease-out' });
          });
          prev.disabled = spread === 0;
          next.disabled = spread + step >= pages.length;
          if (document.activeElement === prev && prev.disabled) next.focus();
          else if (document.activeElement === next && next.disabled) prev.focus();
        }
        prev.addEventListener('click', function () { turn(-1); });
        next.addEventListener('click', function () { turn(1); });
        veil.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turn(e.key === 'ArrowLeft' ? -1 : 1); }
        });
      }

      var tw = function (v) { return { v: v, a: v, b: v, t0: 0, d: 0, q: 1, e: EASE }; }, at = api.reduce ? 1 : 0;
      live = {
        k: k, veil: veil, closing: false, landed: false, at: performance.now(), y0: scrollY, wheel: 0, wheelAt: 0, tx: 0, ty: 0,
        fly: veil.querySelector('.ed-fly'), dim: veil.firstChild, loft: veil.querySelector('.ed-loft'), cast: veil.querySelector('.ed-cast'), bed: veil.querySelector('.ed-bed'),
        cover: veil.querySelector('.ed-cover'), dkFront: veil.querySelector('.ed-front > .ed-dk'), dkInside: veil.querySelector('.ed-inside > .ed-dk'),
        la: leafParts(veil.querySelector('.ed-leaf-a')), x: veil.querySelector('.ed-x'),
        P: Math.round(W * DEPTH), s0: s0, r0: r0, over: null,
        cx: left + W / 2, cy: topY + W * .7,                                                // the middle of the shut book once the spread has come to rest
        mid: -W / 2,                                  // ... and how far from there it sits while still shut, in the middle of the screen
        off: { x: br.left + br.width / 2 - (sr.left + sr.width / 2), y: br.top + br.height / 2 - (sr.top + sr.height / 2), r: rNow - r0 },
        T: { f: tw(at), s: tw(at), c: tw(at), l: tw(at) }                                    // the flight, the slide that centres the spread, the cover, the endpaper
      };
      document.body.appendChild(veil);
      draw();
      veil.addEventListener('click', function (e) {
        if (!live || live.closing) return;
        if (e.target.closest('.ed-x')) close();
        else if (!e.target.closest('.ed-tome, .ed-turn') && performance.now() - live.at > 350) close();   // the second half of a double click is not a goodbye
      });
      veil.addEventListener('touchstart', function (e) { if (live && e.touches[0]) { live.tx = e.touches[0].clientX; live.ty = e.touches[0].clientY; } }, { passive: true });
      veil.addEventListener('touchmove', function (e) {
        var t = e.touches[0];
        if (live && !live.closing && t && Math.abs(t.clientX - live.tx) + Math.abs(t.clientY - live.ty) > 24) close();
      }, { passive: true });
      addEventListener('wheel', onWheel, { capture: true, passive: false });
      addEventListener('scroll', onScroll, { passive: true });
      document.addEventListener('keydown', onKey, true);
      document.addEventListener('focusin', onFocus);

      void veil.offsetWidth;
      veil.classList.add('is-on');
      live.x.focus({ preventScroll: true });
      glance();
      if (api.reduce) {                                                                    // no travel, no turning: the open book fades in where it will be read
        veil.classList.add('is-rest', 'is-landed');
        live.timer = setTimeout(function () { if (live && !live.closing && !live.landed) { live.landed = true; api.landed(books[k]); } }, 260);
        return;
      }
      li.classList.add('ed-away');                                                         // its place in the row is kept; the book itself is the one in the air
      go('f', 1, 0, 620, EASE);
      go('s', 1, 300, 800, SWING); go('c', 1, 300, 800, SWING);
      go('l', 1, 520, 800, SWING);
      run();
    }

    function close(atOnce) {
      if (!live || (live.closing && !atOnce)) return;
      var veil = live.veil;
      if (atOnce) { teardown(); return; }
      live.closing = true;
      veil.classList.add('is-closing'); veil.classList.remove('is-on', 'is-rest');
      if (api.reduce) { clearTimeout(live.timer); live.timer = setTimeout(teardown, 260); return; }
      // the endpaper first, the cover after it, then home
      go('l', 0, 0, 470, SWING);
      go('c', 0, 110, 560, SWING); go('s', 0, 110, 560, SWING);
      go('f', 0, 500, 600, EASE);
      run();
    }

    function teardown() {
      if (!live) return;
      var S = live, back = S.veil.contains(document.activeElement);
      live = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      clearTimeout(S.timer);
      removeEventListener('wheel', onWheel, { capture: true });
      removeEventListener('scroll', onScroll);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('focusin', onFocus);
      S.veil.remove();
      lis[S.k].classList.remove('ed-away');
      if (back) books[S.k].focus({ preventScroll: true });
    }

    // While a book is out the page stays put under a nudge of the wheel; a real scroll shuts the book and the page moves on
    function onWheel(e) {
      if (!live || live.closing || e.ctrlKey) return;
      var now = performance.now();
      if (now - live.wheelAt > 300) live.wheel = 0;
      live.wheelAt = now;
      live.wheel += (Math.abs(e.deltaY) + Math.abs(e.deltaX)) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (live.wheel > 36) { close(); return; }
      e.preventDefault(); e.stopPropagation();
    }
    function onScroll() { if (live && !live.closing && Math.abs(scrollY - live.y0) > 80) close(); }
    function onKey(e) {
      if (!live) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') {
        var buttons = Array.from(live.veil.querySelectorAll('button:not(:disabled)')).filter(function (button) {
          return button === live.x || live.veil.classList.contains('is-rest');
        });
        var next = buttons.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
        e.preventDefault(); buttons[(next + buttons.length) % buttons.length].focus({ preventScroll: true });
      }
    }
    function onFocus(e) { if (live && !live.closing && !live.veil.contains(e.target)) live.x.focus({ preventScroll: true }); }

    books.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; close(true); } });   // a phone's address bar coming and going is not a new layout

    // the first spread of each photo book is fetched as the row nears, so its prints are there when the page turns
    function fetchSpreads() {
      data.forEach(function (d) {
        if (d.book) d.book.pages.slice(0, 2).forEach(function (photos) { photos.forEach(function (photo) { new Image().src = api.ROOT + photo[0]; }); });
      });
    }
    // the pen lines between the books draw themselves when the row comes into view
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fetchSpreads(); near.disconnect(); } }, { rootMargin: '600px 0px' });
      near.observe(row);
    } else fetchSpreads();
    if (!api.reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { root.classList.add('ed-in'); io.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' });
      io.observe(row);
    } else root.classList.add('ed-in');
    api.reveal('.ed-item');
  };
})();
