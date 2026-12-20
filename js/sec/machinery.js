/* The machinery behind the magic. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   A loom. The six stages every project goes through are the warp: six threads hung from the top, the third one gold
   because that is where people decide. A project is the weft: its thread is carried across by a shuttle, over one
   warp thread and under the next, and as it passes each stage the stage says what happened there and one more strip
   of what the project made is woven into the cloth below. Some projects go back a step (a revision, a repair, a
   retry): the shuttle goes back with them. When a project is finished its thread is beaten down into the cloth, and
   the next one starts on the same warp. Four projects, one loom: the system is the part that repeats.

   Turn it over and you see the back of the tapestry, where the knots are: the same six stages as a node graph, with
   the tools each case study names, the step it goes back to, and who built it.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };
  var N = 6;                       // stages
  var MOVE = 760, HOLD = 1700, LOOP = 1300, END = 3200;      // ms: shuttle travel, a stop at each stage, a loop, the finished cloth
  var STRIPS = 10;                 // the strips each picture is woven from

  AKS.sections.machinery = function (root, api) {
    var d = document, C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.projects || !C.projects.length) return;
    var reduce = !!api.reduce;
    var P = C.projects, S = C.stages;
    function x(k) { return (k + .5) / N * 100; }                          // a warp thread's place across the loom, in %
    function wy(k) { return k % 2 ? 57 : 43; }                            // where the weft crosses it (weave band units, 0..100)
    function two(n) { return (n < 9 ? '0' : '') + (n + 1); }
    function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function dark(h) { var n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) < 60; }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

    /* ---------- build ---------- */
    var spool = function (c) {
      return '<svg viewBox="0 0 22 22" aria-hidden="true"><rect x="3" y="2" width="16" height="3" rx="1.5" fill="#cbb48e"/><rect x="3" y="17" width="16" height="3" rx="1.5" fill="#cbb48e"/>' +
        '<rect x="5" y="5" width="12" height="12" fill="' + c + '"/><path d="M5 8h12M5 11h12M5 14h12" stroke="rgba(255,255,255,.28)" stroke-width=".8"/></svg>';
    };
    var heads = S.map(function (s, k) {
      return '<li><button type="button" class="mh' + (s.human ? ' human' : '') + '" data-k="' + k + '" aria-label="Stage ' + (k + 1) + ', ' + esc(s.name) + '"><span>' + two(k) + '</span><em class="mh-n">' + esc(s.name) + '</em></button></li>';
    }).join('');
    var warps = S.map(function (s, k) { return '<i class="mw' + (s.human ? ' human' : '') + '" style="left:' + x(k) + '%"></i>'; }).join('');
    var nodes = S.map(function (s, k) {
      return '<div class="mn' + (s.human ? ' human' : '') + '" data-k="' + k + '"><i class="port in"></i><i class="port out"></i>' +
        '<p class="mn-k"><span>' + two(k) + '</span>' + esc(s.name) + (s.human ? '<em>Human in the loop</em>' : '') + '</p><div class="mn-body"></div></div>';
    }).join('');

    root.innerHTML =
      '<div class="mach">' +
        '<div class="mach-bar">' +
          '<div class="mach-spools" role="tablist" aria-label="Projects">' + P.map(function (p, i) {
            return '<button type="button" role="tab" class="spool" data-i="' + i + '" style="--t:' + p.thread + '" aria-selected="false">' + spool(p.thread) + '<span>' + esc(p.brand) + '</span><b class="spool-fill"></b></button>';
          }).join('') + '</div>' +
          '<div class="mach-turn" role="group" aria-label="Which side of the loom">' +
            '<button type="button" data-side="front" aria-pressed="true">' + esc(C.front) + '</button>' +
            '<button type="button" data-side="back" aria-pressed="false"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8a5.5 5.5 0 0 1 9.6-3.6M13.5 8a5.5 5.5 0 0 1-9.6 3.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12.6 1.8v2.9H9.7M3.4 14.2v-2.9h2.9" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + esc(C.back) + '</button>' +
            '<i class="mach-turn-pill" aria-hidden="true"></i>' +
          '</div>' +
        '</div>' +
        '<div class="mach-stage">' +
          '<div class="mach-card">' +
            // the front: the story
            '<div class="mach-face mach-front">' +
              '<div class="mach-idea"><span>The idea</span><p data-idea></p></div>' +
              '<ol class="mach-heads">' + heads + '</ol>' +
              '<div class="mach-loom">' +
                '<div class="mach-warps" aria-hidden="true">' + warps + '</div>' +
                '<div class="mach-weave" aria-hidden="true">' +
                  '<svg class="mach-weft" viewBox="0 0 600 100" preserveAspectRatio="none"></svg>' +
                  '<p class="mach-loop-say"></p>' +
                  '<i class="shuttle"><b></b></i>' +
                '</div>' +
                '<div class="mach-fell" aria-hidden="true"><svg viewBox="0 0 600 58" preserveAspectRatio="none"></svg></div>' +
                '<div class="mach-cloth"></div>' +
              '</div>' +
              '<div class="mach-cap" data-cap><p class="mc-k"></p><p class="mc-say"></p></div>' +
            '</div>' +
            // the back: the machinery
            '<div class="mach-face mach-back" aria-hidden="true">' +
              '<div class="mb-top"><p class="mb-title"><span data-brand></span> · the back of the loom</p><p class="mb-idea" data-idea></p></div>' +
              '<div class="mb-graph"><svg class="mb-wires" preserveAspectRatio="none"></svg><i class="packet"></i>' + nodes + '</div>' +
              '<p class="mb-key"><span><i class="k-solid"></i>' + esc(C.keySolid || '') + '</span><span><i class="k-dash"></i>' + esc(C.keyDash || '') + '</span><span><i class="k-gold"></i>' + esc(C.keyGold || '') + '</span></p>' +
              '<div class="mb-foot"><p data-credit></p><a class="mb-open" data-open></a></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        // the four spools of thread that feed the loom
        '<div class="mach-caps">' +
          '<p class="mach-caps-title">' + esc(C.capsTitle || '') + '</p>' +
          '<svg class="mach-braid" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"></svg>' +
          '<ul>' + (C.caps || []).map(function (c, i) {
            return '<li class="cap" tabindex="0" data-c="' + i + '"><span class="cap-n">' + esc(c.n) + '</span><h3>' + esc(c.title) + '</h3><p class="cap-tags">' + esc(c.tags) + '</p><p class="cap-line">' + esc(c.line) + '</p></li>';
          }).join('') + '</ul>' +
        '</div>' +
      '</div>';

    var $ = function (s, el) { return (el || root).querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || root).querySelectorAll(s)); };
    var mach = $('.mach'), card = $('.mach-card'), front = $('.mach-front'), back = $('.mach-back');
    var weft = $('.mach-weft'), shuttle = $('.shuttle'), weave = $('.mach-weave'), loopSay = $('.mach-loop-say');
    var cloth = $('.mach-cloth'), fell = $('.mach-fell svg'), cap = $('[data-cap]'), capK = $('.mc-k'), capSay = $('.mc-say');
    var graph = $('.mb-graph'), wires = $('.mb-wires'), packet = $('.packet');
    var spools = $$('.spool'), headBtns = $$('.mh'), warpEls = $$('.mw'), nodeEls = $$('.mn');
    var NS = 'http://www.w3.org/2000/svg';

    /* the braid over the four spools: four threads crossing over one another, in the four spools' inks */
    (function braid() {
      var inks = ['#161615', '#c99a1b', '#6d7f97', '#b0785a'], out = '';
      inks.forEach(function (c, i) {
        var pts = [];
        for (var X = 0; X <= 1200; X += 20) pts.push(X + ' ' + (30 + 18 * Math.sin((X / 1200) * Math.PI * 4 + i * Math.PI / 2)).toFixed(1));
        out += '<path d="M' + pts.join(' L') + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke" pathLength="1" style="--d:' + (i * .18) + 's"/>';
      });
      $('.mach-braid').innerHTML = out;
    })();

    /* ---------- the weft: one piece of thread for each move, drawn as the shuttle travels ---------- */
    function seg(a, b) {                          // from warp a to warp b (a = -1: from the left edge)
      var x0 = a < 0 ? -12 : a * 100 + 50, x1 = b * 100 + 50, pts = [];
      for (var X = x0; X <= x1 + .1; X += 4) pts.push(X.toFixed(1) + ' ' + (50 - 7 * Math.cos(Math.PI * (X - 50) / 100)).toFixed(2));
      return 'M' + pts.join(' L');
    }
    function path(dAttr, cls) {
      // no non-scaling-stroke here: Chrome measures dashes on screen then, and pathLength stops meaning the whole thread
      var p = d.createElementNS(NS, 'path'); p.setAttribute('d', dAttr); p.setAttribute('pathLength', '1'); p.setAttribute('class', cls || 'wf');
      p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; weft.insertBefore(p, ups); return p;
    }
    function under(k) {                           // a warp thread passing in front of the weft: the weft goes under it here
      var l = d.createElementNS(NS, 'path'); l.setAttribute('d', 'M' + (k * 100 + 50) + ' ' + (wy(k) - 13) + ' V' + (wy(k) + 13));
      l.setAttribute('vector-effect', 'non-scaling-stroke'); l.setAttribute('class', 'wu' + (S[k].human ? ' human' : '')); ups.appendChild(l);
    }
    function loopPath(a, b) {                     // a return, drawn under the weft: from stage a back to stage b
      var xa = a * 100 + 50, xb = b * 100 + 50, m = (xa + xb) / 2;
      return 'M' + xa + ' ' + wy(a) + ' C' + xa + ' 112 ' + xb + ' 112 ' + xb + ' ' + wy(b);
    }
    function bez(t, a, b) {                       // a point on loopPath(a, b) at t, in weave units
      var xa = a * 100 + 50, xb = b * 100 + 50, ya = wy(a), yb = wy(b), u = 1 - t;
      return [u * u * u * xa + 3 * u * u * t * xa + 3 * u * t * t * xb + t * t * t * xb, u * u * u * ya + 3 * u * u * t * 112 + 3 * u * t * t * 112 + t * t * t * yb];
    }

    /* ---------- the cloth: what the project made, woven a picture at a time ---------- */
    function buildCloth(p) {
      var pics = M[p.id] || [];
      cloth.innerHTML = S.map(function (s, k) {
        var inner;
        if (p.modules) {
          // Amazon Basics: the module plan of one product set (eight 1:1 listing images, seven 21:9 A+ banners), drawn
          var plan = [['sq', 'sq'], ['sq', 'sq', 'sq'], ['sq', 'sq', 'sq'], ['wd', 'wd', 'wd'], ['wd', 'wd'], ['wd', 'wd']][k], li = 0, ai = 0;
          for (var q = 0; q < k; q++) [['sq', 'sq'], ['sq', 'sq', 'sq'], ['sq', 'sq', 'sq'], ['wd', 'wd', 'wd'], ['wd', 'wd'], ['wd', 'wd']][q].forEach(function (t) { if (t === 'sq') li++; else ai++; });
          inner = '<div class="mod-set">' + plan.map(function (t) {
            var lab = t === 'sq' ? 'Listing ' + two(li++) : 'A+ ' + two(ai++);
            return '<span class="mod ' + t + '"><i></i><b>' + lab + '</b></span>';
          }).join('') + '</div>';
        } else {
          var src = pics[k] ? ROOT + pics[k] : '';
          inner = '<div class="strips">' + (src ? Array.apply(null, Array(STRIPS)).map(function (_, j) {
            return '<i style="--j:' + j + '"><img src="' + src + '" alt="" loading="lazy" decoding="async" style="top:' + (-j * 100) + '%"></i>';
          }).join('') : '') + '</div>';
        }
        return '<div class="cell' + (p.modules ? ' plan' : '') + '" data-k="' + k + '"><div class="cell-in">' + inner + '</div></div>';
      }).join('') + (p.modules ? '<p class="cloth-note">The module plan of one product set, drawn. Not product imagery.</p>' : '');
    }

    /* ---------- the back: the node graph ---------- */
    function buildBack(p) {
      $$('[data-brand]').forEach(function (el) { el.textContent = p.brand; });
      $$('[data-idea]').forEach(function (el) { el.textContent = p.idea; });
      $('[data-credit]').textContent = p.credit || '';
      var open = $('[data-open]'); open.href = ROOT + p.link; open.innerHTML = esc(C.open || 'Read the case study') + ' &rarr;';
      nodeEls.forEach(function (n, k) {
        var st = p.steps[k] || {};
        $('.mn-body', n).innerHTML = '<p class="mn-say">' + esc(st.say || '') + '</p>' +
          ((st.how || []).length ? '<ul class="mn-how">' + st.how.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' : '') +
          (st.note ? '<p class="mn-note">' + esc(st.note) + '</p>' : '');
      });
      back.style.setProperty('--tb', dark(p.thread) ? '#ece9e1' : p.thread);
      requestAnimationFrame(drawWires);
    }
    function drawWires() {
      var p = P[cur]; if (!p) return;
      // layout boxes, not getBoundingClientRect: the card may be half way through turning over, and that would skew them
      var g = { width: graph.offsetWidth, height: graph.offsetHeight }; if (!g.width) return;
      wires.setAttribute('viewBox', '0 0 ' + g.width + ' ' + g.height);
      // the back of a tapestry: every thread hangs below the stage it leaves and comes up into the next one
      var pts = nodeEls.map(function (n) { var L = n.offsetLeft, W = n.offsetWidth; return { l: L, r: L + W, b: n.offsetTop + n.offsetHeight, i: L + W * .3, o: L + W * .7 }; });
      var out = '';
      for (var k = 0; k < N - 1; k++) {
        var a = pts[k], b = pts[k + 1], low = Math.max(a.b, b.b) + 30;
        out += '<path class="wire" data-k="' + (k + 1) + '" d="M' + a.o + ' ' + a.b + ' C' + a.o + ' ' + low + ' ' + b.i + ' ' + low + ' ' + b.i + ' ' + b.b + '"/>';
      }
      if (p.loop) {
        var f = pts[p.loop.from], t = pts[p.loop.to], deep = 0;
        for (var j = Math.min(p.loop.from, p.loop.to); j <= Math.max(p.loop.from, p.loop.to); j++) deep = Math.max(deep, pts[j].b);
        deep += 92;
        out += '<path class="wire back-wire" d="M' + f.i + ' ' + f.b + ' C' + f.i + ' ' + deep + ' ' + t.o + ' ' + deep + ' ' + t.o + ' ' + t.b + '"/>' +
          '<text class="wire-say" x="' + ((f.i + t.o) / 2) + '" y="' + (deep - 8) + '" text-anchor="middle">' + esc(p.loop.label) + '</text>';
      }
      wires.innerHTML = out;
      if (lastX != null) packetAt(lastX, lastLoop);
    }
    var lastX = null, lastLoop = null;
    function packetAt(X, loopT) {                 // the packet on the back rides the wire the shuttle is on at the front
      lastX = X; lastLoop = loopT;
      if (!mach.classList.contains('turned')) return;
      var el, len, pt;
      if (loopT != null) el = $('.back-wire', wires);
      else {
        var s = (X - 50) / 100;
        if (s <= 0 || s >= N - 1) { var n = nodeEls[s <= 0 ? 0 : N - 1];
          packet.style.left = (n.offsetLeft + n.offsetWidth * (s <= 0 ? .3 : .7)) + 'px'; packet.style.top = (n.offsetTop + n.offsetHeight) + 'px'; return; }
        el = $('.wire[data-k="' + (Math.floor(s) + 1) + '"]', wires); loopT = s - Math.floor(s);
      }
      if (!el) return;
      len = el.getTotalLength(); pt = el.getPointAtLength(len * loopT);
      packet.style.left = pt.x + 'px'; packet.style.top = pt.y + 'px';
    }

    /* ---------- one project, start to finish ---------- */
    var cur = -1, run = 0, at = -1, auto = true, seen = false, visible = false, wovenRows = {};
    function setCap(k, p) {
      if (k < 0) { capK.innerHTML = ''; capSay.textContent = ''; return; }
      if (k >= N) {
        capK.innerHTML = '<span>' + esc(p.brand) + '</span>What it made';
        capSay.innerHTML = esc(p.made) + ' <a class="mc-open" href="' + ROOT + p.link + '">' + esc(C.open || 'Read the case study') + ' &rarr;</a>';
      } else {
        capK.innerHTML = '<span>' + two(k) + '</span>' + esc(S[k].name);
        capSay.textContent = (p.steps[k] || {}).say || '';
      }
      cap.classList.remove('in'); void cap.offsetWidth; cap.classList.add('in');
    }
    function mark(k) {                            // stage k is where the thread is now
      at = k;
      headBtns.forEach(function (b, i) { b.classList.toggle('on', i === k); b.classList.toggle('done', i < k || k >= N); });
      nodeEls.forEach(function (n, i) { n.classList.toggle('on', i === k); n.classList.toggle('done', i < k || k >= N); });
      $$('.wire', wires).forEach(function (w) { w.classList.toggle('done', +w.getAttribute('data-k') <= k); });
    }
    function pluck(k) { var w = warpEls[k]; if (!w) return; w.classList.remove('pluck'); void w.offsetWidth; w.classList.add('pluck'); }
    function reveal(k) { var c = cloth.children[k]; if (c) c.classList.add('woven'); }
    function placeShuttle(X, Y, dir) {           // X, Y in weave units
      shuttle.style.left = (X / 6) + '%'; shuttle.style.top = Y + '%';
      if (dir) shuttle.classList.toggle('rev', dir < 0);
    }
    function tween(ms, fn, tok) {
      return new Promise(function (res) {
        var t0 = performance.now();
        (function f(now) {
          if (tok !== run) return res(false);
          var t = Math.min(1, (now - t0) / ms); fn(ease(t), t);
          if (t < 1) requestAnimationFrame(f); else res(true);
        })(t0);
      });
    }
    function travel(a, b, tok) {                  // the shuttle from warp a to warp b, laying its thread
      var p = path(seg(a, b)), x0 = a < 0 ? -12 : a * 100 + 50, x1 = b * 100 + 50;
      return tween(MOVE, function (e) {
        p.style.strokeDashoffset = String(1 - e);
        var X = x0 + (x1 - x0) * e; placeShuttle(X, 50 - 7 * Math.cos(Math.PI * (X - 50) / 100), 1); packetAt(X);
      }, tok);
    }
    function goBack(lp, tok) {                    // a revision, a repair or a retry: back a stage along the loop, then on again
      var lpPath = path(loopPath(lp.from, lp.to), 'wf loop');
      loopSay.textContent = lp.label; loopSay.style.left = x((lp.from + lp.to) / 2) + '%'; loopSay.classList.add('on');
      return tween(LOOP, function (e) {
        lpPath.style.strokeDashoffset = String(1 - e);
        var q = bez(e, lp.from, lp.to); placeShuttle(q[0], q[1], -1); packetAt(q[0], e);
      }, tok).then(function (ok) {
        if (!ok) return false;
        pluck(lp.to); mark(lp.to); setCap(lp.to, P[cur]);
        capSay.textContent = lp.label + '. ' + ((P[cur].steps[lp.to] || {}).say || '');
        return wait(1100).then(function () { return tok === run; });
      });
    }
    var ups;
    function clearWeft() { weft.innerHTML = '<g class="ups"></g>'; ups = weft.firstChild; loopSay.classList.remove('on'); for (var k = 0; k < N; k++) if (k % 2) under(k); }
    function beat(p) {                            // the finished pass is beaten down into the cloth
      if (wovenRows[p.id]) return;
      var row = Object.keys(wovenRows).length; wovenRows[p.id] = 1;
      var l = d.createElementNS(NS, 'path'), y = 30 + row * 7, pts = [];
      for (var X = 0; X <= 600; X += 6) pts.push(X + ' ' + (y + 2.2 * Math.cos(Math.PI * (X - 50) / 50 + row * Math.PI)).toFixed(2));
      l.setAttribute('d', 'M' + pts.join(' L')); l.setAttribute('pathLength', '1');
      l.style.stroke = p.thread; fell.appendChild(l);
    }
    function settle(p) {                          // everything at once (reduced motion, or a jump)
      clearWeft(); path(seg(-1, N - 1)).style.strokeDashoffset = '0';
      if (p.loop) path(loopPath(p.loop.from, p.loop.to), 'wf loop').style.strokeDashoffset = '0';
      loopSay.textContent = p.loop ? p.loop.label : ''; loopSay.style.left = p.loop ? x((p.loop.from + p.loop.to) / 2) + '%' : '';
      if (p.loop) loopSay.classList.add('on');
      placeShuttle(N * 100 - 4, 50, 1); packetAt(N * 100 - 4);
      $$('.cell', cloth).forEach(function (c) { c.classList.add('woven', 'now'); });
    }

    function start(i, opts) {
      opts = opts || {};
      var tok = ++run, p = P[i]; cur = i;
      mach.style.setProperty('--t', p.thread);
      spools.forEach(function (s, j) { s.setAttribute('aria-selected', String(j === i)); s.classList.toggle('on', j === i); s.style.setProperty('--f', j === i ? 0 : (wovenRows[P[j].id] ? 1 : 0)); });
      buildCloth(p); buildBack(p);
      $$('[data-idea]').forEach(function (el) { el.textContent = p.idea; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); });
      clearWeft(); mark(-1); setCap(-1, p); placeShuttle(-40, 50, 1); packetAt(-40);
      if (reduce || opts.settle) { settle(p); mark(N); setCap(opts.k != null ? opts.k : N, p); if (opts.k != null) mark(opts.k); beat(p); spools[i].style.setProperty('--f', 1); return; }
      var k = -1;
      (function step() {
        if (tok !== run) return;
        if (k >= N - 1) {                       // finished: the cloth is whole, the row is beaten down, the next project
          mark(N); setCap(N, p); beat(p); spools[i].style.setProperty('--f', 1);
          placeShuttle(N * 100 - 4, 50, 1); packetAt(N * 100 - 4);
          wait(END).then(function () { if (tok === run && auto && visible) start((i + 1) % P.length); });
          return;
        }
        travel(k, k + 1, tok).then(function (ok) {
          if (!ok) return; k++;
          pluck(k); reveal(k); mark(k); setCap(k, p); spools[i].style.setProperty('--f', (k + 1) / N);
          return wait(HOLD).then(function () {
            if (tok !== run) return;
            if (p.loop && p.loop.from === k && !p._looped) { p._looped = true; return goBack(p.loop, tok).then(function (ok2) { if (ok2) { k = p.loop.to; return travel(p.loop.to, p.loop.from, tok).then(function (ok3) { if (ok3) { k = p.loop.from; pluck(k); mark(k); setCap(k, p); return wait(700).then(step); } }); } }); }
            step();
          });
        });
      })();
    }

    /* ---------- the controls ---------- */
    spools.forEach(function (s, i) { s.addEventListener('click', function () { auto = false; P.forEach(function (q) { q._looped = false; }); start(i); }); });
    headBtns.forEach(function (b, k) {
      b.addEventListener('click', function () {       // jump to a stage: the thread is already through to it
        auto = false; var p = P[cur]; run++;
        settle(p); $$('.cell', cloth).forEach(function (c, j) { c.classList.toggle('woven', j <= k); });
        placeShuttle(k * 100 + 50, wy(k), 1); packetAt(k * 100 + 50); mark(k); setCap(k, p); pluck(k);
      });
    });
    var turn = $('.mach-turn');
    $$('button', turn).forEach(function (b) {
      b.addEventListener('click', function () {
        var toBack = b.getAttribute('data-side') === 'back';
        mach.classList.toggle('turned', toBack);
        $$('button', turn).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        front.setAttribute('aria-hidden', String(toBack)); back.setAttribute('aria-hidden', String(!toBack));
        if ('inert' in front) { front.inert = toBack; back.inert = !toBack; }
        if (toBack) requestAnimationFrame(function () { drawWires(); packetAt(lastX == null ? 50 : lastX, lastLoop); });
      });
    });
    if ('inert' in back) back.inert = true;
    // a spool lights the warp threads it feeds
    $$('.cap').forEach(function (el) {
      var st = (C.caps[+el.getAttribute('data-c')] || {}).stages || [];
      function on(v) { mach.classList.toggle('feeding', v); warpEls.forEach(function (w, k) { w.classList.toggle('fed', v && st.indexOf(k) > -1); }); headBtns.forEach(function (h, k) { h.classList.toggle('fed', v && st.indexOf(k) > -1); }); }
      el.addEventListener('mouseenter', function () { on(true); }); el.addEventListener('mouseleave', function () { on(false); });
      el.addEventListener('focus', function () { on(true); }); el.addEventListener('blur', function () { on(false); });
    });
    addEventListener('resize', function () { if (mach.classList.contains('turned')) drawWires(); }, { passive: true });

    /* ---------- it weaves while it is on screen ---------- */
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        visible = e.isIntersecting;
        mach.classList.toggle('live', visible);
        if (visible && !seen) { seen = true; mach.classList.add('seen'); start(0); }
        else if (visible && seen && auto && at >= N) start((cur + 1) % P.length);
      });
    }, { threshold: .3 }) : null;
    if (io) io.observe($('.mach-stage')); else { seen = true; start(0, { settle: true }); }
    if (reduce) { mach.classList.add('still'); }
  };
})();
