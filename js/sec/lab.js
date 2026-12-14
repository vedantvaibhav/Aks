/* The lab section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   Words on the left: the four disciplines as a numbered list. On the right, one big file folder with a tab, two sheets
   showing behind its front, and stickers all over it: one small labelled group per discipline, and the brands between them.
   Pointing at a list item lifts its group on the folder; pointing at a group marks its list item. Below, end to end,
   the open problems as a strip of paper under a clip. Everything links to lab.html. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  /* What is stuck on the folder. Every position is a percentage of the folder's front: x and y are the middle of a sticker,
     w its width (of the front's width), r how far it is turned in degrees. `m` holds [x, y, w] for the narrow (phone)
     folder, which is taller than it is wide. A group has a `box` (left, top, right, bottom: the part of the front that
     is its link), its stickers and where its label starts (left, top). A brand sticker names its logo and the shape of
     the white backing it is cut to (round, tile or label). */
  var ART = 'assets/stickers/', LOGO = 'assets/brands/';
  var GROUPS = {
    creativeos: { box: [4, 3, 53, 47], mbox: [3, 5, 49, 39], label: [26.5, 13], mlabel: [8, 28.5],
      stk: [['bulb', 15, 25.5, 15.5, -8, [17, 17, 22]], ['plane', 34.5, 37.5, 11.5, 9, [38, 22, 15]], ['pencil', 47, 13, 8.5, 8, [40, 10, 12]]] },
    workflows: { box: [57, 2, 90, 44], mbox: [52, 13, 98, 47], label: [60, 6.5], mlabel: [57, 36.5],
      stk: [['nodes', 67.5, 31, 15, 6, [68, 25, 22]], ['bolt', 83, 26, 7.5, 11, [88, 20, 10]]] },
    taste: { box: [4, 55, 46, 95], mbox: [3, 50, 50, 84], label: [29, 62.5], mlabel: [8, 73.5],
      stk: [['eye', 16.5, 73, 17.5, -5, [18, 62.5, 24]], ['seal', 37, 85.5, 10.5, 9, [40, 67.5, 13]]] },
    culture: { box: [57, 46, 91, 87], mbox: [52, 53, 98, 91], label: [60, 50.5], mlabel: [57, 79.5],
      stk: [['headphones', 66.5, 74, 14, -7, [66, 70, 20]], ['coffee', 81.5, 71, 12.5, 7, [86, 68.5, 16]], ['heart', 85.5, 55, 5.5, 12, [77, 57.5, 8]]] }
  };
  var SPARE = { box: [30, 30, 70, 70], label: [50, 40], stk: [['ticket', 40, 50, 14, 6]] };   // for a theme that has no group of its own yet
  var LOOSE = [
    { logo: 'shopos-light.svg', shape: 'round', dark: 1, x: 50.5, y: 50, w: 13.5, r: -7, m: [38.5, 47, 19] },
    { logo: 'samsung.svg', shape: 'label', ratio: 3.1, x: 43, y: 99, w: 17, r: -3, m: [28, 97.5, 27] },
    { logo: 'prime-video.svg', shape: 'label', ratio: 2.3, x: 97.5, y: 44, w: 11.5, r: 6, m: [95, 51, 16] },
    { logo: 'loreal.svg', shape: 'label', ratio: 3.4, x: 2.5, y: 51, w: 15.5, r: -5, m: [8.5, 44, 23] },
    { logo: 'bmw.svg', shape: 'round', bare: 1, x: 94, y: 9, w: 8, r: 5, m: [90, 5, 12] },
    { logo: 'lego.svg', shape: 'tile', x: 51.5, y: 76, w: 8.5, r: -8, m: [45, 90, 12] }
  ];
  var FRONT = [0, 0, 100, 100];

  function norm(s) { return Array.isArray(s) ? { art: s[0], x: s[1], y: s[2], w: s[3], r: s[4], m: s[5] } : s; }
  function pct(v) { return Math.round(v * 100) / 100; }
  // where something sits inside a box, as CSS variables: `--lb-x` and friends for the wide folder, `--lb-mx` for the narrow one
  function rel(x, y, w, b, p) {
    var bw = b[2] - b[0], bh = b[3] - b[1];
    return '--lb-' + p + 'x:' + pct((x - b[0]) / bw * 100) + ';--lb-' + p + 'y:' + pct((y - b[1]) / bh * 100) + (w == null ? '' : ';--lb-' + p + 'w:' + pct(w / bw * 100)) + ';';
  }
  function sticker(s, root, box, mbox) {
    s = norm(s);
    var m = s.m || [s.x, s.y, s.w];
    var pos = ' style="' + rel(s.x, s.y, s.w, box, '') + rel(m[0], m[1], m[2], mbox, 'm') + '--lb-r:' + s.r + (s.ratio ? ';--lb-ratio:' + s.ratio : '') + '"';
    if (s.art) return '<span class="lb-stk"' + pos + '><img src="' + root + ART + s.art + '.webp" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="lb-stk lb-brand lb-' + s.shape + (s.dark ? ' lb-dark' : '') + (s.bare ? ' lb-bare' : '') + '"' + pos + '><img src="' + root + LOGO + s.logo + '" alt="" loading="lazy" decoding="async"></span>';
  }

  AKS.sections.lab = function (root, api) {
    var L = api.C.lab, esc = api.esc, R = api.ROOT || '';
    if (!L || !L.cards) return;
    var href = R + 'lab.html';
    function num(i) { return (i < 9 ? '0' : '') + (i + 1); }

    // the words: the four disciplines as a numbered list
    var list = L.cards.map(function (c, i) {
      return '<li><a class="lb-item" href="' + href + '" data-i="' + i + '">' +
        '<span class="lb-n">' + num(i) + '</span> ' +
        '<span class="lb-words"><h3>' + esc(c.title) + '</h3> <span class="lb-meta">' + esc(c.meta) + '</span> ' +
          '<span class="lb-blurb">' + esc(c.blurb) + '</span> ' +
          '<span class="lb-chips">' + (c.chips || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join(' ') + '</span></span>' +
        '<i class="lb-arr" aria-hidden="true">&rarr;</i></a></li>';
    }).join('');

    // the folder: a group of stickers with a number and a name for each discipline, and the brands loose between them
    var groups = L.cards.map(function (c, i) {
      var g = GROUPS[c.id] || SPARE, b = g.box, mb = g.mbox || b, ml = g.mlabel || g.label;
      return '<a class="lb-cl" href="' + href + '" data-i="' + i + '" style="--lb-l:' + b[0] + ';--lb-t:' + b[1] + ';--lb-bw:' + (b[2] - b[0]) + ';--lb-bh:' + (b[3] - b[1]) +
          ';--lb-ml:' + mb[0] + ';--lb-mt:' + mb[1] + ';--lb-mbw:' + (mb[2] - mb[0]) + ';--lb-mbh:' + (mb[3] - mb[1]) + '">' +
        g.stk.map(function (s) { return sticker(s, R, b, mb); }).join('') +
        '<span class="lb-lbl" style="' + rel(g.label[0], g.label[1], null, b, '') + rel(ml[0], ml[1], null, mb, 'm') + '"><b>' + num(i) + '</b> <span>' + esc(c.title) + '</span></span></a>';
    }).join('');
    var folder = '<div class="lb-folder"><div class="lb-body">' +
      '<span class="lb-back" aria-hidden="true"><span class="lb-tab"><b>' + esc(L.kicker || 'Lab') + '</b></span></span>' +
      '<span class="lb-sheet lb-s1" aria-hidden="true"></span><span class="lb-sheet lb-s2" aria-hidden="true"></span>' +
      '<div class="lb-front"><span class="lb-sh" aria-hidden="true"></span><span class="lb-lip" aria-hidden="true"></span><span class="lb-fold" aria-hidden="true"></span>' +
        groups + '<span class="lb-loose" aria-hidden="true">' + LOOSE.map(function (s) { return sticker(s, R, FRONT, FRONT); }).join('') + '</span>' +
        '<span class="lb-foot">Contents of the lab</span></div>' +
      '</div></div>';

    // the open problems: the first sentence of the line beside the title gets the pen underline
    var sub = String(L.openSub || ''), cut = sub.indexOf('. ');
    var subHtml = cut > 0 ? '<mark>' + esc(sub.slice(0, cut + 1)) + '</mark> ' + esc(sub.slice(cut + 2)) : esc(sub);
    var open = !L.openTitle ? '' : '<a class="lb-open" href="' + href + '"><span class="lb-o-stack">' +
      '<span class="lb-o-sheet" aria-hidden="true"></span>' +
      '<span class="lb-o-top"><b>' + esc(L.openTitle) + '</b> <small>' + subHtml + '</small><i aria-hidden="true">&rarr;</i></span>' +
      '<svg class="lb-clip" viewBox="0 0 22 60" fill="none" aria-hidden="true"><path d="M7 17v27a4.5 4.5 0 0 0 9 0V10a7 7 0 0 0-14 0v37a9.5 9.5 0 0 0 19 0V17"/></svg></span></a>';

    root.innerHTML = '<div class="lb"><div class="lb-two">' +
      '<div class="lb-text"><ol class="lb-list">' + list + '</ol><p class="lb-more"><a class="link-arrow" href="' + href + '">Open the lab &rarr;</a></p></div>' +
      '<div class="lb-stage">' + folder + '</div></div>' + open + '</div>';

    /* One idea: a list item and its group on the folder answer each other. Pointing at (or focusing) either marks both:
       the group lifts and straightens, the other groups and list items go quiet. Nothing here is needed to read or use
       the section, so a finger simply taps through. */
    var two = api.$('.lb-two', root), fold = api.$('.lb-folder', root);
    var items = api.$$('.lb-item', root), cls = api.$$('.lb-cl', root), both = items.concat(cls);
    var fine = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
    var shown = -1, offT = 0;
    function mark(i) {
      clearTimeout(offT);
      if (i === shown) return;
      shown = i;
      two.classList.toggle('lb-has', i > -1);
      both.forEach(function (el) { el.classList.toggle('lb-hi', +el.dataset.i === i); });
    }
    function unmark() { clearTimeout(offT); offT = setTimeout(function () { mark(-1); }, 70); }   // long enough to cross from one to the next without a flicker
    both.forEach(function (el) {
      var i = +el.dataset.i;
      el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && fine.matches) mark(i); });
      el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') unmark(); });
      el.addEventListener('focus', function () { if (el.matches(':focus-visible')) mark(i); });
      el.addEventListener('blur', unmark);
    });

    /* The front leans open a few degrees while the pointer rests on the folder (or the keyboard is inside it), and the
       sheets come up a little. It ticks once, the first time it comes to rest; after that it would only be noise. */
    if (!api.reduce) {
      var leanT = 0, felt = false;
      var lean = function () {
        if (fold.classList.contains('lb-lean')) return;
        fold.classList.add('lb-lean');
        if (!felt) setTimeout(function () { if (!felt && fold.classList.contains('lb-lean')) { felt = true; api.landed(null); } }, 560);
      };
      var rest = function () { clearTimeout(leanT); fold.classList.remove('lb-lean'); };
      fold.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && fine.matches) { clearTimeout(leanT); leanT = setTimeout(lean, 90); } });
      fold.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !fold.querySelector(':focus-visible')) rest(); });
      fold.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible')) lean(); });
      fold.addEventListener('focusout', function (e) { if (!fold.contains(e.relatedTarget) && !fold.matches(':hover')) rest(); });
    }
    api.reveal('.lb-text, .lb-stage, .lb-open');
  };
})();
