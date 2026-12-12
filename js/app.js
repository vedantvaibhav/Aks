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
  function tween(ms, fn, cb) {
    return new Promise(function (res) {
      var t0 = performance.now();
      (function f(now) { var p = clamp((now - t0) / ms, 0, 1); cb(fn(p), p); if (p < 1) requestAnimationFrame(f); else res(true); })(t0);
    });
  }
  // run fn once, the first time el scrolls into view
  function onEnter(el, fn, margin) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(el); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }); }, { rootMargin: margin || '0px 0px -12% 0px' });
    io.observe(el);
  }
  // play a muted clip only while it is on screen
  function playInView(v) {
    if (reduce || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) v.play().catch(function () {}); else v.pause(); }, { threshold: .15 }).observe(v);
  }

  /* ---------- Fill text ---------- */
  var ROOT = d.body.dataset.root || '';                       // '' at the top level, '../' inside case-studies/ and lab/
  $$('[data-c]').forEach(function (el) { var v = get(el.dataset.c); if (v != null) el.textContent = v; });
  if (page === 'home') { d.title = C.meta.title; $('meta[name=description]').setAttribute('content', C.meta.description); }
  var mail = 'mailto:' + C.person.email;
  var cvHref = C.person.cv ? ROOT + C.person.cv : mail + '?subject=' + encodeURIComponent('Could you send me your CV?');
  $$('[data-mail]').forEach(function (a) { a.href = mail; });
  $$('[data-linkedin]').forEach(function (a) { a.href = C.person.linkedin; });
  function cvAttrs() { return 'href="' + esc(cvHref) + '"' + (C.person.cv ? ' download' : '') + ' title="' + esc(C.tips.cv) + '"'; }
  $$('[data-cv]').forEach(function (a) { a.href = cvHref; a.title = C.tips.cv; if (C.person.cv) a.setAttribute('download', ''); });
  $$('[data-tip]').forEach(function (a) { if (C.tips[a.dataset.tip]) a.title = C.tips[a.dataset.tip]; });

  /* ---------- Navigation: AK. / Films / Case Studies / Lab / Career / About / CV ---------- */
  function href(h) { return page === 'home' ? h.replace(/^index\.html(?=#)/, '') : ROOT + h; }
  var here = location.pathname;
  var links = C.nav.map(function (n) {
    if (n.cv) return '<a ' + cvAttrs() + '>' + esc(n.label) + '</a>';
    var cur = (/case-studies/.test(here) && n.href === 'case-studies.html') || (/\/lab/.test(here) && n.href === 'lab.html');
    return '<a href="' + href(n.href) + '"' + (cur ? ' aria-current="page"' : '') + '>' + esc(n.label) + '</a>';
  });
  $('[data-nav-links]').innerHTML = links.join('');
  var sheet = $('[data-menu-sheet]');
  sheet.innerHTML = '<div><ol>' + ['<a href="' + href('index.html#top') + '">Home</a>'].concat(links, ['<a href="' + href('index.html#contact') + '">Contact</a>']).map(function (a, i) {
    return '<li>' + a.replace('<a ', '<a style="transition-delay:' + (i * 40) + 'ms" ').replace('>', '><span>0' + (i + 1) + '</span>') + '</li>';
  }).join('') + '</ol><div class="socials"><a href="' + C.person.linkedin + '" target="_blank" rel="noopener">LinkedIn &#8599;</a><a href="' + mail + '">Email &#8599;</a><span>' + esc(C.person.location) + '</span></div></div>';
  var menuBtn = $('[data-menu]');
  function menu(open) { sheet.classList.toggle('open', open); html.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', String(open)); menuBtn.textContent = open ? 'Close' : 'Menu'; if (open) Sound.pop(); else Sound.tick(); }
  menuBtn.addEventListener('click', function () { menu(!sheet.classList.contains('open')); });
  sheet.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) menu(false); });
  // the bar gains its glass once you scroll, and a thin line under it shows how far down the page you are
  var navEl = $('[data-nav]'), bar = $('[data-progress]');
  function navState() {
    navEl.classList.toggle('scrolled', scrollY > 24);
    var max = d.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? clamp(scrollY / max, 0, 1) : 0).toFixed(4) + ')';
  }
  addEventListener('scroll', navState, { passive: true }); addEventListener('resize', navState); navState();

  /* ---------- Cue's voice and look. Voice is off until the visitor turns it on; captions always show.
     While the voice and the look are still being chosen, the button opens a small list of the candidates. ---------- */
  var sndBtn = $('[data-sound-toggle]'), pop = $('[data-voice-pop]');
  function voiceNo() { for (var i = 0; i < Voice.list.length; i++) if (Voice.list[i].id === Voice.id) return i + 1; return 0; }
  function soundLabel() {
    sndBtn.setAttribute('aria-pressed', String(Sound.on));
    $('[data-sound-label]', sndBtn).textContent = !Sound.on ? 'Voice off' : Voice.list.length > 1 ? 'Voice ' + voiceNo() : 'Voice on';
    if (!pop) return;
    $$('[data-voice]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.voice ? Sound.on && b.dataset.voice === Voice.id : !Sound.on)); });
    $$('[data-style]', pop).forEach(function (b) { b.setAttribute('aria-pressed', String(window.Cue && b.dataset.style === Cue.currentStyle())); });
  }
  function popOpen(open) { pop.hidden = !open; sndBtn.setAttribute('aria-expanded', String(open)); }
  if (pop && Voice.list.length < 2 && (!window.Cue || Cue.styles.length < 2)) pop = null;
  if (pop) {
    pop.innerHTML = '<p>Cue\'s voice</p><button type="button" data-voice="">Off</button>' +
      Voice.list.map(function (v, i) { return '<button type="button" data-voice="' + esc(v.id) + '"><b>' + (i + 1) + '</b>' + esc(v.label) + '</button>'; }).join('') +
      (window.Cue ? '<p>Cue\'s look</p>' + Cue.styles.map(function (s) { return '<button type="button" data-style="' + s.id + '">' + esc(s.label) + '</button>'; }).join('') : '') +
      '<small>Here while the voice and look are being chosen.</small>';
    sndBtn.setAttribute('aria-haspopup', 'true'); sndBtn.setAttribute('aria-expanded', 'false');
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

  // someone who has been here before gets a different hello from Cue (set before Cue reads its seats)
  var heroLine = $('[data-hero-line]');
  if (heroLine) {
    var back = false;
    try { back = !!localStorage.getItem('akshaanVisited'); localStorage.setItem('akshaanVisited', '1'); } catch (e) {}
    heroLine.textContent = back ? C.buddy.lines.heroBack : C.buddy.lines.hero;
    if (back) heroLine.insertAdjacentHTML('afterend', '<p class="seat-also">' + esc(C.buddy.lines.hero) + '</p>');
  }

  /* ---------- Cue ---------- */
  var cueOk = window.Cue && Cue.init();
  soundLabel();

  /* ---------- Film player (lightbox): sound starts only here, on a press ---------- */
  var player = $('[data-player]'), pv = player && $('video', player), lastFocus = null;
  function openPlayer(src) {
    if (!player) return;
    lastFocus = d.activeElement; if (window.Voice) Voice.stop();
    pv.src = src; player.classList.add('open'); pv.muted = false; pv.play().catch(function () {}); $('button', player).focus();
  }
  function closePlayer() {
    if (!player || !player.classList.contains('open')) return;
    pv.pause(); pv.removeAttribute('src'); pv.load(); player.classList.remove('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (player) {
    $('button', player).addEventListener('click', closePlayer);
    player.addEventListener('click', function (e) { if (e.target === player) closePlayer(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') closePlayer(); });
  }
  // film cards: a silent preview on hover (mouse only), the full film in the player on a press
  function bindFilms(root) {
    $$('.film', root).forEach(function (f) {
      var v = $('video', f);
      f.addEventListener('mouseenter', function () { if (reduce || !v) return; if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('ready'); }, { once: true }); } v.play().catch(function () {}); });
      f.addEventListener('mouseleave', function () { if (v) v.pause(); });
      f.addEventListener('click', function () { openPlayer(f.dataset.src); });
      f.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === f) { e.preventDefault(); openPlayer(f.dataset.src); } });
    });
  }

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
      if (e.ctrlKey || html.classList.contains('loading')) return;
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
      target = clamp(el.getBoundingClientRect().top + scrollY - 72, 0, maxY());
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
    var el = e.target.closest && e.target.closest('.nav a, .nav button, .btn, .pill, .film, .brand, .poster, .strip-ctrl button, .menu li a, .link-arrow, .edu-card summary, a.case, a.cs-card');
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    Sound.tick();
  });

  if (page === 'home') home();
  if (page === 'films') films();
  groupReveal(page === 'home'
    ? '.ch-no, .chapter h2, .ch-sub, .ch-copy, .shop-intro, .shop-aside, .chapter > .link-arrow, .marquee-kicker, .brandmarquee, .marquee-caption, .showreel, .reel-grid > .film, .reel .link-arrow, .case, .strip, .job, .edu h3, .edu-card, .edu-close, .constellation, .lab-card, .accent, .openlab, .bento > *, .mentors, .contact-line, .contact-links, .foot-cue, .outro, .foot'
    : page === 'films' ? '.fsec-head, .fgrid > .film, .series > h3, .series > p, .chapter h2, .ch-copy, .contact-links, .foot'
      : '.cs-hero > *:not(.seat), .cs-section > *:not(.seat), .cs-foot > *, .foot');

  /* ---------- The loading word, then the page ---------- */
  loader().then(function () {
    html.classList.add('ready');
    revealAll();
    if (!cueOk || reduce) return;
    // Cue pops in once the page is there
    Cue.fx({ a: 0, s: .5 });
    setTimeout(function () { Cue.hop(); Sound.pop(); tween(700, outExpo, function (e) { Cue.fx({ a: e, s: .5 + .5 * e }); }); }, 350);
  });

  // "Akshaan": the first letter flickers through typefaces (now and then in the accent colour) while the page loads,
  // settles, and the dark sheet wipes up off the page. Once a visit.
  function loader() {
    var el = $('#loader');
    if (!el) return Promise.resolve();
    if (!html.classList.contains('loading')) { el.parentNode.removeChild(el); return Promise.resolve(); }
    var word = $('[data-loader-word]'), txt = C.loader.word, FACES = ['f-base', 'f-serif', 'f-bebas', 'f-bric', 'f-bold', 'f-mono'];
    word.innerHTML = '<i><span class="f-base">' + esc(txt[0]) + '</span></i>' + txt.slice(1).split('').map(function (c) { return '<i>' + esc(c) + '</i>'; }).join('');
    var first = $('span', word), face = 'f-base', changes = 0;
    function flick(settle) {
      var next = face;
      if (settle) next = 'f-base'; else while (next === face) next = FACES[Math.random() * FACES.length | 0];
      changes++;
      first.className = face = next;
      first.style.color = !settle && changes % 5 === 0 ? 'var(--accent-soft)' : '';
    }
    var beat = setInterval(function () { flick(false); }, 130);
    var fontsReady = d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve();
    var loaded = new Promise(function (res) { if (d.readyState === 'complete') res(); else addEventListener('load', res, { once: true }); setTimeout(res, 3200); });
    var minTime = new Promise(function (res) { setTimeout(res, 1700); });
    return Promise.all([fontsReady, loaded, minTime]).then(function () {
      clearInterval(beat); flick(true);
      return new Promise(function (res) { setTimeout(res, 220); });
    }).then(function () {
      el.classList.add('leave');
      html.classList.remove('loading'); html.classList.add('no-splash');
      try { sessionStorage.setItem('aks-splash', '1'); } catch (e) {}
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 800);
    });
  }

  /* =================================================================== HOME */
  function home() {
    /* 01 Hero: the greeting, an identity that keeps changing, and Cue's first line */
    var H = C.hero;
    $('[data-hello]').innerHTML = H.hello.map(esc).join('<br>');
    var roleEl = $('[data-role]'), ri = 0, paused = reduce, pauseBtn = $('[data-role-pause]'), nextBtn = $('[data-role-next]');
    roleEl.textContent = H.roles[0];
    nextBtn.innerHTML = esc(H.roleNext) + ' <i aria-hidden="true">&#8635;</i>';
    function setRole(n) {
      ri = (n + H.roles.length) % H.roles.length;
      if (reduce) { roleEl.textContent = H.roles[ri]; return; }
      roleEl.classList.add('out');
      setTimeout(function () { roleEl.textContent = H.roles[ri]; roleEl.classList.remove('out'); }, 260);
    }
    function pauseLabel() { pauseBtn.textContent = paused ? H.rolePlay : H.rolePause; pauseBtn.setAttribute('aria-pressed', String(paused)); }
    nextBtn.addEventListener('click', function () { setRole(ri + 1); });
    pauseBtn.addEventListener('click', function () { paused = !paused; pauseLabel(); });
    pauseLabel();
    setInterval(function () { if (!paused && !d.hidden && !html.classList.contains('loading')) setRole(ri + 1); }, 2400);

    /* Editorial prose with small artefacts set into the text */
    function gear(cx, cy, r, n) {
      var p = [], i, a, ro = r, ri2 = r * .78, st = Math.PI / n;
      for (i = 0; i < n; i++) {
        a = i * 2 * st;
        [[a - st * .28, ro], [a + st * .28, ro], [a + st * .62, ri2], [a + st * 1.38, ri2]].forEach(function (q) { p.push((cx + Math.cos(q[0]) * q[1]).toFixed(2) + ' ' + (cy + Math.sin(q[0]) * q[1]).toFixed(2)); });
      }
      return 'M' + p.join('L') + 'Z';
    }
    var bars = [5, 9, 14, 8, 16, 11, 6, 13, 17, 9, 5, 11, 7, 4];
    var ART = {
      years: function () {
        var s = ''; for (var i = 0; i < 8; i++) s += '<rect x="' + (2 + i * 7) + '" y="' + (13 - i * 1.4) + '" width="3" height="' + (5 + i * 1.4) + '" rx="1.5" style="--i:' + i + '"' + (i === 7 ? ' class="hot"' : '') + '/>';
        return '<svg class="a-years" viewBox="0 0 56 20">' + s + '</svg>';
      },
      films: function () { return '<span class="a-strip"><span>' + M.inline.films.concat(M.inline.films.slice(0, 2)).map(function (u) { return '<img src="' + u + '" alt="" loading="lazy">'; }).join('') + '</span></span>'; },
      music: function () { return '<svg class="a-wave" viewBox="0 0 58 20">' + bars.map(function (h, i) { return '<rect x="' + (1 + i * 4.1) + '" y="' + (10 - h / 2) + '" width="2" height="' + h + '" rx="1" style="--i:' + i + '"/>'; }).join('') + '</svg>'; },
      thapar: function () { return '<svg class="a-blue" viewBox="0 0 26 20" fill="none" stroke="currentColor" stroke-width="1"><path d="' + gear(13, 10, 8, 9) + '"/><circle cx="13" cy="10" r="2.6"/><path d="M0 10h4M22 10h4M13 0v1.5M13 18.5V20" stroke-dasharray="1.5 1.5"/></svg>'; },
      iima: function () { return '<svg class="a-brick" viewBox="0 0 26 20"><rect width="26" height="20" rx="3"/><path d="M0 5h26M0 10h26M0 15h26M6 0v5M17 0v5M11 5v5M22 5v5M6 10v5M17 10v5M11 15v5M22 15v5" /><circle cx="13" cy="10.5" r="6"/></svg>'; },
      nodes: function () { return '<svg class="a-nodes" viewBox="0 0 52 22" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1" y="2" width="18" height="12" rx="2.5"/><path d="M1 6h18"/><rect x="33" y="8" width="18" height="12" rx="2.5"/><path d="M33 12h18"/><path class="wire" d="M19 10c8 0 6 6 14 6"/><circle cx="19" cy="10" r="1.6" fill="currentColor"/><circle cx="33" cy="16" r="1.6" fill="currentColor"/></svg>'; },
      renaissance: function () { return '<svg class="a-ren" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="12" cy="11" r="9.5"/><rect x="4.2" y="4.6" width="15.6" height="15.6"/><path class="hot" d="M12 5.5l1.4 4.1 4.1 1.4-4.1 1.4L12 16.5l-1.4-4.1-4.1-1.4 4.1-1.4z"/></svg>'; },
      culture: function () { return '<img class="a-photo" src="' + M.inline.culture + '" alt="" loading="lazy">'; },
      flow: function () { return '<svg class="a-flow" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="11" cy="11" r="2.5" fill="currentColor" stroke="none"/><circle cx="11" cy="11" r="5.5"/><circle cx="11" cy="11" r="8"/><circle cx="11" cy="11" r="10.4"/></svg>'; },
      // an enterprise problem framed: a two-by-two with the answer marked
      strategy: function () { return '<svg class="a-net" viewBox="0 0 24 22" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1.5" y="1.5" width="21" height="19" rx="3"/><path d="M12 1.5v19M1.5 11h21"/><circle class="hot" cx="17.2" cy="6.2" r="2.6" fill="currentColor" stroke="none"/></svg>'; },
      // one brand memory feeding three outputs
      system: function () { return '<svg class="a-nodes" viewBox="0 0 46 22" fill="none" stroke="currentColor" stroke-width="1.2"><rect x="1" y="6" width="15" height="10" rx="2.5"/><rect x="33" y="1" width="12" height="5.5" rx="1.8"/><rect x="33" y="8.3" width="12" height="5.5" rx="1.8"/><rect x="33" y="15.6" width="12" height="5.5" rx="1.8"/><path class="wire" d="M16 11c9 0 8-7.2 17-7.2M16 11h17M16 11c9 0 8 7.4 17 7.4"/></svg>'; }
    };
    ART.filmnodes = function () { return ART.films() + '<i class="gap"></i>' + ART.nodes(); };
    ART.teamflow = function () { return ART.culture() + '<i class="gap"></i>' + ART.flow(); };
    function prose(t) {
      // the artefact sits right after its phrase; the phrase's last word, the artefact and any comma or full stop stay on one line
      return esc(t).replace(/\[\[(\w+)\|([^\]]+)\]\]([.,]?)/g, function (m, key, phrase, punct) {
        var cut = phrase.lastIndexOf(' ') + 1;
        return '<span class="art art-' + key + '">' + phrase.slice(0, cut) + '<span class="nb">' + phrase.slice(cut) + '<span class="fig" aria-hidden="true">' + (ART[key] ? ART[key]() : '') + '</span>' + punct + '</span></span>';
      });
    }
    $('[data-prose]').innerHTML = C.intro.paragraphs.map(function (p) { return '<p>' + prose(p) + '</p>'; }).join('') +
      '<p class="strong">' + C.intro.closing.map(prose).join('<br>') + '</p>';

    /* 02 ShopOS: who they are, then what he does there, in the same editorial voice */
    $('[data-shopos-mark]').innerHTML = '<img src="' + M.shoposMark + '" alt="" width="28" height="30">';
    $('[data-shop-prose]').innerHTML = C.shopos.paragraphs.map(function (p) { return '<p>' + prose(p) + '</p>'; }).join('');
    // each paragraph comes up to full contrast as it is read; its artefacts move once, then rest
    $$('.prose-body p').forEach(function (p) {
      if (reduce || !('IntersectionObserver' in window)) { p.classList.add('lit'); return; }
      onEnter(p, function () { p.classList.add('lit'); }, '0px 0px -22% 0px');
    });

    /* 03 Brands: two rows of names drifting sideways. They stop under the pointer or keyboard focus. */
    $('[data-marquee]').innerHTML = C.brands.rows.map(function (row) {
      function set(hidden) {
        return '<div class="marquee-set"' + (hidden ? ' aria-hidden="true" inert' : '') + '>' + row.map(function (b) {
          return b.href ? '<a class="brand" href="' + b.href + '"' + (hidden ? ' tabindex="-1"' : '') + '>' + esc(b.name) + ' <i aria-hidden="true">&nearr;</i></a>' : '<span class="brand">' + esc(b.name) + '</span>';
        }).join('') + '</div>';
      }
      return '<div class="marquee-window"><div class="marquee-track">' + set(false) + set(true) + '</div></div>';
    }).join('');

    /* 04 Films */
    var sr = $('[data-showreel]');
    sr.innerHTML = '<video muted loop playsinline preload="none" poster="' + M.showreel.poster + '" src="' + M.showreel.video + '" aria-hidden="true"></video>' +
      '<button class="reel-play" type="button"><i aria-hidden="true">&#9654;</i><span>' + esc(C.reel.play) + '</span></button>';
    playInView($('video', sr));
    $('.reel-play', sr).addEventListener('click', function () { openPlayer(M.showreel.video); });
    $('[data-reel-grid]').innerHTML = C.reel.items.map(function (f) {
      var c = M.reel[f.id];
      return '<div class="film" data-src="' + c.video + '" tabindex="0" role="button" aria-label="Play ' + esc(f.title) + '"><div class="media"><img src="' + c.poster + '" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="' + c.video + '"></video><span class="lbl">' + esc(f.kind) + '</span><span class="play">&#9654; Watch</span></div>' +
        '<h3>' + esc(f.title) + '</h3><p class="film-meta">' + esc(f.brand + ' · ' + f.year + ' · ' + f.role) + '</p><p>' + esc(f.method) + '</p></div>';
    }).join('');
    bindFilms($('[data-reel-grid]'));

    /* 05 Cases: one featured, three compact, each opening its case study */
    var motif = {
      'diljit-dosanjh': '<svg viewBox="0 0 120 70" fill="none" stroke="currentColor" stroke-width="1"><rect x="14" y="12" width="92" height="46" rx="6"/><path d="M53 26v18l15-9z"/><path d="M14 50h92M26 50v8M40 50v8M54 50v8M68 50v8M82 50v8M96 50v8"/></svg>',
      'gail-fire-simulation': '<svg viewBox="0 0 120 70" fill="none" stroke="currentColor" stroke-width="1"><rect x="24" y="20" width="72" height="32" rx="14"/><circle cx="46" cy="36" r="8"/><circle cx="74" cy="36" r="8"/><path d="M55 47q5-6 10 0M24 30H12M96 30h12"/></svg>'
    };
    $('[data-cases]').innerHTML = C.cases.items.map(function (c, i) {
      var img = M.cases[c.id];
      return '<a class="case' + (i === 0 ? ' feature' : '') + '" href="case-studies/' + c.id + '.html">' +
        '<div class="case-vis' + (img ? '' : ' motif') + '">' + (img ? '<img src="' + img + '" alt="" loading="lazy">' : motif[c.id] || '') + '</div>' +
        '<div class="case-txt"><span class="case-client">' + esc(c.client) + '</span><h3>' + esc(c.title) + ' <i aria-hidden="true">&nearr;</i></h3><span class="case-stat">' + esc(c.stat) + '</span></div></a>';
    }).join('');

    /* 06 Career: six film posters in a strip you can swipe, arrow through or tab into; pick one for the detail */
    var strip = $('[data-strip]'), jobs = C.career.items, job = $('[data-job]'), curJ = -1;
    strip.innerHTML = jobs.map(function (j, i) {
      var img = M.posters[j.id];
      return '<button class="poster p-' + j.id + '" type="button" role="tab" id="poster-' + j.id + '" data-i="' + i + '" aria-selected="false" tabindex="-1">' +
        (img ? '<img src="' + img + '" alt="" loading="lazy">' : '') +
        '<span class="p-genre">' + esc(j.dates) + '</span><span class="p-title">' + esc(j.poster) + '</span>' +
        '<span class="p-foot"><b>' + esc(j.company) + '</b><span>' + esc(j.role) + '</span></span></button>';
    }).join('');
    var posters = $$('.poster', strip);
    function setJob(i, scroll) {
      i = clamp(i, 0, jobs.length - 1);
      if (i === curJ) return; curJ = i;
      posters.forEach(function (p, k) { p.setAttribute('aria-selected', String(k === i)); p.tabIndex = k === i ? 0 : -1; });
      var j = jobs[i], pts = j.summary.split('; ');
      job.setAttribute('aria-labelledby', 'poster-' + j.id);
      job.innerHTML = '<div><span class="job-no">' + String(i + 1).padStart(2, '0') + ' / ' + String(jobs.length).padStart(2, '0') + '</span><h3>' + esc(j.company) + ' <span>&mdash; ' + esc(j.role) + '</span></h3><p>' + esc(j.dates) + '</p></div>' +
        (pts.length > 1 ? '<ul>' + pts.map(function (p) { return '<li>' + esc(p.replace(/\.$/, '')) + '</li>'; }).join('') + '</ul>' : '<p class="job-sum">' + esc(j.summary) + '</p>') +
        '<blockquote>' + esc(j.tagline) + '</blockquote>';
      if (scroll) { var p = posters[i]; strip.scrollTo({ left: p.offsetLeft - (strip.clientWidth - p.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); Sound.note(i); }
    }
    setJob(0, false);
    strip.addEventListener('click', function (e) { var p = e.target.closest('.poster'); if (p) setJob(+p.dataset.i, true); });
    strip.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
      e.preventDefault(); setJob(curJ + k, true); posters[curJ].focus({ preventScroll: true });
    });
    $('[data-strip-prev]').addEventListener('click', function () { setJob(curJ - 1, true); });
    $('[data-strip-next]').addEventListener('click', function () { setJob(curJ + 1, true); });

    /* Education */
    var eduArt = { iima: ART.iima, thapar: ART.thapar, prayag: ART.music };
    $('[data-edu]').innerHTML = C.education.items.map(function (e) {
      return '<details class="edu-card"><summary><span class="edu-art" aria-hidden="true">' + eduArt[e.id]() + '</span><span class="edu-years">' + esc(e.years) + '</span><b>' + esc(e.place) + '</b><span>' + esc(e.degree) + '</span><em>' + esc(e.theme) + '</em><i aria-hidden="true"></i></summary><p>' + esc(e.detail) + '</p></details>';
    }).join('');

    /* 07 Lab: six disciplines around one centre, four threads, and the door to the open Lab */
    var L = C.lab, pts = L.nodes.map(function (n, i) { var a = (i * 60 - 90) * Math.PI / 180; return { n: n, x: 50 + 36 * Math.cos(a), y: 50 + 40 * Math.sin(a) }; });
    $('[data-constellation]').innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      pts.map(function (p, i) { var q = pts[(i + 1) % pts.length]; return '<line class="ring" x1="' + p.x + '" y1="' + p.y + '" x2="' + q.x + '" y2="' + q.y + '"/><line x1="50" y1="50" x2="' + p.x + '" y2="' + p.y + '" style="--i:' + i + '"/>'; }).join('') + '</svg>' +
      pts.map(function (p, i) { return '<span class="c-node" style="--i:' + i + ';left:' + p.x + '%;top:' + p.y + '%">' + esc(p.n) + '</span>'; }).join('') + '<strong class="c-centre">' + esc(L.centre) + '</strong>';
    $('[data-lab]').innerHTML = L.cards.map(function (c) { return '<article class="lab-card"><span class="lab-sub">' + esc(c.sub) + '</span><h3>' + esc(c.title) + '</h3><p>' + esc(c.blurb) + '</p></article>'; }).join('');
    onEnter($('[data-constellation]'), function (el) { el.classList.add('in'); });

    /* 08 About */
    $('[data-life]').innerHTML = M.life.map(function (t, i) {
      if (!t[0]) return '<figure class="tile slot t' + i + '"><span>Photo to come</span><figcaption>' + esc(t[1]) + '</figcaption></figure>';
      return '<figure class="tile t' + i + '"><img src="' + t[0] + '" alt="' + esc(t[1]) + '" loading="lazy"><figcaption>' + esc(t[1]) + '</figcaption></figure>';
    }).join('');
    $('[data-mentors]').innerHTML = C.about.mentors.map(function (m) {
      var ini = m.replace(/^Prof\.\s*/, '').split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('');
      return '<li><span class="m-pic" aria-hidden="true">' + esc(ini) + '</span><span>' + esc(m) + '</span></li>';
    }).join('');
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

    bindFilms($('[data-films]'));
  }
})();
