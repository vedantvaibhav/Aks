/* The reel section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   A stereoscope reel, drawn whole: a card disc with a ring of small windows, a notch at the rim for each one and a hole
   in the middle. Each window holds a still from a film. The reel turns one notch at a time (by itself every few
   seconds, on a click of a window, by dragging it round, or with the arrow keys). The window at the bottom is the one
   "in the viewer": a needle sits in its notch, and that film plays, larger, in the frame underneath.
   The films come from api.pool; their names from content.js (films.sections). Nothing here is made up. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} }, uid = 0;

  /* The drawing, in units where the disc's radius is 100 */
  var RW = 73, WW = 25, WH = 25, WC = 5.2;      // windows: how far out their centres sit, their width, height and corner
  var PIC = 16.4;                               // the still behind each window: a circle just big enough to fill it at any angle
  var NOTCH_R = 94, NOTCH_W = 2.4, NOTCH_H = 5.2;
  var NUM_R = 54.4, RING_R = 48.2, TRACK_R = 88.9, HOLE_R = 5.2, HOLE_RING = 9.6;
  var EVERY = 4600;                             // it advances by itself this often (ms)
  var OMEGA = 15;                               // how quickly a click settles (a critically damped spring: no overshoot)
  var AUTO_TICKS = false;                       // the clicks it makes by itself are silent; only a visitor's clicks tick and buzz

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
    if (!clips.length) { root.innerHTML = '<div class="rl">' + acts + '</div>'; wireShowreel(); return; }

    /* ---- draw it ---- */
    var step = 360 / N, id = 'rl-mask-' + (++uid), holes = '', cuts = '', pics = '', nums = '';
    function two(n) { return (n < 10 ? '0' : '') + n; }
    for (var i = 0; i < N; i++) {
      var a = i * step, rad = a * Math.PI / 180, sx = Math.sin(rad), cy = -Math.cos(rad), rot = ' transform="rotate(' + f2(a) + ')"';
      var win = '<rect x="' + f2(-WW / 2) + '" y="' + f2(-RW - WH / 2) + '" width="' + WW + '" height="' + WH + '" rx="' + WC + '"' + rot + '/>';
      var notch = '<rect x="' + f2(-NOTCH_W / 2) + '" y="' + f2(-NOTCH_R - NOTCH_H / 2) + '" width="' + NOTCH_W + '" height="' + NOTCH_H + '" rx=".8"' + rot + '/>';
      holes += win + notch; cuts += win + notch;
      pics += '<span class="rl-pic" style="left:' + f2(50 + RW / 2 * sx) + '%;top:' + f2(50 + RW / 2 * cy) + '%"><img src="' + esc(clips[i].poster) + '"' + (clips[i].zoom ? ' style="scale:' + clips[i].zoom + '"' : '') + ' alt="" decoding="async" draggable="false"></span>';
      nums += '<span class="rl-num" data-rl-num style="left:' + f2(50 + NUM_R / 2 * sx) + '%;top:' + f2(50 + NUM_R / 2 * cy) + '%">' + two(i + 1) + '</span>';
    }
    var card = '<svg class="rl-card" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200"><circle r="100" fill="#fff"/>' + holes + '<circle r="' + HOLE_R + '"/></mask>' +
      // the paper's tooth: fine noise, kept inside the card's own shape so it never lies over a picture
      '<filter id="' + id + 'n" filterUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="2" seed="7" stitchTiles="stitch"/>' +
      '<feColorMatrix values="0 0 0 0 .16  0 0 0 0 .13  0 0 0 0 .06  0 0 0 .5 0"/><feComposite operator="in" in2="SourceGraphic"/></filter></defs>' +
      '<g mask="url(#' + id + ')"><circle class="rl-paper" r="100"/><circle class="rl-tooth" r="100" filter="url(#' + id + 'n)"/></g>' +
      '<g class="rl-cuts">' + cuts + '<circle r="' + HOLE_R + '"/></g>' +
      '<circle class="rl-edge" r="99.7"/><circle class="rl-ring rl-track" r="' + TRACK_R + '"/><circle class="rl-ring" r="' + RING_R + '"/><circle class="rl-ring" r="' + HOLE_RING + '"/></svg>';
    var filmsLine = N + ' frames, one reel';                 // (the windows: some films have two frames on it)
    var playSvg = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M3.2 1.6v8.8L10.4 6z" fill="currentColor"/></svg>';
    root.innerHTML = '<div class="rl' + (reduce ? ' rl-still' : '') + '">' +
      '<div class="rl-stage">' +
        // the whole reel is one button: the arrow keys turn it, Enter plays the film in the viewer; a pointer can also pick a window or drag it round
        '<button type="button" class="rl-disc" data-rl-disc aria-label="Reel of films">' +
          '<span class="rl-spin" data-rl-spin><span class="rl-pics">' + pics + '</span>' + card + nums + '</span>' +
          '<span class="rl-hub"><span class="rl-title">Films</span><i class="rl-hole"></i><span class="rl-count">' + esc(filmsLine) + '</span></span>' +
          '<i class="rl-sight"></i>' +
        '</button>' +
        '<i class="rl-pawl"></i>' +
      '</div>' +
      '<div class="rl-mid"><button type="button" class="rl-view" data-rl-view>' +
        '<span class="rl-screen" data-rl-screen>' + (reduce ? '<i class="rl-play rl-play-big" aria-hidden="true">' + playSvg + '</i>' : '') + '</span>' +
        '<span class="rl-cap"><i class="rl-play" aria-hidden="true">' + playSvg + '</i><span class="rl-cap-t" data-rl-title></span><span class="rl-cap-n" data-rl-n></span></span>' +
      '</button></div>' +
      acts +
      '<span class="rl-sr" aria-live="polite" data-rl-live></span>' +
    '</div>';
    wireShowreel();

    var wrap = root.firstChild, stage = root.querySelector('.rl-stage'), disc = root.querySelector('[data-rl-disc]'), spin = root.querySelector('[data-rl-spin]');
    var view = root.querySelector('[data-rl-view]'), screen = root.querySelector('[data-rl-screen]'), playIcon = screen.firstChild;   // (the big play button is there only when nothing moves)
    var capT = root.querySelector('[data-rl-title]'), capN = root.querySelector('[data-rl-n]'), live = root.querySelector('[data-rl-live]');
    var numEls = [].slice.call(root.querySelectorAll('[data-rl-num]'));
    function tallCheck(img) {                                   // an upright frame is cropped from higher up, where the faces are
      function go() { if (img.naturalHeight > img.naturalWidth) img.classList.add('rl-tall'); }
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
    }
    [].forEach.call(root.querySelectorAll('.rl-pic img'), tallCheck);
    var player = d.querySelector('[data-player]'), seat = (root.closest && root.closest('section') || d).querySelector('.seat');

    /* ---- where it is ---- */
    var idx = 0, cur = 180, vel = 0, drag = null, lastNotch = 0, prevU = 0, quiet = false, turning = false, moving = false;
    var sel = -1, shot = null, vidTimer = 0, seen1 = false, seenView = false, hover = false, holdUntil = 0, lastAdv = performance.now(), lastT = 0, lastTick = 0, lastGlance = 0, autoCount = 0;
    function target() { return 180 - idx * step; }
    function paint() { spin.style.setProperty('--r', cur.toFixed(2) + 'deg'); }
    function playerOpen() { return !!(player && player.classList.contains('open')); }
    function titleOf(c) { return titles[keyOf(c)] || ''; }

    /* ---- the film in the viewer: its still at once, then (when the reel has stopped there) the film itself, muted ---- */
    function dropShot(s) {
      if (!s) return;
      var v = s.querySelector('video');
      if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
      if (s.parentNode) s.parentNode.removeChild(s);
    }
    function wantVideo() { return !reduce && seenView && !d.hidden && !playerOpen(); }
    function startVideo() {
      clearTimeout(vidTimer);
      if (!shot || !wantVideo()) return;
      var s = shot, v = s.querySelector('video');
      if (!v) {
        v = d.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.preload = 'none'; v.setAttribute('loop', ''); v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
        v.addEventListener('playing', function () { v.classList.add('on'); });
        v.src = srcOf(clips[sel]); if (clips[sel].zoom) v.style.scale = clips[sel].zoom;
        s.appendChild(v);
      }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    function stopVideo() { clearTimeout(vidTimer); var v = shot && shot.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} } }
    function select(k, first) {
      k = mod(k, N);
      if (k === sel) return;
      sel = k;
      var c = clips[k], t = titleOf(c), old = shot;
      numEls.forEach(function (n, j) { n.classList.toggle('on', j === k); });
      shot = d.createElement('span'); shot.className = 'rl-shot' + (first ? ' on' : '');
      var img = new Image(); img.alt = ''; img.decoding = 'async'; img.draggable = false;
      img.src = c.poster; tallCheck(img); if (c.zoom) img.style.scale = c.zoom; shot.appendChild(img);
      screen.insertBefore(shot, playIcon);
      if (!first) { var s = shot; requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('on'); }); }); }
      if (old) { var v = old.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} } setTimeout(function () { dropShot(old); }, reduce ? 0 : 650); }
      if (first || reduce) { capT.textContent = t; capN.textContent = two(k + 1); }          // the same number as the one lit beside its window
      else {
        var cap = capT.parentNode; cap.classList.add('rl-swap');
        setTimeout(function () { var c2 = clips[sel]; capT.textContent = titleOf(c2); capN.textContent = two(sel + 1); cap.classList.remove('rl-swap'); }, 200);
      }
      view.setAttribute('aria-label', (t ? 'Play “' + t + '”' : 'Play film ' + (k + 1)) + ' with sound');
      disc.setAttribute('aria-label', 'Reel of films. In the viewer: film ' + (k + 1) + ' of ' + N + (t ? ', ' + t : '') + '. Left and right arrow keys turn the reel, Enter plays this film with sound.');
      clearTimeout(vidTimer);
      vidTimer = setTimeout(startVideo, first ? 200 : 520);
    }
    function openFilm(from) { var c = clips[mod(idx, N)]; api.playFilm(srcOf(c), c.poster, from || view); }
    view.addEventListener('click', function () { openFilm(view); });

    /* ---- a click: the reel has arrived at a notch ---- */
    function give(el) { el.classList.remove('settle'); void el.offsetWidth; el.classList.add('settle'); }
    function glance(now) {
      try {
        var Cue = api.Cue;
        if (!Cue || !seat || !Cue.at || Cue.at() !== seat || now - lastGlance < 1500) return;
        lastGlance = now;
        var a = seat.querySelector('.seat-slot').getBoundingClientRect(), b = view.getBoundingClientRect();
        var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 900);
      } catch (e) {}
    }
    function clicked(k, now) {
      var last = !drag && k === idx;
      select(k);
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
      var u = (180 - cur) / step, k = Math.round(u), hit = null;
      if (Math.abs(u - k) < .03) hit = k;
      else { var lo = Math.min(prevU, u), hi = Math.max(prevU, u), c = Math.ceil(lo); if (c <= hi) hit = u > prevU ? Math.floor(hi) : c; }
      prevU = u;
      var away = Math.abs(u - k) > .11;
      if (away !== turning) { turning = away; stage.classList.toggle('rl-turning', away); }   // the lever lifts out of its notch while the reel moves
      if (hit !== null && hit !== lastNotch) { lastNotch = hit; clicked(hit, now); }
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
        setMoving(false);
        if (!reduce && seen1 && !hover && !d.hidden && now > holdUntil && now - lastAdv > EVERY && autoCount < N && !playerOpen() && !keyFocus()) { lastAdv = now; autoCount++; goTo(idx + 1, true); }   // once round by itself, then it is the visitor's
      }
    });

    /* ---- hands on it: click a window, or drag the reel round ---- */
    function polar(e) {
      var r = disc.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      return { a: Math.atan2(x, -y) * 180 / Math.PI, r: Math.sqrt(x * x + y * y) / (r.width / 2) * 100 };   // angle from the top, clockwise; distance in the drawing's units
    }
    function windowAt(p) {                                      // which window (0..N-1) is under this point, or -1
      var i = Math.round((p.a - cur) / step), off = (p.a - cur - i * step) * Math.PI / 180;
      var x = p.r * Math.sin(off), y = p.r * Math.cos(off);
      return Math.abs(x) <= WW / 2 + 1 && Math.abs(y - RW) <= WH / 2 + 1 ? mod(i, N) : -1;
    }
    function wrap180(a) { return mod(a + 180, 360) - 180; }
    disc.addEventListener('pointerdown', function (e) {
      if (e.button || drag) return;
      var p = polar(e);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, a: p.a, moved: false, v: 0, t: performance.now(), live: false };
    });
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = polar(e), now = performance.now();
      if (!drag.moved) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 7) return;
        if (e.pointerType === 'touch' && Math.abs(e.clientY - drag.y) > Math.abs(e.clientX - drag.x)) { drag = null; return; }   // a finger going up or down is scrolling the page, not turning the reel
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
      var v = now - g.t > 90 || reduce ? 0 : Math.max(-900, Math.min(900, g.v));
      var k = Math.round((180 - (cur + v * .2)) / step);
      idx = k; quiet = false; touched();
      var dist = target() - cur;
      vel = v * dist > 0 ? (v > 0 ? 1 : -1) * Math.min(Math.abs(v), OMEGA * Math.abs(dist)) : 0;   // never faster than it can stop without going past
      if (reduce) { cur = target(); vel = 0; paint(); }
      if (lastNotch === k && Math.abs((180 - cur) / step - k) > .11) { lastNotch = k + .5; }   // it left this notch and is coming back to it: click again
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
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); touched(); goTo(idx + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    // Enter, Space or a screen reader pressing the button: play the film in the viewer (a pointer's clicks are read above, by where they land)
    disc.addEventListener('click', function (e) { if (!e.detail) openFilm(disc); });
    wrap.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    wrap.addEventListener('pointerleave', function () { hover = false; lastAdv = performance.now(); disc.classList.remove('rl-over'); });

    /* ---- only while it is on screen ---- */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { seen1 = es[0].isIntersecting; if (seen1) lastAdv = performance.now(); }, { threshold: .4 }).observe(stage);
      new IntersectionObserver(function (es) { seenView = es[0].isIntersecting; if (seenView) startVideo(); else stopVideo(); }, { threshold: .25 }).observe(view);
    } else { seen1 = seenView = true; }
    d.addEventListener('visibilitychange', function () { if (d.hidden) stopVideo(); else { lastAdv = performance.now(); startVideo(); } });
    if (player && 'MutationObserver' in window) {
      new MutationObserver(function () { if (playerOpen()) stopVideo(); else { lastAdv = performance.now(); startVideo(); } }).observe(player, { attributes: true, attributeFilter: ['class'] });
    }

    paint();
    select(0, true);
    if (api.reveal) api.reveal('[data-sec="reel"] .rl-stage, [data-sec="reel"] .rl-mid, [data-sec="reel"] .rl-acts');
  };
})();
