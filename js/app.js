/* Renders CONTENT into the page and runs every section's behaviour. Shared by index.html and films.html. */
(function () {
  var C = window.CONTENT, M = window.MEDIA, d = document, html = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = d.body.dataset.page;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function outExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function inQuad(t) { return t * t; }
  function sineInOut(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }
  function tween(ms, fn, cb) {
    return new Promise(function (res) {
      var t0 = performance.now();
      (function f(now) { var p = clamp((now - t0) / ms, 0, 1); cb(fn(p), p); if (p < 1) requestAnimationFrame(f); else res(true); })(t0);
    });
  }
  function progress(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1); }


  /* ---------- Fill text ---------- */
  var ROOT = d.body.dataset.root || '';                       // '' at the top level, '../' inside case-studies/ and lab/
  $$('[data-c]').forEach(function (el) { var v = get(el.dataset.c); if (v != null) el.textContent = v; });
  if (page === 'home') { d.title = C.meta.title; $('meta[name=description]').setAttribute('content', C.meta.description); }
  var mail = 'mailto:' + C.person.email;
  var cvHref = C.person.cv ? ROOT + C.person.cv : mail + '?subject=' + encodeURIComponent('Could you send me your CV?');
  $$('[data-mail]').forEach(function (a) { a.href = mail; });
  $$('[data-linkedin]').forEach(function (a) { a.href = C.person.linkedin; });
  $$('[data-cv]').forEach(function (a) { a.href = cvHref; a.title = C.tips.cv; if (C.person.cv) a.setAttribute('download', ''); });
  $$('[data-tip]').forEach(function (a) { if (C.tips[a.dataset.tip]) a.title = C.tips[a.dataset.tip]; });

  $$('[data-portrait]').forEach(function (img) { if (M && M.portrait) img.src = ROOT + M.portrait; });

  /* ---------- Nav: on hover each button's icon rolls away and a second one rolls in ---------- */
  var ALT = {
    home: '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 2.1 1.7 7.3V13a.8.8 0 0 0 .8.8h3.7V10h3.6v3.8h3.7a.8.8 0 0 0 .8-.8V7.3z"/></svg>',
    sound: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 6.6v2.8M6.3 4v8M9.7 5.6v4.8M13 7v2"/></svg>',
    menu: '<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3.6" cy="8" r="1.35"/><circle cx="8" cy="8" r="1.35"/><circle cx="12.4" cy="8" r="1.35"/></svg>'
  };
  $$('.nav-btn').forEach(function (b) {
    var k = b.hasAttribute('data-menu') ? 'menu' : b.hasAttribute('data-sound-toggle') ? 'sound' : 'home';
    b.innerHTML = '<span class="ico"><span class="a">' + b.innerHTML + '</span><span class="b">' + ALT[k] + '</span></span>';
  });

  // the CV, always one tap away at the top right
  if (C.person.cv && $('.nav')) {
    var cvTop = d.createElement('a');
    cvTop.className = 'nav-cv'; cvTop.href = cvHref; cvTop.title = C.tips.cv; cvTop.setAttribute('download', '');
    cvTop.innerHTML = '<span class="long">Download </span>CV<span class="ico"><span class="a">&darr;</span><span class="b">&darr;</span></span>';
    d.body.appendChild(cvTop);
  }

  /* ---------- Menu ---------- */
  function href(h) { return page === 'home' ? h.replace(/^index\.html(?=#)/, '') : ROOT + h; }
  var here = location.pathname;
  var sheet = $('[data-menu-sheet]');
  sheet.innerHTML = '<div><ol>' + C.nav.map(function (m, i) {
    var cur = (page === 'home' && i === 0) || (/case-studies/.test(here) && m.href === 'case-studies.html') || (/\/lab/.test(here) && m.href === 'lab.html');
    var at = m.cv ? 'href="' + esc(cvHref) + '"' + (C.person.cv ? ' download' : '') + ' title="' + esc(C.tips.cv) + '"' : 'href="' + href(m.href) + '"';
    return '<li><a ' + at + (cur ? ' aria-current="page"' : '') + ' style="transition-delay:' + (i * 40) + 'ms"><span>0' + (i + 1) + '</span>' + esc(m.label) + '</a></li>';
  }).join('') + '</ol><div class="socials"><a href="' + C.person.linkedin + '" target="_blank" rel="noopener">LinkedIn &#8599;</a><a href="' + mail + '">Email &#8599;</a><span>' + esc(C.person.location) + '</span></div></div>';
  var menuBtn = $('[data-menu]');
  function menu(open) { sheet.classList.toggle('open', open); html.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); if (open) Sound.pop(); else Sound.tick(); }
  menuBtn.addEventListener('click', function () { menu(!sheet.classList.contains('open')); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) menu(false); });

  /* ---------- How the phrases that matter are marked in the introduction, while it is being chosen ---------- */
  var MARKS = [['yellow', 'Hand-drawn, yellow'], ['ink', 'Hand-drawn, ink'], ['violet', 'Hand-drawn, violet']];
  function markSet(id) {
    if (!MARKS.some(function (m) { return m[0] === id; })) id = MARKS[0][0];
    html.dataset.mark = id;
    try { localStorage.setItem('aks-mark', id); } catch (e) {}
  }
  (function () {
    var q = /[?&]mark=(\w+)/.exec(location.search), saved = null;
    try { saved = localStorage.getItem('aks-mark'); } catch (e) {}
    markSet(q ? q[1] : saved || MARKS[0][0]);
  })();

  /* ---------- The films section comes in two versions while one is being chosen: strips of film, or the globe ---------- */
  var FILMS = [['strips', 'Film strips'], ['globe', 'Globe']];
  function filmsSet(id) {
    if (!FILMS.some(function (m) { return m[0] === id; })) id = FILMS[0][0];
    html.dataset.filmsec = id;
    try { localStorage.setItem('aks-films', id); } catch (e) {}
    d.dispatchEvent(new CustomEvent('films-change'));
  }
  (function () {
    var q = /[?&]films=(\w+)/.exec(location.search), saved = null;
    try { saved = localStorage.getItem('aks-films'); } catch (e) {}
    filmsSet(q ? q[1] : saved || FILMS[0][0]);
  })();

  /* ---------- Sound: off until the visitor turns it on; captions always show.
     While Cue's voice and look are still being chosen, the sound button opens a short list of the candidates. ---------- */
  var sndBtn = $('.nav [data-sound-toggle]'), pop = $('[data-voice-pop]');
  if (pop && Voice.list.length < 2 && (!window.Cue || Cue.styles.length < 2)) pop = null;
  function soundLabel() {
    sndBtn.setAttribute('aria-pressed', String(Sound.on));
    if (!pop) return;
    $$('[data-voice]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.voice ? Sound.on && b.dataset.voice === Voice.id : !Sound.on)); });
    $$('[data-style]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(window.Cue && b.dataset.style === Cue.currentStyle())); });
    $$('[data-mark]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mark === html.dataset.mark)); });
    $$('[data-filmsec]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filmsec === html.dataset.filmsec)); });
  }
  function popOpen(open) { pop.hidden = !open; sndBtn.setAttribute('aria-expanded', String(open)); }
  if (pop) {
    pop.innerHTML = '<p>Cue\'s voice</p><button type="button" data-voice="">Off</button>' +
      Voice.list.map(function (v, i) { return '<button type="button" data-voice="' + esc(v.id) + '"><b>' + (i + 1) + '</b>' + esc(v.label) + '</button>'; }).join('') +
      (window.Cue ? '<p>Cue\'s look</p>' + Cue.styles.map(function (s) { return '<button type="button" data-style="' + s.id + '">' + esc(s.label) + '</button>'; }).join('') : '') +
      (page === 'home' ? '<p>Highlights</p>' + MARKS.map(function (m) { return '<button type="button" data-mark="' + m[0] + '">' + esc(m[1]) + '</button>'; }).join('') : '') +
      (page === 'home' ? '<p>Films section</p>' + FILMS.map(function (m) { return '<button type="button" data-filmsec="' + m[0] + '">' + esc(m[1]) + '</button>'; }).join('') : '') +
      '<small>Here while the voice, look, highlights and films section are being chosen.</small>';
    sndBtn.addEventListener('click', function (e) { e.stopPropagation(); popOpen(pop.hidden); });
    pop.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mark) { markSet(b.dataset.mark); Sound.tick(); }
      else if (b.dataset.filmsec) { filmsSet(b.dataset.filmsec); Sound.tick(); }
      else if (b.dataset.style) { Cue.style(b.dataset.style); Sound.pop(); }
      else if (!b.dataset.voice) Sound.set(false);
      else { Voice.use(b.dataset.voice); if (Sound.on) Cue.replay(); else Sound.set(true); }
      soundLabel();
    });
    d.addEventListener('click', function () { if (!pop.hidden) popOpen(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { popOpen(false); sndBtn.focus(); } });
  } else sndBtn.addEventListener('click', function () { Sound.set(!Sound.on); });
  d.addEventListener('sound-change', soundLabel);

  // Cue says hello from the middle of the page on every load. Someone back for a new visit gets a different hello;
  // a reload in the same visit hears the first one again.
  var stage = $('[data-intro]'), back = false;
  try {
    back = !!localStorage.getItem('akshaanVisited') && !sessionStorage.getItem('aks-visit');
    localStorage.setItem('akshaanVisited', '1'); sessionStorage.setItem('aks-visit', '1');
  } catch (e) {}
  var introOn = !!stage && html.classList.contains('intro-on');
  if (introOn) html.classList.add('hello');           // the page's script is up: the head's 30-second safety stands down
  if (stage && !introOn) { stage.parentNode.removeChild(stage); stage = null; }

  /* ---------- Cue ---------- */
  var cueOk = window.Cue && Cue.init();
  if (stage && !cueOk) { stage.parentNode.removeChild(stage); stage = null; introOn = false; }
  soundLabel();

  /* ---------- Reveal ---------- */
  function revealAll() { $$('.reveal').forEach(function (el, i) { setTimeout(function () { el.classList.add('in'); }, i * 50); }); }

  /* ---------- Smooth scroll: wheel input eases toward its target (lerp .085, like the reference) ---------- */
  var glideTo = function (y) { scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); };
  var wheelGuards = [];                                // sections that take the wheel while they are being read: each returns true when it used the event
  // A detent: one step per scroll gesture. It swallows the rest of that gesture (its momentum decays); a fresh, stronger
  // swipe starts a new step. Returns 0 while swallowing, or +1 / -1 for a step.
  function Detent(flow) {
    var acc = 0, lockUntil = 0, stepAt = 0, lastAbs = 0, lastAt = 0, liveUntil = 0;
    function step(dy, e) {
      // timed by when the wheel moved, not when the page got round to hearing about it, so a slow frame cannot split one
      // swipe into two
      var real = performance.now(), now = e && e.timeStamp > 0 && Math.abs(e.timeStamp - real) < 4000 ? e.timeStamp : real, a = Math.abs(dy);
      if (flow) {
        // `flow`: keep scrolling and it keeps stepping, about four stops a second. A hand that is still on the wheel
        // or the trackpad shows as movement that starts, grows or arrives in notches; a flick dying away only shrinks,
        // so its tail never turns the thing a second time.
        var gap = now - lastAt, fresh = gap > 180;
        if (fresh || (a > lastAbs && a >= 4) || (gap > 70 && a >= 30 && a >= lastAbs)) liveUntil = now + 160;
        if (fresh) acc = 0;
        lastAt = now; lastAbs = a;
        if (now < lockUntil || now > liveUntil) return 0;
        acc += dy;
        if (Math.abs(acc) < (now - stepAt < 700 ? 44 : 18)) return 0;
        var sg = acc > 0 ? 1 : -1; acc = 0; stepAt = now; lockUntil = now + 230;
        return sg;
      }
      if (now < lockUntil) {
        var surge = Math.abs(dy) > lastAbs * 1.6 + 4 && now - stepAt > 380;
        lastAbs = Math.abs(dy);
        if (!surge) { lockUntil = Math.max(lockUntil, now + 140); return 0; }
        acc = 0;
      }
      lastAbs = Math.abs(dy); acc += dy;
      if (Math.abs(acc) < 18) return 0;
      var sgn = acc > 0 ? 1 : -1; acc = 0; stepAt = now; lockUntil = now + 620;
      return sgn;
    }
    // still settling the last step (or, with `flow`, still inside the tail of the flick that made it)
    step.busy = function () { var now = performance.now(); return now < lockUntil || (!!flow && now > liveUntil && now - lastAt < 140); };
    step.hold = function () { acc = 0; stepAt = performance.now(); lockUntil = stepAt + 620; };   // swallow the rest of the gesture that brought us here
    return step;
  }
  // One stop per swipe through a section that holds the screen: `count` stops, `cur()` the one showing, `go(n)` moves to
  // stop n. Arriving in the section ends the swipe that brought you there; past the last stop, or above the first, the
  // page carries on.
  function stepThrough(sec, count, cur, enabled, go, flow) {
    var det = Detent(flow), inside = false;
    wheelGuards.push(function (dy, e) {
      if (!enabled()) return false;
      var top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight, y = scrollY - top;
      if (y < -2 || y > span + 2) { inside = false; return false; }
      if (!inside) { inside = true; if (y < span * .5 ? dy > 0 : dy < 0) { det.hold(); glideTo(top + (dy > 0 ? 0 : span)); return true; } }
      var i = cur();
      if (dy > 0 && i === count - 1 && y >= span - 2 && !det.busy()) return false;
      if (dy < 0 && i === 0 && y <= 2 && !det.busy()) return false;
      var st = det(dy, e);
      if (st) go(Math.max(0, Math.min(count - 1, i + st)), top, span);
      return true;
    });
  }
  // the feel of landing somewhere: a tick (with sound on), a short buzz where the device allows it, a small give
  function landed(el) {
    Sound.tick();
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
    if (el) { el.classList.remove('settle'); void el.offsetWidth; el.classList.add('settle'); }
  }
  function smoothScroll() {
    if (reduce || matchMedia('(pointer: coarse)').matches) return;
    var target = scrollY, cur = scrollY, running = false, last = 0;
    function maxY() { return d.documentElement.scrollHeight - innerHeight; }
    function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } }
    glideTo = function (y) { if (!running) cur = scrollY; target = clamp(y, 0, maxY()); kick(); };
    function step(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      cur += (target - cur) * (1 - Math.exp(-.13 * 60 * dt));
      if (Math.abs(target - cur) < .4) { cur = target; running = false; }
      scrollTo(0, cur);
      if (running) requestAnimationFrame(step);
    }
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || html.classList.contains('intro-on')) return;
      if (e.target.closest && e.target.closest('.menu.open, .player.open, [data-lenis-prevent]')) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;
      e.preventDefault();
      for (var gi = 0; gi < wheelGuards.length; gi++) if (wheelGuards[gi](dy, e)) return;
      if (!running) cur = target = scrollY;
      target = clamp(target + dy * .9, 0, maxY());
      kick();
    }, { passive: false });
    addEventListener('scroll', function () { if (!running) cur = target = scrollY; }, { passive: true });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a || a.pathname !== location.pathname) return;
      var el = a.hash && d.getElementById(a.hash.slice(1));
      if (!el) return;
      e.preventDefault();
      if (!running) cur = scrollY;
      target = clamp(el.getBoundingClientRect().top + scrollY - 16, 0, maxY());
      history.replaceState(null, '', a.hash);
      kick();
    });
  }

  /* ---------- Groups rise out of a blur as they scroll in (y 40, blur 8, 1s power4.out, 50ms stagger) ---------- */
  function groupReveal(sel) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = $$(sel).filter(function (el) { return !el.classList.contains('rv'); });
    els.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (entries) {
      var k = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.style.transitionDelay = (k++ * 50) + 'ms';
        el.classList.add('in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1200 + k * 50);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -18% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  smoothScroll();


  /* ---------- Hover ticks on things you can press (mouse only) ---------- */
  d.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest('.nav-btn, .btn-chrome, .card, .film, .helix-nav button, .helix-open, .chap-ctrl button, .menu li a, .article-card, .link-arrow, .pill-link, a.cs-card');
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    Sound.tick();
  });

  /* ---------- Cue's hello: it pops up in the middle of the page and says nothing yet. It asks first: "Unlock voice" or
     "Continue without it". With the voice, it says who it is and who Akshaan is, out loud, then heads for its seat.
     Without, it goes straight to its last line ("This is Akshaan...") in writing only, and the site stays quiet.
     Scrolling cuts the whole thing short. ---------- */
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function hello() {
    return new Promise(function (res) {
      var say = $('.seat-say', stage), who = $('.who'), lines = back ? [C.buddy.lines.heroBack] : C.buddy.intro, over = false;
      var token = 0, at = -1, safety, box = null, picked = false;
      function skipKey(e) {
        if (e.target && e.target.closest && e.target.closest('.intro-ask') && e.key !== 'Escape') return;   // Space and Enter press the buttons
        if (/^(ArrowDown|ArrowUp|PageDown|PageUp|Space| |End|Home|Escape)$/.test(e.key)) end();
      }
      function end() {
        if (over) return; over = true;
        removeEventListener('wheel', end); removeEventListener('touchmove', end); removeEventListener('keydown', skipKey);
        d.removeEventListener('voice-unlocked', again);
        clearTimeout(safety);
        Voice.stop();
        html.classList.remove('asking');
        stage.classList.add('leave');                    // its seat closes, so Cue sets off for the one in the hero
        setTimeout(function () { if (stage.parentNode) stage.parentNode.removeChild(stage); }, 600);
        res();
      }
      function arm(ms) { clearTimeout(safety); safety = setTimeout(end, ms); }
      // say the lines from `from` on; starting again (a newer token) quietly drops the older run
      function play(from) {
        var tok = ++token;
        (function next(i) {
          if (over || tok !== token) return;
          if (i >= lines.length) { wait(html.classList.contains('voice-held') ? 4500 : Sound.on ? 1100 : 1900).then(function () { if (tok === token) end(); }); return; }
          at = i;
          if (i === lines.length - 1) { if (who) who.classList.add('in'); Cue.gaze(-.9, -.55, 420, 2600); Cue.look('wink'); }   // "this is Akshaan": he appears, Cue looks his way
          Cue.tell(say, lines[i]).then(function () { if (tok === token) wait(90).then(function () { next(i + 1); }); });
        })(from);
      }
      function again() { if (!over && at >= 0) { arm(20000); play(0); } }
      // a label whose letters roll up and round, one after another, when the button is pointed at
      function roll(text) {
        var row = text.split('').map(function (ch, i) { return '<i style="--i:' + i + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</i>'; }).join('');
        return '<span class="roll" aria-hidden="true"><span>' + row + '</span><span>' + row + '</span></span>';
      }
      // the question, under Cue, once it has appeared: nothing is said or written until one of the two is chosen
      function ask() {
        box = d.createElement('div'); box.className = 'intro-ask';
        box.innerHTML = '<button type="button" class="ask-yes"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 4a5.5 5.5 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>' + roll('Unlock voice') + '</button>' +
          '<button type="button" class="ask-no">' + roll('Continue without it') + '</button>';
        box.firstChild.setAttribute('aria-label', 'Unlock voice'); box.lastChild.setAttribute('aria-label', 'Continue without it');
        stage.appendChild(box); stage.classList.add('asking'); html.classList.add('asking');
        requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('in'); }); });
        box.firstChild.addEventListener('click', function () { pick(true); });
        box.lastChild.addEventListener('click', function () { pick(false); });
      }
      function pick(voice) {
        if (over || picked) return; picked = true;
        box.classList.remove('in');
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); stage.classList.remove('asking'); html.classList.remove('asking'); }, 220);
        if (voice) { if (Sound.on) Sound.unlock(); else Sound.set(true); }      // the click is what lets the browser play it
        else if (Sound.on) Sound.set(false);
        arm(20000);
        wait(260).then(function () { if (!over) play(voice ? 0 : lines.length - 1); });
      }
      addEventListener('wheel', end, { passive: true }); addEventListener('touchmove', end, { passive: true }); addEventListener('keydown', skipKey);
      d.addEventListener('voice-unlocked', again);
      scrollTo(0, 0);
      Cue.fx({ a: 0, s: .4 });
      var set = window.VOICE && VOICE.lines && VOICE.lines[Voice.id];
      lines.forEach(function (l) { var v = set && set[l]; if (v) { var a = new Audio(); a.preload = 'auto'; a.src = ROOT + v.src; } });
      wait(120).then(function () {
        if (over) return;
        Cue.hop(); Sound.sparkle();
        tween(800, outExpo, function (e) { Cue.fx({ a: e, s: .4 + .6 * e }); });
        return wait(520);
      }).then(function () { if (!over) ask(); });
    });
  }
  // once the browser lets the voice play, Cue says the line it is sitting next to (the hello handles its own)
  d.addEventListener('voice-unlocked', function () { if (cueOk && !html.classList.contains('intro-on')) Cue.replay(); });
  var started = (introOn ? hello() : Promise.resolve()).then(function () {
    var hadHello = introOn;
    html.classList.remove('intro-on'); html.classList.add('ready');
    if (hadHello || !cueOk || reduce) return;
    // no hello this time: Cue just pops in at its seat
    Cue.fx({ a: 0, s: .5 });
    setTimeout(function () { Cue.hop(); Sound.pop(); tween(700, outExpo, function (e) { Cue.fx({ a: e, s: .5 + .5 * e }); }); }, 350);
  });

  if (page === 'home') home();
  // Back (or Forward) returns to where the page was left, without the hello: remember the place on the way out
  addEventListener('pagehide', function () { try { sessionStorage.setItem('aks-y:' + location.pathname, String(Math.round(scrollY))); } catch (e) {} });
  (function () {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (!nav || nav.type !== 'back_forward') return;
    var y = 0; try { y = +sessionStorage.getItem('aks-y:' + location.pathname) || 0; } catch (e) {}
    if (y) requestAnimationFrame(function () { requestAnimationFrame(function () { scrollTo(0, y); }); });
  })();
  if (page === 'films') films();
  if (page === 'sub') started.then(revealAll);
  groupReveal(page === 'home'
    ? '.helix, .clients-side, .logo-grid, .chapters .kicker, .chap-title, .chap-text, .chap-ctrl, .edu-title, .edu .stats, .edu-close, .reel-head, .reel-cap, .explore .kicker, .explore .head, .cards > .card, .explore > .article-card, .explore .more, .life > *, .mentors, .closing .kicker-row, .closing > h2, .closing > p, .closing > .ctas, .outro, .foot'
    : page === 'films' ? '.fsec-head, .fgrid > .film, .series > h3, .series > p, .closing > h2, .closing > p, .foot'
      : '.cs-hero > *:not(.seat), .cs-section > *:not(.seat), .cs-foot > *, .foot');

  /* =================================================================== HOME */
  function home() {
    /* Numbers count up as they arrive */
    function countUp(els) {
      els.forEach(function (b, k) {
        var raw = b.dataset.count, m = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
        if (!m || reduce) return;
        var n = parseFloat(m[2].replace(/,/g, '')), comma = m[2].indexOf(',') > -1, t0 = performance.now() + k * 120, dur = 1300;
        (function tick(now) {
          var p = clamp((now - t0) / dur, 0, 1), v = Math.round(n * ease(p));
          var s = comma ? v.toLocaleString('en-US') : String(v);
          if (p < 1 && Math.random() < .35) s = s.replace(/\d$/, String(Math.floor(Math.random() * 10)));
          b.textContent = m[1] + (n >= 10 && s.length < 2 ? '0' + s : s) + m[3];
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }

    /* The identity under the name keeps changing: the old one rolls up and out, the next rolls in from below */
    var roleEl = $('[data-role]'), roles = C.hero.roles, ri = 0;
    function roleSpan(t) { var s = d.createElement('span'); s.textContent = t; return s; }
    var roleNow = roleSpan(roles[0]); roleEl.appendChild(roleNow);
    if (!reduce) setInterval(function () {
      if (d.hidden || html.classList.contains('intro-on')) return;
      ri = (ri + 1) % roles.length;
      var next = roleSpan(roles[ri]), old = roleNow;
      next.className = 'below'; roleEl.appendChild(next);
      roleEl.style.width = old.offsetWidth + 'px'; next.offsetWidth;
      roleEl.style.width = next.offsetWidth + 'px';
      next.className = ''; old.className = 'above'; roleNow = next;
      setTimeout(function () { if (old.parentNode) roleEl.removeChild(old); }, 700);
    }, 2400);

    /* 01 Hero. The first screen stays put while the introduction is read, and everything in it moves with the scroll
       itself. Each stretch of scroll reads a paragraph: its words light up, then the text glides up to the next one.
       Photos sit one below the other beside it and glide up with it. What has been read, and what is still to come,
       stays faint. Where the screen is too small to hold still (phones), the paragraphs simply light as they pass. */
    var heroEl = $('[data-hero]'), track = $('[data-story]'), view = track.parentNode, story = C.hero.story, SN = story.length;
    track.innerHTML = story.map(function (s) {
      var out = '';
      s.text.split(/\s+/).forEach(function (w) {
        if (w[0] === '*') { out += '<em>'; w = w.slice(1); }
        var m = /\*([.,;:!?]*)$/.exec(w);
        out += '<span>' + esc(m ? w.slice(0, m.index) : w) + '</span>' + (m ? '</em>' + (m[1] ? '<span>' + esc(m[1]) + '</span>' : '') : '') + ' ';
      });
      return '<p>' + out + '</p>';
    }).join('');
    var ps = $$('p', track), words = ps.map(function (p) { return $$('span', p); }), ems = ps.map(function (p) { return $$('em', p); }), litN = ps.map(function () { return -1; });
    // Hand-drawn marks, as on atulkhola.com: a loose loop drawn round a short phrase, a drawn line under a longer one,
    // and a couple of glints where a loop closes. They draw themselves as the words are read.
    var NS = 'http://www.w3.org/2000/svg', marksSvg = document.createElementNS(NS, 'svg'), allEms = [];
    marksSvg.setAttribute('class', 'marks'); marksSvg.setAttribute('aria-hidden', 'true');
    track.appendChild(marksSvg);
    ems.forEach(function (list, pi) { list.forEach(function (em) { em._pi = pi; allEms.push(em); }); });
    function rnd(seed) { var x = Math.sin(seed * 999.13) * 43758.5453; return x - Math.floor(x); }
    function smoothPath(pts) {                          // Catmull-Rom through the points, as cubic Béziers
      var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
          (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
      }
      return d;
    }
    function loop(x, y, w, h, s) {                      // a little more than one turn, starting top left, never quite round
      var cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 9, ry = h / 2 + 5, pts = [], n = 22, a0 = Math.PI * 1.08;
      for (var i = 0; i <= n; i++) {
        var t = i / n, a = a0 + t * Math.PI * 2.18, wob = 1 + (rnd(s + i) - .5) * .08 + t * .07;
        pts.push([cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob - t * 3]);
      }
      return smoothPath(pts);
    }
    function under(x, y, w, s) {                         // a quick pen line, a slight wave, lifting at the end
      var pts = [], n = 8;
      for (var i = 0; i <= n; i++) { var t = i / n; pts.push([x - 3 + t * (w + 8), y + Math.sin(t * Math.PI * 1.4 + s) * 1.6 + (rnd(s + i) - .5) * 1.4 - (t > .9 ? (t - .9) * 30 : 0)]); }
      return smoothPath(pts);
    }
    function glint(x, y, r) { return 'M' + x + ' ' + (y - r) + 'L' + x + ' ' + (y + r) + 'M' + (x - r) + ' ' + y + 'L' + (x + r) + ' ' + y; }
    function drawMarks() {
      var base = track.getBoundingClientRect();
      marksSvg.innerHTML = '';
      marksSvg.setAttribute('width', track.offsetWidth); marksSvg.setAttribute('height', track.offsetHeight);
      allEms.forEach(function (em, k) {
        // the browser gives a box per word; join them into one box per line
        var rects = [], g = document.createElementNS(NS, 'g'), html = '';
        [].forEach.call(em.getClientRects(), function (r) {
          if (!r.width) return;
          var line = rects.filter(function (q) { return Math.abs(q.top - r.top) < 4; })[0];
          if (line) { line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right); line.width = line.right - line.left; }
          else rects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height });
        });
        if (!rects.length) return;
        var r0 = rects[0], short = rects.length === 1 && em.textContent.length <= 20;
        if (short) {
          var x = r0.left - base.left, y = r0.top - base.top, w = r0.width, h = r0.height;
          html += '<path class="pen" d="' + loop(x, y + 2, w, h - 4, k * 7) + '"/>';
          html += '<path class="glint" style="--gd:.55s" d="' + glint(x + w + 14, y - 4, 5) + '"/><path class="glint" style="--gd:.68s" d="' + glint(x + w + 24, y + 8, 3) + '"/>';
        } else {
          rects.forEach(function (r, j) { html += '<path class="pen" style="--pd:' + (j * .35) + 's" d="' + under(r.left - base.left, r.bottom - base.top + 1, r.width, k * 7 + j) + '"/>'; });
        }
        g.innerHTML = html;
        g.dataset.p = em._pi;
        if (opP && opP[em._pi] != null) g.style.opacity = opP[em._pi];
        marksSvg.appendChild(g);
        [].forEach.call(g.querySelectorAll('.pen'), function (p) { var L = Math.ceil(p.getTotalLength()) + 2; p.style.strokeDasharray = L; p.style.setProperty('--len', L); });
        em._mark = g;
        if (em.classList.contains('lit')) g.classList.add('on');
      });
    }
    drawMarks();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(drawMarks);
    addEventListener('resize', function () { clearTimeout(drawMarks.t); drawMarks.t = setTimeout(drawMarks, 150); });
    var statsEl = $('[data-stats]'), rowsHTML = '';
    story.forEach(function (s, i) { (s.record || []).forEach(function (r) { rowsHTML += '<li data-b="' + i + '"><span>' + esc(r.label) + '</span><b data-count="' + esc(r.value) + '">' + esc(r.value) + '</b></li>'; }); });
    statsEl.innerHTML = rowsHTML;
    var rowEls = $$('li', statsEl);
    // the photo groups: three small blocks each, tilted, dropped into the open space beside the text
    var SHOTS = M.shots || {}, shotsEl = $('[data-shots]'), SLOTS = {    // where the photos sit, by how many there are
      1: [{ l: 12, t: 16, w: 52, r: -4 }],
      2: [{ l: 4, t: 2, w: 42, r: -5 }, { l: 50, t: 36, w: 46, r: 4 }],
      3: [{ l: 4, t: 0, w: 38, r: -6 }, { l: 52, t: 30, w: 44, r: 4 }, { l: 10, t: 64, w: 36, r: -3 }]
    }, SHAPE = { tall: '4 / 5', wide: '4 / 3', square: '1 / 1' };
    shotsEl.innerHTML = Object.keys(SHOTS).map(function (k) {
      return SHOTS[k].map(function (sh, j) {
        var set = SLOTS[Math.min(3, SHOTS[k].length)], sl = set[j % set.length];
        return '<figure data-b="' + k + '" style="left:' + sl.l + '%;top:' + sl.t + '%;width:' + sl.w + '%;--r:' + sl.r + 'deg;--d:' + (j * 90) + 'ms;aspect-ratio:' + (SHAPE[sh[1]] || '1 / 1') + '"><div class="print"><img src="' + sh[0] + '" alt="" decoding="async" loading="lazy"' + (sh[2] ? ' style="object-position:' + sh[2] + '"' : '') + '></div></figure>';
      }).join('');
    }).join('');
    var shotEls = $$('figure', shotsEl);
    var stepEl = $('[data-story-step]'), heroSeat = $('[data-hero-seat]'), beat = -1, pinned = false, heroLive = false;
    // the opening paragraph is already read when the page arrives, so it takes only a short stretch of scroll
    var W = story.map(function (s, i) { return i ? 1 : .4; }), CUM = [0], TOTAL = 0;
    W.forEach(function (w) { TOTAL += w; CUM.push(TOTAL); });
    var READ = .6;                                       // share of a paragraph's stretch spent reading it; the rest glides on
    var tY = null, opP = [];
    function two(n) { return (n < 10 ? '0' : '') + n; }
    function smooth(t) { return t * t * (3 - 2 * t); }
    // Words darken one after another at a reading pace, however fast the scroll gets there (a snap jumps straight to the
    // end of a paragraph; the words still follow on one by one). Going back, they fade faster.
    var shownN = ps.map(function () { return 0; }), lastLT = performance.now(), LDT = 0, PACE = 16, BACK = 45;
    function light(i, k, instant) {
      var ws = words[i], target = k * ws.length, cur = shownN[i];
      cur = instant ? target : cur < target ? Math.min(target, cur + PACE * LDT) : Math.max(target, cur - BACK * LDT);
      shownN[i] = cur;
      var n = Math.ceil(cur - 1e-6);
      if (litN[i] === n) return; litN[i] = n;
      ws.forEach(function (w, j) { w.classList.toggle('lit', j < n); });
      ems[i].forEach(function (em) { var on = em.lastElementChild.classList.contains('lit'); em.classList.toggle('lit', on); if (em._mark) em._mark.classList.toggle('on', on); });
    }
    function at(list, x) {                               // a position between two items' offsets
      var i = Math.max(0, Math.min(list.length - 1, Math.floor(x))), j = Math.min(list.length - 1, i + 1);
      return list[i] + (list[j] - list[i]) * (x - i);
    }
    function fade(els, store, x, behind, ahead, grey) {
      els.forEach(function (el, i) {
        var d = i - x, o = d < 0 ? Math.max(behind, 1 + d * 1.7) : Math.max(ahead, 1 - d * 1.1);
        if (store[i] == null || Math.abs(store[i] - o) > .005) {
          store[i] = o; el.style.opacity = o.toFixed(3);
          if (grey) el.style.filter = 'grayscale(' + Math.min(1, Math.abs(d) * 1.6).toFixed(2) + ')';   // only the photo being read is in colour
        }
      });
    }
    function dress() {
      if (!cueOk || reduce || !heroLive || Cue.at() !== heroSeat) return;
      Cue.don(story[beat].wear || 'none');
      if (story[beat].look) Cue.look(story[beat].look);
    }
    function setBeat(b) {
      if (b === beat) return;
      var first = beat < 0; beat = b;
      rowEls.forEach(function (li) {
        var rb = +li.dataset.b, on = rb <= b;
        if (on && !li.classList.contains('on') && heroLive) countUp([li.lastElementChild]);
        li.classList.toggle('on', on); li.classList.toggle('now', rb === b);
      });
      stepEl.innerHTML = '<b>' + two(b + 1) + '</b> / ' + two(SN);
      shotEls.forEach(function (f) { f.classList.toggle('on', heroLive && +f.dataset.b === b); });
      if (!first && heroLive) {
        dress(); landed(ps[b]);
      }
    }
    function heroFrame(vh) {
      if (reduce) return;
      var b = 0, i;
      if (!pinned) {
        ps.forEach(function (p, j) {
          var r = p.getBoundingClientRect(), k = j ? clamp((vh * .92 - r.top) / (r.height + vh * .08), 0, 1) : 1;
          light(j, k, true); if (k > 0) b = j;
        });
        setBeat(b);
        return;
      }
      var pos = progress(heroEl) * TOTAL;
      while (b < SN - 1 && pos >= CUM[b + 1]) b++;
      var frac = clamp((pos - CUM[b]) / W[b], 0, 1);
      setBeat(b);
      var lnow = performance.now(); LDT = Math.min(.1, (lnow - lastLT) / 1000); lastLT = lnow;
      for (i = 0; i < SN; i++) light(i, i <= b ? 1 : 0, true);   // the paragraph being read is at full strength the moment it arrives
      // where the reading is: on paragraph b, gliding towards the next one in the last part of its stretch
      var g = b + (b < SN - 1 ? smooth(clamp((frac - READ) / (1 - READ), 0, 1)) : 0);
      var offs = ps.map(function (p) { return p.offsetTop; });
      var target = view.clientHeight * .24 - at(offs, g);
      tY = tY == null ? target : tY + (target - tY) * .16;
      if (Math.abs(target - tY) < .2) tY = target;
      track.style.transform = 'translate3d(0,' + tY.toFixed(2) + 'px,0)';
      fade(ps, opP, g, 0, .28);   // read ones are gone, upcoming ones stay faint
      [].forEach.call(marksSvg.children, function (mg) { var o = opP[+mg.dataset.p]; if (o != null) mg.style.opacity = o; });   // and their marks with them
    }
    function heroMode() {
      // the screen holds still on anything wider than a phone and tall enough to fit both columns
      pinned = !reduce && innerWidth > 640 && innerHeight >= 600;
      heroEl.classList.toggle('pinned', pinned);
      heroEl.style.height = pinned ? 'calc(100svh + ' + Math.round(TOTAL * 52) + 'vh)' : '';
      if (!pinned) { track.style.transform = ''; ps.forEach(function (el) { el.style.opacity = ''; }); opP = []; tY = null; }
    }
    heroMode(); addEventListener('resize', heroMode);
    // When the scroll stops inside the first screen it settles on a paragraph, fully read: the next one if the scroll went
    // down, the one before if it went up. A big flick carries past several and settles on the next one after where it
    // stopped; once past the last paragraph the page is free to leave.
    // The wheel inside the first screen moves exactly one paragraph per gesture, then holds still until the gesture's
    // momentum has died away, so each paragraph locks into place. Past the last paragraph (or above the first) the
    // page scrolls on as normal. Keys and the scrollbar still settle through snapHero below.
    var acc = 0, lockUntil = 0, stepAt = 0, lastWheel = 0, lastAbs = 0;
    wheelGuards.push(function (dy) {
      if (!pinned || reduce || html.classList.contains('intro-on')) return false;
      var top = heroEl.getBoundingClientRect().top + scrollY, span = heroEl.offsetHeight - innerHeight, y = scrollY - top;
      var rests = story.map(function (s, b) { return (CUM[b] + (b ? READ * W[b] : 0)) / TOTAL * span; });
      var now = performance.now(), last = rests.length - 1;
      if (y < -2 || y > rests[last] + 6) return false;
      var ci = 0; rests.forEach(function (r, i) { if (Math.abs(r - y) < Math.abs(rests[ci] - y)) ci = i; });
      if (now < lockUntil) {
        // the same gesture still running (its momentum decays): swallow it. A fresh, stronger swipe starts a new step.
        var surge = Math.abs(dy) > lastAbs * 1.6 + 4 && now - stepAt > 380;
        lastAbs = Math.abs(dy); lastWheel = now;
        if (!surge) { lockUntil = Math.max(lockUntil, now + 140); return true; }
        acc = 0;
      }
      lastWheel = now; lastAbs = Math.abs(dy);
      if (dy > 0 && ci === last && y >= rests[last] - 2) return false;   // reading done: let the page go on
      if (dy < 0 && ci === 0 && y <= 2) return false;
      acc += dy;
      if (Math.abs(acc) < 18) return true;               // a nudge too small to count yet
      var to = clamp(ci + (acc > 0 ? 1 : -1), 0, last);
      acc = 0; stepAt = now; lockUntil = now + 620;
      glideTo(top + rests[to]);
      return true;
    });
    var snapT = 0, snapFrom = null;
    function snapHero() {
      var from = snapFrom; snapFrom = null;
      if (!pinned || reduce || html.classList.contains('intro-on')) return;
      var top = heroEl.getBoundingClientRect().top + scrollY, span = heroEl.offsetHeight - innerHeight, y = scrollY - top;
      if (y < 2 || y > span - 2) return;
      var rests = story.map(function (s, b) { return (CUM[b] + (b ? READ * W[b] : 0)) / TOTAL * span; });
      if (y > rests[rests.length - 1] + 4) return;
      var moved = from == null ? 0 : y - (from - top), to = null, i;
      if (moved > 3) { for (i = 0; i < rests.length; i++) if (rests[i] >= y - 2) { to = rests[i]; break; } }
      else if (moved < -3) { for (i = rests.length - 1; i >= 0; i--) if (rests[i] <= y + 2) { to = rests[i]; break; } }
      else { to = rests.reduce(function (a, r) { return Math.abs(r - y) < Math.abs(a - y) ? r : a; }, rests[0]); }
      if (to != null && Math.abs(to - y) > 2) glideTo(top + to);
    }
    addEventListener('scroll', function () {
      if (snapFrom == null) snapFrom = lastRestY;
      clearTimeout(snapT); snapT = setTimeout(function () { snapHero(); lastRestY = scrollY; }, 140);
    }, { passive: true });
    var lastRestY = scrollY;
    if (reduce) { ps.forEach(function (p, i) { light(i, 1, true); }); rowEls.forEach(function (li) { li.classList.add('on'); }); stepEl.hidden = true; }
    else setBeat(0);

    /* Cue's hello ends, then the hero rises and its first numbers count up */
    started.then(function () {
      revealAll(); heroLive = true;
      shotEls.forEach(function (f) { f.classList.toggle('on', +f.dataset.b === beat); });
      setTimeout(function () { countUp(rowEls.filter(function (li) { return li.classList.contains('on'); }).map(function (li) { return li.lastElementChild; })); }, 300);
    });

    /* 02 ShopOS: the work as a helix (js/helix.js), without grain or tags on the films. The front card plays its film; its
       logo and name sit in the corner. Scrolling over it turns it one card per swipe (past the last card, or above the
       first, the page carries on); it also turns by itself while in view, and drag, click, the arrows or the keyboard
       take over. Pointing at the front card lays an "Open case study" block over it, with its numbers beside it.
       No WebGL: the same work as a plain list of cards. */
    var hxItems = C.carousel.items, HXN = hxItems.length, HW = M.work || {}, hxHost = $('[data-helix]');
    var hxName = $('[data-hx-name]'), hxLogo = $('[data-hx-logo]'), hxCount = $('[data-hx-count]'), hxOpen = $('[data-hx-open]'), hxInfo = $('.helix-info');
    var hxBlurb = $('[data-hx-blurb]');
    // the caption: a brand's own wordmark says its name, so the line under it says what the work was; where there is no
    // wordmark the name is set in type
    function hxShow(i) {
      var it = hxItems[i], w = HW[it.id] || {};
      hxInfo.classList.add('swap');
      setTimeout(function () {
        hxLogo.innerHTML = w.logo ? '<img src="' + ROOT + w.logo + '" alt="' + esc(it.name) + '">' : w.mark ? '<img class="mark" src="' + ROOT + 'assets/brands/shopos-dark.svg" alt="">' : '';
        hxLogo.hidden = !w.logo && !w.mark;
        hxName.textContent = it.name; hxName.hidden = !!w.logo;
        hxBlurb.textContent = it.blurb;
        hxCount.innerHTML = '<b>' + (i < 9 ? '0' : '') + (i + 1) + '</b> / ' + (HXN < 10 ? '0' : '') + HXN;
        hxOpen.href = ROOT + it.href;
        hxInfo.classList.remove('swap');
      }, 180);
    }
    // twelve cards (the six engagements twice round) so the column is full and its seam falls out of sight
    var hxCards = hxItems.concat(hxItems).map(function (it) {
      var w = HW[it.id] || {};
      return { poster: w.clip && w.clip.poster, video: w.clip && w.clip.video, logo: w.logo ? ROOT + w.logo : null, mark: w.mark ? ROOT + 'assets/brands/shopos-light.svg' : null, label: it.name };
    });
    var helix = window.Helix && window.Helix(hxHost, {
      items: hxCards, unique: HXN, ratio: 16 / 9, fov: 38, label: 'ShopOS work', grain: false, badges: false, hover: false,
      onChange: function (i) { hxShow(i); landed(null); },
      onOpen: function (i) { location.href = ROOT + hxItems[i].href; }
    });
    if (!helix) {
      hxHost.classList.add('helix-off');
      hxHost.insertAdjacentHTML('afterbegin', '<ul class="helix-list">' + hxItems.map(function (it) {
        var w = HW[it.id] || {};
        return '<li><a href="' + ROOT + it.href + '">' + (w.clip ? '<img src="' + w.clip.poster + '" alt="" loading="lazy">' : '') + '<b>' + esc(it.name) + '</b><span>' + esc(it.blurb) + '</span></a></li>';
      }).join('') + '</ul>');
    } else {
      var hxStep = Detent();
      wheelGuards.push(function (dy, e) {
        if (!e.target.closest || !e.target.closest('[data-helix]')) return false;
        var at = helix.active();
        if (dy < 0) return false;                                       // scrolling up always moves the page, never the cards
        if (at === HXN - 1 && !hxStep.busy()) return false;             // through all the work: the page carries on
        var s = hxStep(dy, e);
        if (s) helix.step(s);
        return true;
      });
    }
    hxShow(0);
    $('[data-hx-prev]').addEventListener('click', function () { if (helix) helix.step(-1); });
    $('[data-hx-next]').addEventListener('click', function () { if (helix) helix.step(1); });

    $('[data-shop-paras]').innerHTML = C.carousel.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');

    /* 04 Films: a globe of work, after labs.griflan.com (our own build, in CSS 3D). The films lie in small groups on the
       surface of a very large sphere seen from just above it, so the ground curves away to a horizon. Scrolling rolls
       it toward you; dragging turns it any way you like, and it carries on a little when you let go; left alone it
       drifts. The ground is one endless sheet of plots that wraps round, bent over the sphere plot by plot. A tile
       plays its film while the pointer rests on it. */
    var floorEl = $('[data-floor]'), globeEl = $('[data-globe]'), limbEl = $('[data-globe-limb]'), hintEl = $('[data-globe-hint]'), reelSec = $('[data-reel]');
    var pool = [];
    (M.reel || []).forEach(function (it) { if (it) pool.push(it[0]); });
    Object.keys(M.films).forEach(function (k) {
      var f = M.films[k];
      [f.final, f.bts].concat(f.eps || []).forEach(function (c) { if (c && pool.indexOf(c) < 0) pool.push(c); });
    });
    var GX = 6, GY = 6, PX = 640, PY = 430, WX = GX * PX, WY = GY * PY, FAR = WY * .7;     // the sheet: 6 x 6 plots, then it repeats
    var R0 = 3000, P0 = 1200, TILT = 55 * Math.PI / 180, ROLL = 2100;                     // sphere, camera, how far a scroll through the section rolls it
    var floorStats = [['15,000', 'individualised ads'], ['2,000', 'assets a day, at peak'], ['40', 'episodes a series'], ['75%', 'shorter timelines']];
    // each plot holds one, two or three films, in four arrangements; which films is worked out from where the plot is,
    // so that the same film never turns up in two plots next to each other
    var gh = '', si = 0, NP = pool.length, SA = 3, SB = 7;
    (function () {                                       // two strides that keep every pair of neighbours apart, across the seams of the sheet too
      function apart(v) { v = ((v % NP) + NP) % NP; return Math.min(v, NP - v) >= 3; }
      for (var a = 3; a < NP - 2; a++) for (var b = 3; b < NP - 2; b++) {
        var ok = true;
        [0, 1, 1 - GX].forEach(function (dx) { [0, 1, -1, 1 - GY, GY - 1].forEach(function (dy) { if ((dx || dy) && !apart(a * dx + b * dy)) ok = false; }); });
        if (ok) { SA = a; SB = b; return; }
      }
    })();
    for (var gj = 0; gj < GY; gj++) for (var gi = 0; gi < GX; gi++) {
      var kind = (gi + 2 * gj) % 4, count = kind === 0 ? 1 : kind === 2 ? 2 : 3, base = gi * SA + gj * SB, cells = '';
      for (var ft = 0; ft < count; ft++) {
        if (count === 3 && ft === (kind === 1 ? 2 : 1) && (gj * GX + gi) % 3 === 1) { var stt = floorStats[si++ % floorStats.length]; cells += '<div class="ftile stat"><b>' + stt[0] + '</b><span>' + stt[1] + '</span></div>'; continue; }
        var c = pool[(base + ft) % NP];
        cells += '<a class="ftile" href="films.html" data-video="' + c.video + '" tabindex="-1" draggable="false"><img src="' + c.poster + '" alt="" loading="lazy" decoding="async" draggable="false"></a>';
      }
      gh += '<div class="gcell"><div class="fgroup k' + kind + '">' + cells + '</div></div>';
    }
    globeEl.innerHTML = gh;
    var gcells = [].map.call(globeEl.children, function (el, n) { return { el: el, bx: (n % GX) * PX, by: Math.floor(n / GX) * PY, on: true, op: '' }; });
    var G = { dirty: true };
    function globeFit() {
      var W = floorEl.clientWidth, H = floorEl.clientHeight, k = clamp(W / 1440, .5, 1.15);
      G.W = W; G.H = H; G.k = k; G.R = R0 * k; G.P = P0 * k; G.oy = H * .33;
      // the middle of the sheet sits a little below the middle of the screen, the sphere's centre far below and behind
      G.cy = H * .64 + G.R * Math.sin(TILT); G.cz = -200 * k - G.R * Math.cos(TILT);
      // the horizon: the outline of the sphere as the camera sees it. The whole view is slid up or down so that the top
      // of it sits at the same height on every screen, a little under the navigation
      var ey = G.cy - G.oy, ez = G.P - G.cz, K = ey * ey + ez * ez - G.R * G.R, A2 = K - ey * ey, pts = [];
      var d0 = Math.pow(ey * ez * G.P, 2) - A2 * G.P * G.P * (K - ez * ez), lift = A2 > 0 && d0 >= 0 ? Math.max(112, H * .175) - (G.oy + (ey * ez * G.P - Math.sqrt(d0)) / A2) : 0;
      G.oy += lift; G.cy += lift;
      floorEl.style.perspective = G.P.toFixed(1) + 'px'; floorEl.style.perspectiveOrigin = '50% ' + G.oy.toFixed(1) + 'px';
      globeEl.style.transform = 'translate3d(0,' + G.cy.toFixed(1) + 'px,' + G.cz.toFixed(1) + 'px) rotateX(' + TILT.toFixed(4) + 'rad)';
      for (var n = 0; n <= 48; n++) {
        var X = (n / 48 - .5) * (W + 40), disc = Math.pow(ey * ez * G.P, 2) - A2 * (G.P * G.P * (K - ez * ez) + K * X * X);
        var Y = A2 > 0 && disc >= 0 ? (ey * ez * G.P - Math.sqrt(disc)) / A2 : H * 2;
        pts.push((W / 2 + X).toFixed(1) + ' ' + Math.min(H + 2, G.oy + Y).toFixed(1));
      }
      limbEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      limbEl.querySelector('.limb-body').setAttribute('d', 'M-20 ' + (H + 2) + ' L' + pts.join(' L') + ' L' + (W + 20) + ' ' + (H + 2) + 'Z');
      limbEl.querySelector('.limb-line').setAttribute('d', 'M' + pts.join(' L'));
      G.dirty = true;
    }
    function globeOn() { return html.dataset.filmsec === 'globe'; }
    if (globeOn()) globeFit();
    addEventListener('resize', function () { if (globeOn()) globeFit(); });
    d.addEventListener('films-change', function () { if (globeOn()) { gPanY = null; globeFit(); } });
    if (hintEl && matchMedia('(pointer: coarse)').matches) hintEl.lastChild.textContent = 'Swipe sideways to look around';
    function mod(a, n) { return ((a % n) + n) % n; }
    var gPanX = 0, gPanY = null, gUserX = 0, gUserY = 0, gVX = 0, gVY = 0, gDrag = null, gHover = false, gT = 0, gLastX = 1e9, gLastY = 1e9, gBlock = 0;
    function floorFrame() {
      if (!globeOn()) { stripFrame(); return; }
      var rc = reelSec.getBoundingClientRect();
      if (rc.bottom < -60 || rc.top > innerHeight + 60) { gT = 0; return; }
      var now = performance.now(), dt = gT ? Math.min(50, now - gT) : 16; gT = now;
      if (!gDrag) {
        gUserX += gVX * dt; gUserY += gVY * dt;
        var fr = Math.pow(.95, dt / 16.7); gVX *= fr; gVY *= fr;
        if (!gHover && !reduce) gUserX -= dt * .012;                                       // left alone, it turns slowly
      }
      var ty = (reduce ? 0 : progress(reelSec) * ROLL) + gUserY;
      gPanX += (gUserX - gPanX) * .18; gPanY = gPanY == null ? ty : gPanY + (ty - gPanY) * .18;
      if (Math.abs(gPanX - gLastX) < .04 && Math.abs(gPanY - gLastY) < .04 && !G.dirty) return;
      gLastX = gPanX; gLastY = gPanY; G.dirty = false;
      var Rk = G.R, k = G.k, sT = Math.sin(TILT), cT = Math.cos(TILT), hw = G.W / 2;
      for (var n = 0; n < gcells.length; n++) {
        var c = gcells[n];
        var x = (mod(c.bx + gPanX, WX) - WX / 2) * k, y = (mod(c.by + gPanY + FAR, WY) - FAR) * k;
        var r = Math.sqrt(x * x + y * y), ph = r / Rk, show = ph < 1.4, op = 0, ux = 0, uy = 0, sp = 0;
        if (show) {
          if (r > .01) { ux = x / r; uy = y / r; }
          sp = Math.sin(ph);
          var cp = Math.cos(ph), nx = sp * ux, ny = sp * uy * cT - cp * sT, nz = sp * uy * sT + cp * cT;      // which way this plot faces
          var wx = Rk * nx, wy = G.cy + Rk * ny, wz = G.cz + Rk * nz, vx = -wx, vy = G.oy - wy, vz = G.P - wz;
          var facing = (nx * vx + ny * vy + nz * vz) / Math.sqrt(vx * vx + vy * vy + vz * vz);
          if (facing < .025 || vz < G.P * .22) show = false;                               // over the horizon, or under the camera
          else {
            var s = G.P / vz, m = 430 * k * s;
            if (Math.abs(wx * s) > hw + m || G.oy + (wy - G.oy) * s > G.H + m) show = false;   // off the screen
            else op = Math.min(1, (facing - .025) / .16);
          }
        }
        if (show !== c.on) { c.on = show; c.el.style.display = show ? '' : 'none'; }
        if (!show) continue;
        // bent over the sphere from the middle of the sheet: turned about the axis square to its direction, by its
        // distance over the radius; squeezed sideways by the amount the sphere's surface is narrower out there
        var e = (ph > .001 ? sp / ph : 1) - 1, tx = -uy, tyy = ux, off = k * e * tx * tyy;
        c.el.style.transform = 'rotate3d(' + tx.toFixed(4) + ',' + tyy.toFixed(4) + ',0,' + ph.toFixed(5) + 'rad) translateZ(' + Rk.toFixed(1) + 'px) matrix(' +
          (k * (1 + e * tx * tx)).toFixed(4) + ',' + off.toFixed(4) + ',' + off.toFixed(4) + ',' + (k * (1 + e * tyy * tyy)).toFixed(4) + ',0,0)';
        var o = op.toFixed(2); if (o !== c.op) { c.op = o; c.el.style.opacity = o; }
      }
    }
    // dragging turns it: with a mouse any way you like, with a finger sideways (up and down still scrolls the page)
    floorEl.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      gDrag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, touch: e.pointerType === 'touch' };
      gVX = gVY = 0;
    });
    addEventListener('pointermove', function (e) {
      if (!gDrag || e.pointerId !== gDrag.id) return;
      var dx = e.clientX - gDrag.x, dy = e.clientY - gDrag.y, now = performance.now(), dt = Math.max(4, now - gDrag.t);
      gDrag.x = e.clientX; gDrag.y = e.clientY; gDrag.t = now; gDrag.moved += Math.abs(dx) + Math.abs(dy);
      if (gDrag.moved > 5 && !gDrag.live) { gDrag.live = true; floorEl.classList.add('dragging'); if (hintEl) hintEl.classList.add('gone'); }
      var mx = dx * 1.25 / G.k, my = gDrag.touch ? 0 : dy * 2 / G.k;
      gUserX += mx; gUserY += my;
      gVX = gVX * .6 + mx / dt * .4; gVY = gVY * .6 + my / dt * .4;
    }, { passive: true });
    function gRelease(e) {
      if (!gDrag || e.pointerId !== gDrag.id) return;
      if (performance.now() - gDrag.t > 90) gVX = gVY = 0;                                 // held still before letting go: no throw
      if (gDrag.moved > 6) gBlock = performance.now() + 350;
      floorEl.classList.remove('dragging'); gDrag = null;
    }
    addEventListener('pointerup', gRelease); addEventListener('pointercancel', gRelease);
    floorEl.addEventListener('click', function (e) { if (performance.now() < gBlock) { e.preventDefault(); e.stopPropagation(); } }, true);   // a drag is not a click
    floorEl.addEventListener('dragstart', function (e) { e.preventDefault(); });
    floorEl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') gHover = true; });
    floorEl.addEventListener('pointerleave', function () { gHover = false; });
    // a sideways swipe on a trackpad turns it too
    floorEl.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { gUserX -= e.deltaX * 1.2 / G.k; if (hintEl) hintEl.classList.add('gone'); } }, { passive: true });
    // a tile, or a frame of film, plays its film while the pointer rests on it
    function playOnHover(host, sel) {
      host.addEventListener('pointerover', function (e) {
        var t = e.target.closest && e.target.closest(sel);
        if (!t || e.pointerType !== 'mouse' || reduce || gDrag || t.querySelector('video')) return;
        var v = d.createElement('video');
        v.muted = true; v.loop = true; v.playsInline = true; v.src = t.dataset.video;
        t.appendChild(v);
        v.play().then(function () { v.classList.add('on'); }).catch(function () {});
      });
      host.addEventListener('pointerout', function (e) {
        var t = e.target.closest && e.target.closest(sel);
        if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
        var v = t.querySelector('video'); if (v) { v.pause(); t.removeChild(v); }
      });
    }
    playOnHover(globeEl, '.ftile[data-video]');

    /* The other version of 04 Films: three strips of 35mm film, after the illustration on shopos.ai/about-us. Every
       frame is a film; the strips run past as you scroll, the middle one the other way, and creep along when left
       alone. A frame plays while the pointer rests on it. */
    var stripsEl = $('[data-strips]'), STRIPS = 3, stripRuns = [], sDrift = 0, sT = 0, sHover = false, sY = null;
    (function () {
      var per = Math.ceil(pool.length / STRIPS), h = '';
      for (var sn = 0; sn < STRIPS; sn++) {
        var fr = '';
        for (var rp = 0; rp < 2; rp++) for (var n = 0; n < per; n++) {            // the run is laid out twice so it can loop
          var c = pool[(sn + n * STRIPS) % pool.length];
          fr += '<a class="sframe" href="films.html" data-video="' + c.video + '" tabindex="-1" draggable="false"' + (rp ? ' aria-hidden="true"' : '') + '><img src="' + c.poster + '" alt="" loading="lazy" decoding="async" draggable="false"><i>' + (11 + sn * 7 + n) + '</i></a>';
        }
        h += '<div class="strip"><div class="strip-run">' + fr + '</div></div>';
      }
      stripsEl.innerHTML = h;
      stripRuns = $$('.strip-run', stripsEl);
    })();
    stripsEl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') sHover = true; });
    stripsEl.addEventListener('pointerleave', function () { sHover = false; });
    playOnHover(stripsEl, '.sframe[data-video]');
    var S_SPEED = [1, -.8, 1.15], S_START = [.1, .55, .3];
    function stripFrame() {
      var rc = reelSec.getBoundingClientRect();
      if (rc.bottom < -60 || rc.top > innerHeight + 60) { sT = 0; return; }
      var now = performance.now(), dt = sT ? Math.min(50, now - sT) : 16; sT = now;
      if (!sHover && !reduce) sDrift += dt * .018;
      var ty = (reduce ? 0 : progress(reelSec)) * innerHeight * 1.9 + sDrift;
      sY = sY == null ? ty : sY + (ty - sY) * .16;
      for (var n = 0; n < stripRuns.length; n++) {
        var run = stripRuns[n], loop = run.offsetHeight / 2; if (!loop) continue;
        run.style.transform = 'translate3d(0,' + (-mod(sY * S_SPEED[n] + S_START[n] * loop, loop)).toFixed(1) + 'px,0)';
      }
    }

    /* Brand dial */
    var dItems = C.dial.items, nD = dItems.length, step = 12, face = $('[data-dial-face]'), fh = '';
    for (var t = -120; t < 120; t++) fh += '<i class="tick' + (t % 8 === 0 ? ' major' : '') + '" style="transform:rotate(' + (t * 1.5) + 'deg)"></i>';
    var LOGOS = M.logos || {};
    function brandMark(name, cls) {                      // the brand's logo where we have it, its name in type where we do not
      var src = LOGOS[name];
      return src ? '<img class="blogo ' + (cls || '') + '" src="' + ROOT + src + '" alt="' + esc(name) + '" data-brand="' + esc(name.toLowerCase().replace(/[^a-z]+/g, '-')) + '" loading="lazy">' : esc(name);
    }
    dItems.forEach(function (b, i) { fh += '<div class="lab" data-lab="' + i + '" style="--a:' + (i * step) + 'deg;transform:rotate(' + (i * step) + 'deg)"><span>' + brandMark(b.brand) + '</span></div>'; });
    face.innerHTML = fh;
    var card = $('[data-dial-card]');
    card.innerHTML = dItems.map(function (b) { var m = M.dial[b.brand]; return m && m.poster ? '<img src="' + m.poster + '" alt="" loading="lazy">' : '<div class="wordcard">' + brandMark(b.brand, 'big') + '</div>'; }).join('');
    var cards = [].slice.call(card.children), labs = $$('[data-lab]', face), dialSec = $('[data-dial-sec]'), lineEl = $('[data-dial-line]'), curD = -1, rot = 0;
    function setDial(i) {
      if (i === curD) return;
      var firstD = curD < 0; curD = i;
      cards.forEach(function (c, j) { c.classList.toggle('on', j === i); });
      labs.forEach(function (l, j) { l.classList.toggle('on', j === i); l.style.opacity = Math.abs(j - i) > 3 ? '0' : ''; });
      lineEl.textContent = dItems[i].line;
      if (!firstD) landed(null);
    }
    setDial(0);
    stepThrough(dialSec, nD, function () { return curD; }, function () { return !reduce && getComputedStyle($('.dial-sticky')).position === 'sticky'; },
      function (n, top, span) { glideTo(top + n / (nD - 1) * span); }, true);   // keep scrolling and the dial keeps turning
    // however the page was scrolled (keys, the scrollbar, a finger), the dial never rests between two brands
    var dialIdle;
    addEventListener('scroll', function () {
      clearTimeout(dialIdle);
      dialIdle = setTimeout(function () {
        if (reduce || getComputedStyle($('.dial-sticky')).position !== 'sticky') return;
        var top = dialSec.getBoundingClientRect().top + scrollY, span = dialSec.offsetHeight - innerHeight, y = scrollY - top;
        if (y < 2 || y > span - 2) return;
        var to = Math.round(y / span * (nD - 1)) / (nD - 1) * span;
        if (Math.abs(to - y) > 2) glideTo(top + to);
      }, 170);
    }, { passive: true });


    /* Brands: a grid of squares, after mysa.io. Twelve names show at a time; every couple of seconds one square lets its
       name go and takes one that is not on show, so all of them come round. Cue sits beside the grid and looks at the
       square that changes. */
    var gridEl = $('[data-logo-grid]'), allBrands = [].concat.apply([], C.clients.rows), CELLS = 12;
    // logos first in the opening set, then the rest wait their turn
    allBrands.sort(function (a, b) { return (LOGOS[b] ? 1 : 0) - (LOGOS[a] ? 1 : 0); });
    var shown = allBrands.slice(0, CELLS), waiting = allBrands.slice(CELLS), lastCell = -1, gridSeen = false;
    function mark(name) { return '<span class="lmark">' + brandMark(name) + '</span>'; }
    gridEl.innerHTML = shown.map(function (n) { return '<div class="lcell">' + mark(n).replace('lmark', 'lmark in') + '</div>'; }).join('');
    var lcells = [].slice.call(gridEl.children);
    function swapLogo() {
      if (d.hidden || !gridSeen || !waiting.length) return;
      var open = []; lcells.forEach(function (c, i) { if (i !== lastCell && c.offsetParent) open.push(i); });
      if (!open.length) return;
      var i = open[Math.floor(Math.random() * open.length)], cell = lcells[i], old = cell.querySelector('.lmark.in');
      var next = waiting.shift(); waiting.push(shown[i]); shown[i] = next; lastCell = i;
      cell.insertAdjacentHTML('beforeend', mark(next));
      var neu = cell.lastChild;
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (old) { old.classList.remove('in'); old.classList.add('out'); } neu.classList.add('in'); }); });
      setTimeout(function () { if (old && old.parentNode) old.parentNode.removeChild(old); }, 700);
      // Cue glances at it, if it is sitting here
      var seat = $('.clients .seat');
      if (cueOk && Cue.at() === seat) {
        var a = seat.querySelector('.seat-slot').getBoundingClientRect(), b2 = cell.getBoundingClientRect();
        var dx = b2.left + b2.width / 2 - (a.left + a.width / 2), dy = b2.top + b2.height / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 1300);
      }
    }
    new IntersectionObserver(function (es) { gridSeen = es[0].isIntersecting; }, { threshold: .15 }).observe(gridEl);
    if (!reduce) setInterval(swapLogo, 1700);

    /* 06 Career: the chapter carousel */
    var ch = C.chapters.items, cur = 0, stage = $('[data-chap-stage]');
    stage.innerHTML = ch.map(function (c, i) { return '<div class="chap-card"><img src="' + M.chapters[i % M.chapters.length] + '" alt="' + esc(c.place) + '"></div>'; }).join('');
    var chEls = [].slice.call(stage.children);
    // each card takes its photo's own shape, fitted inside one box, so nothing gets cropped
    function fitChap(el) {
      var img = el.firstChild, ar = img.naturalWidth / img.naturalHeight || 1;
      var mob = innerWidth < 640, bw = mob ? 270 : 440, bh = mob ? 230 : 340, W, H;
      if (ar >= bw / bh) { W = bw; H = bw / ar; } else { H = bh; W = bh * ar; }
      el.style.width = W + 'px'; el.style.height = H + 'px'; el.style.marginLeft = -W / 2 + 'px'; el.style.top = (bh - H) / 2 + 'px';
    }
    chEls.forEach(function (el) { var img = el.firstChild; fitChap(el); if (!img.complete) img.addEventListener('load', function () { fitChap(el); }); });
    addEventListener('resize', function () { chEls.forEach(fitChap); setChap(cur); });
    function setChap(n, quiet) {
      var was = cur;
      cur = (n + ch.length) % ch.length;
      var w = innerWidth < 640 ? 280 : Math.min(640, innerWidth * .44);   // the jobs sit well apart
      chEls.forEach(function (el, i) {
        var o = ((i - cur) % ch.length + ch.length + ch.length / 2) % ch.length - ch.length / 2;
        el.className = 'chap-card' + (o === 0 ? '' : Math.abs(o) === 1 ? ' side' : ' gone');
        el.style.transform = 'translateX(' + (o * w) + 'px) scale(' + (o === 0 ? 1 : .78) + ')';
        el.style.zIndex = 10 - Math.abs(o);
      });
      var c = ch[cur];
      $('[data-chap-text]').innerHTML = '<blockquote>&ldquo;' + esc(c.quote) + '&rdquo;</blockquote><cite>' + esc(c.n + ' · ' + c.poster + ' · ' + c.place + ', ' + c.role + ', ' + c.years) + '</cite><cite style="margin-top:4px">' + esc(c.caption) + '</cite>';
      $('[data-chap-count]').textContent = (cur + 1) + ' / ' + ch.length;
      if (!quiet && was !== cur) landed(chEls[cur]);
    }
    setChap(0, true);
    /* The timeline holds the screen while it is read: each scroll gesture moves one job along (the arrows and a swipe on
       the pictures too, moving the page to match). Past the last job, or above the first, the page carries on. Phones and
       short screens get the plain carousel. */
    var chRun = $('[data-chap-run]'), chPinned = false;
    function chMode() {
      chPinned = !reduce && innerWidth > 640 && innerHeight >= 600;
      chRun.classList.toggle('pinned', chPinned);
      chRun.style.height = chPinned ? 'calc(100svh + ' + (ch.length - 1) * 60 + 'vh)' : '';
    }
    chMode(); addEventListener('resize', chMode);
    function chSpan() { return chRun.offsetHeight - innerHeight; }
    function chTop() { return chRun.getBoundingClientRect().top + scrollY; }
    function chGo(n) {
      n = Math.max(0, Math.min(ch.length - 1, n));
      if (chPinned) glideTo(chTop() + n / (ch.length - 1) * chSpan()); else setChap(n);
    }
    function chFrame() {
      if (chPinned) { var p = clamp((scrollY - chTop()) / Math.max(1, chSpan()), 0, 1), n = Math.round(p * (ch.length - 1)); if (n !== cur) setChap(n); }
      requestAnimationFrame(chFrame);
    }
    requestAnimationFrame(chFrame);
    stepThrough(chRun, ch.length, function () { return cur; }, function () { return chPinned; }, function (n) { chGo(n); });
    $('[data-chap-prev]').addEventListener('click', function () { chGo(cur - 1); });
    $('[data-chap-next]').addEventListener('click', function () { chGo(cur + 1); });
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; if (Math.abs(dx) > 40) chGo(cur + (dx < 0 ? 1 : -1)); sx = null; });
    addEventListener('resize', function () { setChap(cur); });

    $('[data-edu]').innerHTML = C.education.items.map(function (e) { return '<li><span><b>' + esc(e.place) + '</b> ' + esc(e.detail) + '</span><b>' + esc(e.years) + '</b></li>'; }).join('');

    /* Showreel */
    var sr = $('[data-showreel]'), loaded = false, bleed = 0, srIn = false;
    // the showreel is a music video: with sound on, its track fades up while it's on screen and fades away when you scroll off
    new IntersectionObserver(function (es) { srIn = es[0].isIntersecting; }, { threshold: .35 }).observe(sr);
    var vol = 0;
    setInterval(function () {
      var v = sr.querySelector('video'); if (!v) return;
      var activated = !navigator.userActivation || navigator.userActivation.hasBeenActive;
      var want = Sound.on && srIn && !document.hidden && activated && !reduce ? .7 : 0;
      vol += (want - vol) * (want > vol ? .12 : .25);
      if (vol < .01 && want === 0) { vol = 0; if (!v.muted) v.muted = true; return; }
      if (v.muted) { v.muted = false; if (v.paused) v.play().catch(function () {}); }
      v.volume = Math.max(0, Math.min(1, vol));
    }, 100);
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !loaded) { loaded = true; sr.innerHTML = '<video src="' + M.showreel.video + '" poster="' + M.showreel.poster + '" muted loop playsinline autoplay></video>'; var v = sr.querySelector('video'); if (reduce) v.pause(); } }, { rootMargin: '400px' }).observe(sr);


    /* 05 Cases and 07 Lab: the same cards */
    var labThumb = {
      creativeos: '<div class="lab-thumb" style="width:100%;height:100%"><div>intent &rarr; brief</div><div>brief &rarr; pods</div><div>pods &rarr; tokens</div><div>tokens &rarr; brand memory</div></div>',
      workflows: '<div class="lab-thumb" style="width:100%;height:100%"><div>load checkpoint</div><div>ksampler</div><div>python &middot; api</div><div>agent &rarr; review</div></div>',
      taste: '<div class="glyph g-os">&#10003;<small>human in the loop</small></div>',
      culture: '<img src="' + M.photos.team + '" alt="" loading="lazy" style="object-position:50% 60%">'
    };
    var caseThumb = {
      'diljit-dosanjh': '<div class="glyph g-mb"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.3"><circle cx="12" cy="12" r="9.5"/><path d="M10 8v8l6-4z"/></svg><small>live reels</small></div>',
      'gail-fire-simulation': '<div class="glyph g-im"><svg width="62" height="40" viewBox="0 0 32 20" fill="none" stroke="#fff" stroke-width="1.4"><rect x="1" y="3" width="30" height="14" rx="5"/><circle cx="9.5" cy="10" r="3"/><circle cx="22.5" cy="10" r="3"/><path d="M14 15q2-2.5 4 0"/></svg><small>vr training</small></div>'
    };
    function cardHTML(c, link, thumb) {
      return '<a class="card" href="' + link + '"><div class="thumb">' + thumb + '</div><h3>' + esc(c.title) + ' <em>· ' + esc(c.meta) + '</em></h3><p>' + esc(c.blurb) + '</p><div class="chips">' + c.chips.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><span class="go">' + esc(c.cta) + '</span></a>';
    }
    $('[data-cards="cases"]').innerHTML = C.cases.cards.map(function (c) {
      return cardHTML(c, 'case-studies/' + c.id + '.html', M.cases[c.id] ? '<img src="' + M.cases[c.id] + '" alt="" loading="lazy">' : caseThumb[c.id]);
    }).join('');
    $('[data-cards="lab"]').innerHTML = C.lab.cards.map(function (c) { return cardHTML(c, 'lab.html', labThumb[c.id]); }).join('');

    /* 08 About: photographs in the reel wall's tiles, and the people who shaped his thinking */
    $('[data-life]').innerHTML = M.life.map(function (t) {
      return '<div class="tile' + (t[0] ? '' : ' slot') + '">' + (t[0] ? '<img src="' + t[0] + '" alt="' + esc(t[1]) + '" loading="lazy">' : '<i>Photo to come</i>') + '<span class="tag">' + esc(t[1]) + '</span></div>';
    }).join('');
    $('[data-mentors]').innerHTML = C.about.mentors.map(function (m) {
      var w = m.replace(/^Prof\.\s*/, '').split(/\s+/);
      return '<li><div class="avatar" aria-hidden="true"><span>' + esc(w[0][0]) + '</span><span>' + esc((w[1] || w[0])[w[1] ? 0 : 1] || '').toUpperCase() + '</span></div><span>' + esc(m) + '</span></li>';
    }).join('');

    /* Scroll-driven frame */
    function onFrame() {
      var vh = innerHeight;
      heroFrame(vh);
      // showreel bleeds out to the edges as it rises (inset 4% 5% round 20px to nothing)
      if (!reduce) {
        var fr = sr.getBoundingClientRect(), bp = clamp((vh - fr.top) / (vh * .8), 0, 1);
        bleed += (bp - bleed) * .1; var q = 1 - bleed;
        sr.style.clipPath = 'inset(' + (4 * q).toFixed(2) + '% ' + (5 * q).toFixed(2) + '% round ' + (20 * q).toFixed(1) + 'px)';
      }
      floorFrame();
      // dial
      var dp = reduce ? 0 : progress(dialSec), f = dp * (nD - 1);
      rot += (-f * step - rot) * .22;
      face.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)'; face.style.setProperty('--rot', rot.toFixed(2) + 'deg');   // the names turn back by the same amount, so they stay level
      setDial(clamp(Math.round(f), 0, nD - 1));
      requestAnimationFrame(onFrame);
    }
    onFrame();
  }
  /* =================================================================== FILMS */
  function films() {
    var F = C.films, out = '';
    $('[data-films-title]').textContent = F.title; $('[data-films-sub]').textContent = F.sub;
    d.title = 'Films | Imagined by Akshaan';
    $('[data-subnav]').innerHTML = F.sections.map(function (s) { return '<a href="#' + s.id + '">' + s.n + ' ' + esc(s.label) + '</a>'; }).join('');
    var steps = { hybrid: ['Live shoot', 'AI worlds', 'AI compositing', 'Grade + edit'], vfx: ['Agency shoot', 'AI set design', 'Plate replacement', 'AI VFX'], generated: ['Script', 'AI cast + worlds', 'AI shots', 'Edit + sound'], dramas: ['Series bible', 'AI cast lock', 'AI episodes', 'Subtitles + sound'] };
    function film(c, label, cls) {
      return '<div class="film' + (cls || '') + '" data-src="' + c.video + '"><div class="media"><img src="' + c.poster + '" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="' + c.video + '"></video>' + (label ? '<span class="lbl">' + esc(label) + '</span>' : '') + '<span class="play">&#9654; ' + (c.dur ? c.dur : 'Watch') + '</span></div>';
    }
    F.sections.forEach(function (s) {
      out += '<section class="fsec wrap" id="' + s.id + '"><div class="fsec-head"><div><span class="kicker"><b>' + s.n + '</b>' + esc(s.label) + '</span><h2>' + esc(s.title) + '</h2></div><div><p>' + esc(s.body) + '</p><div class="steps">' + steps[s.id].map(function (x) { return '<span>' + x.toUpperCase() + '</span>'; }).join('') + '</div></div></div>';
      if (s.id === 'dramas') {
        s.items.forEach(function (it) {
          var m = M.films[it.id];
          out += '<div class="series"><h3>' + esc(it.title) + '<em>' + esc(it.tag) + '</em></h3><p>' + esc(it.caption) + '</p><div class="fgrid four">' + m.eps.map(function (e, i) { return film(e, 'EP 0' + (i + 1), ' v') + '</div>'; }).join('') + '</div></div>';
        });
      } else {
        var cols = s.items.length === 1 || s.id === 'hybrid' ? 'two' : 'three';
        out += '<div class="fgrid ' + cols + '">';
        s.items.forEach(function (it) {
          var m = M.films[it.id];
          if (m.bts && s.items.length === 1) out += film(m.bts, 'Before') + '<h3>' + esc(it.title) + '<em>BTS</em></h3><p>What the camera saw.</p></div>';
          out += film(m.final, m.bts && s.items.length === 1 ? 'After' : 'Final film') + '<h3>' + esc(it.title) + '<em>' + esc(it.tag) + '</em></h3><p>' + esc(it.caption) + '</p></div>';
        });
        out += '</div>';
      }
      out += '</section>';
    });
    $('[data-films]').innerHTML = out;

    // Hover preview + lightbox
    $$('.film').forEach(function (f) {
      var v = $('video', f);
      f.addEventListener('mouseenter', function () { if (reduce) return; if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('ready'); }, { once: true }); } v.play().catch(function () {}); });
      f.addEventListener('mouseleave', function () { v.pause(); });
      f.addEventListener('click', function () { openPlayer(f.dataset.src); });
    });
    var player = $('[data-player]'), pv = $('video', player);
    function openPlayer(src) { pv.src = src; player.classList.add('open'); pv.muted = false; pv.play().catch(function () {}); $('button', player).focus(); }
    function closePlayer() { pv.pause(); pv.removeAttribute('src'); pv.load(); player.classList.remove('open'); }
    $('button', player).addEventListener('click', closePlayer);
    player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') closePlayer(); });
    started.then(revealAll);
  }
})();
