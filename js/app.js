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

  /* ---------- Sound: off until the visitor turns it on; captions always show.
     While Cue's voice and look are still being chosen, the sound button opens a short list of the candidates. ---------- */
  var sndBtn = $('.nav [data-sound-toggle]'), pop = $('[data-voice-pop]');
  if (pop && Voice.list.length < 2 && (!window.Cue || Cue.styles.length < 2)) pop = null;
  function soundLabel() {
    sndBtn.setAttribute('aria-pressed', String(Sound.on));
    if (!pop) return;
    $$('[data-voice]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.voice ? Sound.on && b.dataset.voice === Voice.id : !Sound.on)); });
    $$('[data-style]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(window.Cue && b.dataset.style === Cue.currentStyle())); });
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
      if (b.dataset.style) { Cue.style(b.dataset.style); Sound.pop(); }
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
  if (stage && !introOn) { stage.parentNode.removeChild(stage); stage = null; }

  /* ---------- Cue ---------- */
  var cueOk = window.Cue && Cue.init();
  if (stage && !cueOk) { stage.parentNode.removeChild(stage); stage = null; introOn = false; }
  soundLabel();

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
    var el = e.target.closest && e.target.closest('.nav-btn, .btn-chrome, .card, .film, .deck-arrows button, .deck-tabs button, .chap-ctrl button, .menu li a, .article-card, .link-arrow, .pill-link, a.cs-card');
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    Sound.tick();
  });

  /* ---------- Cue's hello: it pops up in the middle of the page, says who it is and who Akshaan is, then heads for its seat.
     Scrolling cuts it short. If the browser held the voice back, a tap brings it in and the current line starts again. ---------- */
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function hello() {
    return new Promise(function (res) {
      var say = $('.seat-say', stage), who = $('.who'), lines = back ? [C.buddy.lines.heroBack] : C.buddy.intro, over = false;
      var token = 0, at = -1, safety;
      function skipKey(e) { if (/^(ArrowDown|ArrowUp|PageDown|PageUp|Space| |End|Home|Escape)$/.test(e.key)) end(); }
      function end() {
        if (over) return; over = true;
        removeEventListener('wheel', end); removeEventListener('touchmove', end); removeEventListener('keydown', skipKey);
        d.removeEventListener('voice-unlocked', again);
        clearTimeout(safety);
        Voice.stop();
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
          if (i >= lines.length) { wait(html.classList.contains('voice-held') ? 4500 : 1100).then(function () { if (tok === token) end(); }); return; }
          at = i;
          if (i === lines.length - 1) { if (who) who.classList.add('in'); Cue.gaze(-.9, -.55, 420, 2600); Cue.look('wink'); }   // "this is Akshaan": he appears, Cue looks his way
          Cue.tell(say, lines[i]).then(function () { if (tok === token) wait(550).then(function () { next(i + 1); }); });
        })(from);
      }
      function again() { if (!over && at >= 0) { arm(20000); play(0); } }
      addEventListener('wheel', end, { passive: true }); addEventListener('touchmove', end, { passive: true }); addEventListener('keydown', skipKey);
      d.addEventListener('voice-unlocked', again);
      scrollTo(0, 0);
      Cue.fx({ a: 0, s: .4 });
      arm(20000);
      wait(250).then(function () {
        if (over) return;
        Cue.hop(); Sound.sparkle();
        return tween(800, outExpo, function (e) { Cue.fx({ a: e, s: .4 + .6 * e }); });
      }).then(function () { return wait(150); }).then(function () { if (!over) play(0); });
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
  if (page === 'films') films();
  if (page === 'sub') started.then(revealAll);
  groupReveal(page === 'home'
    ? '.launched-copy > *:not(.seat), .deck, .clients h4, .clients-note, .chapters .kicker, .chap-title, .chap-text, .chap-ctrl, .edu-title, .edu .stats, .edu-close, .reel-head, .reel-cap, .explore .kicker, .explore .head, .cards > .card, .explore > .article-card, .explore .more, .life > *, .mentors, .closing .kicker-row, .closing > h2, .closing > p, .closing > .ctas, .outro, .foot'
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
    var statsEl = $('[data-stats]'), rowsHTML = '';
    story.forEach(function (s, i) { (s.record || []).forEach(function (r) { rowsHTML += '<li data-b="' + i + '"><span>' + esc(r.label) + '</span><b data-count="' + esc(r.value) + '">' + esc(r.value) + '</b></li>'; }); });
    statsEl.innerHTML = rowsHTML;
    var rowEls = $$('li', statsEl);
    var photos = M.story || [], stripEl = $('[data-strip]');
    stripEl.innerHTML = photos.map(function (ph, i) {
      return ph ? '<figure data-b="' + i + '"><div class="ph"><img src="' + ph.src + '" alt="" decoding="async"' + (ph.at ? ' style="object-position:' + ph.at + '"' : '') + '></div><figcaption>' + esc(ph.cap || '') + '</figcaption></figure>' : '';
    }).join('');
    var figs = $$('figure', stripEl), figB = figs.map(function (f) { return +f.dataset.b; });
    var stepEl = $('[data-story-step]'), heroSeat = $('[data-hero-seat]'), beat = -1, pinned = false, heroLive = false;
    // the opening paragraph is already read when the page arrives, so it takes only a short stretch of scroll
    var W = story.map(function (s, i) { return i ? 1 : .4; }), CUM = [0], TOTAL = 0;
    W.forEach(function (w) { TOTAL += w; CUM.push(TOTAL); });
    var READ = .6;                                       // share of a paragraph's stretch spent reading it; the rest glides on
    var tY = null, sY = null, opP = [], opF = [];
    function two(n) { return (n < 10 ? '0' : '') + n; }
    function smooth(t) { return t * t * (3 - 2 * t); }
    function light(i, k) {
      var ws = words[i], n = Math.ceil(k * ws.length);
      if (litN[i] === n) return; litN[i] = n;
      ws.forEach(function (w, j) { w.classList.toggle('lit', j < n); });
      ems[i].forEach(function (em) { em.classList.toggle('lit', em.lastElementChild.classList.contains('lit')); });
    }
    function at(list, x) {                               // a position between two items' offsets
      var i = Math.max(0, Math.min(list.length - 1, Math.floor(x))), j = Math.min(list.length - 1, i + 1);
      return list[i] + (list[j] - list[i]) * (x - i);
    }
    function fade(els, store, x, behind, ahead) {
      els.forEach(function (el, i) {
        var d = i - x, o = d < 0 ? Math.max(behind, 1 + d * 1.7) : Math.max(ahead, 1 - d * 1.1);
        if (store[i] == null || Math.abs(store[i] - o) > .005) { store[i] = o; el.style.opacity = o.toFixed(3); }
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
      if (!first && heroLive) { Sound.tick(); dress(); }
    }
    function heroFrame(vh) {
      if (reduce) return;
      var b = 0, i;
      if (!pinned) {
        ps.forEach(function (p, j) {
          var r = p.getBoundingClientRect(), k = j ? clamp((vh * .92 - r.top) / (r.height + vh * .08), 0, 1) : 1;
          light(j, k); if (k > 0) b = j;
        });
        setBeat(b);
        return;
      }
      var pos = progress(heroEl) * TOTAL;
      while (b < SN - 1 && pos >= CUM[b + 1]) b++;
      var frac = clamp((pos - CUM[b]) / W[b], 0, 1);
      setBeat(b);
      for (i = 0; i < SN; i++) light(i, i < b || !i ? 1 : i > b ? 0 : clamp(frac / READ, .08, 1));
      // where the reading is: on paragraph b, gliding towards the next one in the last part of its stretch
      var g = b + (b < SN - 1 ? smooth(clamp((frac - READ) / (1 - READ), 0, 1)) : 0);
      var offs = ps.map(function (p) { return p.offsetTop; });
      var target = view.clientHeight * .24 - at(offs, g);
      tY = tY == null ? target : tY + (target - tY) * .16;
      if (Math.abs(target - tY) < .2) tY = target;
      track.style.transform = 'translate3d(0,' + tY.toFixed(2) + 'px,0)';
      fade(ps, opP, g, .1, .26);
      if (!figs.length) return;
      // the photos follow: each one moves up as its own paragraph comes in
      var k = 0; while (k < figs.length - 1 && figB[k + 1] <= g) k++;
      var q = figB[0] > g ? 0 : k + (k < figs.length - 1 ? clamp(g - (figB[k + 1] - 1), 0, 1) : 0);
      var fo = figs.map(function (f) { return f.offsetTop; });
      var ft = -at(fo, q);
      sY = sY == null ? ft : sY + (ft - sY) * .16;
      if (Math.abs(ft - sY) < .2) sY = ft;
      stripEl.style.transform = 'translate3d(0,' + sY.toFixed(2) + 'px,0)';
      fade(figs, opF, q, .06, .22);
    }
    function heroMode() {
      // the screen holds still on anything wider than a phone and tall enough to fit both columns
      pinned = !reduce && innerWidth > 640 && innerHeight >= 600;
      heroEl.classList.toggle('pinned', pinned);
      heroEl.style.height = pinned ? 'calc(100svh + ' + Math.round(TOTAL * 52) + 'vh)' : '';
      if (!pinned) { track.style.transform = stripEl.style.transform = ''; ps.concat(figs).forEach(function (el) { el.style.opacity = ''; }); opP = []; opF = []; tY = sY = null; }
    }
    heroMode(); addEventListener('resize', heroMode);
    if (reduce) { ps.forEach(function (p, i) { light(i, 1); }); rowEls.forEach(function (li) { li.classList.add('on'); }); stepEl.hidden = true; }
    else setBeat(0);

    /* Cue's hello ends, then the hero rises and its first numbers count up */
    started.then(function () {
      revealAll(); heroLive = true;
      setTimeout(function () { countUp(rowEls.filter(function (li) { return li.classList.contains('on'); }).map(function (li) { return li.lastElementChild; })); }, 300);
    });

    /* 02 ShopOS deck. The work as a stack of dCards: the front one plays its film, the next two wait behind it, faint.
       Drag or swipe the front card, use the arrows or the brand dTabs; it moves on by itself every few seconds while in
       view, and stops for good once the visitor takes over. */
    var dItems = C.carousel.items, DN = dItems.length, dIdx = 0, dStage = $('[data-deck-stage]'), dTabs = $('[data-deck-tabs]'), deck = $('[data-deck]');
    var DWORK = M.work || {}, MARK_L = ROOT + 'assets/brands/shopos-light.svg', MARK_D = ROOT + 'assets/brands/shopos-dark.svg';
    function dBadge(it, wk) {
      if (wk.mark) return '<span class="dbadge dark"><img src="' + MARK_L + '" alt="" width="14" height="15">ShopOS</span>';
      if (wk.logo) return '<span class="dbadge"><img src="' + ROOT + wk.logo + '" alt="' + esc(it.name) + '"></span>';
      return '<span class="dbadge type">' + esc(it.name) + '</span>';
    }
    dStage.innerHTML = dItems.map(function (it, i) {
      var wk = DWORK[it.id] || {}, cl = wk.clip, media;
      if (cl) media = '<img class="dposter" src="' + cl.poster + '" alt="" loading="lazy" decoding="async"><video muted loop playsinline preload="none" data-src="' + cl.video + '"></video>';
      else media = '<div class="dplain">' + (wk.logo ? '<img src="' + ROOT + wk.logo + '" alt="">' : '') + '</div>';
      return '<a class="dcard' + (cl ? '' : ' plain') + '" href="' + ROOT + it.href + '" data-i="' + i + '" aria-label="' + esc(it.name + ': ' + it.blurb) + '" draggable="false">' +
        '<div class="dmedia">' + media + '</div>' + dBadge(it, wk) + '<span class="dstatus">' + esc(it.status) + '</span>' +
        '<div class="dinfo"><h3>' + esc(it.name) + '</h3><p>' + esc(it.blurb) + '</p><small>' + esc(it.meta) + ' <span>Open &rarr;</span></small></div></a>';
    }).join('');
    dTabs.innerHTML = dItems.map(function (it, i) {
      var wk = DWORK[it.id] || {}, face = wk.logo ? '<img src="' + ROOT + wk.logo + '" alt="' + esc(it.name) + '">' : (wk.mark ? '<img class="mark" src="' + MARK_D + '" alt="">' : '') + '<span>' + esc(it.name) + '</span>';
      return '<button type="button" role="tab" data-i="' + i + '" aria-label="' + esc(it.name) + '">' + face + '<i></i></button>';
    }).join('');
    var dCards = $$('.dcard', dStage), dTabEls = $$('button', dTabs), deckIn = false, hovering = false, takenOver = false, beatAt = 0, DWELL = 6000;
    var dDrag = { on: false, x: 0, dx: 0, moved: false };
    function deckGo(n, user) {
      dIdx = ((n % DN) + DN) % DN;
      if (user) { takenOver = true; deck.classList.add('held'); }
      dCards.forEach(function (c, i) {
        var o = ((i - dIdx) % DN + DN) % DN;                 // 0 front, 1 and 2 behind, the last one has just left
        c.dataset.o = o === DN - 1 ? 'gone' : o > 2 ? 'x' : String(o);
        c.tabIndex = o === 0 ? 0 : -1;
        var v = c.querySelector('video');
        if (!v) return;
        if (o === 0 && deckIn && !reduce) { if (!v.getAttribute('src')) v.src = v.dataset.src; v.play().catch(function () {}); } else v.pause();
      });
      dTabEls.forEach(function (t, i) { t.setAttribute('aria-selected', String(i === dIdx)); });
      beatAt = performance.now();
      if (user) Sound.note(dIdx);
    }
    function deckTick(now) {
      requestAnimationFrame(deckTick);
      var bar = dTabEls[dIdx].querySelector('i');
      if (takenOver || reduce || !deckIn) { bar.style.transform = ''; return; }
      if (hovering) { beatAt += 16.7; return; }
      var k = Math.min(1, (now - beatAt) / DWELL);
      bar.style.transform = 'scaleX(' + k.toFixed(3) + ')';
      if (k >= 1) { bar.style.transform = ''; deckGo(dIdx + 1); }
    }
    $('[data-deck-prev]').addEventListener('click', function () { deckGo(dIdx - 1, true); });
    $('[data-deck-next]').addEventListener('click', function () { deckGo(dIdx + 1, true); });
    dTabEls.forEach(function (t, i) { t.addEventListener('click', function () { deckGo(i, true); }); });
    dTabs.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); deckGo(dIdx + (e.key === 'ArrowRight' ? 1 : -1), true); dTabEls[dIdx].focus(); }
    });
    // a card behind the front one comes forward when clicked; only the front card opens its page
    dCards.forEach(function (c, i) { c.addEventListener('click', function (e) { if (dDrag.moved || i !== dIdx) { e.preventDefault(); if (!dDrag.moved) deckGo(i, true); } }); });
    dStage.addEventListener('pointerdown', function (e) { if (e.button) return; dDrag.on = true; dDrag.x = e.clientX; dDrag.dx = 0; dDrag.moved = false; });
    addEventListener('pointermove', function (e) {
      if (!dDrag.on) return;
      dDrag.dx = e.clientX - dDrag.x;
      if (Math.abs(dDrag.dx) > 6) { dDrag.moved = true; dStage.classList.add('dragging'); }
      dCards[dIdx].style.setProperty('--dx', dDrag.dx + 'px');
    });
    addEventListener('pointerup', function () {
      if (!dDrag.on) return;
      dDrag.on = false; dStage.classList.toggle('dragging', false);
      dCards[dIdx].style.setProperty('--dx', '0px');
      if (Math.abs(dDrag.dx) > 60) deckGo(dIdx + (dDrag.dx < 0 ? 1 : -1), true);
      setTimeout(function () { dDrag.moved = false; }, 0);
    });
    deck.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hovering = true; });
    deck.addEventListener('pointerleave', function () { hovering = false; });
    new IntersectionObserver(function (es) { deckIn = es[0].isIntersecting; beatAt = performance.now(); deckGo(dIdx); }, { threshold: .35 }).observe(deck);
    deckGo(0);
    requestAnimationFrame(deckTick);

    $('[data-shop-paras]').innerHTML = C.carousel.paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');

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


    /* Train: two rows of names, drifting opposite ways */
    C.clients.rows.forEach(function (row, i) {
      var names = row.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('');
      $('[data-train="' + i + '"]').innerHTML = names + names;
    });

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
      $('[data-chap-text]').innerHTML = '<blockquote>&ldquo;' + esc(c.quote) + '&rdquo;</blockquote><cite>' + esc(c.n + ' · ' + c.poster + ' · ' + c.place + ', ' + c.role + ', ' + c.years) + '</cite><cite style="margin-top:4px">' + esc(c.caption) + '</cite>';
      $('[data-chap-count]').textContent = (cur + 1) + ' / ' + ch.length;
    }
    setChap(0);
    $('[data-chap-prev]').addEventListener('click', function () { setChap(cur - 1); Sound.note(cur); });
    $('[data-chap-next]').addEventListener('click', function () { setChap(cur + 1); Sound.note(cur); });
    var sx = null;
    stage.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    stage.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; if (Math.abs(dx) > 40) setChap(cur + (dx < 0 ? 1 : -1)); sx = null; });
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
    started.then(revealAll);
  }
})();
