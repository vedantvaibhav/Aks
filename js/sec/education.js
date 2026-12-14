/* The education section: three books, one per degree, laid out as a set (oldest first). A book opens on its spine when
   it is hovered, tapped or reached with the keyboard: the cover swings over on a real hinge and the first page shows
   what that degree left him with. One book is open at a time.
   Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  AKS.sections.education = function (root, api) {
    var C = api.C, M = api.M, esc = api.esc, clamp = api.clamp;
    var ANGLE = 142, PERSP = 7;                                   // how far the cover swings (degrees), and the viewing distance in book widths
    var KIND = { 'Prayag Sangeet Samiti': 'music', 'Thapar Institute': 'eng', 'IIM Ahmedabad': 'mgmt' }, SPARE = ['music', 'eng', 'mgmt'];
    var items = (C.education.items || []).slice().reverse();      // oldest first, so the three read left to right as they happened
    var who = (C.person && C.person.short) || '';
    var LINKS = [
      '<path class="ed-pen" pathLength="1" d="M6 68c20-28 50-42 78-33 22 8 24 37 5 41-17 3-22-24-2-39 28-21 70-18 112 10"/><path class="ed-pen ed-tip" pathLength="1" d="M185 36l15 11-18 7"/>',
      '<path class="ed-pen" pathLength="1" d="M6 44c28 28 58 38 90 28 16-5 30-17 46-21 22-6 40 0 58 12"/><path class="ed-pen ed-tip" pathLength="1" d="M184 51l16 12-20 4"/>'
    ];

    root.classList.add('ed');
    if (api.reduce) root.classList.add('ed-still');
    root.style.setProperty('--ed-turn', -ANGLE + 'deg');
    root.style.setProperty('--ed-persp', PERSP);

    root.innerHTML = '<ul class="ed-row">' + items.map(function (e, i) {
      var parts = String(e.detail || '').split(' · '), course = parts[0] || '', gave = parts[1] || '';
      var years = String(e.years || '').replace(/\s*[\u2013\u2014-]\s*/, ' to ');
      var kind = KIND[e.place] || SPARE[i % SPARE.length], art = (M.sleeves || {})[e.place];
      return (i ? '<li class="ed-link ed-link-' + i + '" aria-hidden="true"><svg viewBox="0 0 212 110" fill="none">' + LINKS[(i - 1) % LINKS.length] + '</svg></li>' : '') +
        '<li class="ed-item ed-' + kind + '" style="--ed-i:' + i + '">' +
          '<div class="ed-stage"><button type="button" class="ed-book" aria-expanded="false" aria-label="' + esc(course + ', ' + e.place + ', ' + years + '. Open the book') + '">' +
            '<span class="ed-cast"></span><span class="ed-back"></span><span class="ed-pages"></span><span class="ed-ribbon"></span>' +
            '<span class="ed-leaf" aria-hidden="true">' +
              '<span class="ed-gist"><span>' + esc(gave).replace(/ (&amp;) /g, '\u00a0$1 ') + '</span><svg viewBox="0 0 200 14" preserveAspectRatio="none" fill="none"><path class="ed-pen" pathLength="1" d="M3 9c30-5 62-6 96-4 34 2 66 1 98-3"/></svg></span>' +
              '<span class="ed-fine"><span>' + esc(course) + '</span><span>' + esc(e.place + ', ' + years) + '</span></span>' +
            '</span>' +
            '<span class="ed-cover" aria-hidden="true">' +
              '<span class="ed-front">' +
                '<span class="ed-band"><span class="ed-pub"><span>' + esc(e.place) + '</span><span>' + esc(years) + '</span></span><span class="ed-title">' + esc(course) + '</span></span>' +
                '<span class="ed-art">' + (art ? '<img src="' + api.ROOT + art + '" alt="" loading="lazy" decoding="async" draggable="false">' : '') + '</span>' +
              '</span>' +
              '<span class="ed-inside"><span class="ed-sign">' + esc((who ? who + ', ' : '') + years) + '</span></span>' +
            '</span>' +
          '</button></div>' +
          '<div class="ed-cap"><p class="ed-yr">' + esc(years) + '</p><h3 class="ed-place">' + esc(e.place) + '</h3><p class="ed-course">' + esc(course) + '</p>' +
            (gave ? '<p class="ed-gave">' + esc(gave) + '<svg viewBox="0 0 200 8" preserveAspectRatio="none" fill="none" aria-hidden="true"><path class="ed-pen" pathLength="1" d="M2 5c32-3 64-4 98-3 34 1 66 1 98-1"/></svg></p>' : '') + '</div>' +
        '</li>';
    }).join('') + '</ul>';

    var row = root.firstChild, lis = api.$$('.ed-item', root), n = lis.length;
    var stages = lis.map(function (li) { return li.querySelector('.ed-stage'); });
    var books = lis.map(function (li) { return li.querySelector('.ed-book'); });
    var open = -1, snapAt = -1, holdUntil = 0;
    function keyed(el) { try { return el.matches(':focus-visible'); } catch (err) { return document.activeElement === el; } }   // focused from the keyboard
    var phone = matchMedia('(max-width: 760px)');

    // how wide the swung cover looks from here, as a share of the book's width
    var a = (180 - ANGLE) * Math.PI / 180, COVER = Math.cos(a) * PERSP / (PERSP - Math.sin(a));

    // Make room: the open book slides along until its cover has somewhere to land, and its neighbours step aside as far
    // as the row lets them. Each book's move is handed to it as --ed-sx.
    function arrange(k) {
      var shift = lis.map(function () { return 0; }), q;
      if (k >= 0 && !api.reduce) {
        var r = stages.map(function (s) { return s.getBoundingClientRect(); }), w = r[k].width, cw = w * COVER, g = Math.min(18, w * .08);
        if (phone.matches) {
          // the row slides sideways here: bring the book to the row's left edge if it can get there, then move it over by
          // whatever the cover still needs. The books after it go with it.
          var box = row.getBoundingClientRect(), pl = parseFloat(getComputedStyle(row).paddingLeft) || 0;
          snapAt = clamp(row.scrollLeft + r[k].left - box.left - pl, 0, row.scrollWidth - row.clientWidth);
          var sx = Math.max(0, cw + 8 - (r[k].left - (snapAt - row.scrollLeft)));
          holdUntil = performance.now() + 900;
          row.scrollTo({ left: snapAt, behavior: 'smooth' });
          for (q = k; q < n; q++) shift[q] = sx;
        } else {
          var slot = row.getBoundingClientRect(), pad = clamp(slot.left - 14, 0, 26), lo = slot.left - pad, hi = slot.right + pad, step = w + g;
          var gapL = k > 0 ? r[k].left - r[k - 1].right - g : r[k].left - lo;                  // clear space beside the book as things stand
          var gapR = k < n - 1 ? r[k + 1].left - r[k].right - g : hi - r[k].right;
          var roomL = k > 0 ? Math.max(0, r[k].left - lo - k * step - gapL) : 0;               // what the neighbours could give up by closing ranks
          var roomR = k < n - 1 ? Math.max(0, hi - r[k].right - (n - 1 - k) * step - gapR) : 0;
          var need = Math.max(0, cw - gapL), move = Math.min(need, Math.max(0, gapR));
          need -= move;
          var give = Math.min(need, roomL); need -= give;
          if (k === 0) move += need; else move += Math.min(need, roomR);
          shift[k] = move;
          var edge = r[k].left + move - cw;                                                    // the cover's free edge: the books before it keep clear
          for (q = k - 1; q >= 0; q--) { shift[q] = Math.min(0, edge - g - r[q].right); edge = r[q].left + shift[q]; }
          for (q = 0, edge = lo; q < k; q++) { shift[q] = Math.min(0, Math.max(shift[q], edge - r[q].left)); edge = r[q].right + shift[q] + g; }
          edge = r[k].right + move;                                                            // and the ones after it make way for the page
          for (q = k + 1; q < n; q++) { shift[q] = Math.max(0, edge + g - r[q].left); edge = r[q].right + shift[q]; }
          for (q = n - 1, edge = hi; q > k; q--) { shift[q] = Math.max(0, Math.min(shift[q], edge - r[q].right)); edge = r[q].left + shift[q] - g; }
        }
      }
      lis.forEach(function (li, i) { li.style.setProperty('--ed-sx', shift[i].toFixed(1) + 'px'); });
    }
    // Cue, if it is sitting by this section's title, glances at the book that opened
    function glance(k) {
      var Cue = api.Cue, sec = root.closest('section'), seat = sec && sec.querySelector('.seat');
      try {
        if (!Cue || !Cue.gaze || !seat || (Cue.at && Cue.at() !== seat)) return;
        var a = (seat.querySelector('.seat-slot') || seat).getBoundingClientRect(), b = stages[k].getBoundingClientRect();
        var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), len = Math.sqrt(dx * dx + dy * dy) || 1;
        Cue.gaze(dx / len * .9, dy / len * .7, 320, 1100);
      } catch (err) {}
    }
    var landT = 0, hoverT = 0, fineHover = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
    function set(k) {
      if (k === open) return;
      open = k;
      arrange(k);
      lis.forEach(function (li, i) { li.classList.toggle('is-open', i === k); books[i].setAttribute('aria-expanded', i === k ? 'true' : 'false'); });
      row.classList.toggle('has-open', k >= 0);
      if (k >= 0) { glance(k); clearTimeout(landT); landT = setTimeout(function () { if (open === k) api.landed(books[k]); }, api.reduce ? 0 : 420); }   // the tick meets the cover as it comes to rest
    }

    lis.forEach(function (li, i) {
      // a mouse opens by resting on the book; a finger or the keyboard toggles it
      li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && fineHover.matches) { clearTimeout(hoverT); hoverT = setTimeout(function () { set(i); }, 90); } });   // a pointer only passing over does not open it
      li.addEventListener('pointerleave', function (e) { clearTimeout(hoverT); if (e.pointerType === 'mouse' && fineHover.matches && open === i && !keyed(books[i])) set(-1); });
      var lastType = 'mouse', focusAt = 0;
      li.addEventListener('pointerdown', function (e) { lastType = e.pointerType || 'mouse'; });
      li.addEventListener('click', function (e) {
        var keyed = e.detail === 0;
        if (keyed) { if (performance.now() - focusAt > 250) set(open === i ? -1 : i); else set(i); }
        else if (lastType === 'mouse') set(i);
        else set(open === i ? -1 : i);
      });
      books[i].addEventListener('focus', function () { if (keyed(books[i])) { focusAt = performance.now(); set(i); } });
      books[i].addEventListener('blur', function () { if (open === i && !li.matches(':hover')) set(-1); });
      books[i].addEventListener('keydown', function (e) { if (e.key === 'Escape' && open === i) set(-1); });
    });
    document.addEventListener('pointerdown', function (e) { if (open >= 0 && !(e.target.closest && e.target.closest('.ed-item'))) set(-1); });
    row.addEventListener('scroll', function () { if (open >= 0 && phone.matches && performance.now() > holdUntil && Math.abs(row.scrollLeft - snapAt) > 30) set(-1); }, { passive: true });
    var lastW = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== lastW) { lastW = innerWidth; if (open >= 0) set(-1); } });   // a phone's address bar coming and going is not a new layout

    // the pen lines between the books draw themselves when the row comes into view
    if (!api.reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { root.classList.add('ed-in'); io.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' });
      io.observe(row);
    } else root.classList.add('ed-in');
    api.reveal('.ed-item');
  };
})();
