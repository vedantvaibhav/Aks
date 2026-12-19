/* The about section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   A scrapbook page in the centre (seven photographs taped, clipped and pinned to a squared sheet, with their captions
   written by hand), then the people who shaped his thinking as small name cards. Every word comes from content.js. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  /* Where each photograph sits is in css/sec/about.css (.ab-p0 to .ab-p6). Here: what kind of print it is, what holds
     it, its lean, and which part of the picture to keep if media.js does not say. */
  var SLOTS = [
    { kind: 'pol', hold: 'tape', r: -4, pos: '50% 45%' },
    { kind: 'print', hold: 'tapes', r: 1.5, pos: '60% 55%', side: 1 },
    { kind: 'pol', hold: 'clip', r: -3, pos: '50% 40%' },
    { kind: 'pol', hold: 'tape', r: 2.4, pos: '50% 18%' },
    { kind: 'print', hold: 'pin', r: -1.8, pos: '55% 48%', side: 1 },
    { kind: 'pol', hold: 'clip', r: -2.6, pos: '50% 55%' },
    { kind: 'print', hold: 'tape', r: 2, pos: '50% 40%', side: 1 }
  ];
  // the torn edge of each print: a few rough points along every side, different for each
  var TORN = [
    'polygon(0 2%,9% 0,22% 1.5%,37% 0,52% 1%,68% 0,83% 1.6%,100% 0,99% 18%,100% 39%,98.6% 61%,100% 82%,99% 100%,81% 98.6%,63% 100%,44% 98.8%,26% 100%,9% 98.5%,0 100%,1.2% 79%,0 57%,1.4% 34%,0 15%)',
    'polygon(1% 0,18% 1.4%,34% 0,49% 1.8%,66% .4%,84% 1.6%,100% 0,98.8% 21%,100% 43%,98.4% 64%,100% 86%,98% 100%,80% 98.4%,61% 100%,42% 98.2%,24% 100%,6% 98.8%,0 99%,1.4% 77%,0 55%,1.6% 31%,0 11%)',
    'polygon(0 0,15% 1.8%,31% .4%,47% 1.6%,64% 0,79% 1.4%,98% 0,100% 16%,98.6% 36%,100% 58%,98.8% 79%,100% 98%,84% 100%,66% 98.6%,47% 100%,30% 98.4%,12% 100%,0 98%,1.6% 74%,0 52%,1.2% 29%,0 9%)'
  ];
  var SCRIBBLE_LINE = '<svg class="ab-ink-under" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M2 6c40-3 90-4 194-1M8 11c50-3 110-3 186 0"/></svg>';
  var CLIP_D ='M8 17v29a5 5 0 0 0 10 0V13a8.5 8.5 0 0 0-17 0v35a12 12 0 0 0 24 0V20';
  var CLIP = '<svg class="ab-clip" viewBox="-2 -2 30 68" aria-hidden="true"><path d="' + CLIP_D + '"/><path class="hi" d="' + CLIP_D + '"/></svg>';
  // a pen circle: a little more than one turn, never quite round (the same hand as the marks on the first screen)
  function rnd(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function ring(seed) {
    var pts = [], n = 20, a0 = Math.PI * (1.02 + rnd(seed) * .3), d, i;
    for (i = 0; i <= n; i++) {
      var t = i / n, a = a0 + t * Math.PI * 2.2, wob = 1 + (rnd(seed * 7 + i) - .5) * .08 + t * .07;
      pts.push([32 + Math.cos(a) * 28 * wob, 32 + Math.sin(a) * 27 * wob - t * 2]);
    }
    d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  AKS.sections.about = function (root, api) {
    var C = api.C, M = api.M, esc = api.esc, A = C.about || {}, R = api.ROOT || '';
    var life = ((M && M.life) || []).filter(function (t) { return t && t[0]; }).slice(0, SLOTS.length);

    var h = '<div class="ab-sheet"><div class="ab-paper"></div>';
    life.forEach(function (t, i) {
      var s = SLOTS[i];
      var hold = s.hold === 'clip' ? CLIP : s.hold === 'pin' ? '<i class="pin ab-pin"></i>' : '<i class="ab-tape"></i>';
      h += '<figure class="ab-ph ab-it ab-p' + i + ' ab-' + s.kind + '" style="--r:' + s.r + 'deg;--i:' + i + '">' + hold +
        '<span class="ab-card" style="--torn:' + TORN[i % TORN.length] + '"><span class="ab-img"><img src="' + esc(t[0]) + '" alt="' + esc(t[1]) + '" loading="lazy" decoding="async" draggable="false" style="object-position:' + esc(t[2] || s.pos) + '"></span></span></figure>';
    });
    // blue ink round the photographs: who, where, and a few doodles
    var INK = A.ink || {};
    if (INK.name) h += '<p class="ab-ink ab-n0" aria-hidden="true"><span>' + esc(INK.name) + '</span>' + SCRIBBLE_LINE + '</p>' +
      '<svg class="ab-ink-svg ab-n1" viewBox="0 0 60 70" aria-hidden="true"><path d="M48 4C30 10 16 26 18 62"/><path d="M8 50l10 13 9-14"/></svg>';
    if (INK.place) h += '<p class="ab-ink ab-n2"><span class="ab-ink-label">' + esc(INK.placeLabel || '') + '</span>' +
      '<span>' + (INK.placeStruck ? '<s>' + esc(INK.placeStruck) + '</s> ' : '') + esc(INK.place) + '</span></p>';
    h += '<svg class="ab-ink-svg ab-n3" viewBox="0 0 90 90" aria-hidden="true"><path d="M44 8c-2 14-10 30-22 44M44 8c6 16 16 28 26 38M44 8c8-4 16-3 22 2-6 4-14 4-22-2z"/><circle cx="20" cy="62" r="10"/><circle cx="70" cy="56" r="10"/></svg>' +
      '<svg class="ab-ink-svg ab-n4" viewBox="0 0 70 60" aria-hidden="true"><path d="' + ring(3) + '" transform="translate(4 -2) scale(.9)"/><path d="' + ring(8) + '" transform="translate(10 4) scale(.7)"/></svg>' +
      '<svg class="ab-ink-svg ab-n5" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v32M6 12l28 16M34 12L6 28"/></svg>';
    h += '</div>';

    // How I work: four short cards, a photograph of his own over each (content.js about.how, media.js principles)
    var PR = (M && M.principles) || [];
    if ((A.how || []).length) h += '<div class="ab-how"><h3 class="ab-ptitle">' + esc(A.howTitle || '') + '</h3><ol class="ab-hgrid">' +
      A.how.map(function (c, i) {
        var ph = PR[i];
        return '<li class="ab-hcard">' + (ph ? '<span class="ab-himg"><img src="' + esc(ph[0]) + '" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:' + esc(ph[1] || '50% 50%') + '"></span>' : '') +
          '<h4>' + esc(c.t) + '</h4><p>' + esc(c.b) + '</p></li>';
      }).join('') + '</ol></div>';

    // Kind words: one row of matched cards that swipes (arrows on a desk). A picture on each: their photo, the clip with
    // Nawazuddin, or the mark of the place they speak from. Quotation marks only round their own words.
    var faces = M.people || {}, mentors = A.mentors || [];
    function face(name) { var f = faces[name]; return !f ? null : typeof f === 'string' ? [f, ''] : f; }      // a path, or [path, which part to keep]
    h += '<div class="ab-people" id="testimonials"><div class="ab-phead"><div><h3 class="ab-ptitle">' + esc(A.mentorsTitle || '') + '</h3>' +
      '<p class="ab-context">' + esc(A.mentorsIntro || '') + '</p></div>' +
      '<div class="ab-pnav"><button type="button" class="ab-pbtn" data-tm="-1" aria-label="Previous">&larr;</button><button type="button" class="ab-pbtn" data-tm="1" aria-label="Next">&rarr;</button></div></div>' +
      '<ul class="ab-tags ab-track">' +
      mentors.map(function (person, i) {
        var f = faces[person.name], portrait = !f ? null : typeof f === 'string' ? f : f[0], focus = f && typeof f !== 'string' ? f[1] : '', zoom = f && typeof f !== 'string' && f[2], media;
        if (person.video) {
          var still = esc(R + 'media/posters/people-off-camera-smile.webp');
          // the clip plays by itself, without sound, while the card is on screen; one tap turns the sound on
          media = '<div class="ab-face ab-clip-face"><video class="ab-off-camera" src="' + esc(R + 'media/films/people-off-camera.mp4') + '" poster="' + still +
            '" muted loop playsinline preload="metadata" tabindex="-1" aria-label="' + esc(person.name) + ' and Akshaan off camera"></video>' +
            '<button class="ab-sound" type="button" data-mentor-play aria-label="Turn the sound on"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span>Sound on</span></button></div>';
        } else if (portrait) media = '<span class="ab-face"><img src="' + esc(portrait) + '" alt="' + esc(person.photoAlt || person.name) + '" loading="lazy" decoding="async"' + (focus ? ' style="object-position:' + esc(focus) + (zoom ? ';scale:' + zoom + ';transform-origin:' + esc(focus) : '') + '"' : '') + '></span>';
        else media = '<span class="ab-face ab-brand-face' + (person.logoDark ? ' on-dark' : '') + '"><img src="' + esc(R + person.logo) + '" alt="' + esc(person.logoAlt || '') + '" loading="lazy" decoding="async"></span>';
        var logo = person.logo && (portrait || person.video) ? '<img class="ab-affiliation" src="' + esc(R + person.logo) + '" alt="' + esc(person.logoAlt) + '" loading="lazy">' : '';
        var byline = '<div class="ab-byline"><h4 class="ab-name">' + esc(person.name) + '</h4>' +
          (person.role ? '<p class="ab-mentor-role">' + esc(person.role) + '</p>' : '') +
          (person.role2 ? '<p class="ab-mentor-role">' + esc(person.role2) + '</p>' : '') + '</div>';
        var message = person.quote
          ? '<blockquote class="ab-testimonial' + (person.video ? ' ab-spoken' : '') + '"' + (person.lang ? ' lang="' + esc(person.lang) + '"' : '') + '>“' + esc(person.quote) + '”</blockquote>'
          : '<p class="ab-testimonial">' + esc(person.testimonial || '') + '</p>';
        return '<li class="ab-tag ab-tm' + (person.video ? ' ab-video-card' : '') + (person.square ? ' ab-square' : '') + '">' + media +
          (person.topic ? '<p class="ab-topic">' + esc(person.topic) + '</p>' : '') + message +
          '<div class="ab-credit">' + byline + logo + '</div>' +
          (person.note ? '<button class="ab-read" type="button" aria-haspopup="dialog" data-mentor-note="' + i +
            '" aria-label="Read my note on ' + esc(person.name) + '">Read my note ↗</button>' : '') + '</li>';
      }).join('') + '</ul>' +
      '<dialog class="ab-dialog" aria-labelledby="ab-dialog-name"><form method="dialog"><button type="submit" aria-label="Close">×</button></form>' +
      '<img alt=""><div><h3 id="ab-dialog-name"></h3><p class="ab-dialog-role"></p><p class="ab-dialog-label">A note from Akshaan</p><p class="ab-dialog-note"></p></div></dialog></div>';
    root.innerHTML = h;

    var dialog = root.querySelector('.ab-dialog'), opener;
    root.querySelectorAll('[data-mentor-note]').forEach(function (button) {
      button.addEventListener('click', function () {
        var person = mentors[Number(button.dataset.mentorNote)];
        opener = button;
        var dimg = dialog.querySelector('img'), pf = face(person.name);
        dimg.hidden = !pf; if (pf) { dimg.src = pf[0]; dimg.alt = person.photoAlt || ''; }
        dialog.querySelector('#ab-dialog-name').textContent = person.name;
        dialog.querySelector('.ab-dialog-role').textContent = person.role;
        dialog.querySelector('.ab-dialog-note').textContent = person.note;
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { if (opener) opener.focus({ preventScroll: true }); });

    var play = root.querySelector('[data-mentor-play]'), clipV = play && play.parentNode.querySelector('video');
    function clipGo() { var pr = clipV.play(); if (pr && pr.catch) pr.catch(function () {}); }
    if (play) {
      play.addEventListener('click', function () {
        clipV.muted = false; clipV.loop = false; clipV.currentTime = 0; clipV.controls = true; clipV.tabIndex = 0;
        play.hidden = true; clipGo(); clipV.focus({ preventScroll: true });
      });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) clipGo(); else { clipV.pause(); if (!clipV.muted) { clipV.muted = true; } }
      }, { threshold: .12 }).observe(clipV);
      else clipGo();
    }

    // the arrows move the row by one card; each greys out at its end
    var track = root.querySelector('.ab-track'), tmBtns = root.querySelectorAll('[data-tm]');
    function tmEnds() { var max = track.scrollWidth - track.clientWidth - 2; tmBtns[0].disabled = track.scrollLeft <= 2; tmBtns[1].disabled = track.scrollLeft >= max; }
    [].forEach.call(tmBtns, function (b) { b.addEventListener('click', function () {
      var card = track.firstElementChild, stepW = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300;
      track.scrollBy({ left: stepW * +b.dataset.tm, behavior: api.reduce ? 'auto' : 'smooth' });
    }); });
    track.addEventListener('scroll', tmEnds, { passive: true }); addEventListener('resize', tmEnds); tmEnds();

    var sheet = root.querySelector('.ab-sheet'), phs = [].slice.call(root.querySelectorAll('.ab-ph'));
    [].forEach.call(root.querySelectorAll('.ab-img img'), function (img) {
      img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
    });

    /* The photographs drop onto the sheet one after another when it is scrolled to; one soft landing for the lot. */
    var GAP = 260, LEAD = 60;                          // one photograph at a time, each given a moment of its own
    var pics = [].slice.call(sheet.querySelectorAll('.ab-img img'));
    pics.forEach(function (im) { var on = function () { im.classList.add('ab-ld'); }; if (im.complete && im.naturalWidth) on(); else im.addEventListener('load', on); });
    function eager() { pics.forEach(function (im) { im.loading = 'eager'; }); }
    if ('IntersectionObserver' in window) { var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); eager(); } }, { rootMargin: '150% 0px' }); near.observe(sheet); } else eager();
    function drop() {
      if (sheet.classList.contains('ab-in')) return;
      sheet.classList.add('ab-in');
      setTimeout(function () { api.landed(sheet); }, LEAD + (phs.length - 1) * GAP + 300);
      setTimeout(function () { sheet.classList.add('ab-done'); }, LEAD + phs.length * GAP + 1300);
    }
    if (api.reduce || !('IntersectionObserver' in window)) { sheet.classList.add('ab-in'); sheet.classList.add('ab-done'); }
    else {
      sheet.style.setProperty('--gap', GAP + 'ms'); sheet.style.setProperty('--lead', LEAD + 'ms');
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) {
          io.disconnect(); eager();
          // the prints drop once their pictures are ready (or after half a second, whichever is first)
          var ready = window.Promise ? Promise.all(pics.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; })) : null, went = false;
          var go = function () { if (!went) { went = true; drop(); } };
          if (ready) ready.then(go); setTimeout(go, 250);
        }
      }, { threshold: .06 });
      io.observe(sheet);
    }
    api.reveal('.ab-ptitle, .ab-tag');

    /* With a mouse, a photograph can be nudged a little; let go and it springs back. Touch is left alone so the page scrolls. */
    phs.forEach(function (el) {
      var sx = 0, sy = 0, on = false;
      function give(d) { var lim = 46; return lim * d / (lim + Math.abs(d)) * 1.25; }
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || api.reduce) return;
        on = true; sx = e.clientX; sy = e.clientY; el.classList.add('ab-drag');
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      });
      el.addEventListener('pointermove', function (e) {
        if (!on) return;
        el.style.setProperty('--dx', give(e.clientX - sx).toFixed(1) + 'px'); el.style.setProperty('--dy', give(e.clientY - sy).toFixed(1) + 'px');
      });
      function up() {
        if (!on) return;
        on = false; el.classList.remove('ab-drag'); el.style.removeProperty('--dx'); el.style.removeProperty('--dy');
      }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    });
  };
})();
