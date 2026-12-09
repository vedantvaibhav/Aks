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
  $$('[data-c]').forEach(function (el) { var v = get(el.dataset.c); if (v != null) el.textContent = v; });
  if (page === 'home') { d.title = C.meta.title; $('meta[name=description]').setAttribute('content', C.meta.description); }
  $$('[data-mail]').forEach(function (a) { a.href = 'mailto:' + C.person.email; });
  $$('[data-linkedin]').forEach(function (a) { a.href = C.person.linkedin; });

  /* ---------- Menu ---------- */
  var menuItems = [['Home', 'index.html'], ['Work', 'index.html#work'], ['Films', 'films.html'], ['Chapters', 'index.html#about'], ['Explore', 'index.html#explore'], ['Contact', 'mailto:' + C.person.email]];
  var sheet = $('[data-menu-sheet]');
  sheet.innerHTML = '<div><ol>' + menuItems.map(function (m, i) {
    var cur = (page === 'films' && m[0] === 'Films') || (page === 'home' && m[0] === 'Home');
    return '<li><a href="' + m[1] + '"' + (cur ? ' aria-current="page"' : '') + ' style="transition-delay:' + (i * 40) + 'ms"><span>0' + (i + 1) + '</span>' + m[0] + '</a></li>';
  }).join('') + '</ol><div class="socials"><a href="' + C.person.linkedin + '" target="_blank" rel="noopener">LinkedIn &#8599;</a><a href="mailto:' + C.person.email + '">Email &#8599;</a><span>' + esc(C.person.location) + '</span></div></div>';
  var menuBtn = $('[data-menu]');
  function menu(open) { sheet.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); if (open) Sound.pop(); else Sound.tick(); }
  menuBtn.addEventListener('click', function () { menu(!sheet.classList.contains('open')); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) menu(false); });

  /* ---------- Sound toggles ---------- */
  $$('.nav [data-sound-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(Sound.on)); b.addEventListener('click', function () { Sound.set(!Sound.on); }); });

  /* ---------- Cue ---------- */
  var cueOk = window.Cue && Cue.init();

  /* ---------- Reveal ---------- */
  function revealAll() { $$('.reveal').forEach(function (el, i) { setTimeout(function () { el.classList.add('in'); }, i * 50); }); }

  /* ---------- Smooth scroll: wheel input eases toward its target (lerp .085, like the reference) ---------- */
  function smoothScroll() {
    if (reduce || matchMedia('(pointer: coarse)').matches) return;
    var target = scrollY, cur = scrollY, running = false, last = 0;
    function maxY() { return d.documentElement.scrollHeight - innerHeight; }
    function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } }
    function step(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      cur += (target - cur) * (1 - Math.exp(-.085 * 60 * dt));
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
    var el = e.target.closest && e.target.closest('.nav-btn, .btn-chrome, .card, .film, .ring-ctrl button, .chap-ctrl button, .menu li a, .article-card, .link-arrow');
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    Sound.tick();
  });
  if (page === 'home') home();
  if (page === 'films') films();
  html.classList.add('ready');
  groupReveal(page === 'home'
    ? '.launched .kicker, .ring-ctrl, .launched-foot, .statement .article-card, .clients h4, .chapters .kicker, .chap-text, .chap-ctrl, .reel-cap, .explore .kicker, .explore .head, .cards > .card, .closing > h2, .closing > p, .foot'
    : '.fsec-head, .fgrid > .film, .series > h3, .series > p, .closing > h2, .closing > p, .foot');

  /* =================================================================== HOME */
  function home() {
    /* Stats */
    $('[data-stats]').innerHTML = C.hero.stats.map(function (s) { return '<li><span>' + esc(s.label) + '</span><b data-count="' + esc(s.value) + '">' + esc(s.value) + '</b></li>'; }).join('');
    function countUp() {
      $$('[data-count]').forEach(function (b, k) {
        var raw = b.dataset.count, m = raw.match(/^([^\d]*)([\d,.]+)(.*)$/);
        if (!m || reduce) return;
        var n = parseFloat(m[2].replace(/,/g, '')), comma = m[2].indexOf(',') > -1, t0 = performance.now() + k * 120, dur = 1500;
        (function tick(now) {
          var p = clamp((now - t0) / dur, 0, 1), v = Math.round(n * ease(p));
          var s = comma ? v.toLocaleString('en-US') : String(v);
          if (p < 1 && Math.random() < .35) s = s.replace(/\d$/, String(Math.floor(Math.random() * 10)));
          b.textContent = m[1] + (n >= 10 && s.length < 2 ? '0' + s : s) + m[3];
          if (p < 1) requestAnimationFrame(tick);
        })(performance.now());
      });
    }

    /* Intro */
    var introOn = html.classList.contains('intro-on') && cueOk;
    if (!introOn) { html.classList.remove('intro-on'); html.classList.add('intro-skip'); revealAll(); setTimeout(countUp, 300); }
    else intro();

    function intro() {
      var term = $('.term'), text = $('[data-term-text]'), lines = $('[data-term-lines]'), hint = $('[data-hint]'), hello = $('[data-intro-hello]'), gate = $('.intro');
      var I = C.intro, state = 'typing', timers = [], win = {};
      function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
      function wait(ms) { return new Promise(function (res) { later(function () { res(state !== 'done'); }, ms); }); }

      // The chrome window: a squircle sized like the reference, with the terminal inset inside it
      function layout() {
        var S = Math.min(innerWidth * .86, 460, innerHeight * .5);
        win = { S: S, x: innerWidth / 2, y: innerHeight * .47 };
        var L = win.x - S / 2, T = win.y - S / 2;
        Object.assign(term.style, { left: L + S * .075 + 'px', top: T + S * .07 + 'px', width: S * .85 + 'px', height: S * .875 + 'px' });
        Object.assign(hint.style, { left: L + S * .045 + 'px', width: S * .91 + 'px', top: T + S - S * .045 - 48 + 'px' });
        var f = 14; text.style.fontSize = f + 'px';
        for (var k = 0; k < 8 && text.scrollHeight > S * .875 - 56 && f > 9; k++) { f -= .75; text.style.fontSize = f + 'px'; }
        if (state === 'typing' || state === 'ready' || state === 'running') Cue.set({ x: win.x, y: win.y, r: S / 2, morph: 0 });
      }

      var rows = [
        '<div class="ln o6">' + esc(I.handle) + '</div>',
        '<div class="ln o6" style="margin-top:4px">' + esc(I.hint) + '</div>',
        '<div class="ln" style="margin-top:4px"><span class="o5">~ $ </span><span data-type></span><span class="caret"></span></div>',
        '<div class="ln out o6">Need to install the following packages:</div>',
        '<div class="ln out o6">  ' + esc(I.pkg) + '</div>',
        '<div class="ln out o6">Ok to proceed? (y) y</div>',
        '<div class="ln out"> </div>'
      ];
      I.rows.forEach(function (r) {
        var sym = r.k === 'guide' ? '+ ' : r.k === 'ready' ? '&#10140; ' : '&#10004; ';
        rows.push('<div class="ln out">' + sym + '<span class="k">' + esc(r.k) + '</span>' + esc(r.v) + '</div>');
      });
      lines.innerHTML = rows.join('');
      var outs = $$('.ln.out', lines), typed = $('[data-type]', lines), cmd = I.cmd, n = 0;

      Cue.mode('intro'); Cue.faceAlpha(0); layout();
      addEventListener('resize', layout);
      // 1. The window surfaces out of a blur, then the text settles in
      Cue.fx({ a: 0, s: .94, b: 16 });
      tween(1400, outExpo, function (e) { Cue.fx({ a: e, s: .94 + .06 * e, b: 16 * (1 - e) }); });
      later(function () { tween(900, outExpo, function (e) { text.style.opacity = e; text.style.transform = 'translateY(' + (8 * (1 - e)).toFixed(2) + 'px)'; }); }, 500);
      // 2. The command types itself out, one key at a time
      function type() {
        if (state !== 'typing') return;
        typed.textContent = cmd.slice(0, ++n); Sound.key();
        if (n < cmd.length) later(type, 45 + Math.random() * 70); else ready();
      }
      later(type, 1000);
      // 3. Then it waits for you
      function ready(quiet) {
        typed.textContent = cmd; state = 'ready';
        if (quiet) return;
        hint.style.visibility = 'visible';
        later(function () {
          tween(1100, outExpo, function (e) { hint.style.opacity = e; hint.style.transform = 'translateY(' + (12 * (1 - e)).toFixed(2) + 'px)'; hint.style.filter = 'blur(' + (6 * (1 - e)).toFixed(2) + 'px)'; });
          hint.classList.add('pulse');
        }, 150);
      }
      // 4. Run: the output prints line by line, then the window melts into Cue
      function run() {
        if (state === 'typing') { timers.forEach(clearTimeout); text.style.opacity = 1; text.style.transform = ''; ready(true); }
        if (state !== 'ready') return;
        state = 'running'; hint.classList.remove('pulse');
        var c = $('.caret', lines); if (c) c.parentNode.removeChild(c);
        var h0 = parseFloat(hint.style.opacity) || 0;
        tween(250, inQuad, function (e) { hint.style.opacity = h0 * (1 - e); hint.style.transform = 'translateY(' + 8 * e + 'px)'; hint.style.filter = 'blur(' + 4 * e + 'px)'; });
        Sound.enter();
        var last = 0;
        outs.forEach(function (el, i) {
          var at = i < 4 ? i * 120 : 600 + (i - 4) * 220; last = at;
          later(function () { el.classList.add('on'); var tx = el.textContent.trim(); if (!tx) return; if (tx[0] === '\u2714') Sound.check(i); else if (tx[0] === '+') Sound.sparkle(); else Sound.note(i); }, at);
        });
        later(melt, last + 600);
      }
      function melt() {
        if (state === 'done') return;
        state = 'melting';
        [text, hint].forEach(function (el, i) {
          var o = parseFloat(getComputedStyle(el).opacity);
          later(function () { tween(280, inQuad, function (e) { el.style.opacity = o * (1 - e); el.style.transform = 'translateY(' + (-6 * e) + 'px)'; el.style.filter = 'blur(' + 6 * e + 'px)'; }); }, i * 40);
        });
        var st = Cue.state, r0 = st.r, r1 = 50;
        later(function () { term.style.display = 'none'; hint.style.display = 'none'; }, 400);
        // the window rounds off and shrinks in one slow, even move, with only a light liquid wobble on the way
        Sound.whoosh(1.9);
        tween(reduce ? 1 : 1900, sineInOut, function (e, p) {
          if (state === 'done') return;
          Cue.set({ r: r0 + (r1 - r0) * e, morph: e, melt: Math.pow(Math.sin(Math.PI * p), 2) * .5 });
        }).then(greet);
      }
      // 5. Cue wakes up, looks around and says hello
      async function greet() {
        if (state === 'done') return;
        state = 'greeting'; Cue.set({ melt: 0 });
        Cue.look('surprised'); Cue.faceAlpha(1); Cue.hop(); Sound.pop();
        if (!(await wait(450))) return;
        Cue.gaze(-.85, .05, 380); if (!(await wait(380))) return;
        Cue.gaze(.85, .05, 380); if (!(await wait(380))) return;
        Cue.gaze(0, 0, 400); if (!(await wait(200))) return;
        Cue.look('happy');
        if (!(await say(C.buddy.helloLines[0]))) return;
        if (!(await wait(250))) return;
        Cue.look('wink'); Cue.gaze(-.6, -.95, 1600, 5000);
        if (!(await say(C.buddy.helloLines[1]))) return;
        if (!(await wait(450))) return;
        finish();
      }
      function say(line) {
        var st = Cue.state;
        hello.style.left = (st.x - 160) + 'px'; hello.style.top = (st.y + st.r + 18) + 'px';
        hello.classList.remove('out');
        Cue.setLine(hello, line);
        return Cue.sayLine(hello).then(function () { return wait(650); })
          .then(function (ok) { if (!ok) return false; hello.classList.add('out'); return wait(300); });
      }
      function finish() {
        if (state === 'done') return;
        state = 'done'; timers.forEach(clearTimeout); Voice.stop();
        removeEventListener('resize', layout); removeEventListener('wheel', nudge); removeEventListener('touchmove', nudge);
        Cue.set({ melt: 0, morph: 1 }); Cue.faceAlpha(1); Cue.fx({ a: 1, s: 1, b: 0 });
        gate.style.transition = 'opacity .9s cubic-bezier(.55,.085,.68,.53)'; gate.style.opacity = 0;
        hello.classList.add('out');
        Cue.mode('seats');
        // The nav drops in while Cue glides to its seat, then the hero rises
        html.classList.remove('intro-on'); html.classList.add('intro-skip', 'intro-leaving');
        setTimeout(function () { html.classList.remove('intro-leaving'); }, 950);
        setTimeout(function () { revealAll(); setTimeout(countUp, 200); }, 700);
      }
      function skip() {
        if (state === 'done') return;
        timers.forEach(clearTimeout);
        term.style.display = 'none'; hint.style.display = 'none';
        Cue.set({ r: 50, morph: 1, melt: 0 }); Cue.look('happy');
        finish();
      }
      $('[data-run]').addEventListener('click', function (e) { e.stopPropagation(); run(); });
      term.addEventListener('click', run);
      $('[data-skip]').addEventListener('click', skip);
      addEventListener('keydown', function (e) { if (state === 'done') return; if (e.key === 'Enter') run(); else if (e.key === 'Escape') skip(); else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'PageDown') nudge(); });
      // scrolling or swiping starts it too; once Cue is saying hello, it skips ahead to the page (as the reference does)
      function nudge() { if (state === 'greeting') finish(); else run(); }
      addEventListener('wheel', nudge, { passive: true }); addEventListener('touchmove', nudge, { passive: true });
      $$('.sound-q button').forEach(function (b) {
        b.addEventListener('click', function () { var on = b.dataset.v === 'on'; Sound.set(on); $$('.sound-q button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); });
      });
      $$('.sound-q button').forEach(function (x) { x.setAttribute('aria-pressed', String((x.dataset.v === 'on') === Sound.on)); });
    }

    /* 01 Ring carousel */
    var ring = $('[data-ring]'), items = C.carousel.items, N = items.length, pos = 0, idx = 0;
    ring.innerHTML = items.map(function (it, i) {
      var ic = M.icons[it.id] || {}, inner;
      if (ic.img) inner = '<img src="' + ic.img + '" alt="" loading="lazy">';
      else if (ic.svg === 'cube') inner = '<div class="glyph ' + ic.glyph + '"><svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.3"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg><small>' + ic.small + '</small></div>';
      else if (ic.svg === 'vr') inner = '<div class="glyph ' + ic.glyph + '"><svg width="62" height="40" viewBox="0 0 32 20" fill="none" stroke="#fff" stroke-width="1.4"><rect x="1" y="3" width="30" height="14" rx="5"/><circle cx="9.5" cy="10" r="3"/><circle cx="22.5" cy="10" r="3"/><path d="M14 15q2-2.5 4 0"/></svg><small>' + ic.small + '</small></div>';
      else inner = '<div class="glyph ' + (ic.glyph || 'g-os') + '">' + esc(ic.text || it.name[0]) + (ic.small ? '<small>' + ic.small + '</small>' : '') + '</div>';
      return '<button class="ring-item" data-i="' + i + '" aria-label="' + esc(it.name) + '">' + inner + '</button>';
    }).join('');
    var ringEls = $$('.ring-item', ring), meta = $('[data-ring-meta]');
    function setMeta() {
      var it = items[((idx % N) + N) % N];
      meta.innerHTML = '<h3>' + esc(it.name) + '<em>' + esc(it.status) + '</em></h3><p>' + esc(it.blurb) + '</p><p style="font-size:11px">' + esc(it.meta) + '</p>';
    }
    function go(n) { idx = n; setMeta(); Sound.note(((idx % 8) + 8) % 8); }
    setMeta();
    $('[data-ring-prev]').addEventListener('click', function () { go(idx - 1); });
    $('[data-ring-next]').addEventListener('click', function () { go(idx + 1); });
    $('[data-ring-open]').addEventListener('click', function () { location.href = 'films.html'; });
    ringEls.forEach(function (el) { el.addEventListener('click', function () { if (drag.moved) return; var i = +el.dataset.i, o = ((i - idx) % N + N + N / 2) % N - N / 2; if (Math.abs(o) < .5) location.href = 'films.html'; else go(idx + Math.round(o)); }); });
    var drag = { on: false, x: 0, start: 0, moved: false };
    ring.addEventListener('pointerdown', function (e) { drag.on = true; drag.x = e.clientX; drag.start = pos; drag.moved = false; });
    addEventListener('pointermove', function (e) { if (!drag.on) return; var dx = e.clientX - drag.x; if (Math.abs(dx) > 5) drag.moved = true; pos = drag.start - dx / 180; });
    addEventListener('pointerup', function () { if (!drag.on) return; drag.on = false; if (drag.moved) go(Math.round(pos)); });
    function ringFrame() {
      if (!drag.on) pos += (idx - pos) * (reduce ? 1 : .1);
      var R = Math.min(560, innerWidth * .4);
      ringEls.forEach(function (el, i) {
        var o = ((i - pos) % N + N + N / 2) % N - N / 2, a = o * 2 * Math.PI / N;
        var x = Math.sin(a) * R, z = (Math.cos(a) - 1) * R * .9, y = Math.sin(o * 1.9 + 1) * 60 * Math.min(1, Math.abs(o)) - Math.abs(o) * 10;
        var ao = Math.abs(o);
        el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) scale(' + (ao < .5 ? 1 + (.5 - ao) * .3 : 1) + ')';
        el.style.filter = ao > .4 ? 'blur(' + Math.min(6, (ao - .4) * 2).toFixed(1) + 'px)' : 'none';
        el.style.opacity = clamp(1.4 - ao * .28, 0, 1);
        el.style.zIndex = String(100 - Math.round(ao * 10));
      });
      requestAnimationFrame(ringFrame);
    }
    ringFrame();

    /* Statement word reveal */
    var stEl = $('[data-statement]');
    stEl.innerHTML = C.statement.lines.map(function (l) { return l.split(' ').map(function (w) { return '<span>' + esc(w) + '</span>'; }).join(' '); }).join('<br>');
    var stWords = $$('span', stEl);

    /* Reel wall */
    var bento = $('[data-bento]'), tiles = '', list = M.reel.slice(), k = 0;
    var statTiles = [['15,000', 'individualised ads'], ['2,000', 'assets a day, at peak'], ['40', 'episodes a series'], ['75%', 'shorter timelines']];
    var playIdx = { 1: 1, 4: 1, 9: 1, 13: 1 };
    for (var i = 0; i < 18; i++) {
      if (i === 7) tiles += '<div class="tile hero-tile"><video src="' + M.reelHero.video + '" poster="' + M.reelHero.poster + '" muted loop playsinline preload="metadata" data-autoplay></video></div>';
      var it = list[i % list.length];
      if (!it) { var stt = statTiles[k++ % statTiles.length]; tiles += '<div class="tile" style="display:grid;place-items:center;text-align:center;background:#fff"><div><div style="font-size:30px;font-weight:600;letter-spacing:-.04em">' + stt[0] + '</div><div class="muted" style="font-size:11px">' + stt[1] + '</div></div></div>'; continue; }
      var c = it[0];
      tiles += '<div class="tile">' + (playIdx[i] ? '<video src="' + c.video + '" poster="' + c.poster + '" muted loop playsinline preload="none" data-autoplay></video>' : '<img src="' + c.poster + '" alt="" loading="lazy">') + '<span class="tag">' + esc(it[1]) + '</span></div>';
    }
    bento.innerHTML = tiles;
    var reelSec = $('[data-reel]');
    var vids = $$('video[data-autoplay]', bento);
    new IntersectionObserver(function (es) { es.forEach(function (e) { vids.forEach(function (v) { if (e.isIntersecting && !reduce) v.play().catch(function () {}); else v.pause(); }); }); }, { threshold: .05 }).observe(reelSec);

    /* Brand dial */
    var dItems = C.dial.items, nD = dItems.length, step = 9, face = $('[data-dial-face]'), fh = '';
    for (var t = -120; t < 120; t++) fh += '<i class="tick' + (t % 6 === 0 ? ' major' : '') + '" style="transform:rotate(' + (t * 1.5) + 'deg)"></i>';
    dItems.forEach(function (b, i) { fh += '<div class="lab" data-lab="' + i + '" style="transform:rotate(' + (i * step) + 'deg)"><span>' + esc(b.brand) + '</span></div>'; });
    face.innerHTML = fh;
    var card = $('[data-dial-card]');
    card.innerHTML = dItems.map(function (b) { var m = M.dial[b.brand]; return m && m.poster ? '<img src="' + m.poster + '" alt="" loading="lazy">' : '<div class="wordcard">' + esc(b.brand) + '</div>'; }).join('');
    var cards = [].slice.call(card.children), labs = $$('[data-lab]', face), dialSec = $('[data-dial-sec]'), brandEl = $('[data-dial-brand]'), lineEl = $('[data-dial-line]'), curD = -1, rot = 0;
    function setDial(i) {
      if (i === curD) return; curD = i;
      cards.forEach(function (c, j) { c.classList.toggle('on', j === i); });
      labs.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      brandEl.textContent = dItems[i].brand; lineEl.textContent = dItems[i].line;
      Sound.tick();
    }
    setDial(0);

    /* Train */
    var names = C.clients.names.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('');
    $('[data-train]').innerHTML = names + names;

    /* 02 Chapters */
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
    function setChap(n) {
      cur = (n + ch.length) % ch.length;
      var w = innerWidth < 640 ? 260 : Math.min(500, innerWidth * .34);
      chEls.forEach(function (el, i) {
        var o = ((i - cur) % ch.length + ch.length + ch.length / 2) % ch.length - ch.length / 2;
        el.className = 'chap-card' + (o === 0 ? '' : Math.abs(o) === 1 ? ' side' : ' gone');
        el.style.transform = 'translateX(' + (o * w) + 'px) scale(' + (o === 0 ? 1 : .82) + ')';
        el.style.zIndex = 10 - Math.abs(o);
      });
      var c = ch[cur];
      $('[data-chap-text]').innerHTML = '<blockquote>&ldquo;' + esc(c.quote) + '&rdquo;</blockquote><cite>' + esc(c.n + ' · ' + c.discipline + ' · ' + c.place + ', ' + c.years) + '</cite><cite style="margin-top:4px">' + esc(c.caption) + '</cite>';
      $('[data-chap-count]').textContent = (cur + 1) + ' / ' + ch.length;
    }
    setChap(0);
    $('[data-chap-prev]').addEventListener('click', function () { setChap(cur - 1); Sound.note(cur); });
    $('[data-chap-next]').addEventListener('click', function () { setChap(cur + 1); Sound.note(cur); });
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; if (Math.abs(dx) > 40) setChap(cur + (dx < 0 ? 1 : -1)); sx = null; });
    addEventListener('resize', function () { setChap(cur); });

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
    $('[data-showreel-link]').href = 'https://vimeo.com/' + M.showreelVimeo;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !loaded) { loaded = true; sr.innerHTML = '<video src="' + M.showreel.video + '" poster="' + M.showreel.poster + '" muted loop playsinline autoplay></video>'; var v = sr.querySelector('video'); if (reduce) v.pause(); } }, { rootMargin: '400px' }).observe(sr);

    /* 03 Explore */
    var thumbs = {
      work: '<img src="' + M.films.footwear.final.poster + '" alt="" loading="lazy">',
      films: '<img src="' + M.films.witch.eps[0].poster + '" alt="" loading="lazy" style="object-position:50% 30%">',
      lab: '<div class="lab-thumb" style="width:100%;height:100%"><div>intent &rarr; brief</div><div>brief &rarr; pods</div><div>pods &rarr; tokens</div><div>tokens &rarr; brand memory</div></div>',
      about: '<img src="' + M.photos.museum + '" alt="" loading="lazy">'
    };
    var hrefs = { work: '#work', films: 'films.html', lab: '#work', about: '#about' };
    $('[data-cards]').innerHTML = C.explore.cards.map(function (c) {
      return '<a class="card" href="' + hrefs[c.id] + '"><div class="thumb">' + thumbs[c.id] + '</div><h3>' + esc(c.title) + ' <em>· ' + esc(c.meta) + '</em></h3><p>' + esc(c.blurb) + '</p><div class="chips">' + c.chips.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div><span class="go">' + esc(c.cta) + '</span></a>';
    }).join('');

    /* Scroll-driven frame */
    function onFrame() {
      var vh = innerHeight;
      // statement
      var r = stEl.getBoundingClientRect(), p = clamp((vh * .85 - r.top) / (vh * .55), 0, 1), lit = Math.round(p * stWords.length);
      stWords.forEach(function (w, i) { w.classList.toggle('lit', i < lit); });
      // showreel bleeds out to the edges as it rises (inset 4% 5% round 20px to nothing)
      if (!reduce) {
        var fr = sr.getBoundingClientRect(), bp = clamp((vh - fr.top) / (vh * .8), 0, 1);
        bleed += (bp - bleed) * .1; var q = 1 - bleed;
        sr.style.clipPath = 'inset(' + (4 * q).toFixed(2) + '% ' + (5 * q).toFixed(2) + '% round ' + (20 * q).toFixed(1) + 'px)';
      }
      // reel zoom out
      var rp = reduce ? 1 : ease(progress(reelSec));
      bento.style.transform = 'scale(' + (2.6 - 1.6 * rp).toFixed(3) + ')';
      // dial
      var dp = reduce ? 0 : progress(dialSec), f = dp * (nD - 1);
      rot += (-f * step - rot) * .18;
      face.style.transform = 'rotate(' + rot.toFixed(2) + 'deg)';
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
    revealAll();
  }
})();
