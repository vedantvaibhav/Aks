/* The lab section. Registers itself on window.AKS.sections; js/app.js calls it with its slot and the helpers.
   Four file folders on a desk, one per theme: a tab with its name in handwriting, stickers on the front, papers inside.
   A folder opens a little when it is pointed at, focused or tapped: the front leans forward and the top sheet comes up
   with a line about what is inside. Below them, the open problems as a clipped stack of notes. Everything links to lab.html. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  /* What is stuck on each folder. A sticker is [file, x, y, width, turn]: the middle of the sticker as a percentage of the
     folder's front, its width as a percentage of the front's width, and how far it is turned, in degrees. Later ones sit on top.
     A brand sticker names its logo and the shape of the white backing it is cut to (round, tile or label). */
  var ART = 'assets/stickers/', LOGO = 'assets/brands/';
  var STUCK = {
    creativeos: [
      ['plane', 76, 13, 33, 10],
      ['bulb', 21, 45, 34, -9],
      { logo: 'shopos-dark.svg', shape: 'round', x: 49, y: 41, w: 24, r: 6 },
      { logo: 'samsung.svg', shape: 'label', ratio: 3.1, x: 41, y: 83, w: 38, r: -4 },
      ['pencil', 85, 66, 27, 10]
    ],
    workflows: [
      ['nodes', 73, 37, 35, 7],
      ['bolt', 14, 39, 19, -9],
      { logo: 'shopos-light.svg', shape: 'round', dark: 1, x: 42, y: 14, w: 22, r: -6 },
      ['rocket', 33, 76, 38, -5],
      { logo: 'prime-video.svg', shape: 'label', ratio: 2.3, x: 79, y: 84, w: 28, r: 5 }
    ],
    taste: [
      ['seal', 77, 63, 31, 9],
      ['eye', 28, 38, 39, -6],
      ['ticket', 60, 16, 24, 12],
      { logo: 'loreal.svg', shape: 'label', ratio: 3.4, x: 33, y: 84, w: 38, r: -3 },
      { logo: 'bmw.svg', shape: 'round', bare: 1, x: 88, y: 17, w: 18, r: 5 }
    ],
    culture: [
      ['headphones', 21, 41, 33, -9],
      ['coffee', 79, 38, 32, 6],
      ['heart', 49, 17, 22, 8],
      { logo: 'lego.svg', shape: 'tile', x: 63, y: 76, w: 19, r: -7 },
      ['smiley', 38, 78, 24, -4]
    ]
  };
  var SPARE = [['bulb', 26, 36, 22, -8], ['ticket', 68, 62, 34, 6]];           // for a theme that has no set of its own yet

  function sticker(s, root) {
    var b = !Array.isArray(s), x = b ? s.x : s[1], y = b ? s.y : s[2], w = b ? s.w : s[3], r = b ? s.r : s[4];
    var pos = ' style="--lb-x:' + x + ';--lb-y:' + y + ';--lb-w:' + w + ';--lb-r:' + r + (b && s.ratio ? ';--lb-ratio:' + s.ratio : '') + '"';
    if (!b) return '<span class="lb-stk"' + pos + '><img src="' + root + ART + s[0] + '.webp" alt="" loading="lazy" decoding="async"></span>';
    return '<span class="lb-stk lb-brand lb-' + s.shape + (s.dark ? ' lb-dark' : '') + (s.bare ? ' lb-bare' : '') + '"' + pos + '><img src="' + root + LOGO + s.logo + '" alt="" loading="lazy" decoding="async"></span>';
  }

  AKS.sections.lab = function (root, api) {
    var L = api.C.lab, esc = api.esc, R = api.ROOT || '';
    if (!L || !L.cards) return;
    var href = R + 'lab.html';

    var folders = L.cards.map(function (c, i) {
      var set = STUCK[c.id] || SPARE;
      return '<a class="lb-file lb-f' + (i % 4) + '" href="' + href + '" data-lab="' + esc(c.id) + '">' +
        '<span class="lb-cap"><h3>' + esc(c.title) + '</h3><span class="lb-meta">' + esc(c.meta) + '</span>' +
          '<span class="lb-chips">' + (c.chips || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span></span>' +
        '<span class="lb-folder"><span class="lb-body">' +
          '<span class="lb-back"><span class="lb-rail" aria-hidden="true"><span class="lb-tab"><b>' + esc(c.title) + '</b></span></span></span>' +
          '<span class="lb-sheet lb-s1" aria-hidden="true"></span><span class="lb-sheet lb-s2" aria-hidden="true"></span>' +
          '<span class="lb-sheet lb-top"><span class="lb-note">' + esc(c.blurb) + '</span><span class="lb-go">Open in the lab <i>&rarr;</i></span></span>' +
          '<span class="lb-front" aria-hidden="true">' + set.map(function (s) { return sticker(s, R); }).join('') + '</span>' +
        '</span></span></a>';
    }).join('');

    // the open problems: the first sentence of the line under the title gets the marker
    var sub = String(L.openSub || ''), cut = sub.indexOf('. ');
    var subHtml = cut > 0 ? '<mark>' + esc(sub.slice(0, cut + 1)) + '</mark> ' + esc(sub.slice(cut + 2)) : esc(sub);
    var open = !L.openTitle ? '' : '<a class="lb-open" href="' + href + '"><span class="lb-o-stack">' +
      '<span class="lb-o-folder" aria-hidden="true"></span><span class="lb-o-sheet lb-o1" aria-hidden="true"></span><span class="lb-o-sheet lb-o2" aria-hidden="true"></span>' +
      '<span class="lb-o-top"><b>' + esc(L.openTitle) + '</b><small>' + subHtml + '</small><i aria-hidden="true">&rarr;</i></span>' +
      '<svg class="lb-clip" viewBox="0 0 22 60" fill="none" aria-hidden="true"><path d="M7 17v27a4.5 4.5 0 0 0 9 0V10a7 7 0 0 0-14 0v37a9.5 9.5 0 0 0 19 0V17"/></svg></span></a>';

    root.innerHTML = '<div class="lb"><div class="lb-row">' + folders + '</div>' + open + '</div>';

    /* Opening. A mouse opens a folder by pointing at it and the keyboard by focusing it; a finger opens it with the first tap
       and follows the link with the second. Where nothing can hover, the folders in the middle of the screen open by themselves. */
    var files = api.$$('.lb-file', root), touchAt = 0;
    // How far the front has to lean, and the top sheet to come up, for the whole note to show above the front's edge:
    // a little more of each when a narrow folder sets the note on a third line. The stylesheet holds the usual amounts.
    function fit(f) {
      var body = f.querySelector('.lb-body'), front = f.querySelector('.lb-front'), top = f.querySelector('.lb-top'), go = f.querySelector('.lb-go');
      var cs = getComputedStyle(body), P = parseFloat(cs.perspective) || 900, oy = parseFloat(String(cs.perspectiveOrigin).split(' ')[1]) || body.offsetHeight * .22;
      var ft = front.offsetTop, fh = front.offsetHeight, end = top.offsetTop + go.offsetTop + go.offsetHeight + 12, lean = 32, rise = 14;
      function shows() { var t = lean * Math.PI / 180; return oy + (ft + fh * (1 - Math.cos(t)) - oy) * P / (P - fh * Math.sin(t)) >= end - rise; }
      while (!shows()) { if (lean < 42) lean += 2; else if (rise < 20) rise += 2; else if (lean < 50) lean += 2; else break; }
      f.style.setProperty('--lb-lean', -lean + 'deg'); f.style.setProperty('--lb-rise', rise);
    }
    var fineHover = window.matchMedia ? matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
    function open1(f, feel) {
      if (f.classList.contains('lb-on')) return;
      if (!api.reduce) fit(f);
      f.classList.add('lb-on');
      if (feel) setTimeout(function () { if (f.classList.contains('lb-on')) api.landed(f.querySelector('.lb-folder')); }, api.reduce ? 0 : 420);   // the tick meets the front as it comes to rest
    }
    function shut(f) { f.classList.remove('lb-on'); }
    files.forEach(function (f) {
      var wasOpen = false, byTouch = false;
      var hoverT = 0;
      f.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && fineHover.matches) { clearTimeout(hoverT); hoverT = setTimeout(function () { open1(f, true); }, 90); } });   // a pointer only passing over does not open it
      f.addEventListener('pointerleave', function (e) { clearTimeout(hoverT); if (e.pointerType === 'mouse' && document.activeElement !== f) shut(f); });
      f.addEventListener('pointerdown', function (e) {
        byTouch = e.pointerType !== 'mouse'; wasOpen = f.classList.contains('lb-on');
        if (byTouch) touchAt = Date.now();
      });
      f.addEventListener('focus', function () { if (Date.now() - touchAt > 800) open1(f, true); });
      f.addEventListener('blur', function () { if (!f.matches(':hover') || byTouch) shut(f); });
      f.addEventListener('click', function (e) {
        if (!byTouch || wasOpen) return;
        e.preventDefault();
        files.forEach(function (o) { if (o !== f) shut(o); });
        open1(f, true);
      });
      f.addEventListener('keydown', function () { byTouch = false; });
    });
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || (e.target.closest && e.target.closest('.lb-file'))) return;
      files.forEach(shut);
    });
    if (!api.reduce && matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { var f = en.target.closest('.lb-file'); if (en.isIntersecting) open1(f, false); else shut(f); });
      }, { rootMargin: '-34% 0px -34% 0px' });
      files.forEach(function (f) { io.observe(f.querySelector('.lb-body')); });
    }
    api.reveal('.lb-file, .lb-open');
  };
})();
