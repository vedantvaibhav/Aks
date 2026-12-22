/* The career section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.

   One job per panel, newest first, set out in a row that travels sideways. On a screen with a mouse or trackpad the
   section holds still while the page scrolls and every swipe brings the next job in; the next one always shows a little at
   the right edge. On touch screens, small screens and with reduced motion the same row is a plain carousel that is
   swiped sideways and rests on each job.

   Optional, in content.js: a job may carry `mark: "a phrase"` (or a list of phrases) to say which words of its quote get
   the pen line. Without it the last few words of the quote are marked. A job may also carry `logo`, a small mark set
   beside the company's name.

   What fills a job's frame comes from media.js → chapters, in the same order: a still (a plain path), a short silent
   film ({ video, poster }), a wide wordmark shown whole ({ src, banner, ground }), a still with a brand mark in its corner
   ({ src, badge }) or a set of brand marks ({ marks }). A film plays only while its job is the one showing and the
   section is on screen; with reduced motion, or where the browser will not start it, it keeps its poster and a play button. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  var NS = 'http://www.w3.org/2000/svg';
  var STEP_VH = 64;                                       // how much page scroll one job takes while the section holds the screen

  AKS.sections.career = function (root, api) {
    var C = api.C, M = api.M || {}, esc = api.esc, clamp = api.clamp, reduce = api.reduce, d = document;
    var jobs = (C.chapters && C.chapters.items) || [], N = jobs.length, pics = M.chapters || [];
    root.innerHTML = '';
    if (!N) return;
    function two(n) { return (n < 10 ? '0' : '') + n; }
    var R = api.ROOT || '';
    function local(p) { return /^(?:[a-z]+:)?\/\//i.test(p) || (R && p.indexOf(R) === 0) ? p : R + p; }
    // what goes in a job's frame (see the note at the top)
    function shot(m, c) {
      if (!m) return '';
      if (typeof m === 'string') m = { src: m };
      if (m.video) return '<video class="cx-film" muted loop playsinline preload="none" aria-label="' + esc(c.place) + '" data-cx-film="' + esc(m.video) + '"' + (m.poster ? ' data-cx-poster="' + esc(m.poster) + '"' : '') + '></video>' +
        '<button type="button" class="cx-play" aria-label="Play the ' + esc(c.place) + ' film" hidden><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L13 8z" fill="currentColor"/></svg><span>Play</span></button>';
      if (m.marks) return '<ul class="cx-logos" aria-label="' + esc(c.place) + ' brands">' + m.marks.map(function (k) {
        return '<li class="' + (k.lead ? 'cx-lead' : 'cx-minor') + '">' +
          (k.src ? '<img src="' + esc(local(k.src)) + '" alt="' + esc(k.name) + '" decoding="async" loading="lazy">' + (k.note ? '<span aria-hidden="true">' + esc(k.note) + '</span>' : '') : '<b>' + esc(k.name) + '</b>') + '</li>';
      }).join('') + '</ul>';
      return '<img alt="' + esc(m.alt || c.place) + '" decoding="async" data-cx-src="' + esc(m.src) + '">' +
        (m.logo ? '<img class="cx-photo-logo" src="' + esc(local(m.logo)) + '" alt="" decoding="async" loading="lazy">' : '') +
        (m.badge ? '<span class="cx-badge"><img src="' + esc(local(m.badge)) + '" alt="" decoding="async" loading="lazy"></span>' : '');
    }
    function kind(m) { return !m || typeof m === 'string' ? '' : m.video ? ' cx-has-film' : m.marks ? ' cx-has-logos' : m.banner ? ' cx-banner' : m.wide ? ' cx-wide' : ''; }
    function years(s) { return String(s).replace(/\s*[‒-―-]\s*/g, ' to ').replace(/Present/, 'present'); }

    /* ---------- The words that get a pen mark ---------- */
    // in the quote: the phrase the content names, or else the last few words (where a dry line keeps its point)
    function keyPhrase(c) {
      var q = c.quote, named = [].concat(c.mark || []).filter(function (m) { return m && q.indexOf(m) >= 0; });
      if (named.length) return named;
      var body = q.replace(/[\s.!?"')’”…]+$/, ''), cut = Math.max(body.lastIndexOf('. '), body.lastIndexOf('? '), body.lastIndexOf('! '));
      var words = body.slice(cut < 0 ? 0 : cut + 2).split(' '), n = words.length, k = 0, len = 0;
      while (k < Math.min(3, n) && len < 10) { k++; len = words.slice(n - k).join(' ').length; }
      if (k < n && words[n - k - 1].length <= 4 && len + 1 + words[n - k - 1].length <= 22) k++;      // take a short word before it too: "a pitch deck"
      return [words.slice(n - k).join(' ')];
    }
    function withMarks(text, phrases, cls) {
      var out = '', at = 0;
      phrases.map(function (p) { return [text.lastIndexOf(p), p]; }).filter(function (m) { return m[0] >= 0; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (m) {
        if (m[0] < at) return;
        out += esc(text.slice(at, m[0])) + '<em class="' + cls + (m[1].length <= 24 ? ' cx-nb' : '') + '">' + esc(m[1]) + '</em>'; at = m[0] + m[1].length;
      });
      return out + esc(text.slice(at));
    }
    // in the facts: the first figure ("29-member", "CHF 1.25M", "100+"), which gets a loop drawn round it
    var FIGURE = /(?:(?:₹|CHF|USD|EUR|GBP|\$|€|£)\s?)?\d(?:[\d.,]*\d)?(?:\s?(?:Cr|crore|lakh|million|billion|bn|[MKk])\b)?\+?(?:-[A-Za-z]+)?/;
    function figure(text) { var m = FIGURE.exec(text); return m ? [m[0]] : []; }

    /* ---------- Build ---------- */
    var arrow = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
    root.classList.add('cx-root');
    root.style.setProperty('--cx-n', N);
    root.innerHTML =
      '<div class="cx-pin">' +
        '<div class="cx-wrap"><div class="sec-head cx-head">' +
          '<div><h2 class="sec-title">' + esc(C.chapters.title) + '</h2></div>' +
          // Steve's seat for the career (his line is buddy.looks.jobs.lines.career; Cue.rescan in js/app.js finds it)
          '<div class="seat" data-look="proud" data-wear="hardhat"><div class="seat-slot"></div><p class="seat-say" data-split data-c="buddy.lines.career"></p></div>' +
        '</div></div>' +
        '<div class="cx-view"><ol class="cx-track">' + jobs.map(function (c, i) {
          return '<li class="cx-panel" data-cx-i="' + i + '" style="--cx-r:' + (i % 2 ? -1.3 : 1.5) + 'deg">' +
            '<div class="cx-text">' +
              '<p class="cx-when"><b>' + esc(c.place) + '</b>' +
                (c.logo ? '<img class="cx-logo' + (c.ink ? ' cx-logo-ink' : '') + '" src="' + esc(local(c.logo)) + '" alt="" decoding="async">' : '') + '</p>' +
              '<h3 class="cx-role">' + esc(c.role).replace(/ \/ /g, '&nbsp;/ ') + '</h3>' +
              '<p class="cx-meta"><span>' + esc(years(c.years)) + '</span>' + (c.where ? '<i aria-hidden="true"></i><span>' + esc(c.where) + '</span>' : '') + '</p>' +
              '<div class="cx-body' + (i % 2 ? ' cx-alt' : '') + '">' +
                '<p class="cx-quote">' + withMarks(c.quote, keyPhrase(c), 'cx-k') + '</p>' +
                '<p class="cx-facts">' + withMarks(c.caption, c.fig ? [c.fig] : figure(c.caption), 'cx-fig') + '</p>' +
                (c.about ? '<p class="cx-about">' + esc(c.about) + '</p>' : '') +
                (c.skills ? '<ul class="cx-brands cx-skills" aria-label="Skills">' + c.skills.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
                (c.brands ? '<ul class="cx-brands" aria-label="Brands in the group">' + c.brands.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
                '<svg class="cx-marks" aria-hidden="true"></svg>' +
              '</div>' +
            '</div>' +
            '<figure class="cx-shot"><div class="cx-pic' + kind(pics[i]) + '"' + (pics[i] && pics[i].ground ? ' style="background:' + esc(pics[i].ground) + '"' : '') + '>' + shot(pics[i], c) + '</div>' + (c.poster ? '<figcaption>' + esc(c.poster) + '</figcaption>' : '') + '</figure>' +
          '</li>';
        }).join('') + '</ol></div>' +
        '<div class="cx-wrap"><div class="cx-bar">' +
          '<p class="cx-count" aria-hidden="true"><span class="cx-num"></span> / ' + two(N) + '</p>' +
          '<ol class="cx-ticks">' + jobs.map(function (c, i) {
            return '<li><button type="button" data-cx-go="' + i + '" aria-label="' + esc(c.place + ', ' + years(c.years)) + '"><span>' + esc(String(c.place).split(' ')[0]) + '</span></button></li>';
          }).join('') + '<li class="cx-at" aria-hidden="true"></li></ol>' +
          '<button type="button" class="cx-skip">Skip ' + arrow + '</button>' +
        '</div></div>' +
      '</div>';

    var $ = function (s, r) { return (r || root).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || root).querySelectorAll(s)); };
    var headWrap = $('.cx-wrap'), view = $('.cx-view'), track = $('.cx-track'), bar = $('.cx-bar'), numEl = $('.cx-num');
    var panels = $$('.cx-panel'), ticks = $$('.cx-ticks li:not(.cx-at)'), skipBtn = $('.cx-skip');
    var fine = matchMedia('(pointer: fine)');

    /* ---------- Pictures: fetched when the section is near; a picture that fails leaves its frame blank ---------- */
    function loadPics() {
      $$('img[data-cx-src]').forEach(function (img) {
        img.addEventListener('load', function () { img.classList.add('cx-in'); });
        img.addEventListener('error', function () { if (img.parentNode) img.parentNode.removeChild(img); });
        img.src = img.getAttribute('data-cx-src'); img.removeAttribute('data-cx-src');
      });
      $$('video[data-cx-poster]').forEach(function (v) { v.poster = v.getAttribute('data-cx-poster'); });
    }

    /* ---------- Films: one plays while its job is the one showing and the section is on screen ---------- */
    var films = $$('video[data-cx-film]'), inView = !('IntersectionObserver' in window);
    function playBtn(v) { return v.parentNode.querySelector('.cx-play'); }
    function start(v, asked) {
      if (!v.getAttribute('src')) v.src = v.getAttribute('data-cx-film');
      var p = v.play();
      if (p && p.then) p.then(function () { playBtn(v).hidden = true; }, function () { if (!asked && v.paused) playBtn(v).hidden = false; });
      else playBtn(v).hidden = true;
    }
    function syncFilms() {
      films.forEach(function (v) {
        var mine = panels.indexOf(v.closest('.cx-panel')) === active && inView;
        if (!mine) { if (!v.paused) v.pause(); return; }
        if (reduce) { if (v.paused) playBtn(v).hidden = false; return; }     // reduced motion: the poster, and a button to play it
        if (v.paused) start(v);
      });
    }
    films.forEach(function (v) {
      var b = playBtn(v);
      v.addEventListener('error', function () { b.hidden = true; });                    // no film: the poster stays
      v.addEventListener('pause', function () { if (reduce) b.hidden = false; });
      b.addEventListener('click', function (e) { e.stopPropagation(); b.hidden = true; start(v, true); });
    });
    if (films.length && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { inView = es[es.length - 1].isIntersecting; syncFilms(); }, { threshold: .35 }).observe(view);
    }
    if ('IntersectionObserver' in window) {
      var picsDone = false, picsGo = function () { if (!picsDone) { picsDone = true; loadPics(); } };
      var picIO = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { picIO.disconnect(); picsGo(); } }, { rootMargin: '300% 0px' });
      picIO.observe(root);
      if (document.readyState === 'complete') setTimeout(picsGo, 1200); else addEventListener('load', function () { setTimeout(picsGo, 1200); });
    } else loadPics();

    /* ---------- Pen marks: a line under the quote's phrase, a loop round the figure; drawn to fit, redrawn on resize ---------- */
    function rnd(s) { var v = Math.sin(s * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }
    function curve(pts) {                                  // a smooth line through the points
      var p = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
        p += 'C' + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1);
      }
      return p;
    }
    function penLine(x, y, w, s) {                         // one pass of the pen: it sags a little, wavers, and lifts as it leaves
      var pts = [], n = Math.max(5, Math.round(w / 34));
      for (var i = 0; i <= n; i++) { var t = i / n; pts.push([x - 4 + t * (w + 9), y + Math.sin(t * Math.PI) * 1.5 + Math.sin(t * 5 + s) * .9 + (rnd(s + i) - .5) * 1.5 - (t > .86 ? (t - .86) * 22 : 0)]); }
      return curve(pts);
    }
    function penBack(x, y, w, s) {                         // there and most of the way back, without lifting the pen
      var pts = [], n = Math.max(5, Math.round(w / 34)), i, t;
      for (i = 0; i <= n; i++) { t = i / n; pts.push([x - 3 + t * (w + 7), y + Math.sin(t * Math.PI) * 1.2 + (rnd(s + i) - .5) * 1.4 - t * 1.5]); }
      for (i = 1; i <= n; i++) { t = i / n; pts.push([x + w + 4 - t * w * .62, y + 3.6 + t * 2.4 + (rnd(s + 40 + i) - .5) * 1.3]); }
      return curve(pts);
    }
    function penLoop(x, y, w, h, s) {                      // once round and a little further, close to the word; the end runs on outside the start
      var cx = x + w / 2 + 1.2, cy = y + h / 2 + .5, rx = w / 2 + 5.6, ry = h / 2 + 1.5, pts = [], n = 26, a0 = Math.PI * 1.14;
      for (var i = 0; i <= n; i++) {
        var t = i / n, a = a0 + t * Math.PI * 2.26, grow = .95 + t * .07 + (t > .84 ? (t - .84) * .55 : 0) + (rnd(s + i) - .5) * .045;
        var c = Math.cos(a), sn = Math.sin(a);
        // squarer than an ellipse, so it clears the first and last letters without swallowing the words either side
        pts.push([cx + (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), .72) * rx * grow, cy + (sn < 0 ? -1 : 1) * Math.pow(Math.abs(sn), .86) * ry * grow]);
      }
      return curve(pts);
    }
    function lineBoxes(em) {                               // the browser gives a box per fragment; join them into one per line
      var out = [];
      [].forEach.call(em.getClientRects(), function (r) {
        if (!r.width) return;
        var l = out.filter(function (q) { return Math.abs(q.top - r.top) < 4; })[0];
        if (l) { l.left = Math.min(l.left, r.left); l.right = Math.max(l.right, r.right); }
        else out.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
      });
      return out;
    }
    function drawMarks() {
      panels.forEach(function (p, pi) {
        var body = $('.cx-body', p), svg = $('.cx-marks', p), base = body.getBoundingClientRect(), html = '', k = 0;
        if (!base.width) return;
        svg.setAttribute('width', Math.ceil(base.width)); svg.setAttribute('height', Math.ceil(base.height));
        $$('.cx-k', p).forEach(function (em) {
          lineBoxes(em).forEach(function (r, j) {
            var x = r.left - base.left, y = r.bottom - base.top + .5, w = r.right - r.left, s = pi * 7 + j * 3 + 1;
            html += '<path class="cx-a" style="--pd:' + (k++ * .3).toFixed(2) + 's" d="' + (pi % 3 === 1 && w > 90 ? penBack(x, y, w, s) : penLine(x, y, w, s)) + '"/>';
          });
        });
        $$('.cx-fig', p).forEach(function (em) {
          lineBoxes(em).slice(0, 1).forEach(function (r) {
            html += '<path class="cx-b" style="--pd:' + (k++ * .3 + .15).toFixed(2) + 's" d="' + penLoop(r.left - base.left, r.top - base.top, r.right - r.left, r.bottom - r.top, pi * 5 + 2) + '"/>';
          });
        });
        svg.innerHTML = html;
        $$('path', svg).forEach(function (path) { var L = Math.ceil(path.getTotalLength()) + 2; path.style.strokeDasharray = L; path.style.setProperty('--len', L); });
      });
    }

    /* ---------- Which job is showing ---------- */
    var pinned = false, active = -1, seen = false, landDue = false, want = null, wantUntil = 0;
    var x = 0, step = 1, shownX = null, lastT = 0, fresh = true;
    function setActive(n) {
      var was = active; if (n === was) return; active = n;
      panels.forEach(function (p, i) {
        p.classList.toggle('cx-cur', i === n); p.classList.toggle('cx-on', i === n && seen);
        if (i !== n) p.classList.remove('cx-drawn');
      });
      ticks.forEach(function (li, i) { li.classList.toggle('cx-on', i === n); var b = li.firstChild; if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      // the count rolls: the old number leaves upward as the new one comes up from below
      var nb = d.createElement('b'), ob = numEl.lastChild; nb.textContent = two(n + 1);
      if (was < 0 || reduce) { numEl.innerHTML = ''; numEl.appendChild(nb); }
      else {
        nb.className = 'cx-in'; numEl.appendChild(nb);
        if (ob) { ob.className = 'cx-out'; setTimeout(function () { if (ob.parentNode) ob.parentNode.removeChild(ob); }, 500); }
        requestAnimationFrame(function () { requestAnimationFrame(function () { nb.className = ''; }); });
      }
      syncFilms();
      if (was >= 0 && seen) landDue = true;               // it lands once it has come to rest (the frame loop, or the carousel's scroll, says when)
    }
    // the job has arrived: the tick and the small give, and its marks draw themselves
    function land() {
      landDue = false;
      var p = panels[active];
      api.landed(null, true);                            // the same firm click as a paragraph of the journey; the job itself holds still
      p.classList.add('cx-drawn');

    }
    // the first job waits for the section to be looked at before it rises and gets its marks
    function firstSeen() {
      if (seen) return; seen = true;
      panels[active].classList.add('cx-on');
      setTimeout(function () { if (!landDue) panels[active].classList.add('cx-drawn'); }, reduce ? 0 : 650);
    }
    if ('IntersectionObserver' in window && !reduce) {
      var seenIO = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { seenIO.disconnect(); firstSeen(); } }, { threshold: .45 });
      seenIO.observe(view);
    } else seen = true;

    /* ---------- Layout: holding the screen, or a carousel ---------- */
    function top() { return root.getBoundingClientRect().top + scrollY; }
    function span() { return root.offsetHeight - innerHeight; }
    function swipeStep() { return N > 1 ? panels[1].offsetLeft - panels[0].offsetLeft : 1; }
    function measure() {
      var wr = headWrap.getBoundingClientRect(), vw = root.clientWidth, left = Math.round(wr.left - root.getBoundingClientRect().left);
      root.style.setProperty('--cx-left', left + 'px');
      if (pinned) {
        // a job is as wide as the page's column where there is room, and always leaves a strip of the next one showing
        var gap = Math.round(clamp(vw * .06, 44, 110)), peek = Math.max(96, vw * .09), w = Math.round(Math.min(wr.width, vw - left - peek - gap));
        step = w + gap;
        root.style.setProperty('--cx-w', w + 'px'); root.style.setProperty('--cx-gap', gap + 'px');
        var vs = getComputedStyle(view);
        root.style.setProperty('--cx-vh', Math.round(view.clientHeight - parseFloat(vs.paddingTop) - parseFloat(vs.paddingBottom)) + 'px');   // the room a job has, top to bottom
        shownX = null;
      }
      drawMarks();
    }
    function mode() {
      var was = pinned;
      pinned = !reduce && N > 1 && innerWidth > 900 && innerHeight >= 620 && fine.matches;
      root.classList.toggle('cx-pinned', pinned); root.classList.toggle('cx-swipe', !pinned);
      root.style.height = pinned ? 'calc(100svh + ' + (N - 1) * STEP_VH + 'vh)' : '';
      if (was !== pinned) {
        track.style.transform = ''; fresh = true; landDue = false; want = null;
        panels.forEach(function (p) { p.style.opacity = ''; p.style.visibility = ''; p.style.removeProperty('--cx-d'); });
        if (!pinned) { root.style.removeProperty('--cx-w'); root.style.removeProperty('--cx-gap'); root.style.removeProperty('--cx-vh'); }
      }
      measure();
      if (!pinned && was) view.scrollLeft = Math.max(0, active) * swipeStep();
    }
    function goTo(n) {
      n = clamp(n, 0, N - 1);
      if (pinned) { want = n; wantUntil = performance.now() + 1200; api.glideTo(top() + n / (N - 1) * span()); }
      else view.scrollTo({ left: n * swipeStep(), behavior: reduce ? 'auto' : 'smooth' });
    }
    root.classList.toggle('cx-still', !!reduce);
    mode(); setActive(0);
    var rsT = 0;
    addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(mode, 120); });
    if (fine.addEventListener) fine.addEventListener('change', mode);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { measure(); });
    addEventListener('load', function () { measure(); });

    /* ---------- Holding the screen: the row follows the scroll, easing; one job per swipe ---------- */
    api.onFrame(function (now) {
      var dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
      if (!pinned) return;
      var rr = root.getBoundingClientRect();
      if (rr.bottom < -innerHeight * .5 || rr.top > innerHeight * 1.5) {                                 // nowhere near: nothing to move
        fresh = true; if (landDue) { landDue = false; panels[Math.max(0, active)].classList.add('cx-drawn'); }
        return;
      }
      var f = api.progress(root) * (N - 1), idx = Math.round(f), lo = Math.floor(f), t = f - lo;
      // between two jobs the row leans toward the nearer one, so it is slow to leave a job and quick to settle on the next
      var target = (lo + (t < .5 ? .5 * Math.pow(2 * t, 2.2) : 1 - .5 * Math.pow(2 * (1 - t), 2.2))) * step;
      if (fresh) { x = target; fresh = false; } else x += (target - x) * (1 - Math.exp(-11 * dt));
      if (Math.abs(target - x) < .3) x = target;
      if (x !== shownX) {
        shownX = x;
        var at = x / step;
        track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
        panels.forEach(function (p, i) {
          var dd = i - at, far = Math.abs(dd) > 2.2;
          if (far && p._far) return; p._far = far;
          var o = dd < 0 ? 1 - clamp(-dd * 6, 0, 1) : 1 - clamp(dd, 0, 1) * .72;       // gone before it meets the screen's edge; the next one waits dimmed
          p.style.opacity = o.toFixed(3); p.style.visibility = o < .02 ? 'hidden' : '';
          p.style.setProperty('--cx-d', clamp(dd, -1, 1).toFixed(3));
        });
        bar.style.setProperty('--cx-at', at.toFixed(3));
      }
      if (want != null && (idx === want || now > wantUntil)) want = null;
      if (idx !== active) setActive(idx);
      if (landDue && Math.abs(target - x) < 2 && Math.abs(f - active) < .03) {
        // it has come to rest: it lands if the section is what holds the screen; otherwise its marks are simply there
        if (rr.top <= 2 && rr.bottom >= innerHeight - 2) land(); else { landDue = false; panels[Math.max(0, active)].classList.add('cx-drawn'); }
      }
    });
    // (No stop per swipe any more: the row follows the scroll, as the journey's words do, and settles on a job when the scroll rests.)

    // A sideways swipe on a trackpad moves one job along too. It is taken only while the section holds the screen, and one
    // swipe is one job: the rest of the gesture (its momentum) is swallowed.
    var hAcc = 0, hLock = 0, hLast = 0, hAbs = 0;
    root.addEventListener('wheel', function (e) {
      if (!pinned || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      var rr = root.getBoundingClientRect(); if (rr.top > 2 || rr.bottom < innerHeight - 2) return;
      e.preventDefault();
      var now = performance.now(), mag = Math.abs(e.deltaX);
      if (now < hLock) {
        var fresh = mag > hAbs * 1.6 + 4 && now - hLast > 60;                // a new, stronger swipe while the old one dies away
        hAbs = mag; hLast = now;
        if (!fresh) { hLock = Math.max(hLock, now + 130); return; }
        hAcc = 0;
      }
      if (now - hLast > 260) hAcc = 0;
      hLast = now; hAbs = mag; hAcc += e.deltaX;
      if (Math.abs(hAcc) < 30) return;
      var cur = want != null ? want : Math.max(0, active), to = clamp(cur + (hAcc > 0 ? 1 : -1), 0, N - 1);
      hAcc = 0; hLock = now + 560;
      if (to !== cur) goTo(to);
    }, { passive: false });

    // Keys, the scrollbar and a finger on a touch screen do not go through the wheel: when such a scroll stops between two
    // jobs it settles on one, the next if it was going down, the one before if it was going up; arriving from outside the
    // section it settles on the nearer end.
    var restT = 0, restFrom = null, lastRest = scrollY, touching = false;
    function rest() {
      var from = restFrom; restFrom = null;
      if (!pinned || touching) return;
      var t0 = top(), sp = span(), y = scrollY - t0, st = sp / (N - 1), to;
      if (y < 2 || y > sp - 2) return;
      var moved = from == null ? 0 : scrollY - from;
      // arriving from outside it settles on the job nearest where it came to rest (the first or last one if it only just got in);
      // a big move inside (PageDown, the scrollbar) settles on the nearest too, a small one goes on in its direction
      if (from != null && from - t0 < -2) to = y > st * .5 ? Math.round(y / st) * st : 0;
      else if (from != null && from - t0 > sp + 2) to = y < sp - st * .5 ? Math.round(y / st) * st : sp;
      else if (Math.abs(moved) > st) to = Math.round(y / st) * st;
      else if (moved > 3) to = Math.ceil((y - 2) / st) * st;
      else if (moved < -3) to = Math.floor((y + 2) / st) * st;
      else to = Math.round(y / st) * st;
      if (Math.abs(to - y) > 2) { want = Math.round(to / st); wantUntil = performance.now() + 1200; api.glideTo(t0 + to); }
    }
    addEventListener('scroll', function () {
      if (!pinned) return;
      if (restFrom == null) restFrom = lastRest;
      clearTimeout(restT); restT = setTimeout(function () { rest(); lastRest = scrollY; }, 140);
    }, { passive: true });
    addEventListener('touchstart', function () { touching = true; }, { passive: true });
    addEventListener('touchend', function () { touching = false; }, { passive: true });
    addEventListener('touchcancel', function () { touching = false; }, { passive: true });

    /* ---------- The carousel: the job nearest the left edge is the one showing ---------- */
    var swipeT = 0;
    view.addEventListener('scroll', function () {
      if (pinned) return;
      var st = swipeStep(), at = view.scrollLeft / st;
      bar.style.setProperty('--cx-at', clamp(at, 0, N - 1).toFixed(3));
      setActive(clamp(Math.round(at), 0, N - 1));
      clearTimeout(swipeT); swipeT = setTimeout(function () { if (!pinned && landDue) land(); }, 110);
    }, { passive: true });

    /* ---------- Arrows, the row of years, and the job peeking in at the edge ---------- */
    // Skip: past the rest of the jobs, straight on to the next section
    skipBtn.addEventListener('click', function () {
      var nx = root.nextElementSibling;
      api.glideTo(nx ? nx.getBoundingClientRect().top + scrollY : root.getBoundingClientRect().bottom + scrollY);
    });
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-cx-go]'); if (b) goTo(+b.getAttribute('data-cx-go')); });
    track.addEventListener('click', function (e) {
      var p = e.target.closest('.cx-panel'); if (!p) return;
      var i = +p.getAttribute('data-cx-i'); if (i !== active) goTo(i);
    });
  };
})();
