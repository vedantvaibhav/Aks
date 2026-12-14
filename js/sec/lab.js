/* The lab section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   Words on the left: the lab's two projects, to read (a number, the name with its tags beside it, its status, and what
   it is). On the right, one big file folder that runs off the edge of the screen, so only about
   half of it shows: a tab, two sheets behind its front, and a few stickers. Below both, end to end, the open problems
   as a strip of paper under a clip, which is the way into the lab. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  var ART = 'assets/stickers/', LOGO = 'assets/brands/';

  // On the half of the folder that shows: one sticker for each project, with its number and name set beside it (the way
  // things are listed on a file), and three small ones between them. x and y are the middle of a sticker in % of that
  // half, w its width in % of it, r degrees; a label's x and y are its top left corner.
  var MAIN = [
    { art: 'nodes', x: 19, y: 37, w: 14, r: -7, lx: 31, ly: 29 },
    { art: 'clapper', x: 21, y: 73, w: 15, r: 5, lx: 33, ly: 65 }
  ];
  var LOOSE = [
    { logo: 'shopos-light.svg', shape: 'round', dark: 1, x: 80, y: 33, w: 11, r: 8 },
    { art: 'bolt', x: 71, y: 55, w: 6.5, r: 12 },
    { art: 'smiley', x: 81, y: 76, w: 9, r: -8 }
  ];

  function sticker(s, R) {
    var pos = ' style="--lb-x:' + s.x + ';--lb-y:' + s.y + ';--lb-w:' + s.w + ';--lb-r:' + s.r + '"';
    if (s.art) return '<span class="lb-stk"' + pos + '><img src="' + R + ART + s.art + '.webp" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="lb-stk lb-brand lb-' + s.shape + (s.dark ? ' lb-dark' : '') + '"' + pos + '><img src="' + R + LOGO + s.logo + '" alt="" loading="lazy" decoding="async"></span>';
  }

  AKS.sections.lab = function (root, api) {
    var L = api.C.lab, esc = api.esc, R = api.ROOT || '';
    if (!L || !L.cards) return;
    var href = R + 'lab.html';
    function num(i) { return (i < 9 ? '0' : '') + (i + 1); }

    // the words: something to read, not a list of links
    var list = L.cards.map(function (c, i) {
      return '<li class="lb-item"><span class="lb-n">' + num(i) + '</span><div class="lb-words">' +
        '<div class="lb-head"><h3>' + esc(c.title) + '</h3><span class="lb-chips">' + (c.chips || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span></div>' +
        '<p class="lb-meta">' + esc(c.meta) + '</p><p class="lb-blurb">' + esc(c.blurb) + '</p></div></li>';
    }).join('');

    var folder = '<div class="lb-folder" aria-hidden="true"><div class="lb-body">' +
      '<span class="lb-back"><span class="lb-tab"><b>' + esc(L.kicker || 'Lab') + '</b></span></span>' +
      '<span class="lb-sheet lb-s1"></span><span class="lb-sheet lb-s2"></span>' +
      '<div class="lb-front"><span class="lb-sh"></span><span class="lb-fold"></span>' +
        '<span class="lb-vis">' +
          L.cards.map(function (c, i) { var m = MAIN[i % MAIN.length]; return sticker(m, R) + '<span class="lb-lbl" style="--lb-x:' + m.lx + ';--lb-y:' + m.ly + '"><b>' + num(i) + '</b><span>' + esc(c.title) + '</span></span>'; }).join('') +
          LOOSE.map(function (s) { return sticker(s, R); }).join('') + '</span>' +
      '</div></div></div>';

    // the open problems: the first sentence of the line beside the title gets the pen underline
    var sub = String(L.openSub || ''), cut = sub.indexOf('. ');
    var subHtml = cut > 0 ? '<mark>' + esc(sub.slice(0, cut + 1)) + '</mark> ' + esc(sub.slice(cut + 2)) : esc(sub);
    var open = !L.openTitle ? '' : '<a class="lb-open" href="' + href + '"><span class="lb-o-stack">' +
      '<span class="lb-o-sheet" aria-hidden="true"></span>' +
      '<span class="lb-o-top"><b>' + esc(L.openTitle) + '</b> <small>' + subHtml + '</small><i aria-hidden="true">&rarr;</i></span>' +
      '<svg class="lb-clip" viewBox="0 0 22 60" fill="none" aria-hidden="true"><path d="M7 17v27a4.5 4.5 0 0 0 9 0V10a7 7 0 0 0-14 0v37a9.5 9.5 0 0 0 19 0V17"/></svg></span></a>';

    root.innerHTML = '<div class="lb"><div class="lb-two">' +
      '<ol class="lb-list">' + list + '</ol>' +
      '<div class="lb-stage">' + folder + '</div></div>' + open + '</div>';

    // the folder is twice as wide as the room between its left edge and the screen's right edge: half of it shows
    var stage = api.$('.lb-stage', root), lb = api.$('.lb', root);
    function measure() {
      var vw = document.documentElement.clientWidth, r = stage.getBoundingClientRect();
      if (!r.width) return;
      lb.style.setProperty('--lb-vis', Math.max(200, Math.round(vw - r.left)) + 'px');
    }
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
    if (api.reveal) api.reveal('[data-sec="lab"] .lb-item, [data-sec="lab"] .lb-stage, [data-sec="lab"] .lb-open');
  };
})();
