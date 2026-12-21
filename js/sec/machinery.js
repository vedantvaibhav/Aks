/* The machinery behind the magic. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   One tab per brand. Its four pictures start as a tilted stack of cards and deal out into a node workflow, Discover,
   Design, Build and Deliver, joined by wires. A signal runs along the wires and lights each step as it arrives; when
   it reaches Deliver, the next brand's stack deals out (until a tab is pressed, then it stays). Under the workflow,
   three kinds of work, each with the brands it covers as pills that open their case studies.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  var TRAVEL = 750, STAY = 900, REST = 1600;            // ms: the signal along one wire, its stop at a step, the pause before the next brand

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.projects || !C.projects.length) return;
    var P = C.projects, ST = C.steps || [], reduce = !!api.reduce;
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

    var h = '<div class="mx">';
    h += '<div class="mx-tabs" role="tablist" aria-label="Brands">' + P.map(function (p, i) {
      return '<button type="button" class="mx-tab" role="tab" aria-selected="false" data-i="' + i + '" style="--t:' + p.thread + '">' +
        '<i class="dot"></i>' + esc(p.brand) + '<i class="fill"></i></button>';
    }).join('') + '</div>';
    h += '<div class="mx-flow stacked"><svg class="mx-wires" aria-hidden="true"></svg><div class="mx-nodes">' + ST.map(function (name, k) {
      return '<article class="mx-node" style="--i:' + k + '"><header><span class="n">' + two(k) + '</span><b>' + esc(name) + '</b>' +
        '<i class="port in"></i><i class="port out"></i></header><figure></figure><p class="say"></p><p class="how"></p></article>';
    }).join('') + '</div></div>';
    h += '<p class="mx-credit"><span></span> <a class="mx-open"></a></p>';
    if (C.kinds && C.kinds.length) {
      h += '<div class="mx-kinds">' + C.kinds.map(function (k) {
        return '<div class="mx-kind"><h3>' + esc(k.title) + '</h3><p>' + esc(k.line) + '</p><div class="mx-pills">' + k.brands.map(function (b) {
          return '<a class="mx-pill" href="' + ROOT + 'case-studies/' + b[1] + '.html">' + esc(b[0]) + '</a>';
        }).join('') + '</div></div>';
      }).join('') + '</div>';
    }
    h += '</div>';
    root.innerHTML = h;

    var mx = root.firstChild, flow = mx.querySelector('.mx-flow'), svg = flow.querySelector('.mx-wires');
    var tabs = [].slice.call(mx.querySelectorAll('.mx-tab')), nodes = [].slice.call(flow.querySelectorAll('.mx-node'));
    var credit = mx.querySelector('.mx-credit span'), open = mx.querySelector('.mx-open');
    var cur = -1, run = 0, auto = !reduce, seen = false, wires = [], sig = null;

    function fill(i) {
      var p = P[i], pics = M[p.id] || [];
      mx.style.setProperty('--t', p.thread);
      nodes.forEach(function (n, k) {
        var s = (p.steps || [])[k] || {};
        n.querySelector('figure').innerHTML = pics[k]
          ? '<img src="' + ROOT + pics[k] + '" alt="" decoding="async">'
          : drawing(k);
        n.querySelector('.say').textContent = s.say || '';
        n.querySelector('.how').textContent = s.how || '';
      });
      credit.textContent = p.credit || '';
      open.href = ROOT + p.link; open.innerHTML = esc(C.open || 'Read the case study') + ' &rarr;';
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.classList.toggle('on', k === i); t.style.setProperty('--f', 0); });
      var bar = tabs[i].parentNode;                                   // on a phone the tabs scroll sideways: keep this one in view
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: Math.max(0, tabs[i].offsetLeft - 20), behavior: reduce ? 'auto' : 'smooth' });
    }

    // where each card sits when they are a stack: all over the first card's place, each one a little higher
    function stackAt() {
      var row = nodes[0].offsetTop === nodes[nodes.length - 1].offsetTop;
      var cx = flow.offsetWidth / 2, top0 = nodes[0].offsetTop;
      nodes.forEach(function (n, k) {
        var sx = row ? cx - (n.offsetLeft + n.offsetWidth / 2) : 0;
        var sy = (row ? 0 : top0 - n.offsetTop) - k * 22;
        n.style.setProperty('--sx', sx + 'px'); n.style.setProperty('--sy', sy + 'px');
      });
    }

    // wires from each step's out port to the next step's in port, measured from the layout (not mid-animation boxes)
    function drawWires() {
      var row = nodes[0].offsetTop === nodes[nodes.length - 1].offsetTop, out = '';
      svg.setAttribute('viewBox', '0 0 ' + flow.offsetWidth + ' ' + flow.offsetHeight);
      for (var k = 0; k < nodes.length - 1; k++) {
        var a = nodes[k], b = nodes[k + 1], d;
        if (row) {
          var y = a.offsetTop + 22, x1 = a.offsetLeft + a.offsetWidth, x2 = b.offsetLeft;
          d = 'M' + x1 + ' ' + y + ' C' + (x1 + 22) + ' ' + y + ' ' + (x2 - 22) + ' ' + y + ' ' + x2 + ' ' + y;
        } else {
          var x = a.offsetLeft + a.offsetWidth / 2, y1 = a.offsetTop + a.offsetHeight, y2 = b.offsetTop;
          d = 'M' + x + ' ' + y1 + ' L' + x + ' ' + y2;
        }
        out += '<path class="w" d="' + d + '"/><path class="wf" pathLength="1" d="' + d + '"/>';
      }
      svg.innerHTML = out + '<g class="mx-sig"><circle class="halo" r="11"/><circle r="5"/></g>';
      wires = [].slice.call(svg.querySelectorAll('.wf')); sig = svg.querySelector('.mx-sig');
    }

    function lit(k) { nodes.forEach(function (n, j) { n.classList.toggle('lit', j === k); n.classList.toggle('done', j < k); }); }
    function place(k, t) {
      var w = wires[k]; if (!w) return;
      var L = w.getTotalLength(), pt = w.getPointAtLength(L * t);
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
      if (!reduce && !first) { flow.classList.add('stacked'); await wait(460); if (id !== run) return; }
      cur = i; fill(i); stackAt(); drawWires();
      if (reduce) { flow.classList.remove('stacked'); flow.classList.add('wired'); lit(-1); return; }
      await frame(); if (id !== run) return;
      flow.classList.remove('stacked');
      await wait(900 + 3 * 110); if (id !== run) return;
      flow.classList.add('wired'); await wait(500); if (id !== run) return;
      place(0, 0); flow.classList.add('live'); lit(0);
      var tab = tabs[i];
      for (var k = 0; k < nodes.length - 1; k++) {
        await wait(STAY); if (id !== run) return;
        tab.style.setProperty('--f', (k + .5) / nodes.length);
        if (!(await travel(k, id))) return;
        lit(k + 1);
      }
      tab.style.setProperty('--f', 1);
      await wait(STAY); if (id !== run) return;
      flow.classList.remove('live'); lit(nodes.length);
      if (!auto) return;
      await wait(REST); if (id !== run || !auto) return;
      show((i + 1) % P.length);
    }

    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { auto = false; if (k !== cur) show(k); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); var n = (k + d + tabs.length) % tabs.length; tabs[n].focus(); tabs[n].click();
      });
    });

    var rz = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rz); rz = setTimeout(function () { if (cur < 0) return; stackAt(); var o = flow.classList.contains('wired'); drawWires(); if (o) flow.classList.add('wired'); }, 150);
    });

    if (reduce) { mx.classList.add('still'); show(0, true); return; }
    fill(0); cur = 0; stackAt();
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !seen) { seen = true; stackAt(); requestAnimationFrame(function () { show(0, true); }); }
        if (!e.isIntersecting && seen && auto) { auto = false; }                  // stop moving on once it has left the screen
      });
    }, { threshold: .3 }) : null;
    if (io) io.observe(flow); else show(0, true);
  };
})();
