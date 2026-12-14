/* The reel section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   A stereoscope reel, drawn large and coming in from the left edge of the screen: its centre sits on the edge, so only
   its right half shows. A card disc with a ring of windows, a notch in the rim for each one and a hole in the middle.
   Each window holds a still from a film. The reel turns one notch at a time (by itself every few seconds, on a click of
   a window, by dragging it round, or with the arrow keys). The window at 3 o'clock, the one pointing into the page, is
   "in the viewer": a needle sits in its notch, that film plays inside the window, and its number and name are set
   beside it. The films come from api.pool; their names from content.js (films.sections). Nothing here is made up. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} }, uid = 0;

  /* The drawing, in units where the disc's radius is 100 */
  var VIEW = 90;                                // where the viewer is: degrees clockwise from the top (3 o'clock)
  var VS = 1.1;                                 // the film in the viewer is shown this much larger than its window
  var NOTCH_W = 2.6, NOTCH_D = 2.7;             // a notch: a small bite out of the rim
  var NUM_R = 58.4, RING_R = 52.6, HOLE_R = 5.2, HOLE_RING = 9.6;
  var EVERY = 4600;                             // it advances by itself this often (ms)
  var OMEGA = 15;                               // how quickly a click settles (a critically damped spring: no overshoot)
  var AUTO_TICKS = false;                       // the clicks it makes by itself are silent; only a visitor's clicks tick and buzz
  var GAP = 48, SIDE = 216;                     // the caption beside the reel: its distance from the rim and the least room it needs (px)
  var NGAP = 34, NSIDE = 142;                   // the same in a narrow column, where the reel gives up a little of its size for it

  AKS.sections.reel = function (root, api) {
    var d = document, C = api.C || {}, M = api.M || {}, esc = api.esc, reduce = !!api.reduce, ROOT = api.ROOT || '';
    function mod(a, n) { return ((a % n) + n) % n; }
    function f2(n) { return (Math.round(n * 100) / 100).toString(); }
    function srcOf(c) { return c ? (c.src || c.video || '') : ''; }

    /* ---- which films go in the windows ---- */
    var films = M.films || {}, keys = Object.keys(films), titles = {};
    ((C.films || {}).sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (it && it.id) titles[it.id] = it.title || ''; }); });
    function keyOf(c) { for (var i = 0; i < keys.length; i++) { var f = films[keys[i]] || {}; if (f.final === c || f.bts === c || (f.eps || []).indexOf(c) > -1) return keys[i]; } return ''; }
    function isEp(c) { var f = films[keyOf(c)]; return !!(f && (f.eps || []).indexOf(c) > -1); }
    var clips = [];
    (api.pool || []).forEach(function (c) { if (srcOf(c) && c.poster && clips.indexOf(c) < 0) clips.push(c); });
    // how many films that is: by title where the films page names them, so two episodes of one series count once
    var seen = {}, nFilms = 0;
    clips.forEach(function (c) { var k = keyOf(c) || srcOf(c); if (!seen[k]) { seen[k] = 1; nFilms++; } });
    var N = clips.length >= 14 ? 14 : 12, real = clips.length;
    clips = clips.slice(0, N);
    // fewer films than windows: first another episode of each series already here (its latest, then the one before),
    // then, only if still short, repeats
    for (var back = 1; clips.length < N && real && back < 8; back++) {
      keys.forEach(function (k) { var eps = films[k].eps || [], e = eps.length - back > 0 ? eps[eps.length - back] : null; if (clips.length < N && seen[k] && e && srcOf(e) && e.poster && clips.indexOf(e) < 0) clips.push(e); });
    }
    for (var rep = 0; clips.length < N && real; rep++) clips.push(clips[rep % real]);
    // the series' frames are upright, the rest are wide: deal them out evenly round the reel so the two kinds alternate
    (function () {
      var a = clips.filter(function (c) { return !isEp(c); }), b = clips.filter(isEp), nb = b.length, out = [];
      if (!a.length || !nb) return;
      for (var i = 0; i < N; i++) {
        var takeB = Math.floor((i + 1) * nb / N) > Math.floor(i * nb / N);
        out.push(takeB && b.length ? b.shift() : (a.length ? a.shift() : b.shift()));
      }
      clips = out;
    })();

    var playText = (C.work && C.work.play) || 'Play showreel';
    var allText = (C.showreel && C.showreel.linkLabel) || 'Explore all films →';
    var sr = M.showreel || clips[0] || {};
    var acts = '<div class="rl-acts ctas">' + (srcOf(sr) ? '<button type="button" class="btn-chrome" data-rl-showreel>' + esc(playText) + '</button>' : '') +
      '<a class="link-arrow" href="' + ROOT + 'films.html">' + esc(allText) + '</a></div>';
    function wireShowreel() {
      var b = root.querySelector('[data-rl-showreel]');
      if (b) b.addEventListener('click', function () { api.playFilm(srcOf(sr), sr.poster, b); });
    }
    if (!clips.length) { root.innerHTML = '<div class="rl rl-bare">' + acts + '</div>'; wireShowreel(); return; }

    /* ---- draw it ---- */
    // the windows: as large as twelve (or fourteen) of them can be and still leave card between them
    var WW = N > 12 ? 26 : 30, WH = WW, RW = N > 12 ? 81 : 79.5, WC = WW * .19;
    var PIC = (WW * Math.SQRT2 - 2 * WC * (Math.SQRT2 - 1) + 1.2) / 2;      // the still behind each window: a circle just big enough to fill it at any angle (% of the disc)
    var step = 360 / N, id = 'rl-mask-' + (++uid), holes = '', cuts = '', pics = '', nums = '';
    function two(n) { return (n < 10 ? '0' : '') + n; }
    for (var i = 0; i < N; i++) {
      var a = i * step, rad = a * Math.PI / 180, sx = Math.sin(rad), cy = -Math.cos(rad), rot = ' transform="rotate(' + f2(a) + ')"';
      var win = '<rect x="' + f2(-WW / 2) + '" y="' + f2(-RW - WH / 2) + '" width="' + WW + '" height="' + WH + '" rx="' + f2(WC) + '"' + rot + '/>';
      var notch = '<rect x="' + f2(-NOTCH_W / 2) + '" y="-102" width="' + NOTCH_W + '" height="' + f2(NOTCH_D + 2) + '" rx=".7"' + rot + '/>';
      holes += win + notch; cuts += win + notch;
      pics += '<span class="rl-pic" style="left:' + f2(50 + RW / 2 * sx) + '%;top:' + f2(50 + RW / 2 * cy) + '%"><img src="' + esc(clips[i].poster) + '"' + (clips[i].zoom ? ' style="scale:' + clips[i].zoom + '"' : '') + ' alt="" decoding="async" draggable="false"></span>';
      nums += '<span class="rl-num" data-rl-num style="left:' + f2(50 + NUM_R / 2 * sx) + '%;top:' + f2(50 + NUM_R / 2 * cy) + '%">' + two(i + 1) + '</span>';
    }
    var edge = '', eh = Math.asin(NOTCH_W / 2 / 99.7);       // the rim's line stops at each notch
    for (i = 0; i < N; i++) {
      var a1 = i * step * Math.PI / 180 + eh, a2 = (i + 1) * step * Math.PI / 180 - eh;
      edge += 'M' + f2(99.7 * Math.sin(a1)) + ' ' + f2(-99.7 * Math.cos(a1)) + 'A99.7 99.7 0 0 1 ' + f2(99.7 * Math.sin(a2)) + ' ' + f2(-99.7 * Math.cos(a2));
    }
    var card = '<svg class="rl-card" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200"><circle r="100" fill="#fff"/>' + holes + '<circle r="' + HOLE_R + '"/></mask>' +
      '<clipPath id="' + id + 'c"><circle r="100"/></clipPath>' +
      // the paper's tooth: fine noise in a small repeating tile, kept inside the card's own shape so it never lies over a picture
      '<filter id="' + id + 'n" filterUnits="userSpaceOnUse" x="0" y="0" width="40" height="40" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="2.3" numOctaves="2" seed="7" stitchTiles="stitch"/>' +
      '<feColorMatrix values="0 0 0 0 .16  0 0 0 0 .13  0 0 0 0 .06  0 0 0 .5 0"/><feComposite operator="in" in2="SourceGraphic"/></filter>' +
      '<pattern id="' + id + 'p" patternUnits="userSpaceOnUse" x="-100" y="-100" width="40" height="40"><rect width="40" height="40" filter="url(#' + id + 'n)"/></pattern></defs>' +
      '<g mask="url(#' + id + ')"><circle class="rl-paper" r="100"/><circle class="rl-tooth" r="100" fill="url(#' + id + 'p)"/></g>' +
      '<g class="rl-cuts" clip-path="url(#' + id + 'c)">' + cuts + '<circle r="' + HOLE_R + '"/></g>' +
      '<path class="rl-edge" d="' + edge + '"/>' +
      '<circle class="rl-ring" r="' + RING_R + '"/><circle class="rl-ring" r="' + HOLE_RING + '"/></svg>';
    var filmsLine = N + ' frames, one reel';                 // (the windows: some films have two frames on it)
    var playSvg = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M3.2 1.6v8.8L10.4 6z" fill="currentColor"/></svg>';
    root.innerHTML = '<div class="rl' + (reduce ? ' rl-still' : '') + '" style="--rl-pic:' + f2(PIC) + '%;--rl-vx:' + f2(50 + RW / 2) + '%;--rl-vs:' + f2(WW * VS / 2) + '%;--rl-px:' + f2(100 - (NOTCH_D - .3) / 2) + '%">' +
      '<div class="rl-stage">' +
        // the whole reel is one button: the arrow keys turn it, Enter plays the film in the viewer; a pointer can also pick a window or drag it round
        '<button type="button" class="rl-disc" data-rl-disc aria-label="Reel of films">' +
          '<span class="rl-spin" data-rl-spin><span class="rl-pics">' + pics + '</span>' + card + nums + '</span>' +
          '<span class="rl-hub"><span class="rl-title">Films</span><i class="rl-hole"></i><span class="rl-count">' + esc(filmsLine) + '</span></span>' +
          '<span class="rl-viewer" data-rl-screen></span>' +
          '<i class="rl-sight"></i>' +
        '</button>' +
        '<i class="rl-pawl"></i>' +
      '</div>' +
      '<div class="rl-side">' +
        '<button type="button" class="rl-cap" data-rl-cap>' +
          '<span class="rl-cap-n">' + (reduce ? '<i class="rl-play" aria-hidden="true">' + playSvg + '</i>' : '') + '<span data-rl-n></span></span>' +
          '<span class="rl-cap-t" data-rl-title></span>' +
        '</button>' +
        acts +
      '</div>' +
      '<span class="rl-sr" aria-live="polite" data-rl-live></span>' +
    '</div>';
    wireShowreel();

    var wrap = root.firstChild, stage = root.querySelector('.rl-stage'), disc = root.querySelector('[data-rl-disc]'), spin = root.querySelector('[data-rl-spin]');
    var screen = root.querySelector('[data-rl-screen]'), cap = root.querySelector('[data-rl-cap]');
    var capT = root.querySelector('[data-rl-title]'), capN = root.querySelector('[data-rl-n]'), live = root.querySelector('[data-rl-live]');
    var numEls = [].slice.call(root.querySelectorAll('[data-rl-num]'));
    function tallCheck(img) {                                   // an upright frame is cropped from higher up, where the faces are
      function go() { if (img.naturalHeight > img.naturalWidth) img.classList.add('rl-tall'); }
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
    }
    [].forEach.call(root.querySelectorAll('.rl-pic img'), tallCheck);
    var player = d.querySelector('[data-player]'), seat = (root.closest && root.closest('section') || d).querySelector('.seat');

    /* ---- how big it is, and where the words go ----
       The disc's centre is put on the left edge of the screen, however far in the column starts, and the disc is made as
       large as the screen's height and the column allow. The caption and the actions stand beside it; in a narrow column
       the reel is a little smaller to leave them room; on a phone the caption takes the lower right corner of the disc's
       square and the actions go under it. */
    var R = 0, lastVW = 0, lastVH = 0, layRaf = 0;
    function clearOfDisc(el, pad) {                              // is this element wholly outside the disc
      var w = wrap.getBoundingClientRect(), r = el.getBoundingClientRect(), cx = w.left - parseFloat(wrap.style.getPropertyValue('--rl-off') || 0), cy = w.top + R;
      var nx = Math.max(r.left, Math.min(cx, r.right)), ny = Math.max(r.top, Math.min(cy, r.bottom));
      return Math.sqrt((nx - cx) * (nx - cx) + (ny - cy) * (ny - cy)) >= R + pad;
    }
    function layout() {
      var vw = d.documentElement.clientWidth, vh = window.innerHeight, b = root.getBoundingClientRect();
      if (!b.width || !vw) return;
      var brands = root.parentNode && root.parentNode.querySelector('.work-brands'), bb = brands && brands.getBoundingClientRect();
      var one = bb && bb.width ? bb.left < b.right - 1 : vw <= 900;      // one column: the brands are under the reel, not beside it
      var off = b.left, right = b.right;                               // the column, measured from the screen's left edge
      var R0 = one ? Math.min(.75 * vw, .4 * vh) : Math.min(.46 * vh, 520);
      R0 = Math.max(R0, one ? 170 : 250);
      var Rb = Math.min(R0, right - GAP - SIDE), mode;
      if (Rb >= .82 * R0) { mode = 'beside'; R = Rb; }
      else if (one) { mode = 'under'; R = Math.min(R0, vw - 60); }
      else { mode = 'narrow'; R = Math.min(R0, right - NGAP - NSIDE); }
      R = Math.max(120, Math.round(R));
      wrap.style.setProperty('--rl-off', off.toFixed(2) + 'px');
      wrap.style.setProperty('--rl-r', R + 'px');
      wrap.classList.toggle('rl-narrow', mode === 'narrow');
      wrap.classList.toggle('rl-under', mode === 'under');
      wrap.classList.remove('rl-flow');
      if (mode === 'under' && !clearOfDisc(cap, 10)) wrap.classList.add('rl-flow');          // no room in the corner: the caption goes under the reel too
    }
    function relayout() { cancelAnimationFrame(layRaf); layRaf = requestAnimationFrame(layout); }
    addEventListener('resize', function () {
      var vw = d.documentElement.clientWidth, vh = window.innerHeight, coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;
      if (vw === lastVW && (vh === lastVH || coarse)) return;       // a phone's address bar sliding away changes the height: the reel does not resize for that
      lastVW = vw; lastVH = vh; relayout();
    });
    lastVW = d.documentElement.clientWidth; lastVH = window.innerHeight;
    addEventListener('load', relayout);
    if (d.fonts && d.fonts.ready && d.fonts.ready.then) d.fonts.ready.then(relayout);
    if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(root);

    /* ---- where it is ---- */
    var idx = 0, cur = VIEW, vel = 0, drag = null, lastNotch = 0, prevU = 0, quiet = false, turning = false, moving = false, shown = false, dir = 1;
    var sel = -1, shot = null, vidTimer = 0, seen1 = false, seenView = false, hover = false, holdUntil = 0, lastAdv = performance.now(), lastT = 0, lastTick = 0, lastGlance = 0, autoCount = 0;
    function target() { return VIEW - idx * step; }
    var cutNow = [];
    function paint() {
      spin.style.setProperty('--r', cur.toFixed(2) + 'deg');
      // a number that the screen's edge would slice in two is not shown (its window is cut there on purpose; half a numeral is not)
      for (var j = 0; j < N; j++) {
        var a = mod(j * step + cur, 180), cut = a < 7 || a > 173;
        if (cut !== !!cutNow[j]) { cutNow[j] = cut; numEls[j].classList.toggle('rl-cut', cut); }
      }
    }
    function playerOpen() { return !!(player && player.classList.contains('open')); }
    function titleOf(c) { return titles[keyOf(c)] || ''; }

    /* ---- the film in the viewer: its still while the reel turns; once the reel has stopped there, the film itself, muted, in its own window ---- */
    function dropShot(s) {
      if (!s) return;
      var v = s.querySelector('video');
      if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
      if (s.parentNode) s.parentNode.removeChild(s);
    }
    function wantVideo() { return !reduce && shown && seenView && !d.hidden && !playerOpen(); }
    function startVideo() {
      clearTimeout(vidTimer);
      if (!shot || !wantVideo()) return;
      var s = shot, c = clips[s.k], v = s.querySelector('video');
      if (!v) {
        v = d.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none'; v.setAttribute('loop', ''); v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
        v.addEventListener('playing', function () { v.classList.add('on'); });
        v.src = srcOf(c); if (c.zoom) v.style.scale = c.zoom;
        s.appendChild(v);
      }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    function stopVideo() { clearTimeout(vidTimer); var v = shot && shot.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} } }
    function rest(first) {                                      // the reel is in its notch: the viewer shows this film
      if (!shot || shot.k !== sel) {
        dropShot(shot);
        var c = clips[sel];
        shot = d.createElement('span'); shot.className = 'rl-shot'; shot.k = sel;
        var img = new Image(); img.alt = ''; img.decoding = 'async'; img.draggable = false;
        img.src = c.poster; tallCheck(img); if (c.zoom) img.style.scale = c.zoom; shot.appendChild(img);
        screen.appendChild(shot);
      }
      clearTimeout(vidTimer);
      vidTimer = setTimeout(startVideo, first ? 200 : 340);
    }
    function select(k, first) {
      k = mod(k, N);
      if (k === sel) return;
      sel = k;
      var t = titleOf(clips[k]);
      numEls.forEach(function (n, j) { n.classList.toggle('on', j === k); });
      if (first || reduce) { capT.textContent = t; capN.textContent = two(k + 1); }          // the same number as the one lit beside its window
      else {
        cap.classList.add('rl-swap');
        setTimeout(function () { capT.textContent = titleOf(clips[sel]); capN.textContent = two(sel + 1); cap.classList.remove('rl-swap'); }, 190);
      }
      cap.setAttribute('aria-label', 'Film ' + (k + 1) + ' of ' + N + (t ? ', ' + t : '') + '. Play it with sound');
      disc.setAttribute('aria-label', 'Reel of films. In the viewer, on the right: film ' + (k + 1) + ' of ' + N + (t ? ', ' + t : '') + '. The arrow keys turn the reel, Enter plays this film with sound.');
      if (reduce) rest();
    }
    // the film comes up in the viewer as the reel drops into its notch, and goes as soon as the reel leaves it
    function show(on, first) {
      if (on === shown) return;
      shown = on; stage.classList.toggle('rl-in', on);
      if (on) rest(first); else stopVideo();
    }
    function openFilm(from) { var c = clips[mod(idx, N)]; api.playFilm(srcOf(c), c.poster, from || disc); }
    cap.addEventListener('click', function () { touched(); openFilm(cap); });

    /* ---- a click: the reel has arrived at a notch ---- */
    function give(el) { el.classList.remove('settle'); void el.offsetWidth; el.classList.add('settle'); }
    function glance(now) {
      try {
        var Cue = api.Cue;
        if (!Cue || !seat || !Cue.at || Cue.at() !== seat || now - lastGlance < 1500) return;
        lastGlance = now;
        var a = seat.querySelector('.seat-slot').getBoundingClientRect(), b = screen.getBoundingClientRect();
        var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 900);
      } catch (e) {}
    }
    function clicked(k, now) {
      var last = !drag && k === idx;
      select(k);
      if (last) disc.style.setProperty('--rl-give', (dir * -.55) + 'deg');                 // it gives a hair past the notch, the way it was turning, and comes back
      if (quiet && !AUTO_TICKS) { if (last && !reduce) give(disc); }
      else if (last) { lastTick = now; api.landed(reduce ? null : disc); }              // the notch it stops on: the tick, the buzz and the give
      else if (now - lastTick > 110) { lastTick = now; api.Sound.tick(); }                 // notches it passes on the way only click
      if (last) {
        if (!quiet) { var t = titleOf(clips[sel]); live.textContent = 'Film ' + (sel + 1) + ' of ' + N + (t ? ': ' + t : ''); }
        quiet = false;
      }
      glance(now);
    }
    // has it reached, or passed, a notch since the last frame
    function notches(now) {
      var u = (VIEW - cur) / step, k = Math.round(u), hit = null;
      if (Math.abs(u - k) < .03) hit = k;
      else { var lo = Math.min(prevU, u), hi = Math.max(prevU, u), c = Math.ceil(lo); if (c <= hi) hit = u > prevU ? Math.floor(hi) : c; }
      if (u !== prevU) dir = u > prevU ? 1 : -1;
      prevU = u;
      var away = Math.abs(u - k) > .11;
      if (away !== turning) { turning = away; stage.classList.toggle('rl-turning', away); }   // the needle draws back out of its notch while the reel moves
      if (hit !== null && hit !== lastNotch) { lastNotch = hit; clicked(hit, now); }
      show(!drag && Math.abs(u - idx) < .03);
    }
    function goTo(k, silent) {
      if (k === idx) return;
      idx = k; quiet = !!silent;
      if (reduce) { cur = target(); vel = 0; paint(); notches(performance.now()); }
    }
    function touched() { holdUntil = performance.now() + 9000; }
    function setMoving(on) { if (on !== moving) { moving = on; stage.classList.toggle('rl-live', on); } }   // the layers are only promoted while it turns
    function keyFocus() { try { return d.activeElement === disc && disc.matches(':focus-visible'); } catch (e) { return d.activeElement === disc; } }   // someone is steering it with the keys

    /* ---- every frame ---- */
    api.onFrame(function (now) {
      var dt = Math.min(.05, (now - (lastT || now)) / 1000); lastT = now;
      if (drag) return;
      var tg = target();
      if (cur !== tg || vel) {
        if (reduce) { cur = tg; vel = 0; }
        else {
          setMoving(true);
          var x = cur - tg, e = Math.exp(-OMEGA * dt), q = (vel + OMEGA * x) * dt;
          cur = tg + (x + q) * e; vel = (vel - OMEGA * q) * e;
          if (Math.abs(cur - tg) < .02 && Math.abs(vel) < .4) { cur = tg; vel = 0; }
        }
        paint(); notches(now);
      } else {
        setMoving(false); show(true);
        if (!reduce && seen1 && !hover && !d.hidden && now > holdUntil && now - lastAdv > EVERY && autoCount < N && !playerOpen() && !keyFocus()) { lastAdv = now; autoCount++; goTo(idx + 1, true); }   // once round by itself, then it is the visitor's
      }
    });

    /* ---- hands on it: click a window, or drag the reel round ---- */
    function polar(e) {
      var r = disc.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      return { a: Math.atan2(x, -y) * 180 / Math.PI, r: Math.sqrt(x * x + y * y) / (r.width / 2) * 100 };   // angle from the top, clockwise; distance in the drawing's units
    }
    function windowAt(p) {                                      // which window (0..N-1) is under this point, or -1
      var vo = (p.a - VIEW) * Math.PI / 180, vx = p.r * Math.sin(vo), vy = p.r * Math.cos(vo) - RW, half = WW * VS / 2 + 1;
      if (shown && Math.abs(vx) <= half && Math.abs(vy) <= half) return mod(idx, N);   // the one in the viewer is shown a little larger
      var i = Math.round((p.a - cur) / step), off = (p.a - cur - i * step) * Math.PI / 180;
      var x = p.r * Math.sin(off), y = p.r * Math.cos(off);
      return Math.abs(x) <= WW / 2 + 1 && Math.abs(y - RW) <= WH / 2 + 1 ? mod(i, N) : -1;
    }
    function wrap180(a) { return mod(a + 180, 360) - 180; }
    disc.addEventListener('pointerdown', function (e) {
      if (e.button || drag) return;
      var p = polar(e);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: p.a, a0: p.a, rim: p.r >= RW - WH / 2 - 4, moved: false, v: 0, t: performance.now() };
    });
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = polar(e), now = performance.now();
      if (!drag.moved) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) < 7) return;
        if (e.pointerType === 'touch') {
          // a finger turns the reel only when it started on the ring of windows and is clearly moving along the rim there;
          // going up or down it is scrolling the page (the browser takes that movement: touch-action is pan-y)
          var ar = drag.a0 * Math.PI / 180, along = dx * Math.cos(ar) + dy * Math.sin(ar), across = dx * Math.sin(ar) - dy * Math.cos(ar);
          if (!drag.rim || Math.abs(dy) > Math.abs(dx) || Math.abs(along) < 1.3 * Math.abs(across)) { drag = null; return; }
        }
        drag.moved = true; drag.a = p.a; drag.t = now; vel = 0;
        try { disc.setPointerCapture(drag.id); } catch (err) {}
        disc.classList.add('rl-grab'); setMoving(true); touched();
        return;
      }
      if (p.r < 9) { drag.a = p.a; drag.t = now; return; }       // too close to the middle to tell which way it is being turned
      var da = wrap180(p.a - drag.a), dt = Math.max(1, now - drag.t) / 1000;
      drag.a = p.a; drag.t = now; drag.v = drag.v * .55 + (da / dt) * .45;
      cur += da; paint(); notches(now);
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var g = drag, now = performance.now(); drag = null;
      disc.classList.remove('rl-grab');
      try { disc.releasePointerCapture(g.id); } catch (err) {}
      if (!g.moved) {
        if (e.type !== 'pointerup') return;
        var w = windowAt(polar(e));
        if (w < 0) return;
        touched();
        var s = mod(idx, N);
        if (w === s) openFilm(disc);
        else goTo(idx + mod(w - s + N / 2, N) - N / 2);
        return;
      }
      // let go: it carries on a little, then drops into the nearest notch
      var lost = e.type === 'pointercancel';                    // the browser took the gesture (a scroll after all): it settles without a sound
      var v = lost || now - g.t > 90 || reduce ? 0 : Math.max(-900, Math.min(900, g.v));
      var k = Math.round((VIEW - (cur + v * .2)) / step);
      idx = k; quiet = lost; touched();
      var dist = target() - cur;
      vel = v * dist > 0 ? (v > 0 ? 1 : -1) * Math.min(Math.abs(v), OMEGA * Math.abs(dist)) : 0;   // never faster than it can stop without going past
      if (reduce) { cur = target(); vel = 0; paint(); }
      if (lastNotch === k && Math.abs((VIEW - cur) / step - k) > .11) { lastNotch = k + .5; }   // it left this notch and is coming back to it: click again
    }
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
    disc.addEventListener('pointermove', function (e) {
      if (drag || e.pointerType !== 'mouse') return;
      disc.classList.toggle('rl-over', windowAt(polar(e)) > -1);
    });
    disc.addEventListener('dragstart', function (e) { e.preventDefault(); });
    disc.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // the next film is the one under the viewer, so Down (or Right) brings it up; Up (or Left) goes back
      var by = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (by) { e.preventDefault(); touched(); goTo(idx + by); }
    });
    // Enter, Space or a screen reader pressing the button: play the film in the viewer (a pointer's clicks are read above, by where they land)
    disc.addEventListener('click', function (e) { if (!e.detail) openFilm(disc); });
    function over(e) { if (e.pointerType === 'mouse') hover = true; }
    function out() { hover = false; lastAdv = performance.now(); disc.classList.remove('rl-over'); }
    [disc, cap].forEach(function (el) { el.addEventListener('pointerenter', over); el.addEventListener('pointerleave', out); });

    /* ---- only while it is on screen ---- */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { seen1 = es[0].isIntersecting; if (seen1) lastAdv = performance.now(); }, { threshold: .45 }).observe(wrap);
      new IntersectionObserver(function (es) { seenView = es[0].isIntersecting; if (seenView) startVideo(); else stopVideo(); }, { threshold: .6 }).observe(screen);
    } else { seen1 = seenView = true; }
    d.addEventListener('visibilitychange', function () { if (d.hidden) stopVideo(); else { lastAdv = performance.now(); startVideo(); } });
    if (player && 'MutationObserver' in window) {
      new MutationObserver(function () { if (playerOpen()) stopVideo(); else { lastAdv = performance.now(); startVideo(); } }).observe(player, { attributes: true, attributeFilter: ['class'] });
    }

    paint();
    select(0, true);
    show(true, true);
    layout();
    if (api.reveal) api.reveal('[data-sec="reel"] .rl-stage, [data-sec="reel"] .rl-cap, [data-sec="reel"] .rl-acts');
  };
})();
