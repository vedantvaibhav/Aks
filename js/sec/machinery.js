/* The machinery behind the magic. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   Three tabs, one per kind of work (Enterprise solutions, Creative AI, Creative operations), and a fourth, The machinery.
   Under them sits one big card on a deck: changing tab deals the next card to the front. A kind's card says what that
   work is and carries every brand it covers as pills that open their case studies.

   The machinery turns the card into a workflow. A brand's four pictures start as a tilted stack and deal out into
   Discover, Design, Build and Deliver, joined by wires; a signal runs along them and lights each step, and when it
   reaches Deliver the next brand deals out (until a brand is pressed, then it stays).

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  var TRAVEL = 750, STAY = 900, REST = 1600;            // ms: the signal along one wire, its stop at a step, the pause before the next brand

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.projects || !C.projects.length) return;
    var P = C.projects, ST = C.steps || [], K = C.kinds || [], reduce = !!api.reduce;
    function two(n) { return (n < 9 ? '0' : '') + (n + 1); }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function frame() { return new Promise(function (r) { requestAnimationFrame(function () { requestAnimationFrame(r); }); }); }

    // Amazon Basics has no product pictures on the site: its cards draw the brief, the checks, the renders and the set
    function drawing(k) {
      var i = function (n, c) { return new Array(n + 1).join('<i' + (c ? ' class="' + c + '"' : '') + '></i>'); };
      return '<div class="mx-draw d' + k + '">' + [
        '<div class="doc">' + i(1, 'ttl') + i(5) + '</div><div class="ref"></div>',
        '<div class="chk">' + i(4) + '</div>',
        '<div class="sq">' + i(4, 'on') + i(4) + '</div>',
        '<div class="sq">' + i(8, 'on') + '</div><div class="wd">' + i(7) + '</div>'
      ][k] + '</div>';
    }
    var gear = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M7.2 6h9.6M6.2 7.9l4.6 8.3M17.8 7.9l-4.6 8.3"/></svg>';

    var h = '<div class="mx">';
    h += '<div class="mx-modes" role="tablist" aria-label="' + esc(C.title || '') + '">' + K.map(function (k, i) {
      return '<button type="button" class="mx-mode" role="tab" aria-selected="false" data-m="' + i + '">' + esc(k.title) + '</button>';
    }).join('') + '<span class="mx-sep" aria-hidden="true"></span>' +
      '<button type="button" class="mx-mode mx-mode-mach" role="tab" aria-selected="false" data-m="' + K.length + '">' + gear + esc(C.machTab || 'The machinery') + '</button></div>';

    h += '<div class="mx-deck"><i class="ghost g2" aria-hidden="true"></i><i class="ghost g1" aria-hidden="true"></i><div class="mx-card" role="tabpanel">';
    h += K.map(function (k, i) {
      return '<section class="mx-panel mx-kind" data-p="' + i + '" hidden><div class="mx-kind-t"><span class="mx-kind-n">' + two(i) + '</span>' +
        '<h3>' + esc(k.title) + '</h3><p>' + esc(k.line) + '</p></div>' +
        '<div class="mx-kind-b"><p class="mx-label">' + esc(C.brandsLabel || 'Brands') + ' <span>' + k.brands.length + '</span></p><div class="mx-pills">' + k.brands.map(function (b, j) {
          return '<a class="mx-pill" style="--j:' + j + '" href="' + ROOT + 'case-studies/' + b[1] + '.html">' + esc(b[0]) + ' <span aria-hidden="true">&rarr;</span></a>';
        }).join('') + '</div></div></section>';
    }).join('');
    h += '<section class="mx-panel mx-mach" data-p="' + K.length + '" hidden>' +
      '<div class="mx-mach-top"><p class="mx-mach-line">' + esc(C.machLine || '') + '</p><div class="mx-brands" role="group">' + P.map(function (p, i) {
        return '<button type="button" class="mx-brand" aria-pressed="false" data-i="' + i + '" style="--t:' + p.thread + '"><i class="dot"></i>' + esc(p.brand) + '<i class="fill"></i></button>';
      }).join('') + '</div></div>' +
      '<div class="mx-flow stacked"><svg class="mx-wires" aria-hidden="true"></svg><div class="mx-nodes">' + ST.map(function (name, k) {
        return '<article class="mx-node" style="--i:' + k + '"><header><span class="n">' + two(k) + '</span><b>' + esc(name) + '</b>' +
          '<i class="port in"></i><i class="port out"></i></header><figure></figure><p class="say"></p><p class="how"></p></article>';
      }).join('') + '</div></div>' +
      '<p class="mx-credit"><span></span> <a class="mx-open"></a></p></section>';
    h += '</div></div></div>';
    root.innerHTML = h;

    var mx = root.firstChild, card = mx.querySelector('.mx-card');
    var modes = [].slice.call(mx.querySelectorAll('.mx-mode')), panels = [].slice.call(mx.querySelectorAll('.mx-panel'));
    var flow = mx.querySelector('.mx-flow'), svg = flow.querySelector('.mx-wires');
    var brands = [].slice.call(mx.querySelectorAll('.mx-brand')), nodes = [].slice.call(flow.querySelectorAll('.mx-node'));
    var credit = mx.querySelector('.mx-credit span'), open = mx.querySelector('.mx-open');
    var MACH = K.length, mode = -1, cur = -1, run = 0, auto = !reduce, wires = [], sig = null, swapping = 0;

    /* ---- the deck: a tab deals its card to the front ---- */
    async function setMode(m, first) {
      if (m === mode) return;
      var id = ++swapping, was = mode;
      modes.forEach(function (b, k) { b.setAttribute('aria-selected', k === m ? 'true' : 'false'); b.classList.toggle('on', k === m); });
      if (was === MACH) { run++; flow.classList.remove('live'); }               // leaving the workflow stops its signal
      if (!reduce && !first && was >= 0) {
        card.classList.add('out'); await wait(320); if (id !== swapping) return;
      }
      mode = m;
      panels.forEach(function (p, k) { p.hidden = k !== m; });
      mx.classList.toggle('is-mach', m === MACH);
      card.classList.remove('out');
      if (!reduce) { card.classList.add('in'); void card.offsetWidth; await frame(); card.classList.remove('in'); }
      if (m === MACH) show(cur < 0 ? 0 : cur, true);
    }
    modes.forEach(function (b, k) {
      b.addEventListener('click', function () { setMode(k); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = (k + d + modes.length) % modes.length; modes[n].focus(); modes[n].click();
      });
    });

    /* ---- the workflow ---- */
    function fill(i) {
      var p = P[i], pics = M[p.id] || [];
      mx.style.setProperty('--t', p.thread);
      nodes.forEach(function (n, k) {
        var s = (p.steps || [])[k] || {};
        n.querySelector('figure').innerHTML = pics[k] ? '<img src="' + ROOT + pics[k] + '" alt="" decoding="async">' : drawing(k);
        n.querySelector('.say').textContent = s.say || '';
        n.querySelector('.how').textContent = s.how || '';
      });
      credit.textContent = p.credit || '';
      open.href = ROOT + p.link; open.innerHTML = esc(C.open || 'Read the case study') + ' &rarr;';
      brands.forEach(function (t, k) { t.setAttribute('aria-pressed', k === i ? 'true' : 'false'); t.classList.toggle('on', k === i); t.style.setProperty('--f', 0); });
      var bar = brands[i].parentNode;                                    // on a phone the brands scroll sideways: keep this one in view
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, brands[i].offsetLeft - bar.offsetLeft - 20), behavior: reduce ? 'auto' : 'smooth' });
    }
    function inRow() { return nodes[0].offsetTop === nodes[nodes.length - 1].offsetTop; }
    // where each card sits when they are a stack: all over the first card's place, each one a little higher
    function stackAt() {
      var row = inRow(), cx = flow.offsetWidth / 2, top0 = nodes[0].offsetTop;
      nodes.forEach(function (n, k) {
        n.style.setProperty('--sx', (row ? cx - (n.offsetLeft + n.offsetWidth / 2) : 0) + 'px');
        n.style.setProperty('--sy', ((row ? 0 : top0 - n.offsetTop) - k * 22) + 'px');
      });
    }
    // wires from each step's out port to the next step's in port, measured from the layout (not mid-animation boxes)
    function drawWires() {
      var row = inRow(), out = '';
      svg.setAttribute('viewBox', '0 0 ' + flow.offsetWidth + ' ' + flow.offsetHeight);
      for (var k = 0; k < nodes.length - 1; k++) {
        var a = nodes[k], b = nodes[k + 1], d;
        if (row) {
          var y = a.offsetTop + 22, x1 = a.offsetLeft + a.offsetWidth, x2 = b.offsetLeft;
          d = 'M' + x1 + ' ' + y + ' C' + (x1 + 22) + ' ' + y + ' ' + (x2 - 22) + ' ' + y + ' ' + x2 + ' ' + y;
        } else {
          var x = a.offsetLeft + a.offsetWidth / 2;
          d = 'M' + x + ' ' + (a.offsetTop + a.offsetHeight) + ' L' + x + ' ' + b.offsetTop;
        }
        out += '<path class="w" d="' + d + '"/><path class="wf" pathLength="1" d="' + d + '"/>';
      }
      svg.innerHTML = out + '<g class="mx-sig"><circle class="halo" r="11"/><circle r="5"/></g>';
      wires = [].slice.call(svg.querySelectorAll('.wf')); sig = svg.querySelector('.mx-sig');
    }
    function lit(k) { nodes.forEach(function (n, j) { n.classList.toggle('lit', j === k); n.classList.toggle('done', j < k); }); }
    function place(k, t) {
      var w = wires[k]; if (!w) return;
      var pt = w.getPointAtLength(w.getTotalLength() * t);
      sig.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
      w.style.strokeDashoffset = 1 - t;
    }
    function travel(k, id) {
      return new Promise(function (res) {
        var t0 = performance.now();
        (function step(now) {
          if (id !== run) return res(false);
          var t = Math.min(1, (now - t0) / TRAVEL), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          place(k, e);
          if (t < 1) requestAnimationFrame(step); else res(true);
        })(t0);
      });
    }
    async function show(i, first) {
      var id = ++run;
      flow.classList.remove('wired', 'live'); lit(-1);
      if (first) { flow.classList.add('stacked'); }
      else if (!reduce) { flow.classList.add('stacked'); await wait(460); if (id !== run) return; }
      cur = i; fill(i); stackAt(); drawWires();
      if (reduce) { flow.classList.remove('stacked'); flow.classList.add('wired'); return; }
      await frame(); if (id !== run) return;
      flow.classList.remove('stacked');
      await wait(900 + 3 * 110); if (id !== run) return;
      flow.classList.add('wired'); await wait(500); if (id !== run) return;
      place(0, 0); flow.classList.add('live'); lit(0);
      for (var k = 0; k < nodes.length - 1; k++) {
        await wait(STAY); if (id !== run) return;
        brands[i].style.setProperty('--f', (k + .5) / nodes.length);
        if (!(await travel(k, id))) return;
        lit(k + 1);
      }
      brands[i].style.setProperty('--f', 1);
      await wait(STAY); if (id !== run) return;
      flow.classList.remove('live'); lit(nodes.length);
      if (!auto) return;
      await wait(REST); if (id !== run || !auto) return;
      show((i + 1) % P.length);
    }
    brands.forEach(function (t, k) { t.addEventListener('click', function () { auto = false; if (k !== cur) show(k); }); });

    var rz = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rz); rz = setTimeout(function () {
        if (mode !== MACH) return; stackAt(); var o = flow.classList.contains('wired'); drawWires(); if (o) flow.classList.add('wired');
      }, 150);
    });

    if (reduce) mx.classList.add('still');
    setMode(0, true);
    if (!reduce && 'IntersectionObserver' in window) {                  // the first card deals in when the section arrives
      mx.classList.add('waiting');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { mx.classList.remove('waiting'); io.disconnect(); } });
      }, { threshold: .25 });
      io.observe(mx);
    }
  };
})();
