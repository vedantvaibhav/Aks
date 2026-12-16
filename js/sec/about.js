/* The about section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   A scrapbook page in the centre (five photographs taped, clipped and pinned to a squared sheet, with their captions
   written by hand), then the people who shaped his thinking as small name cards. Every word comes from content.js. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  /* Where each photograph sits is in css/sec/about.css (.ab-p0 to .ab-p4). Here: what kind of print it is, what holds
     it, its lean, and which part of the picture to keep if media.js does not say. */
  var SLOTS = [
    { kind: 'pol', hold: 'tape', r: -4, pos: '50% 24%' },
    { kind: 'print', hold: 'tapes', r: 1.5, pos: '60% 60%', side: 1 },
    { kind: 'pol', hold: 'clip', r: -3, pos: '50% 60%' },
    { kind: 'print', hold: 'pin', r: -2, pos: '86% 50%', side: 1 },
    { kind: 'pol', hold: 'tape', r: 2.6, pos: '70% 60%' }
  ];
  var STUCK = { 0: 'camera', 2: 'heart' };               // stickers stuck on a photograph's corner (they move with it)
  var CLIP_D ='M8 17v29a5 5 0 0 0 10 0V13a8.5 8.5 0 0 0-17 0v35a12 12 0 0 0 24 0V20';
  var CLIP = '<svg class="ab-clip" viewBox="-2 -2 30 68" aria-hidden="true"><path d="' + CLIP_D + '"/><path class="hi" d="' + CLIP_D + '"/></svg>';
  var ARROWS = [
    '<svg class="ab-arrow" viewBox="0 0 64 46" aria-hidden="true"><path pathLength="1" d="M60 36C42 43 15 36 9 7"/><path pathLength="1" d="M3 17 9 6l9 8"/></svg>',
    '<svg class="ab-arrow" viewBox="0 0 64 46" aria-hidden="true"><path pathLength="1" d="M4 38C24 44 48 34 54 8"/><path pathLength="1" d="M45 15 55 6l5 12"/></svg>'
  ];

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

    // the sticky note: a line of his own from the introduction (content.js, hero.story), nothing new
    var note = '';
    ((C.hero && C.hero.story) || []).forEach(function (s) {
      var t = String(s.text || '').replace(/[*~]/g, ''), k = t.indexOf('I take the work seriously');
      if (k >= 0) note = t.slice(k);
    });

    var h = '<div class="ab-sheet"><div class="ab-paper"></div>';
    var sides = 0;
    life.forEach(function (t, i) {
      var s = SLOTS[i];
      var hold = s.hold === 'clip' ? CLIP : s.hold === 'pin' ? '<i class="pin ab-pin"></i>' : s.hold === 'tapes' ? '<i class="ab-tape a"></i><i class="ab-tape b"></i>' : '<i class="ab-tape"></i>';
      h += '<figure class="ab-ph ab-it ab-p' + i + ' ab-' + s.kind + '" style="--r:' + s.r + 'deg;--i:' + i + '">' + hold +
        '<span class="ab-img"><img src="' + esc(t[0]) + '" alt="' + (s.side ? esc(t[1]) : '') + '" loading="lazy" decoding="async" draggable="false" style="object-position:' + esc(t[2] || s.pos) + '"></span>' +
        (s.side ? '' : '<figcaption>' + esc(t[1]) + '</figcaption>') +
        (STUCK[i] ? '<img class="ab-stk ab-s' + i + '" src="' + R + 'assets/stickers/' + STUCK[i] + '.webp" alt="" draggable="false">' : '') + '</figure>';
      if (s.side) h += '<p class="ab-cap ab-it ab-c' + i + '" style="--i:' + i + '" aria-hidden="true"><span>' + esc(t[1]) + '</span>' + ARROWS[sides++ % 2] + '</p>';
    });
    h += '<p class="ab-sticky ab-it" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M20 4c-9 0-16 7-15.5 16.5C5 30 12 36 21 35.5 30 35 36 28 35.5 19 35 11 29 4 19 4.500"/><path d="M14 16v3M26 15v3M12 24c4 6 13 6 17-.5"/></svg></p>';
    h += '</div>';

    // How I work: four short cards, a photograph of his own over each (content.js about.how, media.js principles)
    var PR = (M && M.principles) || [];
    if ((A.how || []).length) h += '<div class="ab-how"><h3 class="ab-ptitle">' + esc(A.howTitle || '') + '</h3><ol class="ab-hgrid">' +
      A.how.map(function (c, i) {
        var ph = PR[i];
        return '<li class="ab-hcard">' + (ph ? '<span class="ab-himg"><img src="' + esc(ph[0]) + '" alt="" loading="lazy" decoding="async" draggable="false" style="object-position:' + esc(ph[1] || '50% 50%') + '"></span>' : '') +
          '<h4>' + esc(c.t) + '</h4><p>' + esc(c.b) + '</p></li>';
      }).join('') + '</ol></div>';

    var faces = M.people || {}, mentors = A.mentors || [];
    var featured = mentors.filter(function (person) { return faces[person.name]; });
    var others = mentors.filter(function (person) { return !faces[person.name]; });
    h += '<div class="ab-people"><h3 class="ab-ptitle">' + esc(A.mentorsTitle || '') + '</h3><ul class="ab-tags">' +
      featured.map(function (person, i) {
        return '<li class="ab-tag" style="--r:' + (i % 2 ? 1.5 : -1.5) + 'deg">' +
          '<span class="ab-face"><img src="' + esc(faces[person.name]) + '" alt="" loading="lazy" decoding="async"></span>' +
          '<h4 class="ab-name">' + esc(person.name) + '</h4>' +
          (person.role ? '<p class="ab-mentor-role">' + esc(person.role) + '</p>' : '') +
          '<button class="ab-read" type="button" aria-haspopup="dialog" data-mentor-note="' + i + '" aria-label="' +
          esc((person.testimonial ? 'Read testimonial from ' : person.note ? 'Read my note on ' : 'View portrait of ') + person.name) + '">' +
          (person.testimonial ? 'Read testimonial' : person.note ? 'Read my note' : 'View portrait') + ' ↗</button></li>';
      }).join('') + '</ul>' +
      (others.length ? '<ul class="ab-others">' + others.map(function (person) { return '<li>' + esc(person.name) + '</li>'; }).join('') + '</ul>' : '') +
      '<dialog class="ab-dialog" aria-labelledby="ab-dialog-name"><form method="dialog"><button type="submit" aria-label="Close">×</button></form>' +
      '<img alt=""><div><h3 id="ab-dialog-name"></h3><p class="ab-dialog-role"></p><p class="ab-dialog-label"></p><p class="ab-dialog-note"></p></div></dialog></div>';
    root.innerHTML = h;

    var dialog = root.querySelector('.ab-dialog'), opener;
    var dialogFields = ['#ab-dialog-name', '.ab-dialog-role', '.ab-dialog-label', '.ab-dialog-note'].map(function (selector) { return dialog.querySelector(selector); });
    root.querySelectorAll('[data-mentor-note]').forEach(function (button) {
      button.addEventListener('click', function () {
        var person = featured[Number(button.dataset.mentorNote)];
        opener = button;
        dialog.querySelector('img').src = faces[person.name];
        [person.name, person.role || '', person.testimonial ? 'Testimonial' : person.note ? 'A note from Akshaan' : '', person.testimonial || person.note || ''].forEach(function (value, i) {
          dialogFields[i].textContent = value;
          dialogFields[i].hidden = !value;
        });
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', function () { if (opener) opener.focus({ preventScroll: true }); });

    var sheet = root.querySelector('.ab-sheet'), phs = [].slice.call(root.querySelectorAll('.ab-ph'));
    [].forEach.call(root.querySelectorAll('.ab-img img'), function (img) {
      img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
    });

    /* The photographs drop onto the sheet one after another when it is scrolled to; one soft landing for the lot. */
    var GAP = 650, LEAD = 220;                          // one photograph at a time, each given a moment of its own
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
          if (ready) ready.then(go); setTimeout(go, 500);
        }
      }, { threshold: innerHeight < sheet.offsetHeight * 1.6 ? .16 : .34 });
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
