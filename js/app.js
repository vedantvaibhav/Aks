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
  var MARKS = [['mix', 'Yellow and violet']];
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
  }
  function popOpen(open) { pop.hidden = !open; sndBtn.setAttribute('aria-expanded', String(open)); }
  if (pop) {
    pop.innerHTML = '<p>Cue\'s voice</p><button type="button" data-voice="">Off</button>' +
      Voice.list.map(function (v, i) { return '<button type="button" data-voice="' + esc(v.id) + '"><b>' + (i + 1) + '</b>' + esc(v.label) + '</button>'; }).join('') +
      (window.Cue ? '<p>Cue\'s look</p>' + Cue.styles.map(function (s) { return '<button type="button" data-style="' + s.id + '">' + esc(s.label) + '</button>'; }).join('') : '') +
      '<small>Here while the voice and look are being chosen.</small>';
    sndBtn.addEventListener('click', function (e) { e.stopPropagation(); popOpen(pop.hidden); });
    pop.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mark) { markSet(b.dataset.mark); Sound.tick(); }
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
          if (i === lines.length - 1) {                    // "this is Akshaan": he appears, Cue looks his way
            if (who) who.classList.add('in'); Cue.gaze(-.9, -.55, 420, 2600); Cue.look('proud');
            // and what he is fades in under his name as Cue gets to saying it (the second sentence)
            var roleAt = setInterval(function () {
              var on = say.querySelectorAll('.w.on').length;
              if (over || tok !== token || on >= 4) { clearInterval(roleAt); if (who && !over && tok === token) who.classList.add('role-in'); }
            }, 60);
          }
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
    ? '.stack, .grid-note, .sec-head > div:first-child, .work-brands, .reel-side, .series-grid > .scard, .series-sec .more, .cr-body, .shelf, .lab-cards > .lcard, .lab-open, .pinboard, .about-side, .sf-main, .sf-side, .sf-outro, .sf-base'
    : page === 'films' ? '.fsec-head, .fgrid > .film, .series > h3, .series > p, .closing > h2, .closing > p, .foot'
      : '.cs-hero > *:not(.seat), .cs-section > *:not(.seat), .cs-foot > *, .foot');

  /* =================================================================== HOME */
  function home() {
    function mod(a, n) { return ((a % n) + n) % n; }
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
      var cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 6, ry = h / 2 + 5, pts = [], n = 22, a0 = Math.PI * 1.08;
      for (var i = 0; i <= n; i++) {
        var t = i / n, a = a0 + t * Math.PI * 2.18, wob = 1 + (rnd(s + i) - .5) * .07 + t * .04;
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
        if (k % 2) g.setAttribute('class', 'v');           // every other mark is violet with yellow sparks; the rest the other way round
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
      1: [{ l: 12, t: 16, w: 52, r: 4.5 }],
      2: [{ l: 4, t: 2, w: 42, r: 5 }, { l: 50, t: 36, w: 46, r: -3 }],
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

    /* 02 ShopOS: the work as cards filed one behind the next, after the "case stack" reference (our own build, no
       libraries). The nearest card faces you; the ones behind stand off to the right showing a strip each. The row keeps
       moving sideways on its own and a little more as the page scrolls, and it loops. Pointing at a card stops the row,
       brings that card forward to face you a little larger, plays its film and dims the rest. The arrows, a sideways
       drag or a swipe move it by hand. The wheel is left alone, so the page always scrolls. */
    var hxItems = C.carousel.items, HXN = hxItems.length, HW = M.work || {}, stackEl = $('[data-stack]'), stageEl = $('[data-stack-stage]');
    var hxName = $('[data-hx-name]'), hxLogo = $('[data-hx-logo]'), hxCount = $('[data-hx-count]'), hxOpen = $('[data-hx-open]'), hxInfo = $('.stack-info'), hxBlurb = $('[data-hx-blurb]');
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
    // the six engagements twice round, so the row is always full
    var SKN = HXN * 2, FALLS = 1.5;
    stageEl.innerHTML = hxItems.concat(hxItems).map(function (it, k) {
      var w = HW[it.id] || {}, face = w.clip ? '<img src="' + w.clip.poster + '" alt="" loading="lazy" decoding="async" draggable="false">' :
        '<span class="sk-plate">' + (w.logo ? '<img src="' + ROOT + w.logo + '" alt="">' : esc(it.name)) + '</span>';
      return '<a class="sk-card" href="' + ROOT + it.href + '" draggable="false" tabindex="' + (k < HXN ? 0 : -1) + '" aria-label="' + esc(it.name + ': ' + it.blurb) + '"' + (w.clip ? ' data-video="' + w.clip.video + '"' : '') + '>' + face + '</a>';
    }).join('');
    var skCards = $$('.sk-card', stageEl), sk = { roll: 0, target: 0, hover: -1, lifts: skCards.map(function () { return 0; }), w: 400, front: -1, t: 0, drag: null, block: 0, lastY: scrollY };
    function skSlot(k) { return mod(k - sk.roll + FALLS, SKN) - FALLS; }
    function skFit() {
      var W = stageEl.clientWidth, H = stageEl.clientHeight;
      sk.w = Math.max(220, Math.min(W * (innerWidth < 640 ? .74 : .6), H * .78 * 1.6, 560));
      stageEl.style.setProperty('--sk-w', sk.w.toFixed(1) + 'px');
    }
    function skPlace() {
      var hov = sk.hover, lift = hov >= 0 ? sk.lifts[hov] : 0, hs = hov >= 0 ? skSlot(hov) : 0, w = sk.w, far = SKN - FALLS;
      for (var k = 0; k < SKN; k++) {
        var s = skSlot(k), x, z, rot, sc = 1;
        if (s >= 0) { x = s * .21 + s * s * .004; z = -s * .13; rot = Math.min(s, 1) * 30; }      // filed off to the right and back
        else { x = s * .7; z = 0; rot = 0; }                                                  // past the front it slips out to the left, under the edge
        var op = s < -.35 ? Math.max(0, 1 + (s + .35) / .75) : s > far - 2 ? Math.max(0, (far - s) / 2) : 1;
        if (hov >= 0 && lift > 0) {
          if (k === hov) { rot *= 1 - lift; z += lift * .12; x -= lift * Math.min(.1, s * .03); sc = 1 + lift * .06; }
          else { if (s < hs) x -= lift * .5; else x += lift * .04; }                              // the ones in front step aside
        }
        var el = skCards[k];
        el.style.transform = 'translate3d(' + (x * w).toFixed(1) + 'px,-50%,' + (z * w).toFixed(1) + 'px) rotateY(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        el.style.opacity = op.toFixed(3);
        el.style.setProperty('--dim', (hov >= 0 && k !== hov ? lift * .72 : 0).toFixed(3));   // all but the one pointed at go faint
        el.style.zIndex = k === hov ? 2000 : Math.round(1000 - s * 10);
        el.style.visibility = op <= 0.001 ? 'hidden' : 'visible';
      }
    }
    function skFrame() {
      var rc = stackEl.getBoundingClientRect();
      if (rc.bottom < -80 || rc.top > innerHeight + 80) { sk.t = 0; sk.lastY = scrollY; return; }
      var now = performance.now(), dt = sk.t ? Math.min(50, now - sk.t) : 16; sk.t = now;
      var dy = scrollY - sk.lastY; sk.lastY = scrollY;
      if (sk.hover < 0 && !sk.drag) {
        if (!reduce) sk.target += dt * .00021;                     // a card every five seconds or so
        sk.target += dy / 1100;                                    // and the page carries it along a little
      }
      sk.roll += (sk.target - sk.roll) * (reduce ? 1 : .1);
      for (var k = 0; k < SKN; k++) sk.lifts[k] += ((k === sk.hover ? 1 : 0) - sk.lifts[k]) * (reduce ? 1 : .14);
      var f = mod(Math.round(sk.roll), SKN) % HXN;
      if (f !== sk.front) { sk.front = f; if (sk.hover < 0) hxShow(f); }
      skPlace();
    }
    function skHover(k) {
      if (sk.hover === k) return;
      var was = sk.hover; sk.hover = k;
      stackEl.classList.toggle('lifting', k >= 0);
      if (was >= 0) { var ov = skCards[was].querySelector('video'); if (ov) { ov.pause(); skCards[was].removeChild(ov); } }
      if (k >= 0) {
        hxShow(k % HXN);
        if (cueOk) Cue.look('delighted');
        var el = skCards[k];
        if (el.dataset.video && !reduce && !el.querySelector('video')) {
          var v = d.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.src = el.dataset.video; el.appendChild(v);
          v.play().then(function () { v.classList.add('on'); }).catch(function () {});
        }
      } else { hxShow(sk.front < 0 ? 0 : sk.front); if (cueOk && Cue.at()) Cue.look(Cue.at().dataset.look || 'neutral'); }
    }
    skCards.forEach(function (el, k) {
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !sk.drag) skHover(k); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && sk.hover === k) skHover(-1); });
      el.addEventListener('focus', function () { skHover(k); });
      el.addEventListener('blur', function () { if (sk.hover === k) skHover(-1); });
      // on a touch screen the first tap brings a card forward, the second opens it
      el.addEventListener('click', function (e) { if (performance.now() < sk.block || (matchMedia('(hover: none)').matches && sk.hover !== k)) { e.preventDefault(); if (performance.now() >= sk.block) skHover(k); } });
    });
    stageEl.addEventListener('pointerdown', function (e) { if (!e.button) sk.drag = { id: e.pointerId, x: e.clientX, t: sk.target, moved: false }; });
    addEventListener('pointermove', function (e) {
      if (!sk.drag || sk.drag.id !== e.pointerId) return;
      var dx = sk.drag.x - e.clientX;
      if (!sk.drag.moved && Math.abs(dx) > 8) { sk.drag.moved = true; skHover(-1); stackEl.classList.add('dragging'); }
      if (sk.drag.moved) sk.target = sk.drag.t + dx / (sk.w * .32);
    }, { passive: true });
    function skUp(e) {
      if (!sk.drag || sk.drag.id !== e.pointerId) return;
      if (sk.drag.moved) { sk.target = Math.round(sk.target); sk.block = performance.now() + 350; landed(null); }
      stackEl.classList.remove('dragging'); sk.drag = null;
    }
    addEventListener('pointerup', skUp); addEventListener('pointercancel', skUp);
    stageEl.addEventListener('dragstart', function (e) { e.preventDefault(); });
    d.addEventListener('pointerdown', function (e) { if (sk.hover >= 0 && !e.target.closest('.sk-card')) skHover(-1); });
    $('[data-hx-prev]').addEventListener('click', function () { sk.target = Math.round(sk.target) - 1; landed(null); });
    $('[data-hx-next]').addEventListener('click', function () { sk.target = Math.round(sk.target) + 1; landed(null); });
    skFit(); addEventListener('resize', skFit);
    hxShow(0);

    $('[data-shop-paras]').innerHTML = C.carousel.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');

    /* 04 Work, the films: a paper reel (the kind a stereoscope takes), after the one on shopos.ai/about-us. Its windows
       are films. It turns slowly on its own and with the page, a window plays its film while the pointer rests on it,
       and a click opens the films page. */
    var pool = [];
    Object.keys(M.films).forEach(function (k) { var f = M.films[k]; [f.final].concat((f.eps || []).slice(0, 1)).forEach(function (c) { if (c && pool.indexOf(c) < 0) pool.push(c); }); });
    var vreel = $('[data-vreel]'), VW = 7, vh2 = '';
    for (var vi = 0; vi < VW; vi++) {
      var vc = pool[vi % pool.length], va = vi * 360 / VW;
      vh2 += '<a class="vwin" style="--a:' + va + 'deg" href="films.html" data-video="' + vc.video + '" tabindex="-1" draggable="false"><img src="' + vc.poster + '" alt="" loading="lazy" decoding="async" draggable="false"></a>' +
        '<i class="vnotch" style="--a:' + (va + 180 / VW) + 'deg"></i>';
    }
    vreel.innerHTML = '<div class="vreel-disc" data-vreel-disc>' + vh2 + '<span class="vhub"></span></div>';
    var vdisc = $('[data-vreel-disc]'), vAng = 0, vDrift = 0, vT = 0, vHover = false;
    function vFit() { vreel.style.setProperty('--d', vreel.offsetWidth + 'px'); }   // the windows' taper is worked out from the reel's size
    vFit(); addEventListener('resize', vFit);
    vreel.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') vHover = true; });
    vreel.addEventListener('pointerleave', function () { vHover = false; });
    vreel.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('.vwin');
      if (!t || e.pointerType !== 'mouse' || reduce || t.querySelector('video')) return;
      var v = d.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.src = t.dataset.video;
      t.appendChild(v);
      v.play().then(function () { v.classList.add('on'); }).catch(function () {});
    });
    vreel.addEventListener('pointerout', function (e) {
      var t = e.target.closest && e.target.closest('.vwin');
      if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
      var v = t.querySelector('video'); if (v) { v.pause(); t.removeChild(v); }
    });
    function vreelFrame() {
      var rc = vreel.getBoundingClientRect();
      if (rc.bottom < -80 || rc.top > innerHeight + 80) { vT = 0; return; }
      var now = performance.now(), dt = vT ? Math.min(50, now - vT) : 16; vT = now;
      if (!vHover && !reduce) vDrift += dt * .006;                                         // about a turn a minute
      var want = vDrift + (reduce ? 0 : (innerHeight - rc.top) * .06);                     // and a little more as the page moves
      vAng += (want - vAng) * .12;
      vdisc.style.transform = 'rotate(' + vAng.toFixed(2) + 'deg)';
    }
    // the showreel plays in the film player
    var player = $('[data-player]'), pv = $('video', player), playerBack = null;
    function closePlayer() { pv.pause(); pv.removeAttribute('src'); pv.load(); player.classList.remove('open'); if (playerBack) playerBack.focus(); }
    $('[data-showreel-open]').addEventListener('click', function () {
      playerBack = this; pv.src = M.showreel.video; pv.poster = M.showreel.poster; player.classList.add('open'); pv.muted = false; pv.play().catch(function () {}); $('button', player).focus();
    });
    $('button', player).addEventListener('click', closePlayer);
    player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && player.classList.contains('open')) closePlayer(); });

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


    /* 04 Work, the brands: a grid of squares, after mysa.io. Twelve names show at a time; every couple of seconds one
       square lets its name go and takes one that is not on show, so all of them come round. Cue looks at the square
       that changes. */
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
      var seat = $('#films .seat');
      if (cueOk && Cue.at() === seat) {
        var a = seat.querySelector('.seat-slot').getBoundingClientRect(), b2 = cell.getBoundingClientRect();
        var dx = b2.left + b2.width / 2 - (a.left + a.width / 2), dy = b2.top + b2.height / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 1300);
      }
    }
    new IntersectionObserver(function (es) { gridSeen = es[0].isIntersecting; }, { threshold: .15 }).observe(gridEl);
    if (!reduce) setInterval(swapLogo, 1700);

    /* 06 Career: the jobs in a list on the left, the one being read in the middle, its photo on the right. While the
       section holds the screen each scroll gesture moves one job along; the list and the arrows do the same. Phones and
       short screens get the plain version with the arrows. */
    var ch = C.chapters.items, cur = 0, stage = $('[data-chap-stage]'), chList = $('[data-chap-list]'), chText = $('[data-chap-text]');
    stage.innerHTML = ch.map(function (c, i) { return '<figure class="cr-photo"><img src="' + M.chapters[i % M.chapters.length] + '" alt="' + esc(c.place) + '" loading="lazy"></figure>'; }).join('');
    chList.innerHTML = ch.map(function (c, i) { return '<li><button type="button" data-chap-go="' + i + '"><small>' + esc(c.years) + '</small><span>' + esc(c.place) + '</span></button></li>'; }).join('');
    var chEls = [].slice.call(stage.children), chItems = $$('li', chList);
    function setChap(n, quiet) {
      var was = cur;
      cur = Math.max(0, Math.min(ch.length - 1, n));
      chEls.forEach(function (el, i) { el.classList.toggle('on', i === cur); el.classList.toggle('past', i < cur); });
      chItems.forEach(function (li, i) { li.classList.toggle('on', i === cur); });
      var c = ch[cur];
      chText.classList.add('swap');
      setTimeout(function () {
        chText.innerHTML = '<p class="cr-n">' + esc(c.n) + ' <span>/ ' + (ch.length < 10 ? '0' : '') + ch.length + '</span></p><h3>' + esc(c.role) + '</h3><p class="cr-place">' + esc(c.place) + ' · ' + esc(c.years) + '</p>' +
          '<blockquote>' + esc(c.quote) + '</blockquote><p class="cr-cap">' + esc(c.caption) + '</p>';
        chText.classList.remove('swap');
      }, quiet ? 0 : 160);
      $('[data-chap-count]').textContent = (cur + 1) + ' / ' + ch.length;
      if (!quiet && was !== cur) landed(chEls[cur]);
    }
    setChap(0, true);
    var chRun = $('[data-chap-run]'), chPinned = false;
    function chMode() {
      chPinned = !reduce && innerWidth > 900 && innerHeight >= 620;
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
    chList.addEventListener('click', function (e) { var b = e.target.closest('[data-chap-go]'); if (b) chGo(+b.dataset.chapGo); });

    /* Education: three records standing on a shelf, oldest first. Each sleeve is drawn here; the words sit under the shelf. */
    var SLEEVES = {
      'Prayag Sangeet Samiti': '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#e7a33c"/><circle cx="44" cy="44" r="22" fill="#f8e6b8"/><rect x="92" y="14" width="16" height="118" rx="5" fill="#27275f"/><circle cx="100" cy="146" r="46" fill="#27275f"/><g stroke="#f8e6b8" stroke-width="1.6"><path d="M95 18v150M98.5 18v154M101.5 18v154M105 18v150"/></g><circle cx="100" cy="146" r="9" fill="#e7a33c"/><path d="M0 186h200" stroke="#27275f" stroke-width="5"/></svg>',
      'Thapar Institute': '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#2450c8"/><g stroke="#fff" stroke-opacity=".16" stroke-width="1"><path d="M0 25h200M0 50h200M0 75h200M0 100h200M0 125h200M0 150h200M0 175h200M25 0v200M50 0v200M75 0v200M100 0v200M125 0v200M150 0v200M175 0v200"/></g><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"><circle cx="100" cy="100" r="44"/><circle cx="100" cy="100" r="15"/><g id="t"><rect x="92" y="38" width="16" height="16" rx="2"/></g><use href="#t" transform="rotate(45 100 100)"/><use href="#t" transform="rotate(90 100 100)"/><use href="#t" transform="rotate(135 100 100)"/><use href="#t" transform="rotate(180 100 100)"/><use href="#t" transform="rotate(225 100 100)"/><use href="#t" transform="rotate(270 100 100)"/><use href="#t" transform="rotate(315 100 100)"/></g><g stroke="#fff" stroke-width="1.2"><path d="M40 176h120M40 171v10M160 171v10"/></g></svg>',
      'IIM Ahmedabad': '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#c2522b"/><path d="M0 0h200v70L0 150z" fill="#d1633a"/><circle cx="138" cy="66" r="42" fill="#f3e4cf"/><circle cx="138" cy="66" r="42" fill="none" stroke="#8e3618" stroke-width="5"/><g fill="#8e3618"><path d="M14 200v-62a26 26 0 0 1 52 0v62z"/><path d="M74 200v-62a26 26 0 0 1 52 0v62z"/><path d="M134 200v-62a26 26 0 0 1 52 0v62z"/></g><g fill="#f3e4cf"><path d="M24 200v-60a16 16 0 0 1 32 0v60z"/><path d="M84 200v-60a16 16 0 0 1 32 0v60z"/><path d="M144 200v-60a16 16 0 0 1 32 0v60z"/></g></svg>'
    };
    var eduItems = C.education.items.slice().reverse();
    $('[data-edu]').innerHTML = '<div class="shelf-row">' + eduItems.map(function (e, i) {
      return '<div class="record" style="--i:' + i + '"><i class="vinyl"></i><div class="sleeve">' + ((M.sleeves || {})[e.place] ? '<img src="' + ROOT + M.sleeves[e.place] + '" alt="" loading="lazy">' : SLEEVES[e.place] || '') + '</div></div>';
    }).join('') + '</div><div class="shelf-board"></div><div class="shelf-caps">' + eduItems.map(function (e) {
      var parts = e.detail.split(' · ');
      return '<div><small>' + esc(e.years) + '</small><b>' + esc(e.place) + '</b><span>' + esc(parts[0]) + '</span>' + (parts[1] ? '<em>' + esc(parts[1]) + '</em>' : '') + '</div>';
    }).join('') + '</div>';

    /* 05 Cases: a numbered series. There are no approved pictures for these yet, so each card is a plate of colour with
       its number and the brand's name. */
    var TINTS = ['#e9e4d8', '#dfe7ea', '#ebe0e6', '#e2e8dc', '#e6e2ee', '#eee3d6'];
    $('[data-series]').innerHTML = C.cases.cards.map(function (c, i) {
      return '<a class="scard" href="case-studies/' + c.id + '.html"><div class="scard-art" style="--tint:' + TINTS[i % TINTS.length] + '"><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b><span>' + esc(c.brand) + '</span></div>' +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.meta) + '</p><span class="go">' + esc(C.cases.cta) + '</span></a>';
    }).join('');

    /* 07 Lab: four cards, each with a small drawing of what it is about */
    var LAB_ART = {
      creativeos: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="24" cy="40" r="9"/><circle cx="60" cy="18" r="9"/><circle cx="60" cy="62" r="9"/><circle cx="98" cy="40" r="9"/><path d="M32 35 52 23M32 45l20 12M69 22l21 13M69 58l21-13"/></svg>',
      workflows: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="12" width="34" height="20" rx="5"/><rect x="78" y="12" width="34" height="20" rx="5"/><rect x="43" y="50" width="34" height="20" rx="5"/><path d="M42 22h36M95 32v10q0 8-8 8H77M25 32v10q0 8 8 8h10"/></svg>',
      taste: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 40q46-44 92 0q-46 44-92 0z"/><circle cx="60" cy="40" r="13"/><path d="m54 40 5 5 8-10"/></svg>',
      culture: '<svg viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="38" cy="30" r="11"/><circle cx="82" cy="30" r="11"/><circle cx="60" cy="24" r="12"/><path d="M16 66q4-20 22-20M104 66q-4-20-22-20M36 68q3-26 24-26t24 26"/></svg>'
    };
    $('[data-cards="lab"]').innerHTML = C.lab.cards.map(function (c, i) {
      return '<a class="lcard l' + i + '" href="lab.html"><div class="lcard-art">' + (LAB_ART[c.id] || '') + '<b>' + (i < 9 ? '0' : '') + (i + 1) + '</b></div><h3>' + esc(c.title) + '</h3><p class="lcard-meta">' + esc(c.meta) + '</p><p>' + esc(c.blurb) + '</p>' +
        '<div class="chips">' + c.chips.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></a>';
    }).join('');

    /* 08 About: photographs pinned up like prints on a wall, and the people who shaped his thinking */
    $('[data-life]').innerHTML = M.life.filter(function (t) { return t[0]; }).map(function (t, i) {
      return '<figure class="polaroid p' + i + '"><i class="pin"></i><img src="' + t[0] + '" alt="' + esc(t[1]) + '" loading="lazy"' + (t[2] ? ' style="object-position:' + t[2] + '"' : '') + '><figcaption>' + esc(t[1]) + '</figcaption></figure>';
    }).join('');
    $('[data-mentors]').innerHTML = C.about.mentors.map(function (m) {
      var w = m.replace(/^Prof\.\s*/, '').split(/\s+/);
      return '<li><div class="avatar" aria-hidden="true"><span>' + esc(w[0][0]) + '</span><span>' + esc((w[1] || w[0])[w[1] ? 0 : 1] || '').toUpperCase() + '</span></div><span>' + esc(m) + '</span></li>';
    }).join('');

    /* Scroll-driven frame */
    function onFrame() {
      var vh = innerHeight;
      heroFrame(vh);
      vreelFrame();
      skFrame();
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
