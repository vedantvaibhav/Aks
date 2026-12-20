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
  d.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'VIDEO' && t.error && t.getAttribute('src')) t.style.visibility = 'hidden'; }, true);
  function safePlay(v) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }      // a refused or interrupted play() is not an error here
  /* A film playing silently in place, over its poster, from the moment its still was taken.
     playIn(holder, clip) starts it (once the picture is moving it fades in); stopIn(holder) takes it away again. */
  function playIn(holder, c, force) {
    if ((reduce && !force) || !holder || !c || !c.video) return null;
    var v = $('video.inl', holder);
    if (!v) {
      v = d.createElement('video'); v.className = 'inl';
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('loop', '');
      v.preload = 'metadata'; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true });
      v.src = c.video + (c.at ? '#t=' + c.at : ''); if (c.zoom) v.style.scale = c.zoom;
      holder.appendChild(v);
    }
    safePlay(v);
    // told to play and still not moving a while later (a stalled request, a play() the browser dropped): load it again, twice at most
    clearTimeout(v._wd); v._tries = v._tries || 0;
    v._wd = setTimeout(function () {
      if (!v.parentNode || !v.getAttribute('src') || v.currentTime > (c.at || 0) + .05 || v._tries >= 2) return;
      if (holder.classList.contains('is-paused') || d.hidden) return;
      v._tries++; if (v.readyState < 2) { try { v.load(); } catch (e) {} } v.muted = true; safePlay(v);
    }, 2500);
    return v;
  }
  // a browser that held back the silent films until the visitor does something: the first touch, key or scroll starts
  // every one on screen that has not played yet
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
    addEventListener(ev, function kick() {
      removeEventListener(ev, kick, true);
      $$('video.inl, video.scard-vid, video.ab-off-camera').forEach(function (v) {
        var r = v.getBoundingClientRect();
        if (v.getAttribute('src') && v.paused && !v.played.length && r.bottom > 0 && r.top < innerHeight) { v.muted = true; safePlay(v); }
      });
    }, { capture: true, passive: true });
  });
  function stopIn(holder, keep) {
    var v = holder && $('video.inl', holder); if (!v) return;
    try { v.pause(); if (!keep) { v.removeAttribute('src'); v.load(); holder.removeChild(v); } } catch (e) {}
  }
  function goFull(vid) {                                 // the browser's own full screen, for a <video>
    var go = vid.requestFullscreen || vid.webkitRequestFullscreen || vid.webkitEnterFullscreen;
    if (go) { try { var r = go.call(vid); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
  }
  /* The film player, one for the whole site: a film over the darkened page with the browser's own controls (timeline,
     sound, full screen), a Full screen button and Close. openPlayer(url, { poster, from, at, full }): `from` gets the
     focus back on closing, `at` is where to start (seconds), `full` goes straight to full screen. Films playing in
     place wait while it is open; afterPlayer holds what each part of the page does once it closes. */
  var filmPlayer = null, filmPv = null, playerBack = null, afterPlayer = [];
  function playerOpen() { return !!(filmPlayer && filmPlayer.classList.contains('open')); }
  function readyPlayer() {
    if (!filmPlayer) {
      filmPlayer = $('[data-player]');
      if (!filmPlayer) {
        filmPlayer = d.createElement('div'); filmPlayer.className = 'player'; filmPlayer.setAttribute('data-player', '');
        filmPlayer.setAttribute('role', 'dialog'); filmPlayer.setAttribute('aria-label', 'Film player');
        filmPlayer.innerHTML = '<button>Close &times;</button><video controls playsinline></video>'; d.body.appendChild(filmPlayer);
      }
      filmPv = $('video', filmPlayer);
      var fs = d.createElement('button'); fs.type = 'button'; fs.className = 'player-fs'; fs.textContent = 'Full screen';
      fs.addEventListener('click', function () { goFull(filmPv); });
      filmPlayer.insertBefore(fs, filmPv);
      $('button', filmPlayer).addEventListener('click', closePlayer);
      filmPlayer.addEventListener('click', function (e) { if (e.target === filmPlayer) closePlayer(); });
      addEventListener('keydown', function (e) { if (e.key === 'Escape' && playerOpen()) closePlayer(); });
      // a film hosted on YouTube or Vimeo plays in their player, in the same frame, with a link to it at the source
      var emb = d.createElement('div'); emb.className = 'player-embed';
      emb.innerHTML = '<p class="player-title"></p><iframe title="Hosted film player" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>' +
        '<footer><button type="button" class="player-preview" hidden>Play silent preview</button><a class="player-src" target="_blank" rel="noopener noreferrer"></a></footer>';
      filmPlayer.appendChild(emb);
    }
  }
  function openPlayer(src, o) {
    o = o || {};
    readyPlayer();
    filmPlayer.classList.remove('embed'); $('.player-embed iframe', filmPlayer).removeAttribute('src');
    playerBack = o.from || null;
    $$('video.inl').forEach(function (v) { v.pause(); v.muted = true; });
    filmPv.src = src + (o.at > 1 ? '#t=' + o.at.toFixed(1) : '');
    if (o.poster) filmPv.poster = o.poster; else filmPv.removeAttribute('poster');
    filmPlayer.classList.add('open');
    var mn = $('main'); if (mn) mn.inert = true;
    filmPv.muted = false; safePlay(filmPv);
    $('button', filmPlayer).focus();
    if (o.full) goFull(filmPv);
  }
  // openEmbed(clip, from, title): the clip's own YouTube or Vimeo player (media.js gives it `youtube` or `vimeo`)
  function openEmbed(c, from, title) {
    readyPlayer();
    var url, watch, emb = $('.player-embed', filmPlayer), pv = $('.player-preview', emb), srcA = $('.player-src', emb);
    if (c.youtube) {
      url = new URL('https://www.youtube-nocookie.com/embed/' + encodeURIComponent(c.youtube)); url.searchParams.set('rel', '0');
      watch = 'https://www.youtube.com/watch?v=' + c.youtube; srcA.textContent = 'Watch on YouTube \u2197';
    } else {
      var id = String(c.vimeo).split('/');
      url = new URL('https://player.vimeo.com/video/' + id[0]); if (id[1]) url.searchParams.set('h', id[1]); url.searchParams.set('dnt', '1');
      watch = 'https://vimeo.com/' + c.vimeo; srcA.textContent = 'Watch on Vimeo \u2197';
    }
    url.searchParams.set('autoplay', '1');
    srcA.href = watch;
    $('.player-title', emb).textContent = title || '';
    pv.hidden = !c.video;
    pv.onclick = function () { openPlayer(c.video, { poster: c.poster, from: from }); };
    playerBack = from || null;
    $$('video.inl').forEach(function (v) { v.pause(); v.muted = true; });
    filmPv.pause(); filmPv.removeAttribute('src');
    $('iframe', emb).src = url.toString();
    filmPlayer.classList.add('open', 'embed');
    var mn = $('main'); if (mn) mn.inert = true;
    $('button', filmPlayer).focus();
  }
  function closePlayer() {
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
    var fr = $('.player-embed iframe', filmPlayer); if (fr) fr.removeAttribute('src'); filmPlayer.classList.remove('embed');
    filmPv.pause(); filmPv.removeAttribute('src'); filmPv.load(); filmPlayer.classList.remove('open');
    var mn = $('main'); if (mn) mn.inert = false;
    if (playerBack && playerBack.focus) playerBack.focus();
    afterPlayer.forEach(function (fn) { fn(); });
  }
  /* The controls every film has while it plays in place (the dial, the ShopOS slideshow, every film card): play or
     pause, sound, the time, a timeline to drag, and full screen. They lie over the foot of the picture and show on
     hover; on a touch screen a tap brings them up for a few seconds; they stay while the film is paused. A click on
     the picture itself plays or pauses it.
       host  the box the picture is in
       o.clip()    its film (media.js), or null for a still
       o.start()   start it playing (Play pressed before anything has loaded)
       o.video()   the <video> playing in it now, if not simply the one playIn put in the host
     Returns { held, ok(onScreen), bind(video), sync(), reset(), open(full) }. `held` is true while the visitor has paused
     it; ok() is the one rule for "may it play by itself now": on screen, tab showing, not paused by the visitor, and
     the player shut. */
  var VICO = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
    pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>',
    mute: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    sound: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    full: '<path d="M5 10V5h5M19 10V5h-5M5 14v5h5M19 14v5h-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function vico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + VICO[k] + '</svg>'; }
  function clock(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  var touchOnly = matchMedia('(hover: none)').matches;
  function filmControls(host, o) {
    var ctl = d.createElement('div'); ctl.className = 'vctl';
    ctl.innerHTML = '<div class="vc-bar" role="slider" tabindex="0" aria-label="Timeline" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="vc-fill"></i></div>' +
      '<div class="vc-row"><button type="button" class="vc-play"></button><button type="button" class="vc-mute"></button><span class="vc-time"></span>' +
      '<button type="button" class="vc-full" aria-label="Full screen">' + vico('full') + '</button></div>';
    host.classList.add('vhost'); host.appendChild(ctl);
    // o.cta: a plain "Sound on" pill over a film playing by itself without sound, gone once the sound is on
    var cta = null;
    if (o.cta) {
      cta = d.createElement('button'); cta.type = 'button'; cta.className = 'vc-cta'; cta.hidden = true;
      cta.innerHTML = vico('sound') + '<span>Sound on</span>'; cta.setAttribute('aria-label', 'Turn the sound on');
      host.appendChild(cta);
      cta.addEventListener('click', function (e) {
        e.stopPropagation(); var v = video(), c = o.clip(); if (!v) return;
        // a silent cut made for this spot has no sound of its own: the sound button brings in the whole film, with it
        if (c && c.silent && c.full && !v._full) { v._full = 1; v.src = c.full.video; }
        v.muted = false; me.held = false; safePlay(v); sync();
      });
    }
    var bar = ctl.firstChild, playB = $('.vc-play', ctl), muteB = $('.vc-mute', ctl), timeEl = $('.vc-time', ctl), seeking = false, wakeT = 0;
    var video = o.video || function () { return $('video.inl', host); };
    var me = { held: false, bind: bind, sync: sync, open: open, reset: function () { me.held = false; sync(); },
      ok: function (onScreen) { return !!onScreen && !d.hidden && !me.held && !playerOpen(); } };
    // an icon is redrawn only when it changes: a button redrawn under the pointer would swallow the click
    function face(btn, key, label) { if (btn.dataset.s !== key) { btn.dataset.s = key; btn.innerHTML = vico(key); btn.setAttribute('aria-label', label); } }
    function sync() {
      var v = video(), c = o.clip(), dur = v && isFinite(v.duration) && v.duration ? v.duration : 0, t = v ? v.currentTime : 0;
      host.classList.toggle('no-film', !c); host.classList.toggle('is-paused', !!c && me.held);
      if (!v || v.paused) face(playB, 'play', 'Play'); else face(playB, 'pause', 'Pause');
      muteB.hidden = !!(c && c.silent && !(v && v._full));
      if (!v || v.muted) face(muteB, 'mute', 'Turn the sound on'); else face(muteB, 'sound', 'Turn the sound off');
      if (cta) cta.hidden = !(c && (!c.silent || c.full) && v && v.muted && !v.paused);     // always there while a film plays without its sound
      bar.style.setProperty('--p', dur ? (t / dur).toFixed(4) : 0); bar.setAttribute('aria-valuenow', dur ? Math.round(t / dur * 100) : 0);
      var words = clock(t) + ' / ' + (c && c.dur ? c.dur : clock(dur)); if (timeEl.textContent !== words) timeEl.textContent = words;
    }
    // the time moves several times a second: it is only worth drawing while the controls can be seen
    function tick() { if (host.matches(':hover, :focus-within, .is-paused, .ctl-on')) sync(); }
    function bind(v) {
      if (v && !v._ctl) { v._ctl = 1; v.addEventListener('timeupdate', tick); ['play', 'pause', 'playing', 'loadedmetadata', 'volumechange'].forEach(function (ev) { v.addEventListener(ev, sync); }); }
      sync();
    }
    host.addEventListener('pointerenter', sync); host.addEventListener('focusin', sync);
    // the film player, from where the picture had got to, with the sound on (and straight to full screen if asked)
    function open(full) {
      var c = o.clip(), v = video(); if (!c) return;
      if (c.youtube || c.vimeo) openEmbed(c, playB, o.title ? o.title() : '');
      else openPlayer(c.video, { poster: c.poster, from: full ? playB : null, at: v ? v.currentTime : 0, full: full });
    }
    function toggle() {
      var v = video();
      if (!v) { me.held = false; o.start(); }
      else if (v.paused) { me.held = false; safePlay(v); }
      else { me.held = true; v.pause(); }
      sync();
    }
    function wake() { host.classList.add('ctl-on'); clearTimeout(wakeT); wakeT = setTimeout(function () { host.classList.remove('ctl-on'); }, 3500); }
    function seek(e) {
      var v = video(); if (!v || !isFinite(v.duration) || !v.duration) return;
      var r = bar.getBoundingClientRect(); v.currentTime = clamp((e.clientX - r.left) / r.width, 0, 1) * v.duration; sync();
    }
    bar.addEventListener('pointerdown', function (e) { seeking = true; try { bar.setPointerCapture(e.pointerId); } catch (err) {} seek(e); e.preventDefault(); });
    bar.addEventListener('pointermove', function (e) { if (seeking) seek(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { bar.addEventListener(ev, function () { seeking = false; }); });
    bar.addEventListener('keydown', function (e) {
      var v = video(); if (!v || !/^Arrow(Left|Right)$/.test(e.key)) return;
      e.preventDefault(); v.currentTime = clamp(v.currentTime + (e.key === 'ArrowRight' ? 5 : -5), 0, v.duration || 0); sync();
    });
    playB.addEventListener('click', toggle);
    muteB.addEventListener('click', function () { var v = video(); if (!v) return; v.muted = !v.muted; if (!v.muted && v.paused) toggle(); sync(); });
    $('.vc-full', ctl).addEventListener('click', function () { open(true); });
    ctl.addEventListener('click', function (e) { e.stopPropagation(); if (touchOnly) wake(); });
    host.addEventListener('click', function (e) {
      if (!o.clip()) return;
      if (touchOnly && !host.classList.contains('ctl-on') && !me.held) { wake(); return; }       // the first tap only brings the controls up
      toggle(); if (touchOnly) wake();
    });
    sync();
    return me;
  }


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
  // the hero's tenure line (each figure set in ink, its words in grey) and its row of credentials
  var hhY = $('[data-hh-years]'), HH = C.heroHead;
  if (HH && hhY) hhY.innerHTML = HH.years.map(function (y) { return '<span>' + esc(y[0]) + '</span>' + esc(y[1]); }).join(' ');
  var netEl = $('[data-edu-net]'), NET = C.education && C.education.internet;
  if (netEl && NET) netEl.innerHTML = '<div class="grid-note"><div class="gn"><i class="tape"></i>' +
    '<p><b>' + esc(NET.title) + '</b>' + esc(NET.text) + '</p>' +
    // the places he learned, as their own marks under the words (a name in type where a logo is missing)
    ((NET.marks || []).length ? '<ul class="net-marks">' + NET.marks.map(function (n) {
      var src = ((M && M.learning) || {})[n];
      return '<li>' + (src ? '<img src="' + src + '" alt="' + esc(n) + '" data-mark="' + esc(n.toLowerCase().replace(/[^a-z]+/g, '-')) + '" loading="lazy" decoding="async">' : esc(n)) + '</li>';
    }).join('') + '</ul>' : '') + '</div></div>';
  else if (netEl) netEl.hidden = true;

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
    cvTop.innerHTML = '<i><span class="long">Download </span>CV<span class="ico"><span class="a">&darr;</span><span class="b">&darr;</span></span></i>';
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
  }).join('') + '</ol><div class="socials"><a href="' + C.person.linkedin + '" target="_blank" rel="noopener">LinkedIn &#8599;</a><a href="' + mail + '">' + esc(C.person.email) + ' &#8599;</a><span>' + esc(C.person.location) + '</span></div></div>';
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

  /* ---------- Sound: the button in the nav turns Cue's voice and the small sounds on and off; captions always show.
     (With more than one voice or look on offer, in voice/lines.json or cue.js, it opens a short list of them instead.) ---------- */
  var sndBtn = $('.nav [data-sound-toggle]'), pop = $('[data-voice-pop]');
  if (pop && (!window.CUE_CHOOSER || (Voice.list.length < 2 && (!window.Cue || Cue.styles.length < 2)))) pop = null;   // hidden for now (CUE_CHOOSER in cue.js): the button just mutes
  if (!pop) sndBtn.setAttribute('aria-label', 'Sound on or off');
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
      (window.Cue ? '<p>Prototype</p><button type="button" data-restart>Start over</button>' : '') +
      '<small>Here while the voice and look are being chosen.</small>';
    sndBtn.addEventListener('click', function (e) { e.stopPropagation(); popOpen(pop.hidden); });
    pop.addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-restart')) { Cue.startOver(); return; }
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

  // Cue says hello from the middle of the page on every load, and it always introduces him. Someone back for a new visit
  // then hears "you're back" at the first screen, in place of its opening line.
  var stage = $('[data-intro]'), back = false;
  try {
    back = !!localStorage.getItem('akshaanVisited') && !sessionStorage.getItem('aks-visit');
    localStorage.setItem('akshaanVisited', '1'); sessionStorage.setItem('aks-visit', '1');
  } catch (e) {}
  if (back) { var headSay = $('.hero-head .seat-say'); if (headSay && C.buddy.lines.heroBack) headSay.textContent = C.buddy.lines.heroBack; }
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
  var wheelGuards = [], pinStops = [];         // pinStops: where each screen-holding section starts and ends, so free scrolling stops at its edge                                // sections that take the wheel while they are being read: each returns true when it used the event
  // A detent: one step per scroll gesture. It swallows the rest of that gesture (its momentum decays); a fresh, stronger
  // swipe starts a new step. Returns 0 while swallowing, or +1 / -1 for a step.
  function Detent(flow) {
    var acc = 0, lockUntil = 0, stepAt = 0, lastAbs = 0, lastAt = 0, liveUntil = 0, heldUntil = 0;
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
        var sg = acc > 0 ? 1 : -1; acc = 0; stepAt = now; lockUntil = now + 450;
        return sg;
      }
      var gapN = now - lastAt; lastAt = now;
      if (now < lockUntil) {
        var surge = (Math.abs(dy) > lastAbs * 1.6 + 4 && now - stepAt > 380) || (Math.abs(dy) >= 50 && Math.abs(dy) >= lastAbs && gapN > 45 && now - stepAt > 620);
        lastAbs = Math.abs(dy);
        // heldUntil is the same hold on the page's own clock: when frames run slow the wheel's timestamps fall behind, and
        // the tail of a swipe must still count as that swipe
        if (!surge) { lockUntil = Math.max(lockUntil, now + 140); heldUntil = real + 160; return 0; }
        acc = 0;
      }
      lastAbs = Math.abs(dy); acc += dy;
      if (Math.abs(acc) < 18) return 0;
      var sgn = acc > 0 ? 1 : -1; acc = 0; stepAt = now; lockUntil = now + 620;
      return sgn;
    }
    // still settling the last step (or, with `flow`, still inside the tail of the flick that made it)
    step.busy = function () { var now = performance.now(); return now < lockUntil || now < heldUntil || (!!flow && now > liveUntil && now - lastAt < 140); };
    step.hold = function () { acc = 0; stepAt = performance.now(); lockUntil = stepAt + 620; };   // swallow the rest of the gesture that brought us here
    return step;
  }
  // One stop per swipe through a section that holds the screen: `count` stops, `cur()` the one showing, `go(n)` moves to
  // stop n. Arriving in the section ends the swipe that brought you there; past the last stop, or above the first, the
  // page carries on.
  function stepThrough(sec, count, cur, enabled, go, flow) {
    var det = Detent(flow), inside = false, outAt = -1e9, fromBelow = false;
    pinStops.push(function () { if (!enabled()) return null; var t = sec.getBoundingClientRect().top + scrollY; return [t, t + sec.offsetHeight - innerHeight]; });
    wheelGuards.push(function (dy, e) {
      if (!enabled()) return false;
      var top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight, y = scrollY - top;
      if (y < -2 || y > span + 2) { inside = false; outAt = performance.now(); fromBelow = y > span + 2; return false; }
      if (!inside) { inside = true; if (performance.now() - outAt < 250 && (y < span * .5 ? dy > 0 : dy < 0)) { det.hold(); glideTo(top + (dy > 0 ? 0 : span)); return true; } }
      var i = cur();
      // at either end, heading out: the swipe that brought it here is still swallowed; a fresh one lets the page go on
      if ((dy > 0 && i === count - 1 && y >= span - 2) || (dy < 0 && i === 0 && y <= 2)) return det.busy() ? !det(dy, e) : false;
      var st = det(dy, e);
      if (st < 0 && fromBelow) { fromBelow = false; go(0, top, span); }          // on the way back up it is not read again stop by stop: one swipe takes it to its start
      else if (st) { if (st > 0) fromBelow = false; go(Math.max(0, Math.min(count - 1, i + st)), top, span); }
      return true;
    });
  }
  // the feel of landing somewhere: a tick (with sound on) and a small give (no vibration: handoff, 19 December 2026)
  var landAt = 0;
  function landed(el, strong) {                       // strong: a paragraph of the journey locking in, a firmer click and a bigger give
    var now = performance.now(); if (now - landAt < 140) return; landAt = now;      // one arrival at a time: a long jump across the page is not a drum roll
    if (strong && Sound.tock) Sound.tock(); else Sound.tick();
    if (el) { el.classList.remove('settle'); el.classList.remove('settle-big'); void el.offsetWidth; el.classList.add(strong ? 'settle-big' : 'settle'); }
  }
  function smoothScroll() {
    if (reduce || matchMedia('(pointer: coarse)').matches) return;
    var target = scrollY, cur = scrollY, running = false, last = 0;
    function maxY() { return d.documentElement.scrollHeight - innerHeight; }
    function kick() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(step); } }
    glideTo = function (y) { if (!running) cur = scrollY; target = clamp(y, 0, maxY()); kick(); };
    function step(now) {
      var dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
      cur += (target - cur) * (1 - Math.exp(-.13 * 60 * dt));
      if (Math.abs(target - cur) < .4) { cur = target; running = false; }
      scrollTo(0, cur);
      if (running) requestAnimationFrame(step);
    }
    // The wheel is the browser's own (handoff, 19 December 2026: keep native page scrolling). Set this to true to ease
    // wheel input toward its target again, with the guards and pin stops below.
    var EASED_WHEEL = false;
    if (EASED_WHEEL) addEventListener('wheel', function (e) {
      if (e.ctrlKey || html.classList.contains('intro-on')) return;
      if (e.target.closest && e.target.closest('.menu.open, .player.open, [data-lenis-prevent]')) return;
      var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (Math.abs(e.deltaX) > Math.abs(dy)) return;
      e.preventDefault();
      for (var gi = 0; gi < wheelGuards.length; gi++) if (wheelGuards[gi](dy, e)) return;
      if (!running) cur = target = scrollY;
      var nt = clamp(target + dy * .9, 0, maxY());
      for (var pi = 0; pi < pinStops.length; pi++) { var pb = pinStops[pi](); if (!pb) continue; if (cur < pb[0] - 2 && nt > pb[0]) nt = pb[0]; else if (cur > pb[1] + 2 && nt < pb[1]) nt = pb[1]; }
      target = nt;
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
    var el = e.target.closest && e.target.closest('.nav-btn, .nav-cv, .btn-chrome, .card, .film, .helix-open, .menu li a, .article-card, .link-arrow, .pill-link, a.cs-card, .scard, .show-dots button, .cx-arrows button, .cx-ticks button, .rl-view, .lb-open');
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;
    Sound.tick();
  });

  /* ---------- Cue's hello: it pops up in the middle of the page and says nothing yet. It asks first: "Unlock voice" or
     "Continue without it". With the voice, it says who it is and who Akshaan is, out loud, then heads for its seat.
     Without, it goes straight to its last line ("This is Akshaan...") in writing only, and the site stays quiet.
     Scrolling cuts the whole thing short. ---------- */
  function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  /* The question about the voice can be scrolled past without an answer. That is not a "no": the pill at the foot of the
     screen stays, on later visits too, until the voice is turned on or the sound button is used either way. */
  function voiceOffer(on) {
    html.classList.toggle('voice-offer', on);
    try { if (on) localStorage.setItem('aks-voice-offer', '1'); else localStorage.removeItem('aks-voice-offer'); } catch (e) {}
  }
  try { if (localStorage.getItem('aks-voice-offer') && !Sound.on) html.classList.add('voice-offer'); } catch (e) {}
  d.addEventListener('sound-change', function () { voiceOffer(false); });
  d.addEventListener('click', function (e) { if (html.classList.contains('voice-offer') && e.target.closest('.voice-pill')) Sound.set(true); });
  function hello() {
    return new Promise(function (res) {
      var lookIs = (C.buddy.looks || {})[Cue.currentStyle()] || {}, VO = window.VOICE || {};
      var say = $('.seat-say', stage), who = $('.who'), lines = lookIs.intro || C.buddy.intro, over = false;      // a look can say hello in its own words
      var token = 0, at = -1, safety, box = null, picked = false, whoCard = null;
      function skipKey(e) {
        if (e.target && e.target.closest && e.target.closest('.intro-ask') && e.key !== 'Escape') return;   // Space and Enter press the buttons
        if (/^(ArrowDown|ArrowUp|PageDown|PageUp|Space| |End|Home|Escape)$/.test(e.key)) skip();
      }
      // while the question is up, the only ways on are its two answers: a scroll or a key counts as "Continue without it"
      // (and the rest of that same flick of the trackpad does not skip what follows)
      var calmUntil = 0;
      function skip() {
        if (over || performance.now() < calmUntil) return;
        if (box && !picked) { calmUntil = performance.now() + 1600; pick(false); voiceOffer(true); return; }      // scrolled past, not answered: the offer stays (see voiceOffer)
        end();
      }
      function end() {
        if (over) return; over = true;
        dropWho();
        try { localStorage.setItem('aks-hello', '1'); } catch (e) {}          // the hello is for the first visit only
        removeEventListener('wheel', skip); removeEventListener('touchmove', skip); removeEventListener('keydown', skipKey);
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
          // Steve says it once (no second caption beside him). As he gets to "Akshaan" a handwritten arrow draws to his
          // photo and Steve looks his way; when the line is done he goes back to his seat
          if (i === lines.length - 1 && who) {
            var nameAt = lines[i].split(/\s+/).findIndex(function (w) { return /akshaan/i.test(w); }) + 1;
            var arrowAt = setInterval(function () {
              if (over || tok !== token) { clearInterval(arrowAt); return; }
              if (say.querySelectorAll('.w.on').length >= nameAt) { clearInterval(arrowAt); who.classList.add('in'); Cue.gaze(-.9, -.55, 420, 2600); }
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
        var AK = C.ask || {};
        // who this site is about: a card of its own at the foot of the screen, with his photograph, apart from Cue (who
        // is someone else), so the page says something before anything is chosen
        if (AK.name && !whoCard) {
          // a black and white print inside pencil lines, his introduction written over its edge by hand
          whoCard = d.createElement('div'); whoCard.className = 'ask-who';
          whoCard.innerHTML = (M && M.portrait ? '<figure class="aw-photo"><img src="' + ROOT + M.portrait + '" alt="Akshaan Kumar">' +
              '<svg class="aw-lines" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-14 11C40 9 120 12 214 8M9 -14C10 60 7 160 11 254M190 -12C191 80 188 170 192 252M-12 228C60 230 140 227 212 231"/></svg></figure>' : '') +
            '<div class="aw-note"><b>' + esc(AK.name) + '<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M2 5c50-3 110-3 196 0M10 10c60-2 120-2 180 1"/></svg></b>' + (AK.line ? '<p>' + esc(AK.line) + '</p>' : '') + (AK.role ? '<p class="aw-role">' + esc(AK.role) + '</p>' : '') +
            ((AK.facts || []).length ? '<ul>' + AK.facts.map(function (f, i) { return '<li style="--i:' + i + '">' + esc(f) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
          d.body.appendChild(whoCard);
          requestAnimationFrame(function () { requestAnimationFrame(function () { whoCard.classList.add('in'); }); });
        }
        box.innerHTML = '<button type="button" class="ask-yes"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 4a5.5 5.5 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>' + roll('Unlock voice') + '</button>' +
          '<button type="button" class="ask-no">' + roll('Continue without it') + '</button>';
        $('.ask-yes', box).setAttribute('aria-label', 'Unlock voice'); $('.ask-no', box).setAttribute('aria-label', 'Continue without it');
        stage.appendChild(box); stage.classList.add('asking'); html.classList.add('asking');
        requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('in'); }); });
        // while it waits Cue is awake: eyes open, looking about, blinking, a small something now and then (Cue.fidget)
        if (Cue.fidget) { Cue.look('awake'); Cue.fidget(true); }
        else {
          Cue.look('neutral');
          var looks = [[-.7, -.15], [.7, -.1], [0, .6], [0, 0], [.5, .35], [-.45, .3], [0, 0]], li = 0;
          (function lookAbout() {
            if (over || picked) return;
            var g = looks[li++ % looks.length];
            Cue.gaze(g[0], g[1], 420, 1500);
            if (li % 2 && Cue.blink) setTimeout(function () { if (!over && !picked) Cue.blink(li % 4 === 1); }, 620);
            setTimeout(lookAbout, 1250);
          })();
        }
        $('.ask-yes', box).addEventListener('click', function () { pick(true); });
        box.lastChild.addEventListener('click', function () { pick(false); });
      }
      function dropWho() { if (!whoCard) return; var w = whoCard; whoCard = null; w.classList.remove('in'); setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 400); }
      function pick(voice) {
        if (over || picked) return; picked = true;
        dropWho();
        if (Cue.fidget) Cue.fidget(false);
        box.classList.remove('in');
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); stage.classList.remove('asking'); html.classList.remove('asking'); }, 220);
        if (voice) { if (Sound.on) Sound.unlock(); else Sound.set(true); }      // the click is what lets the browser play it
        else if (Sound.on) Sound.set(false);
        arm(20000);
        wait(260).then(function () { if (!over) play(0); });      // with the voice or without it, he says (or writes) every line
      }
      addEventListener('wheel', skip, { passive: true }); addEventListener('touchmove', skip, { passive: true }); addEventListener('keydown', skipKey);
      d.addEventListener('voice-unlocked', again);
      scrollTo(0, 0);
      Cue.fx({ a: 0, s: .4 });
      var set = VO.lines && VO.lines[(VO.looks && VO.looks[Cue.currentStyle()]) || Voice.id];
      lines.forEach(function (l) { var v = set && set[l]; if (v) { var a = new Audio(); a.preload = 'auto'; a.src = ROOT + v.src; } });
      wait(120).then(function () {
        if (over) return;
        Cue.hop(); Sound.sparkle();
        tween(800, outExpo, function (e) { Cue.fx({ a: e, s: .4 + .6 * e }); });
        return wait(520);
      }).then(function () {
        if (over) return;
        // the question is asked once in a sitting: on a reload Cue introduces him straight away, aloud if the voice is on
        var asked = false; try { asked = !!localStorage.getItem('aks-hello'); } catch (e) {}
        if (asked) { picked = true; arm(20000); wait(260).then(function () { if (!over) play(0); }); }
        else ask();
      });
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
    if (roles.length < 2) roleEl.classList.add('role-one');
    else if (!reduce) setInterval(function () {
      if (scrollY > innerHeight * 1.5 || d.hidden) return;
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
      // a blank line in the text starts a new line of its own, with a little air above it
      var out = '';
      s.text.split(/\n\s*\n/).forEach(function (para, pi) {
        if (pi) out += '<i class="sbr"></i>';
        para.trim().split(/\s+/).forEach(function (w) {
        var pic = /^\{([\w-]+)\}$/.exec(w);              // {photo-name}: one of his photographs, as a small print at the side of the words, on screens too narrow for the side photographs
        if (pic) { out += '<img class="s-pic" src="' + M.pic(pic[1]).sm + '" alt="" decoding="async" loading="lazy">'; return; }
        if (w[0] === '*') { out += '<em>'; w = w.slice(1); }
        else if (w[0] === '~') { out += '<em class="u">'; w = w.slice(1); }
        else if (w[0] === '^') { out += '<b class="s-tint">'; w = w.slice(1); }      // ^like this^: a little tint and weight, no pen
        var m = /([*~^])([.,;:!?]*)$/.exec(w);
        out += '<span>' + esc(m ? w.slice(0, m.index) : w) + '</span>' + (m ? (m[1] === '^' ? '</b>' : '</em>') + (m[2] ? '<span>' + esc(m[2]) + '</span>' : '') : '') + ' ';
        });
      });
      return '<p>' + out + '</p>';
    }).join('');
    var ps = $$('p', track), words = ps.map(function (p) { return $$('span', p); }), ems = ps.map(function (p) { return $$('em', p); }), litN = ps.map(function () { return -1; });
    // Hand-drawn marks, as on atulkhola.com: a loose loop drawn round a short phrase, a drawn line under a longer one
    // (or under any phrase written ~like this~). They draw themselves as the words are read.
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
        var r0 = rects[0], short = !em.classList.contains('u') && rects.length === 1 && em.textContent.length <= 20;
        if (story[em._pi].pen ? story[em._pi].pen === 'violet' : k % 2) g.setAttribute('class', 'v');           // every other mark is in the violet pen, the rest in yellow, unless the paragraph names its pen
        if (short) {
          var x = r0.left - base.left, y = r0.top - base.top, w = r0.width, h = r0.height;
          html += '<path class="pen" d="' + loop(x, y + 2, w, h - 4, k * 7) + '"/>';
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
    var STAT_AT = [[18, 14], [18, 28], [73.5, 17], [73.5, 35], [73.5, 49], [18, 56], [18, 70], [73.5, 65]], sti = 0;
    story.forEach(function (s, i) { (s.record || []).forEach(function (r) { var at = STAT_AT[sti++ % STAT_AT.length]; rowsHTML += '<li data-b="' + i + '" style="--x:' + at[0] + ';--y:' + at[1] + '"><span>' + esc(r.label) + '</span><b data-count="' + esc(r.value) + '">' + esc(r.value) + '</b></li>'; }); });
    statsEl.innerHTML = rowsHTML;
    var rowEls = $$('li', statsEl);
    // the photographs: each has its own place, left and right of the words in turn, and stays once it has landed
    var SHOTS = M.shots || {}, shotsEl = $('[data-shots]'), SHAPE = { tall: '4 / 5', wide: '4 / 3', square: '1 / 1' };
    // Every photograph of every paragraph, in order, takes turns between the left edge and the right; each side is a column
    // laid out by layoutShots so that none overlaps another, however tall the screen is.
    var SHOT_LIST = [], SHOT_R = [-3.5, 3, 2.5, -2.5, -2, 2.5, 3, -3];
    Object.keys(SHOTS).forEach(function (k) { (SHOTS[k] || []).forEach(function (sh) { SHOT_LIST.push([k, sh]); }); });
    shotsEl.innerHTML = SHOT_LIST.map(function (e, i) {
      var k = e[0], sh = e[1], r = SHOT_R[i % SHOT_R.length];
      return '<figure data-b="' + k + '" data-side="' + (i % 2 ? 'r' : 'l') + '" data-a="' + ({ tall: 1.25, wide: .75, square: 1 }[sh[1]] || 1) + '" style="--r:' + r + 'deg;--d:0ms;aspect-ratio:' + (SHAPE[sh[1]] || '1 / 1') + '"><div class="print"><img src="' + sh[0] + '" alt="" decoding="async" loading="lazy"' + (sh[2] ? ' style="object-position:' + sh[2] + '"' : '') + '></div></figure>';
    }).join('');
    var shotEls = $$('figure', shotsEl);
    function layoutShots() {
      var W = shotsEl.clientWidth, H = shotsEl.clientHeight;
      if (!W || !H || getComputedStyle(shotsEl).display === 'none') return;
      ['l', 'r'].forEach(function (side) {
        var fs = shotEls.filter(function (f) { return f.dataset.side === side; }), n = fs.length; if (!n) return;
        var top = Math.max(96, H * .11), avail = H - top - H * .05, gap = 26, pad = 12, sumA = 0;
        fs.forEach(function (f) { sumA += +f.dataset.a; });
        var w = Math.min(W * .105, 230, (avail - n * pad - (n - 1) * gap) / sumA), y = top;
        var x = side === 'l' ? W * .035 : W * .965 - w;
        fs.forEach(function (f) {
          f.style.left = x + 'px'; f.style.top = y + 'px'; f.style.width = w + 'px';
          y += w * +f.dataset.a + pad + gap;
        });
      });
    }
    layoutShots(); addEventListener('resize', layoutShots);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(layoutShots);
    /* The small computer on the first screen. It writes "hello", then shows two of his photographs in big pixels (each
       one resolves from a few blocks), then says hello again, and so on. A click moves it on at once. It only runs
       while it is on screen; with reduced motion it waits for the click. */
    var macEl = $('[data-hh-mac]'), MACP = M.mac || [];
    if (macEl) {
      // The computer is a picture of one (assets/mac.webp, 734 by 644, its screen dark) with the screen drawn over it: pale
      // glass, hello, and his photographs, as they are. hello is one line of handwriting in three coloured lengths, shown
      // through a single stroke that draws itself.
      var HEL = ['M21 121C42 112 62 98 77 73C88 54 99 36 93 25C91 21 88 19.5 84 19.5', 'M84 19.5C77 19.5 72 27 69 36C61 58 57 96 55 127',
        'M55 127C58 100 68 77 86 75C102 74 100 96 99 110C98 124 108 129 121 126C142 121 162 102 165 86C167 74 158 68 149 70C135 74 127 96 133 111C139 127 162 130 181 119C201 107 218 70 230 40C236 24 227 17 219 22C204 31 196 82 200 106C203 125 223 130 241 118C259 105 277 70 287 40C292 25 284 17 276 22C261 31 251 82 255 107C259 127 284 131 297 117C303 100 312 76 333 74C352 73 361 88 360 102C359 118 347 128 333 128C318 128 307 116 308 101C309 87 320 77 334 76C348 76 364 82 378 71'];
      var grad = function (id, x1, y1, x2, y2, a) {
        return '<linearGradient id="mac-' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' +
          a.map(function (p) { return '<stop offset="' + p[0] + '" stop-color="' + p[1] + '"/>'; }).join('') + '</linearGradient>';
      };
      var macName = esc((C.heroHead || {}).mac || ''), GLASS = 'M58 38H676L685 418H49Z';
      var nameAt = function (dy, fill) { return '<text x="684" y="' + (512 + dy) + '" fill="' + fill + '">' + macName + '</text>'; };
      var macPhoto = '<image class="mac-photo" x="46" y="35" width="642" height="386" preserveAspectRatio="xMidYMid slice"/>';
      macEl.innerHTML = '<button type="button" class="mac" aria-label="A small computer saying hello. Press it to change what is on its screen">' +
        '<svg class="mac-art" viewBox="0 0 734 644" aria-hidden="true"><defs>' +
        grad('glass', 60, 35, 680, 421, [[0, '#d9f4ef'], [.34, '#edf4fc'], [.62, '#eef3fd'], [1, '#dde2ff']]) +
        grad('sheen', 330, 200, 520, 256, [[0, 'rgba(255,255,255,0)'], [.02, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]) +
        grad('g1', 0, 125, 0, 18, [[0, '#17809c'], [.55, '#2c9a9c'], [1, '#74c2ae']]) +
        grad('g2', 0, 20, 0, 128, [[0, '#74c2ae'], [.45, '#a9d58c'], [1, '#e6e41a']]) +
        grad('g3', 55, 0, 378, 0, [[0, '#e9e21b'], [.12, '#fbdc2a'], [.23, '#fdc23a'], [.34, '#fca23c'], [.42, '#fa8845'], [.455, '#f8584a'], [.54, '#fb8562'], [.61, '#a886d2'], [.71, '#e59cc6'], [.765, '#7c74c6'], [.8, '#7ba0e8'], [.9, '#6b78d4'], [1, '#5fb2e0']]) +
        '<clipPath id="mac-clip"><path d="M55 35H679L688 421H46Z"/></clipPath>' +
        '<mask id="mac-m" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="150"><path class="mac-pen" pathLength="1" d="' + HEL[0] + HEL[1].replace('M84 19.5', '') + HEL[2].replace('M55 127', '') + '"/></mask></defs>' +
        '<image href="' + ROOT + 'assets/mac.webp" width="734" height="644"/>' +
        '<path fill="url(#mac-glass)" stroke="url(#mac-glass)" stroke-width="6" stroke-linejoin="round" d="' + GLASS + '"/>' +
        '<g clip-path="url(#mac-clip)"><path fill="url(#mac-sheen)" d="M430 30H700V425H270Z"/>' +
        '<g class="mac-hello" transform="translate(159 150) scale(1.04)"><g mask="url(#mac-m)"><path stroke="url(#mac-g1)" d="' + HEL[0] + '"/><path stroke="url(#mac-g3)" d="' + HEL[2] + '"/><path stroke="url(#mac-g2)" d="' + HEL[1] + '"/></g></g>' +
        macPhoto + macPhoto + '</g>' +
        '<g class="mac-name">' + nameAt(1.4, 'rgba(255,255,255,.75)') + nameAt(-1, 'rgba(80,72,60,.3)') + nameAt(0, '#c9c3bb') + '</g>' +   // his name, pressed into the plastic
        '</svg></button>';
      var mac = $('.mac', macEl), macPh = $$('.mac-photo', macEl);
      var macSeq = 0, macPic = 0, macT = 0, macSeen = true, macIm = {}, macTop = 0;
      var macShow = function () {
        if (macSeq++ % 3 === 0 || !MACP.length) {            // every third screen is hello, written afresh
          mac.classList.remove('pic'); mac.classList.remove('go'); void mac.offsetWidth; mac.classList.add('go'); return;
        }
        var src = MACP[macPic++ % MACP.length];
        var ready = function () {                           // the two pictures take turns: the new one fades in over the old
          macTop = 1 - macTop; macPh[macTop].setAttribute('href', src);
          macPh[macTop].classList.add('on'); macPh[1 - macTop].classList.remove('on'); mac.classList.add('pic');
        };
        if (macIm[src]) ready(); else { var im = new Image(); im.onload = function () { macIm[src] = 1; ready(); }; im.src = src; }
      };
      var macTick = function () { clearTimeout(macT); if (!reduce) macT = setTimeout(function () { if (macSeen && !d.hidden) macShow(); macTick(); }, 3200); };
      mac.addEventListener('click', function () { macShow(); Sound.tick(); macTick(); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { macSeen = es[0].isIntersecting; }, { threshold: .3 }).observe(macEl);
      macShow(); macTick();
      // it is hidden while the opening plays; when that ends it starts again from hello
      if (html.classList.contains('intro-on') && 'MutationObserver' in window) {
        var macMo = new MutationObserver(function () {
          if (html.classList.contains('intro-on')) return;
          macMo.disconnect(); setTimeout(function () { macSeq = 0; macShow(); macTick(); }, 500);
        });
        macMo.observe(html, { attributes: true, attributeFilter: ['class'] });
      }
    }
    var stepEl = $('[data-story-step]'), heroSeat = $('[data-hero-seat]'), beat = -1, beatDue = false, pinned = false, heroLive = false;
    // the opening paragraph is already read when the page arrives, so it takes only a short stretch of scroll
    var W = story.map(function (s, i) { return i ? 1 : .4; }), CUM = [0], TOTAL = 0;
    W.forEach(function (w) { TOTAL += w; CUM.push(TOTAL); });
    var READ = .6;                                       // share of a paragraph's stretch spent reading it; the rest glides on
    var heroOffs = null;
    addEventListener('resize', function () { heroOffs = null; });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { heroOffs = null; });
    var tY = null, opP = [], phoneHero = false, wideHero = window.matchMedia ? matchMedia('(min-width: 1101px)') : { matches: true };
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
    var dressT = 0;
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
      shotEls.forEach(function (f) { f.classList.toggle('on', heroLive && +f.dataset.b <= b); f.classList.toggle('now', +f.dataset.b === b); });
      if (!first && heroLive) {
        clearTimeout(dressT); dressT = setTimeout(dress, 140);      // scrolling fast through several paragraphs: Cue changes once, into the last
        beatDue = pinned;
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
      var offs = heroOffs || (heroOffs = ps.map(function (p) { return p.offsetTop; }));
      var target = (phoneHero ? 4 : view.clientHeight * (wideHero.matches ? .14 : .1)) - at(offs, g);
      tY = tY == null ? target : tY + (target - tY) * .1;                  // unhurried
      if (Math.abs(target - tY) < .2) tY = target;
      track.style.transform = 'translate3d(0,' + tY.toFixed(2) + 'px,0)';
      fade(ps, opP, g, 0, phoneHero ? 0 : .28);   // read ones are gone, upcoming ones stay faint (on a phone only the one being read shows)
      [].forEach.call(marksSvg.children, function (mg) { var o = opP[+mg.dataset.p]; if (o != null) mg.style.opacity = o; });   // and their marks with them
      if (beatDue && Math.abs(target - tY) < 1.5) {              // it has come to rest: now it lands (if the hero is what is on screen)
        beatDue = false;
        var hr = heroEl.getBoundingClientRect();
        if (hr.top < vh * .5 && hr.bottom > vh * .5) landed(null, true);      // a click as it locks in; the words themselves stay still
      }
    }
    function heroMode() {
      // the screen holds still wherever it is tall enough: on a phone that is one paragraph at a time, Cue above it in
      // the middle and that paragraph's figures under it; a very short screen lets the paragraphs pass instead
      var wasPhone = phoneHero;
      pinned = !reduce && innerHeight >= 600;
      phoneHero = pinned && innerWidth <= 640;
      heroEl.classList.toggle('pinned', pinned);
      // room for the longest paragraph, so the figures under it never move as the paragraphs change
      view.style.height = phoneHero ? Math.max.apply(null, ps.map(function (p) { return p.offsetHeight; })) + 12 + 'px' : '';
      if (phoneHero !== wasPhone) { opP = []; heroOffs = null; }
      heroEl.style.height = pinned ? 'calc(100svh + ' + Math.round(TOTAL * 68) + 'vh)' : '';      // a good stretch of scroll per paragraph, so it reads slowly
      if (!pinned) { track.style.transform = ''; ps.forEach(function (el) { el.style.opacity = ''; }); opP = []; tY = null; }
    }
    heroMode(); addEventListener('resize', heroMode);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(heroMode);
    // When the scroll stops inside the first screen it settles on a paragraph, fully read: the next one if the scroll went
    // down, the one before if it went up. A big flick carries past several and settles on the next one after where it
    // stopped; once past the last paragraph the page is free to leave.
    // The wheel inside the first screen moves exactly one paragraph per gesture, then holds still until the gesture's
    // momentum has died away, so each paragraph locks into place. Past the last paragraph (or above the first) the
    // page scrolls on as normal. Keys and the scrollbar still settle through snapHero below.
    var HERO_STEPS = false;                           // one paragraph per swipe: off, the words simply follow the scroll on into the next section
    pinStops.push(function () {
      if (!HERO_STEPS || !pinned || reduce) return null;
      var t = heroEl.getBoundingClientRect().top + scrollY, sp = heroEl.offsetHeight - innerHeight;
      return [t, t + (CUM[SN - 1] + READ * W[SN - 1]) / TOTAL * sp];
    });
    var acc = 0, lockUntil = 0, stepAt = 0, lastWheel = 0, lastAbs = 0, heroBelow = false, heroIn = false, heroOutAt = -1e9;
    wheelGuards.push(function (dy) {
      if (!HERO_STEPS || !pinned || reduce || html.classList.contains('intro-on')) return false;
      var top = heroEl.getBoundingClientRect().top + scrollY, span = heroEl.offsetHeight - innerHeight, y = scrollY - top;
      var rests = story.map(function (s, b) { return (CUM[b] + (b ? READ * W[b] : 0)) / TOTAL * span; });
      var now = performance.now(), last = rests.length - 1;
      if (y < -2 || y > rests[last] + 6) { if (y > rests[last] + 6) heroBelow = true; heroIn = false; heroOutAt = now; return false; }
      if (!heroIn) {
        heroIn = true;
        // the swipe that carried the page in is spent on arriving: it settles on the first paragraph (or the last, from below)
        if (now - heroOutAt < 250 && (y < rests[last] * .5 ? dy > 0 : dy < 0)) { acc = 0; stepAt = now; lockUntil = now + 620; lastAbs = Math.abs(dy); lastWheel = now; glideTo(top + (dy > 0 ? 0 : rests[last])); return true; }
      }
      var ci = 0; rests.forEach(function (r, i) { if (Math.abs(r - y) < Math.abs(rests[ci] - y)) ci = i; });
      if (now < lockUntil) {
        // the same gesture still running (its momentum decays): swallow it. A fresh, stronger swipe starts a new step.
        var surge = (Math.abs(dy) > lastAbs * 1.6 + 4 && now - stepAt > 380) || (Math.abs(dy) >= 50 && Math.abs(dy) >= lastAbs && now - lastWheel > 45 && now - stepAt > 620);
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
      if (acc < 0 && heroBelow && ci < last) to = 0;       // back up from below: one swipe returns to the top rather than through every paragraph (after a look at the last one)
      if (acc > 0 || to === 0) heroBelow = false;
      acc = 0; stepAt = now; lockUntil = now + 620;
      glideTo(top + rests[to]);
      return true;
    });
    var snapT = 0, snapFrom = null, touching = false;
    addEventListener('touchstart', function () { touching = true; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (ev) { addEventListener(ev, function () { touching = false; clearTimeout(snapT); snapT = setTimeout(function () { snapHero(); lastRestY = scrollY; }, 140); clearTimeout(dialIdle); dialIdle = setTimeout(dialRest, 170); }, { passive: true }); });
    var HERO_SNAP = !matchMedia('(pointer: coarse)').matches;   // when the scroll stops part-way, the page settles on a paragraph (never holds the scroll)
    function snapHero() {
      if (touching || !(HERO_STEPS || HERO_SNAP)) return;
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
    if (reduce) { beat = 0; ps.forEach(function (p, i) { light(i, 1, true); }); rowEls.forEach(function (li) { li.classList.add('on'); }); stepEl.hidden = true; }
    else setBeat(0);

    /* Cue's hello ends, then the hero rises and its first numbers count up */
    started.then(function () {
      revealAll(); heroLive = true;
      shotEls.forEach(function (f) { f.classList.toggle('on', +f.dataset.b <= beat); f.classList.toggle('now', +f.dataset.b === beat); });
      setTimeout(function () { countUp(rowEls.filter(function (li) { return li.classList.contains('on'); }).map(function (li) { return li.lastElementChild; })); }, 300);
    });

    /* 02 ShopOS: a slideshow of the work. The picture on show is large; the one before it stays in view, smaller, at the
       left; the next comes in from the right every few seconds (it holds while the pointer is on it). Under it: the
       name or logo and one line, the link to the case study on the right, then the count and the dots. */
    var hxItems = C.carousel.items, HXN = hxItems.length, HW = M.work || {}, showEl = $('[data-show]'), frameEl = $('[data-show-frame]'), dotsEl = $('[data-show-dots]');
    var hxName = $('[data-hx-name]'), hxLogo = $('[data-hx-logo]'), hxBlurb = $('[data-hx-blurb]'), hxOpen = $('[data-hx-open]'), hxInfo = $('.show-info'), hxCount = $('[data-hx-count]');
    frameEl.innerHTML = hxItems.map(function (it) {
      var w = HW[it.id] || {};
      // the frame takes the shape of its film, as large as fits the stage (1.5 wide to 1 tall), standing on the stage's foot
      var box = '--sw:100%;--sh:100%';      // every slide the same size, whatever its picture or film
      // a film slide is a small player (the link to its case study is under it); a slide with no film is a link
      return w.clip ? '<div class="slide" style="' + box + '" aria-label="' + esc(it.name) + '"><span class="slide-pic"><img src="' + w.clip.poster + '" alt="" loading="lazy" decoding="async"' + (w.clip.zoom ? ' style="scale:' + w.clip.zoom + '"' : '') + '></span></div>'
        : w.pic ? '<div class="slide" aria-label="' + esc(it.name) + '"><span class="slide-pic"><img src="' + ROOT + w.pic + '" alt="" loading="lazy" decoding="async"></span></div>'
        : '<a class="slide" style="' + box + '" href="' + ROOT + it.href + '" tabindex="-1" aria-label="' + esc(it.name) + '"><span class="show-plate">' + (w.logo ? '<img src="' + ROOT + w.logo + '" alt="">' : esc(it.name)) + '</span></a>';
    }).join('');
    $('.show-bar', showEl).hidden = HXN < 2; showEl.classList.toggle('one', HXN < 2);     // a single film: no count, arrows or dots, just a line under it saying what it is
    dotsEl.innerHTML = hxItems.map(function (it, i) { return '<button type="button" aria-label="' + esc(it.name) + '" data-show-go="' + i + '"></button>'; }).join('');
    hxCount.innerHTML = '<span class="num"><b></b></span> / ' + (HXN < 10 ? '0' : '') + HXN;
    var shows = [].slice.call(frameEl.children), dots = $$('button', dotsEl), numEl = $('.num', hxCount), showAt = -1, showHold = false, showT = 0;
    function hxShow(i) {
      i = mod(i, HXN); if (i === showAt) return;
      var first = showAt < 0, showAt0 = showAt; showAt = i;
      var it = hxItems[i], w = HW[it.id] || {};
      var back = !first && mod(showAt0 - i, HXN) === 1;                  // going to the one before: it comes in from the left
      shows.forEach(function (el, j) { el.className = 'slide ' + (j === i ? 'on' : j === showAt0 ? (back ? 'gone-r' : 'gone-l') : (back ? 'wait-l' : 'wait-r')); });
      dots.forEach(function (el, j) { el.classList.toggle('on', j === i); });
      // the count rolls: the old number leaves upward as the new one comes up from below
      var nb = d.createElement('b'), ob = numEl.lastChild; nb.textContent = (i < 9 ? '0' : '') + (i + 1);
      if (first || reduce) { numEl.innerHTML = ''; numEl.appendChild(nb); }
      else { nb.className = 'in'; numEl.appendChild(nb); if (ob) { ob.className = 'out'; setTimeout(function () { if (ob.parentNode) ob.parentNode.removeChild(ob); }, 500); } requestAnimationFrame(function () { requestAnimationFrame(function () { nb.className = ''; }); }); }
      // the film of the slide on show plays in place once it has arrived; the others go back to their still
      clearTimeout(showVT); shows.forEach(function (el, j) { if (j !== i) { stopIn($('.slide-pic', el)); if (showCtl[j]) showCtl[j].reset(); } });
      showVT = setTimeout(showPlay, first ? 300 : 650);
      hxOpen.href = ROOT + it.href; hxOpen.hidden = !it.href;       // the ShopOS frame itself opens nothing
      hxInfo.classList.add('swap'); hxOpen.classList.add('swap');
      setTimeout(function () {
        hxOpen.innerHTML = /^films\.html/.test(it.href) ? esc(C.showreel.linkLabel) : 'Open case study &rarr;';     // the two that are films, not cases, say so
        hxOpen.classList.remove('swap');
        hxLogo.innerHTML = w.logo ? '<img src="' + ROOT + w.logo + '" alt="' + esc(it.name) + '">' : '';
        hxLogo.hidden = !w.logo;
        hxName.innerHTML = (it.logo ? '<img class="wordmark" src="' + ROOT + 'assets/brands/shopos-wordmark.svg" alt="ShopOS">' : '') + esc(it.name);   // the ShopOS wordmark begins its own line
        hxName.hidden = !!w.logo || !!it.about;
        hxBlurb.textContent = it.about || it.blurb || ''; hxBlurb.hidden = !hxBlurb.textContent;
        hxInfo.classList.remove('swap');
      }, 200);
    }
    var showSeen = !('IntersectionObserver' in window), showVT = 0;
    function showClip(i) { var w = HW[hxItems[i].id] || {}; return w.clip && w.clip.video ? w.clip : null; }
    var showCtl = shows.map(function (el, i) {
      var pic = $('.slide-pic', el), c = showClip(i);
      return pic && c ? filmControls(pic, { clip: function () { return c; }, start: showPlay, cta: true }) : null;
    });
    function showPlay() {
      var el = shows[showAt] && $('.slide-pic', shows[showAt]), c = showAt >= 0 && showClip(showAt), ctl = showCtl[showAt];
      if (!el || !c) return;
      if (ctl.ok(showSeen)) ctl.bind(playIn(el, c, true)); else stopIn(el, true);
    }
    // someone watching (paused on a frame, or with the sound on) is not moved along
    function showBusy() { var ctl = showCtl[showAt], v = shows[showAt] && $('video.inl', shows[showAt]); return !!ctl && (ctl.held || !!(v && !v.muted)); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var was = showSeen; showSeen = es[0].isIntersecting; if (showSeen && !was) showRestart(); showPlay(); }, { threshold: .25 }).observe(frameEl);   // a fresh turn on arriving: the first slide gets its full time
    function showNext() { if (!showHold && showSeen && !d.hidden && !reduce && !playerOpen() && !showBusy()) hxShow(showAt + 1); }
    // a film gets longer on show than a still
    function showRestart() { clearTimeout(showT); showT = setTimeout(function () { showNext(); showRestart(); }, showAt >= 0 && showClip(showAt) ? 7600 : showAt === 0 ? 5200 : 4200); }
    showEl.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showHold = true; });
    showEl.addEventListener('pointerleave', function () { showHold = false; });
    showEl.addEventListener('focusin', function () { showHold = true; });
    showEl.addEventListener('focusout', function () { showHold = false; });
    dotsEl.addEventListener('click', function (e) { var b = e.target.closest('[data-show-go]'); if (b) { hxShow(+b.dataset.showGo); landed(hxCount); showRestart(); } });
    d.addEventListener('visibilitychange', function () { showPlay(); dialPlay(); });
    $$('[data-show-step]', showEl).forEach(function (b) { b.addEventListener('click', function () { hxShow(showAt + (+b.dataset.showStep)); landed(hxCount); showRestart(); }); });
    hxShow(0); showRestart();

    var shopStats = $('[data-shop-stats]'), okStats = (C.carousel.metrics || []).filter(function (m) { return m.approved; });
    if (shopStats) { shopStats.innerHTML = okStats.map(function (m) { return '<li><b>' + esc(m.value) + '</b><span>' + esc(m.label) + '</span></li>'; }).join(''); shopStats.hidden = !okStats.length; }

    // the reel's films: media.js reel (keys of his own films), each with its title from the films page
    var FT = {}; ((C.films || {}).sections || []).forEach(function (s) { (s.items || []).forEach(function (it) { if (it.vid) FT[it.vid] = it.title + (it.tag ? ' · ' + it.tag : ''); }); });
    var featured = new Set(C.dial.items.map(function (item) { return item.vid; }));
    ['ai-prime-day', 'shopos-life', 'sp-sloosh-micro-drama', 'shopos-story', 'shopos-studios'].forEach(function (key) { featured.add(key); });
    var reelKeys = new Set((M.reel || []).concat(Object.keys(M.lib || {})));
    var pool = Array.from(reelKeys).filter(function (key) { return !featured.has(key); }).map(function (key) {
      return Object.assign({ key: key, title: FT[key] || '' }, M.own(key));
    });
    // films open in the site's one player; those playing in place wait while it is open and carry on afterwards
    afterPlayer.push(function () { showPlay(); dialPlay(); });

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
    // each brand on the dial brings its film, or stills that take turns, or an empty screen until its film arrives
    function dialItem(i) {
      var b = dItems[i], film = b.vid ? M.own(b.vid) : null;
      return b.loop ? M.dialLoop(b.loop, film, b.loopAudio) : film;
    }
    card.innerHTML = dItems.map(function (b, i) {
      var c = dialItem(i);
      if (c) return '<div class="dcard"><img src="' + c.poster + '" alt="" loading="lazy"></div>';
      if (b.pics) return '<div class="dcard dpics">' + b.pics.map(function (k, j) { return '<img src="' + M.pic(k).sm + '" alt=""' + (j ? '' : ' class="on"') + ' loading="lazy">'; }).join('') + '</div>';
      return '<div class="dcard dempty"></div>';
    }).join('');
    var cards = [].slice.call(card.children), labs = $$('[data-lab]', face), dialSec = $('[data-dial-sec]'), lineEl = $('[data-dial-line]'), dialBadge = $('[data-dial-badge]'), curD = -1, rot = 0;
    function dialVid() { return curD >= 0 ? $('video.inl', cards[curD]) : null; }
    var dialCtl = filmControls(card, { video: dialVid, clip: function () { return curD >= 0 ? dialClip(curD) : null; }, start: dialPlay, cta: true });
    // the card takes the shape of what it shows: wide for a wide film, tall for a vertical one
    function dialBox() {
      if (curD < 0) return;
      var m = dialItem(curD) || {}, r = m.w && m.h && m.h > m.w ? m.w / m.h : 16 / 9, st = card.parentNode;      // every wide film in the same 16:9 box; an upright one keeps its shape
      var W = st.clientWidth, room = st.parentNode.clientHeight - st.offsetTop - 170;          // leave the line of words under it, and a margin
      var H = Math.max(140, Math.min(room, W * (r < 1 ? .86 : 1))), w = Math.min(W, H * r);
      st.style.setProperty('--dial-half', Math.round(w / 2) + 'px');
      card.style.width = Math.round(w) + 'px'; card.style.height = Math.round(w / r) + 'px';
    }
    addEventListener('resize', dialBox);
    function setDial(i) {
      if (i === curD) return;
      var firstD = curD < 0; curD = i;
      cards.forEach(function (c, j) { c.classList.toggle('on', j === i); });
      labs.forEach(function (l, j) { l.classList.toggle('on', j === i); l.style.opacity = Math.abs(j - i) > 3 ? '0' : ''; });
      var item = dItems[i];
      dialBadge.hidden = !item.badge;
      lineEl.textContent = '';      // one line under the film: the brand is already on the dial above it
      var caption = d.createElement('span');
      caption.textContent = item.line;
      lineEl.appendChild(caption);
      if (item.figure) {            // the proof point, on a line of its own; its numbers count up once where motion is welcome
        var fig = d.createElement('b'); fig.className = 'dial-fig';
        [].concat(item.figure).forEach(function (t) {
          var one = d.createElement('span'), m = /^(\S+)\s+(.*)$/.exec(t), num = d.createElement('strong');
          num.textContent = m ? m[1] : t; one.appendChild(num);
          if (m) { var lab = d.createElement('small'); lab.textContent = m[2]; one.appendChild(lab); }
          fig.appendChild(one); if (!firstD) figUp(num);
        });
        if (item.figureNote) { var note = d.createElement('em'); note.textContent = item.figureNote; fig.appendChild(note); }
        lineEl.appendChild(fig);
      }
      if (dItems[i].link) {
        var link = d.createElement('a');
        link.href = dItems[i].link;
        link.className = 'dial-after-link';
        link.textContent = dItems[i].linkText || 'Watch the aftermovie ↗';
        lineEl.appendChild(link);
      }
      if (!firstD) dialDue = true;
      // the brand's film plays in the card once the dial has come to rest on it
      var m = dialClip(i);
      if (m) { card.setAttribute('role', 'group'); card.setAttribute('aria-label', dItems[i].brand + ' film'); }
      else { card.removeAttribute('role'); card.removeAttribute('aria-label'); }
      dialBox();
      clearTimeout(dialVT); clearTimeout(dialHoldTimer); dialReady = !dItems[i].hold;
      cards.forEach(function (c, j) { if (j !== i) stopIn(c); });
      dialCtl.reset(); dialPics(); cueHush();
      dialVT = setTimeout(dialPlay, 420);
    }
    /* A few dial films carry a line of Steve's own (item.cue). He says it in his caption once the film has played on
       screen for six seconds, only for a visitor who turned the voice on, and once a visit. A pause, another slide
       or scrolling away takes the line back. */
    var cueT = 0, cueSay = null, cueBack = 0;
    function cueArm() {
      var i = curD, text = dItems[i].cue;
      if (cueT || cueSay || !text || !Sound.on || !window.Cue || Cue.heard(text)) return;
      cueT = setTimeout(function () {
        cueT = 0;
        var v = dialVid(), seat = Cue.at(), say = seat && dialSec.contains(seat) && $('.seat-say', seat);
        if (i !== curD || !v || v.paused || !dialSeen || !Sound.on || !say) return;
        Cue.heard(text, true);
        cueSay = { say: say, own: say.dataset.line };
        Cue.tell(say, text).then(function (ok) { if (ok !== false && cueSay) cueBack = setTimeout(cueHush, 2600); });
      }, 6000);
    }
    function cueHush() {
      clearTimeout(cueT); clearTimeout(cueBack); cueT = 0;
      var c = cueSay; if (!c) return;
      cueSay = null; Voice.stop();
      c.say.dataset.line = c.own; Cue.setLine(c.say, c.own); Cue.showAll(c.say);
    }
    // a figure's first number runs up from nothing in half a second ("12,476 films" keeps its comma, "7.2M+" its decimal)
    function figUp(el) {
      var text = el.textContent, m = /\d[\d,]*(\.\d+)?/.exec(text);
      if (reduce || !m) return;
      var to = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0, t0 = performance.now();
      (function step(now) {
        var q = Math.min(1, (now - t0) / 520), v = to * (1 - Math.pow(1 - q, 3));
        if (!el.isConnected) return;
        el.textContent = q < 1 ? text.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : text;
        if (q < 1) requestAnimationFrame(step);
      })(t0);
    }
    var dialVT = 0, dialHoldTimer = 0, dialReady = false, dialSeen = !('IntersectionObserver' in window);
    function dialClip(i) { var m = dialItem(i); return m && m.video ? m : null; }
    // stills take turns while the dial rests on them
    var picT = 0;
    function dialPics() {
      clearInterval(picT);
      var ims = curD >= 0 ? $$('.dpics img', cards[curD]) : [];
      if (ims.length > 1 && !reduce) picT = setInterval(function () {
        if (!dialSeen || d.hidden) return;
        var k = ims.findIndex(function (im) { return im.classList.contains('on'); });
        ims[k].classList.remove('on'); ims[(k + 1) % ims.length].classList.add('on');
      }, 2600);
    }
    function dialPlay() {
      if (curD < 0) return;
      var m = dialClip(curD); if (!m) return;
      if (dialCtl.ok(dialSeen)) {
        if (!dialReady) {
          if (!dialHoldTimer) dialHoldTimer = setTimeout(function () {
            dialHoldTimer = 0; dialReady = true; dialPlay();
          }, dItems[curD].hold);
          return;
        }
        dialCtl.bind(playIn(cards[curD], m, true));
        cueArm();
      } else {
        clearTimeout(dialHoldTimer); dialHoldTimer = 0;
        var cur = dialVid(); if (cur) { cur.pause(); if (!dialSeen) cur.muted = true; } dialCtl.sync(); cueHush(); }
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { dialSeen = es[0].isIntersecting; dialPlay(); }, { threshold: .3 }).observe(card);
    var dialDue = false, dialKnob = $('.dial-knob'), dialPick = 0, shownRot = 1e9;
    if (reduce) {
      var pickEl = d.createElement('div'); pickEl.className = 'dial-pick';
      pickEl.innerHTML = '<button type="button" aria-label="Previous brand">&larr;</button><button type="button" aria-label="Next brand">&rarr;</button>';
      $('.dial-stage').appendChild(pickEl);
      pickEl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) dialPick = clamp(dialPick + (b === pickEl.firstChild ? -1 : 1), 0, nD - 1); });
    }
    setDial(0);
    // The dial turns with the scroll and nothing holds the page: a couple of swipes carry it past. If the scroll stops
    // inside the section, the dial settles on the nearest brand.
    var dialIdle;
    function dialRest() {
        if (touching || reduce || getComputedStyle($('.dial-sticky')).position !== 'sticky') return;
        var top = dialSec.getBoundingClientRect().top + scrollY, span = dialSec.offsetHeight - innerHeight, y = scrollY - top;
        if (y < 2 || y > span - 2) return;
        var to = Math.round(y / span * (nD - 1)) / (nD - 1) * span;
        if (Math.abs(to - y) > 2) glideTo(top + to);
    }
    addEventListener('scroll', function () { clearTimeout(dialIdle); dialIdle = setTimeout(dialRest, 260); }, { passive: true });


    /* Brand wall. Shuffle the brand pool once, then give each visible tile the same time on screen. */
    function shuffle(items) {
      for (var i = items.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)), tmp = items[i];
        items[i] = items[j]; items[j] = tmp;
      }
      return items;
    }
    var gridEl = $('[data-logo-grid]'), allBrands = shuffle([].concat.apply([], C.clients.rows)), CELLS = 12;
    var shown = allBrands.slice(0, CELLS), lastCell = -1, nextBrand = CELLS, gridSeen = false;
    function mark(name) {
      var wall = (M.wallLogos || {})[name];              // a mark used on the wall only (media.js, wallLogos)
      var label = name === 'One Hand Clap' ? '<span class="one-hand-clap">One Hand<br>Clap</span>' : wall ? brandMark(name).replace(LOGOS[name], wall) : brandMark(name);
      return '<span class="lmark">' + label.replace(' loading="lazy"', '') + '</span>';      // on the wall a mark loads at once: it is on screen, and a lazy one can stay empty after a swap
    }
    gridEl.innerHTML = shown.map(function (n) { return '<div class="lcell">' + mark(n).replace('lmark', 'lmark in') + '</div>'; }).join('');
    var lcells = [].slice.call(gridEl.children);
    function swapLogo() {
      if (d.hidden || !gridSeen) return;
      var visible = lcells.map(function (cell, i) { return cell.offsetParent ? i : -1; }).filter(function (i) { return i >= 0; });
      if (!visible.length) return;
      var i = visible.find(function (index) { return index > lastCell; });
      if (i === undefined) i = visible[0];
      var cell = lcells[i], old = cell.querySelector('.lmark.in');
      var current = visible.map(function (index) { return shown[index]; });
      if (current.length >= allBrands.length) return;
      while (current.includes(allBrands[nextBrand % allBrands.length])) nextBrand++;
      var next = allBrands[nextBrand++ % allBrands.length];
      shown[i] = next;
      lastCell = i;
      cell.insertAdjacentHTML('beforeend', mark(next));
      var neu = cell.lastChild, img = neu.querySelector('img');
      // The old mark leaves only once the new one can be seen: its picture has arrived (or failed, and its name shows),
      // and the change of class does not wait on an animation frame, which a busy or throttled page may not give.
      var swap = function () {
        if (!neu.parentNode || neu.classList.contains('in')) return;
        void neu.offsetWidth;
        if (old) { old.classList.remove('in'); old.classList.add('out'); }
        neu.classList.add('in');
        setTimeout(function () { if (old && old.parentNode) old.parentNode.removeChild(old); }, 700);
      };
      if (!img || img.complete) swap(); else { img.addEventListener('load', swap); img.addEventListener('error', swap); }
      // Cue glances at it, if it is sitting here
      var seat = $('#films .seat');
      if (cueOk && Cue.at() === seat) {
        var a = seat.querySelector('.seat-slot').getBoundingClientRect(), b2 = cell.getBoundingClientRect();
        var dx = b2.left + b2.width / 2 - (a.left + a.width / 2), dy = b2.top + b2.height / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 1300);
      }
    }
    new IntersectionObserver(function (es) { gridSeen = es[0].isIntersecting; }, { threshold: .15 }).observe(gridEl);
    if (!reduce) setInterval(swapLogo, 900);

    /* 05 Cases: a numbered series, edge to edge. Until a case has a picture (media.js, cases) its frame shows the brand's
       logo, or its name in type, on a soft ground. */
    var CASE_TINTS = ['#eef0f4', '#f4efe7', '#ecf2ee', '#f5eeee', '#efeef6', '#f4f2e6'];
    $('[data-series]').innerHTML = C.cases.cards.map(function (c, i) {
      var lg = /^BMW/.test(c.brand) ? M.logos.BMW : M.logos[c.brand], pic = (M.cases || {})[c.id], lp = (M.caseLoops || {})[c.id], V = ROOT + 'media/';
      return '<a class="scard" href="case-studies/' + c.id + '.html"><div class="scard-art" style="--tint:' + CASE_TINTS[i % CASE_TINTS.length] + '"><i>' + (i < 9 ? '0' : '') + (i + 1) + '</i>' +
        (lp ? '<img class="scard-pic" src="' + V + 'posters/' + lp + '.webp" alt="" loading="lazy" decoding="async"><video class="scard-pic scard-vid" muted loop playsinline preload="none" data-src="' + V + 'previews/' + lp + '.mp4?v=2" aria-hidden="true"></video>'
          : pic ? '<img class="scard-pic" src="' + pic + '" alt="" loading="lazy" decoding="async">' : lg ? '<img class="scard-logo" src="' + ROOT + lg + '" alt="">' : '<b>' + esc(c.brand.replace(/ India$/, '')) + '</b>') +
        '</div><p class="scard-brand">' + esc(c.brand) + '</p>' +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.line || c.meta || '') + '</p><span class="go">' + esc(C.cases.cta) + '</span></a>';
    }).join('');
    // the covers that move: each loop plays while its card is on screen
    var caseVids = $$('[data-series] .scard-vid');
    if (!reduce && 'IntersectionObserver' in window) {
      var caseIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); safePlay(v); }
          else v.pause();
        });
      }, { threshold: .2 });
      caseVids.forEach(function (v) { caseIO.observe(v); });
    }

    /* The sections that live in their own files (js/sec/<name>.js, css/sec/<name>.css): each registers a function on
       window.AKS.sections and is handed its slot in the page and the helpers below. */
    var frameFns = [], AKS = window.AKS = window.AKS || { sections: {} };
    AKS.api = {
      C: C, M: M, ROOT: ROOT, reduce: reduce, $: $, $$: $$, esc: esc, clamp: clamp, mod: mod, pool: pool,
      landed: landed,                                         // landed(el): the tick, the small buzz and the little give when something arrives
      glideTo: function (y) { glideTo(y); },                  // ease the page to a scroll position
      stepThrough: stepThrough,                               // one stop per swipe through a section that holds the screen
      progress: progress,                                     // progress(el): 0..1 through a tall section with a sticky child
      onFrame: function (fn) { frameFns.push(fn); },          // fn(now) every animation frame
      reveal: groupReveal,                                    // reveal(selector): rise in out of a blur when scrolled to
      playFilm: function (src, poster, from) { openPlayer(src, { poster: poster, from: from }); },   // playFilm(videoUrl, posterUrl, buttonToReturnTo): the film player
      icon: vico,                                             // icon('play' | 'pause' | 'mute' | 'sound' | 'full'): the film controls' icons, as svg
      Cue: cueOk ? window.Cue : null, Sound: Sound
    };
    $$('[data-sec]').forEach(function (el) {
      var fn = AKS.sections[el.dataset.sec];
      if (fn) { try { fn(el, AKS.api); } catch (err) { if (window.console) console.error('section ' + el.dataset.sec, err); } }
    });
    /* Phones: a long section becomes a row of tabs with one part on show, so it is switched in place instead of scrolled
       through. The row is always built; css/site.css shows it, and hides the parts that are off, only on a phone. A part
       that is off keeps its width (it has no height), so whatever measures itself still can. */
    function phoneTabs(parts, labels, o) {
      parts = parts.filter(Boolean); o = o || {};
      if (parts.length < 2) return;
      var bar = d.createElement('div'), now = 0;
      bar.className = 'mtabs'; bar.setAttribute('role', 'tablist'); if (o.name) bar.setAttribute('aria-label', o.name);
      bar.innerHTML = parts.map(function (el, i) { return '<button type="button" role="tab">' + esc(labels[i]) + '</button>'; }).join('');
      var tabs = $$('button', bar);
      function show(i, quiet) {
        now = i;
        parts.forEach(function (el, j) { el.classList.toggle('mtab-off', j !== i); });
        tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
        var t = tabs[i]; bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2, behavior: quiet || reduce ? 'auto' : 'smooth' });
        if (!quiet) { Sound.tick(); dispatchEvent(new Event('resize')); }      // what was off lays itself out now that it has room
      }
      tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); }); });
      var first = o.before || parts[0]; first.parentNode.insertBefore(bar, first);
      if (o.swipe) {                                           // a sideways swipe on the part goes to the next one
        var sx = 0, sy = 0;
        parts.forEach(function (el) {
          el.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
          el.addEventListener('touchend', function (e) {
            if (!phone.matches) return;
            var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy, to = now + (dx < 0 ? 1 : -1);
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6 && to >= 0 && to < parts.length) show(to);
          }, { passive: true });
        });
      }
      show(0, true);
    }
    phoneTabs($$('[data-series] .scard'), C.cases.cards.map(function (c) { return c.brand.split(' / ')[0].replace(' India', ''); }), { name: 'Cases', swipe: true, before: $('[data-series]') });
    /* Phones: four tabs along the top. Overview is the whole page, every section in order; Work, Career and About show
       only their own sections. The footer closes every tab. The row is always built; css/site.css shows it, and takes
       the other sections out, only on a phone. A link to a section that is not in the tab on show goes to Overview. */
    var TABS = [['Overview', ['top', 'about-intro', 'people', 'shopos', 'brands', 'films', 'cases', 'career', 'education', 'about']], ['Work', ['brands', 'films', 'cases']], ['Career', ['career', 'education']], ['About', ['about']]];
    var tabBar = d.createElement('div'), tabNow = -1, phone = window.matchMedia ? matchMedia('(max-width: 640px)') : { matches: false };
    tabBar.className = 'ptabs'; tabBar.setAttribute('role', 'tablist'); tabBar.setAttribute('aria-label', 'Sections');
    tabBar.innerHTML = TABS.map(function (t) { return '<button type="button" role="tab">' + t[0] + '</button>'; }).join('');
    d.body.appendChild(tabBar);
    /* Phones: what people say about him is part of Overview, straight after the story, so it is met early. Off a phone it
       stays where it is, at the end of About. */
    var tmEl = $('.ab-people'), tmHome = tmEl && tmEl.parentNode, tmSec = null;
    function placePeople() {
      if (!tmEl) return;
      if (phone.matches) {
        if (!tmSec) { tmSec = d.createElement('section'); tmSec.className = 'ptm-sec wrap'; tmSec.id = 'people'; tmSec.setAttribute('aria-label', 'What people say'); }
        var after = d.getElementById('about-intro'); after.parentNode.insertBefore(tmSec, after.nextSibling); tmSec.appendChild(tmEl);
      } else if (tmSec && tmSec.parentNode) { tmHome.appendChild(tmEl); tmSec.parentNode.removeChild(tmSec); }
    }
    // On a phone's Overview, Education comes straight after the introduction, ahead of the testimonials and the films
    // (handoff, 19 December 2026). In the Career tab, and off phones, it stays after the career.
    var eduEl = d.getElementById('education'), eduHome = eduEl && eduEl.parentNode, eduNext = eduEl && eduEl.nextSibling;
    function placeEdu() {
      if (!eduEl) return;
      var intro = d.getElementById('about-intro');
      if (phone.matches && tabNow <= 0 && intro) intro.parentNode.insertBefore(eduEl, intro.nextSibling);
      else if (eduEl.nextSibling !== eduNext) eduHome.insertBefore(eduEl, eduNext);
    }
    placePeople(); placeEdu();
    if (phone.addEventListener) phone.addEventListener('change', function () { placePeople(); placeEdu(); var i = tabNow; tabNow = -1; showTab(i, null, true); });
    var tabBtns = $$('button', tabBar);
    function tabOf(id) { return tabNow >= 0 && TABS[tabNow][1].indexOf(id) >= 0 ? tabNow : TABS[0][1].indexOf(id) >= 0 ? 0 : -1; }
    function showTab(i, target, stay) {
      if (i !== tabNow) {
        tabNow = i; placeEdu();
        TABS[0][1].forEach(function (id) { var el = d.getElementById(id); if (el) el.classList.toggle('ptab-off', TABS[i][1].indexOf(id) < 0); });
        html.setAttribute('data-ptab', i);
        tabBtns.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
        if (phone.matches) dispatchEvent(new Event('resize'));                    // the sections that have just come in lay themselves out
      }
      if (!phone.matches || stay) return;
      var y = target && !target.classList.contains('ptab-off') && target.id !== TABS[i][1][0] ? Math.max(0, target.getBoundingClientRect().top + scrollY - tabBar.offsetHeight - 6) : 0;
      scrollTo({ top: y, behavior: 'auto' });
    }
    tabBtns.forEach(function (b, i) { b.addEventListener('click', function () { Sound.tick(); showTab(i); }); });
    d.addEventListener('click', function (e) {                 // a link to a section: its tab first, then the section
      if (!phone.matches) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]'), id = a && a.getAttribute('href').slice(1), el = id && d.getElementById(id);
      if (!el) return;
      var sec = el.closest('main > section') || el, i = tabOf(sec.id);
      if (i < 0) return;                                       // the footer is in every tab
      e.preventDefault(); showTab(i, el);
    }, true);
    var tab0 = location.hash && d.getElementById(location.hash.slice(1)); tab0 = tab0 && (tab0.closest('main > section') || tab0);
    showTab(Math.max(0, tab0 ? tabOf(tab0.id) : 0), null, true);
    if (cueOk && Cue.rescan) Cue.rescan();

    /* Scroll-driven frame */
    function onFrame() {
      var vh = innerHeight;
      heroFrame(vh);
      for (var fi = 0; fi < frameFns.length; fi++) frameFns[fi](performance.now());
      // dial
      var f = reduce ? dialPick : progress(dialSec) * (nD - 1);
      if (reduce) rot = -f * step; else rot += (-f * step - rot) * .14;
      if (Math.abs(rot - shownRot) > .005) {
        shownRot = rot;
        var rs = rot.toFixed(2) + 'deg';
        face.style.transform = 'rotate(' + rs + ')';
        for (var li = 0; li < labs.length; li++) labs[li].style.setProperty('--rot', rs);     // the names turn back by the same amount, so they stay level
      }
      setDial(clamp(Math.round(f), 0, nD - 1));
      if (dialDue && Math.abs(-curD * step - rot) < 1) {
        dialDue = false;
        var dr = dialSec.getBoundingClientRect();
        if (dr.top < vh * .5 && dr.bottom > vh * .5) landed(dialKnob);
      }
      requestAnimationFrame(onFrame);
    }
    onFrame();
  }
  /* ============================================================ CASE STUDY LAYOUT
     The case pages' HTML is one long column. Lay it out like an editorial customer story: the opening film full width
     under the headline, then a sticky side panel (facts, figures, "On this page") beside the sections. */
  function caseLayout() {
    var hero = $('.cs-hero'); if (!hero || !$('.cs-meta', hero) || !$('.cs-section')) return;
    var main = hero.parentNode, side = d.createElement('aside'), body = d.createElement('div'), cols = d.createElement('div');
    side.className = 'cs-side'; body.className = 'cs-body'; cols.className = 'cs-cols';
    var cover = null;
    [].slice.call(hero.children).forEach(function (el) { if (!cover && (el.matches('[data-vid], [data-pic]'))) cover = el; });
    [$('.cs-meta', hero), $(':scope > .cs-grid', hero), $(':scope > .cs-note', hero), $('.cs-nav', hero)].forEach(function (el) { if (el) side.appendChild(el); });
    $$('.cs-section, .cs-foot', main).forEach(function (s) { body.appendChild(s); });
    cols.appendChild(side); cols.appendChild(body);
    if (cover) { cover.classList.add('cs-cover'); hero.parentNode.insertBefore(cover, hero.nextSibling); cover.parentNode.insertBefore(cols, cover.nextSibling); }
    else hero.parentNode.insertBefore(cols, hero.nextSibling);
    // "On this page": the section being read is marked
    var links = $$('.cs-nav a', side);
    if (links.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (!e.isIntersecting) return; links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
      }, { rootMargin: '-30% 0px -60% 0px' });
      links.forEach(function (a) { var t = d.getElementById(a.getAttribute('href').slice(1)); if (t) io.observe(t); });
    }
  }
  /* ============================================================ FILMS, ON ANY PAGE
     A film card costs one small poster until it is on screen; then the film plays in place, silently, with the
     controls every film has (filmControls, above). Full screen, or a click on its title, opens it in the player. Our
     own films sit in media/ and are looked up by key in MEDIA.own; a card in a page's HTML is just
     <div data-vid="key" data-title=".."></div>. */
  var filmIO = 'IntersectionObserver' in window
    ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.target._seen) e.target._seen(e.isIntersecting); }); }, { threshold: .5 })
    : null;
  // films that carry the gold Seedance sticker wherever they are shown: the ones the dial marks with `badge`
  var GOLD = {};
  ((C.dial && C.dial.items) || []).forEach(function (it) { if (it.badge && it.vid) GOLD[it.vid] = 1; });
  function wireFilms(scope) {
    $$('.film', scope).forEach(function (f) {
      if (f.dataset.wired) return; f.dataset.wired = '1';
      var media = $('.media', f), c = M.own(f.dataset.key), seen = false, ctl = null, dwell = 0; if (!media || !c) return;
      if (GOLD[f.dataset.key]) media.insertAdjacentHTML('beforeend', '<i class="film-badge" role="img" aria-label="ByteDance Seedance 2.5, Showcase Select 2026"></i>');
      var ttl = $('h3', f), tag = ttl && $('em', ttl), name = ttl ? (ttl.firstChild.textContent + (tag ? ' \u00b7 ' + tag.textContent : '')).trim() : '';
      if (!c.video) {      // a film on YouTube: its poster here, and a click plays it there
        media.classList.add('vhost', 'hosted'); media.setAttribute('role', 'button'); media.tabIndex = 0; media.setAttribute('aria-label', 'Play ' + name);
        var go = function () { openEmbed(c, media, name); };
        media.addEventListener('click', go);
        media.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        if (ttl) ttl.addEventListener('click', go);
        return;
      }
      // the controls are made the first time the card is wanted, not for every card on the page at load
      function controls() { return ctl || (ctl = filmControls(media, { clip: function () { return c; }, title: function () { return name; }, start: function () { seen = true; start(); } })); }
      function start() { if (controls().ok(seen)) ctl.bind(playIn(media, c)); }
      // On screen for a moment, it plays (scrolling straight past starts nothing). Off screen it is put away, unless
      // the visitor paused it: that one is kept where they left it.
      f._seen = function (on) {
        seen = on; clearTimeout(dwell);
        if (on) dwell = setTimeout(start, 250);
        else if (ctl && ctl.held) { var v = $('video.inl', media); if (v) v.muted = true; }
        else { stopIn(media); if (ctl) ctl.sync(); }
      };
      afterPlayer.push(function () { if (ctl) start(); });
      if (ttl) ttl.addEventListener('click', function () { controls().open(); });
      if (filmIO) filmIO.observe(f); else f._seen(true);
    });
  }
  function filmInner(c, label, alt) {
    return '<div class="media"><img src="' + c.poster + '" alt="' + esc(alt || '') + '" loading="lazy" decoding="async">' + (label ? '<span class="lbl">' + esc(label) + '</span>' : '') + '<span class="play">&#9654; ' + (c.dur ? c.dur : 'Watch') + '</span></div>';
  }
  function vids() {
    if (!M.own) return;
    $$('[data-vid]').forEach(function (el) {
      var c = M.own(el.dataset.vid); if (!c) return;
      var t = el.dataset.title, tag = el.dataset.tag, cap = el.dataset.cap;
      el.classList.add('film'); if (c.v) el.classList.add('v');
      el.dataset.key = el.dataset.vid;
      el.innerHTML = filmInner(c, el.dataset.label, t) + (t ? '<h3>' + esc(t) + (tag ? '<em>' + esc(tag) + '</em>' : '') + '</h3>' : '') + (cap ? '<p>' + esc(cap) + '</p>' : '');
    });
    // A still for a card that is itself a link: the film's poster, or a photo
    $$('[data-still]').forEach(function (el) {
      var k = el.dataset.still, c = M.own(k), src = c ? c.poster : (M.lib && M.pic(k).sm);
      el.className = 'still'; el.innerHTML = '<img src="' + src + '" alt="" loading="lazy" decoding="async">';
    });
    $$('[data-pic]').forEach(function (el) {
      var p = M.pic(el.dataset.pic);
      el.classList.add('pic');
      el.innerHTML = '<img src="' + p.sm + '" srcset="' + p.sm + ' 720w, ' + p.src + ' 1800w" sizes="(max-width: 760px) 100vw, 60vw" alt="' + esc(el.dataset.alt || '') + '" loading="lazy" decoding="async">' + (el.dataset.cap ? '<small>' + esc(el.dataset.cap) + '</small>' : '');
    });
    wireFilms(d);
  }
  /* =================================================================== FILMS */
  function films() {
    var F = C.films, out = '';
    $('[data-films-title]').textContent = F.title; $('[data-films-sub]').textContent = F.sub;
    d.title = 'Films by Akshaan Kumar | Imagined by Akshaan';
    var bar = $('[data-subnav]');
    bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Film categories');
    // once the bar is held at the top, the paper behind it runs up to the top of the screen, so no film shows above it
    addEventListener('scroll', function () { var st = bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + .5; if (st !== bar.classList.contains('stuck')) bar.classList.toggle('stuck', st); }, { passive: true });
    bar.innerHTML = '<button type="button" data-cat="" aria-pressed="true">All films</button>' +
      F.sections.map(function (s) { return '<button type="button" data-cat="' + s.id + '" aria-pressed="false">' + esc(s.label) + '</button>'; }).join('');
    // the page opens on one film, large
    var FF = F.featured, ffc = FF && M.own(FF.vid), featEl = $('[data-films-feat]');
    if (featEl && ffc) featEl.innerHTML = '<div class="film" data-key="' + esc(FF.vid) + '" style="--ar:' + ffc.w + ' / ' + ffc.h + '">' + filmInner(ffc, '', FF.title) +
      '<h3>' + esc(FF.title) + (FF.tag ? '<em>' + esc(FF.tag) + '</em>' : '') + '</h3>' + (FF.link ? '<p><a href="' + FF.link + '">Case study &#8599;</a></p>' : '') + '</div>';
    else if (featEl) featEl.hidden = true;
    var steps = { hybrid: ['Live shoot', 'AI worlds', 'AI compositing', 'Grade + edit'], vfx: ['Agency shoot', 'AI set design', 'Plate replacement', 'AI VFX'], generated: ['Script', 'AI cast + worlds', 'AI shots', 'Edit + sound'], dramas: ['Series bible', 'AI cast lock', 'AI episodes', 'Subtitles + sound'] };
    function film(key, c, label, cls) {
      return '<div class="film' + (cls || '') + '" data-key="' + esc(key) + '">' + filmInner(c, label);
    }
    F.sections.forEach(function (s) {
      var st = steps[s.id] || s.steps || [];
      out += '<section class="fsec wrap" id="' + s.id + '"><div class="fsec-head"><div><span class="kicker"><b>' + s.n + '</b>' + esc(s.label) + '</span><h2>' + esc(s.title) + '</h2></div><div><p>' + esc(s.body) + '</p>' + (st.length ? '<div class="steps">' + st.map(function (x) { return '<span>' + x.toUpperCase() + '</span>'; }).join('') + '</div>' : '') + '</div></div>';
      if (s.own) {
        // Our own films (media/): wide ones three to a row, upright ones four to a row
        // Wide films sit three to a row; so that no row is left with one film alone, the first few are larger, two to a row.
        var list = s.items.filter(function (it) { var c = M.own(it.vid); return c && !(FF && it.vid === FF.vid); });      // (the featured film is not shown twice)
        var nWide = list.filter(function (it) { return !M.own(it.vid).v; }).length, big = nWide < 3 ? nWide : nWide % 3 === 1 ? 4 : nWide % 3 === 2 ? 2 : 0, wi = 0;
        var wide = '', tall = '';
        list.forEach(function (it) {
          var c = M.own(it.vid);
          var card = film(it.vid, c, it.label, c.v ? ' v' : wi++ < big ? ' big' : '') + '<h3>' + esc(it.title) + (it.tag ? '<em>' + esc(it.tag) + '</em>' : '') + '</h3>' + (it.caption ? '<p>' + esc(it.caption) + '</p>' : '') + (it.link ? '<p><a href="' + it.link + '">Case study &#8599;</a></p>' : '') + '</div>';
          if (c.v) tall += card; else wide += card;
        });
        if (wide) out += '<div class="fgrid six">' + wide + '</div>';
        if (tall) out += '<div class="fgrid five"' + (wide ? ' style="margin-top:18px"' : '') + '>' + tall + '</div>';
      }
      out += '</section>';
    });
    $('[data-films]').innerHTML = out;
    // one category at a time, or all of them; the address keeps the choice (films.html#live-action)
    function show(id, jump) {
      if (id && !$('#' + id + '.fsec')) id = '';
      $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === id)); });
      $$('.fsec').forEach(function (s) { s.hidden = !!id && s.id !== id; });
      try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) {}
      if (jump) { var at = id ? $('#' + id) : bar, stuck = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight; scrollTo({ top: Math.max(0, at.getBoundingClientRect().top + scrollY - (id ? stuck - 36 : 90)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      revealAll();
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button[data-cat]'); if (b) show(b.dataset.cat, true); });
    function fromHash() { var h = location.hash.slice(1); if (h && /^[\w-]+$/.test(h) && $('#' + h + '.fsec')) { show(h, false); requestAnimationFrame(function () { $('#' + h).scrollIntoView(); }); } }
    fromHash(); addEventListener('hashchange', fromHash);

    wireFilms($('[data-films]'));
    started.then(revealAll);
  }

  /* ============================================================ START
     Everything above is defined by now: build the page. */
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
  if (page === 'sub') caseLayout();
  // The list of case studies: one kind of work at a time, or all of it; the address keeps the choice (case-studies.html#tech)
  (function () {
    var bar = $('[data-case-filter]'); if (!bar) return;
    var cards = $$('.cs-card[data-cat]');
    function show(cat) {
      if (cat && !$('button[data-cat="' + cat + '"]', bar)) cat = '';
      $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cat)); });
      cards.forEach(function (c) { c.hidden = !!cat && c.dataset.cat.split(' ').indexOf(cat) < 0; });
      try { history.replaceState(null, '', cat ? '#' + cat : location.pathname + location.search); } catch (e) {}
    }
    bar.addEventListener('click', function (e) { var b = e.target.closest('button[data-cat]'); if (b) { Sound.tick(); show(b.dataset.cat); } });
    var h = location.hash.slice(1); if (/^[a-z]+$/.test(h)) show(h);
  })();
  vids();
  if (page === 'sub') started.then(revealAll);
  groupReveal(page === 'home'
    ? '.show-stage, .show-cap, .grid-note, .sec-head > div:first-child, .work-brands, .series-grid > .scard, .series-sec .more, .sf-main, .sf-side'
    : page === 'films' ? '.fsec-head, .fgrid > .film, .series > h3, .series > p, .closing > h2, .closing > p, .foot'
      : '.cs-hero > *:not(.seat), .cs-cover, .cs-side > *, .cs-section > *:not(.seat), .cs-foot > *, .foot');
})();
