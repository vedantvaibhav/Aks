/* The machinery behind the magic. Registers itself on window.AKS.sections; js/app.js calls it with its slot and helpers.

   Four steps, in the order the work happens (Discover, Design, Build, Deliver), joined by one thread that draws across
   them when the section comes into view. Over the steps, three labels say which kind of work each one is. Under them,
   four projects where the steps can be seen, each opening its case study.

   Everything here comes from content.js (machinery) and media.js (machinery). Nothing is invented. */
(function () {
  var AKS = window.AKS = window.AKS || { sections: {} };

  AKS.sections.machinery = function (root, api) {
    var C = (api.C || {}).machinery, M = (api.M || {}).machinery || {}, esc = api.esc, ROOT = api.ROOT || '';
    if (!C || !C.steps || !C.steps.length) return;
    var areas = C.areas || [];
    function two(n) { return (n < 9 ? '0' : '') + (n + 1); }

    var h = '<div class="mx">';
    h += '<div class="mx-areas" aria-hidden="true">' + areas.map(function (a) {
      return '<span style="grid-column:span ' + (a.span || 1) + '">' + esc(a.name) + '</span>';
    }).join('') + '</div>';
    h += '<ol class="mx-steps">' + C.steps.map(function (s, i) {
      var a = areas[s.area] ? areas[s.area].name : '';
      return '<li style="--i:' + i + '"><i class="mx-dot" aria-hidden="true"></i>' +
        '<p class="mx-area">' + esc(a) + '</p>' +
        '<h3><span>' + two(i) + '</span>' + esc(s.name) + '</h3>' +
        '<p class="mx-line">' + esc(s.line) + '</p>' +
        '<p class="mx-use">' + esc(s.use) + '</p></li>';
    }).join('') + '</ol>';

    var P = C.projects || [];
    if (P.length) {
      h += '<h3 class="mx-proof-t">' + esc(C.proofTitle || '') + '</h3><div class="mx-proof">' + P.map(function (p) {
        var fig = M[p.id]
          ? '<img src="' + ROOT + M[p.id] + '" alt="" loading="lazy" decoding="async">'
          : '<div class="mx-plan"><div class="sq">' + new Array(9).join('<i></i>') + '</div><div class="wd">' + new Array(8).join('<i></i>') + '</div>' +
            (p.plan ? '<span class="mx-plan-cap">' + esc(p.plan) + '</span>' : '') + '</div>';
        return '<a class="mx-card" href="' + ROOT + p.link + '"><figure>' + fig + '</figure>' +
          '<b>' + esc(p.brand) + '</b><p>' + esc(p.made) + '</p><small>' + esc(p.credit) + '</small>' +
          '<span class="mx-open">' + esc(C.open || 'Read the case study') + ' &rarr;</span></a>';
      }).join('') + '</div>';
    }
    h += '</div>';
    root.innerHTML = h;

    var mx = root.firstChild;
    if (api.reduce || !('IntersectionObserver' in window)) { mx.classList.add('in', 'still'); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { mx.classList.add('in'); io.disconnect(); } });
    }, { threshold: .25 });
    io.observe(mx);
  };
})();
