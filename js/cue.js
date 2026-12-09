/* Cue: the chrome guide. WebGL liquid chrome + SVG face and outfits + seat-following.
   window.Cue exposes: init(), set({x,y,r,morph,melt}), fx(), gaze(), hop(), mode('intro'|'seats'), look(name), faceAlpha(a), setLine(), sayLine(), state */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var root, canvas, gl, prog, uni = {}, face, hit;
  var st = { x: innerWidth / 2, y: innerHeight / 2, r: 36, morph: 1, melt: 0, vx: 0, vy: 0 };
  var tg = { x: st.x, y: st.y, r: 36, morph: 1 };
  var mode = 'seats', active = null, seats = [], lookMouse = [0, 0], mouse = [innerWidth / 2, innerHeight / 2];
  var t0 = performance.now(), cssSize = 0, faceAlpha = 1, fx = { a: 1, s: 1, b: 0 }, gaze = null, hopAt = -1e9;
  var curKey, trav = null, prevX = st.x, prevY = st.y, wearFace, wearBody, wearAt = '', spin = null, outfit = 'none';
  var ride = false, riding = false, lastKey, lastDocY = 0, lastScroll = 0, flow = 0, flowSpeed = 0, lastNow = 0, lastR = 0;
  function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function outExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTime,uMorph,uR,uMelt;uniform vec2 uLook;',
    'float sdRBox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}',
    'float shape(vec2 p){p+=uMelt*vec2(.16*sin(p.y*2.6+uTime*2.1)+.07*sin(p.y*5.+uTime*3.),.2*cos(p.x*2.2-uTime*1.7)-.12*p.x*p.x);return sdRBox(p,vec2(1.),mix(.18,1.,uMorph));}',
    'float hgt(vec2 p){float d=-shape(p);float e=clamp(d/mix(.2,.62,uMorph),0.,1.);return sqrt(1.-(1.-e)*(1.-e));}',
    'vec3 env(vec3 r,float t){',
    '  float y=r.y,x=r.x;',
    '  vec3 c=mix(vec3(.16,.16,.18),vec3(.99),smoothstep(-1.05,.5,y+.15*sin(x*2.+t*.4)));',
    '  float b=sin(y*6.5+x*2.2+t*.55+sin(x*3.+t*.3)*1.6);',
    '  c*=.84+.16*b;',
    '  c+=1.3*exp(-pow((x-.32)*2.6,2.)-pow((y-.5)*4.5,2.));',
    '  c+=.5*exp(-pow((x+.55)*4.,2.)-pow((y+.35)*6.,2.));',
    '  c*=1.-.45*exp(-pow((y+.08)*8.,2.));',
    '  return c;}',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-uRes*.5)/uR;',
    '  float s=shape(p);float aa=1.6/uR;',
    '  float al=1.-smoothstep(-aa,aa,s);',
    '  if(al<=0.){gl_FragColor=vec4(0.);return;}',
    '  float e=.004,t=uTime;',
    '  vec2 g=vec2(hgt(p+vec2(e,0.))-hgt(p-vec2(e,0.)),hgt(p+vec2(0.,e))-hgt(p-vec2(0.,e)))/(2.*e);',
    '  vec2 w=vec2(sin(p.y*2.3+t*.9)+.5*sin(p.x*3.1-t*.7),cos(p.x*2.1-t*.8)+.5*cos(p.y*3.7+t*.6));',
    '  g+=w*mix(.42,.3,uMorph);',
    '  vec3 n=normalize(vec3(-g*.55+uLook*.25,1.));',
    '  vec3 v=vec3(0.,0.,-1.);float k=.018*length(g)+.004;',
    '  vec3 col=vec3(env(reflect(v,normalize(n+vec3(g*k,0.))),t).r,env(reflect(v,n),t).g,env(reflect(v,normalize(n-vec3(g*k,0.))),t).b);',
    '  float rim=1.-n.z;',
    '  col+=vec3(1.,.5,.12)*smoothstep(.3,.95,rim)*.3*(.5+.5*sin(p.x*4.+t));',
    '  col+=vec3(.15,.45,1.)*smoothstep(.3,.95,rim)*.3*(.5+.5*cos(p.y*4.-t));',
    // as a window (morph 0) the inside is a dark glass screen, so the terminal text always reads; it clears as Cue forms
    '  float scr=(1.-smoothstep(0.,.6,uMorph))*smoothstep(.1,.16,-s);',
    '  col=mix(col,min(col,1.)*.1+vec3(.04,.04,.045),scr);',
    '  gl_FragColor=vec4(clamp(col,0.,1.)*al,al);}'
  ].join('\n');

  function initGL() {
    canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return false;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; }
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog); gl.useProgram(prog);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uTime', 'uMorph', 'uR', 'uLook', 'uMelt'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
    return true;
  }

  /* ---------- Face ---------- */
  var LOOKS = {
    normal: function () { return eye(-1) + eye(1) + '<ellipse cx="50" cy="66" rx="3.2" ry="2.6" fill="#111"/>'; },
    wink: function () { return '<path d="M26 46 q8 -7 16 0" stroke="#111" stroke-width="4" fill="none" stroke-linecap="round"/>' + eye(1) + '<path d="M44 64 q6 5 12 0" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
    happy: function () { return '<path d="M26 48 q8 -9 16 0" stroke="#111" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M58 48 q8 -9 16 0" stroke="#111" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M42 62 q8 9 16 0 z" fill="#111"/>'; },
    smug: function () { return eye(-1, .55) + eye(1, .55) + '<path d="M44 66 q8 3 13 -3" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>'; },
    starry: function () { return star(34, 46) + star(66, 46) + '<ellipse cx="50" cy="67" rx="4" ry="4.5" fill="#111"/>'; },
    dizzy: function () { return spiral(34, 46) + spiral(66, 46) + '<ellipse cx="50" cy="68" rx="4" ry="3" fill="#111"/>'; },
    surprised: function () { return '<ellipse cx="34" cy="45" rx="9" ry="12" fill="#0b0b0b"/><ellipse cx="66" cy="45" rx="9" ry="12" fill="#0b0b0b"/><circle cx="37" cy="40" r="3.4" fill="#fff"/><circle cx="69" cy="40" r="3.4" fill="#fff"/><ellipse cx="50" cy="68" rx="5" ry="6" fill="#111"/>'; },
    skeptic: function () { return eye(-1, .6) + eye(1) + '<path d="M58 32 l16 -4" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M44 67 h12" stroke="#111" stroke-width="3" stroke-linecap="round"/>'; },
    shy: function () { return eye(-1) + eye(1) + '<ellipse cx="24" cy="60" rx="7" ry="3.5" fill="#ff8fb1" opacity=".55"/><ellipse cx="76" cy="60" rx="7" ry="3.5" fill="#ff8fb1" opacity=".55"/><path d="M45 66 q5 3 10 0" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>'; }
  };
  function eye(side, lid) {
    var cx = 50 + side * 16, ry = 11 * (lid || 1);
    return '<g class="lid"><ellipse cx="' + cx + '" cy="' + (46 + (11 - ry) * .6) + '" rx="8.5" ry="' + ry + '" fill="#0b0b0b"/>' +
      '<circle cx="' + (cx + 2.6) + '" cy="' + (41 + (11 - ry) * .9) + '" r="3.2" fill="#fff"/><circle cx="' + (cx - 2.6) + '" cy="' + (51) + '" r="1.4" fill="#fff" opacity=".85"/></g>';
  }
  function star(cx, cy) {
    var p = [], i, a, r;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? 4.5 : 11; p.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1)); }
    return '<polygon points="' + p.join(' ') + '" fill="#111"/>';
  }
  function spiral(cx, cy) {
    var d = 'M' + cx + ' ' + cy, i, a, r;
    for (i = 1; i < 40; i++) { a = i * .45; r = i * .28; d += ' L' + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1); }
    return '<path d="' + d + '" stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  }
  var curLook = '';
  function look(name) {
    name = LOOKS[name] ? name : 'normal';
    if (name === curLook) return;
    curLook = name;
    face.querySelector('.feat').innerHTML = LOOKS[name]();
  }

  /* ---------- Sound: everything is synthesised live (noise bursts + sine/triangle tones), like the reference ---------- */
  var Sound = window.Sound = (function () {
    var ctx = null, out = null, noise = null;
    var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    function make() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
      ctx = new AC(); out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return ctx;
    }
    function live() { return S.on && ctx && ctx.state === 'running' ? ctx : null; }
    // envelope: quick exponential attack, exponential release, into the master bus
    function env(c, peak, att, rel, t) { var g = c.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(1e-4, t + att + rel); g.connect(out); return g; }
    function hiss(c, type, f, q, dest, t, len) { var s = c.createBufferSource(); s.buffer = noise; s.playbackRate.value = .8 + Math.random() * .4; var b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(dest); s.start(t, Math.random() * .5, len); }
    function tone(c, type, f, dest, t, len, f2) { var o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); o.connect(dest); o.start(t); o.stop(t + len + .02); }
    var S = {
      on: (function () { try { return localStorage.getItem('cue-sound') !== 'off'; } catch (e) { return true; } })(),
      unlock: function () { var c = make(); if (c && c.state === 'suspended') c.resume().catch(function () {}); },
      set: function (v) {
        this.on = v; try { localStorage.setItem('cue-sound', v ? 'on' : 'off'); } catch (e) {}
        document.querySelectorAll('[data-sound-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', String(v)); });
        if (v) { this.unlock(); setTimeout(function () { S.ting(); }, 60); }
        document.dispatchEvent(new CustomEvent('sound-change', { detail: v }));
      },
      // a typewriter key: filtered click over a tiny thump
      key: function () { var c = live(); if (!c) return; var t = c.currentTime; hiss(c, 'bandpass', 2600 + Math.random() * 1600, 1.4, env(c, .22 + Math.random() * .1, .002, .03, t), t, .04); tone(c, 'sine', 150 + Math.random() * 40, env(c, .12, .002, .025, t), t, .03); },
      // the return key: heavier, with a falling low note
      enter: function () { var c = live(); if (!c) return; var t = c.currentTime; hiss(c, 'lowpass', 1400, .8, env(c, .32, .003, .07, t), t, .09); tone(c, 'sine', 120, env(c, .28, .003, .08, t), t, .1, 70); },
      // one note of the scale (install output, carousel steps)
      note: function (n) { var c = live(); if (!c) return; var t = c.currentTime; tone(c, 'triangle', SCALE[(n || 0) % SCALE.length], env(c, .09, .004, .09, t), t, .12); },
      // two notes a fifth apart (the ✔ lines)
      check: function (n) { var c = live(); if (!c) return; var t = c.currentTime, f = SCALE[((n || 0) + 2) % SCALE.length]; tone(c, 'sine', f, env(c, .11, .004, .08, t), t, .1); tone(c, 'sine', f * 1.5, env(c, .09, .004, .12, t + .06), t + .06, .14); },
      // a little sparkle (the guide arriving)
      sparkle: function () { var c = live(); if (!c) return; var t = c.currentTime; [1318.51, 1567.98, 2093, 2637].forEach(function (f, i) { tone(c, 'sine', f, env(c, .07, .003, .18, t + i * .045), t + i * .045, .2); }); },
      // an airy sweep that lasts as long as the chrome melts
      whoosh: function (dur) { var c = live(); if (!c) return; var t = c.currentTime, g = c.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(.16, t + dur * .55); g.gain.exponentialRampToValueAtTime(1e-4, t + dur); g.connect(out); var s = c.createBufferSource(); s.buffer = noise; s.loop = true; var b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 1.2; b.frequency.setValueAtTime(320, t); b.frequency.exponentialRampToValueAtTime(2600, t + dur * .7); b.frequency.exponentialRampToValueAtTime(900, t + dur); s.connect(b).connect(g); s.start(t); s.stop(t + dur + .05); },
      // a bubble pop (hops, pokes)
      pop: function () { var c = live(); if (!c) return; var t = c.currentTime; tone(c, 'sine', 640, env(c, .26, .004, .12, t), t, .14, 190); hiss(c, 'highpass', 3000, .7, env(c, .05, .002, .03, t), t, .04); },
      // a small glassy bell (sound switched on)
      ting: function () { var c = live(); if (!c) return; var t = c.currentTime; [[2860, .07, .22], [4150, .045, .14], [6240, .025, .08]].forEach(function (p) { tone(c, 'sine', p[0], env(c, p[1], .001, p[2], t), t, p[2] + .02); }); hiss(c, 'highpass', 5000, .7, env(c, .05, .001, .015, t), t, .02); },
      // a dry tick for hovers and dial notches
      tick: function () { var c = live(); if (!c) return; var t = c.currentTime; tone(c, 'sine', 1760, env(c, .05, .002, .05, t), t, .06, 2200); hiss(c, 'bandpass', 4200, 1.2, env(c, .04, .001, .012, t), t, .015); },
      // Cue's voice: a short warbled syllable, pitch varied per word so lines sound like chatter
      word: function () {
        var c = live(); if (!c) return; var t = c.currentTime, len = .09 + Math.random() * .05;
        var g = c.createGain(); g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(.12, t + .015); g.gain.exponentialRampToValueAtTime(1e-4, t + len); g.connect(out);
        var am = c.createGain(); am.gain.value = .75; var lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 23; lg.gain.value = .25; lfo.connect(lg).connect(am.gain); am.connect(g);
        var b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 3.2; var f0 = 900 + Math.random() * 500; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f0 * 1.8, t + len * .5); b.frequency.exponentialRampToValueAtTime(f0 * 1.1, t + len);
        var s = c.createBufferSource(); s.buffer = noise; s.connect(b).connect(am); s.start(t, Math.random() * .3, len + .05);
        tone(c, 'triangle', 260 + Math.random() * 120, env(c, .05, .01, len, t), t, len);
        lfo.start(t); lfo.stop(t + len + .05);
      },
    };
    // build the context early so the first gesture only has to resume it
    setTimeout(function () { ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(make); }, 1500);
    return S;
  })();
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { if (Sound.on) Sound.unlock(); }, { passive: true }); });


  /* ---------- Voice: Cue's recorded lines (voice/manifest.js), with each word shown as it is spoken ---------- */
  var talkAt = -1e9;
  var Voice = window.Voice = (function () {
    var a = new Audio(), timers = [], done = null;
    a.preload = 'auto';
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function stop() { clear(); if (!a.paused) a.pause(); if (done) { var d = done; done = null; d(false); } }
    function say(text, onWord) {
      stop();
      var key = String(text).replace(/\s+/g, ' ').trim(), v = window.VOICE && window.VOICE[key], n = key.split(' ').length;
      return new Promise(function (res) {
        done = res;
        function finish(ok) { if (done === res) { done = null; clear(); res(ok); } }
        // no recording, sound off, or the browser blocked playback: show the words at reading pace with the chatter blips
        function fallback() {
          clear();
          for (var i = 0; i < n; i++) (function (i) { timers.push(setTimeout(function () { if (onWord) onWord(i); if (i % 2 === 0) Sound.word(); }, i * 70)); })(i);
          timers.push(setTimeout(function () { finish(true); }, n * 70 + 300));
        }
        if (!v || !Sound.on || reduce) { fallback(); return; }
        var started = false;
        a.onplaying = function () {
          if (started || done !== res) return; started = true;
          var t0 = performance.now() - a.currentTime * 1000;
          v.words.forEach(function (ms, i) { timers.push(setTimeout(function () { if (onWord) onWord(i); talkAt = performance.now(); }, Math.max(0, t0 + ms - performance.now()))); });
        };
        a.onended = function () { if (done === res) { for (var i = 0; i < n; i++) if (onWord) onWord(i); finish(true); } };
        a.src = v.src; a.volume = .95;
        var p = a.play();
        if (p && p.catch) p.catch(function () { if (done === res) fallback(); });
      });
    }
    document.addEventListener('sound-change', function (e) { if (!e.detail) stop(); });
    return { say: say, stop: stop };
  })();

  /* ---------- Seats & speech ---------- */
  // a line is one span per word, so words can appear as they are spoken; its first sentence is the lead
  function setLine(say, text) {
    var m = text.match(/^(.+?[.!?])(\s|$)/), lead = (m ? m[1] : text).split(/\s+/).length;
    say.innerHTML = text.split(/\s+/).map(function (w, i) { return '<span class="w' + (i < lead ? ' lead' : '') + '">' + w + '</span>'; }).join(' ');
  }
  function showAll(say) { say.querySelectorAll('.w').forEach(function (w) { w.classList.add('on'); }); }
  // say the line out loud, showing each word as it comes; a newer line cuts this one short (its words all show at once)
  function sayLine(say) {
    if (reduce) { showAll(say); return Promise.resolve(); }
    var ws = say.querySelectorAll('.w');
    return Voice.say(say.textContent, function (i) { if (ws[i]) ws[i].classList.add('on'); }).then(function () { showAll(say); });
  }
  function prepSeat(seat) {
    var say = seat.querySelector('.seat-say');
    if (!say || say.dataset.line) return;
    say.dataset.line = say.textContent.trim(); setLine(say, say.dataset.line);
  }
  function speak(seat) {
    look(seat.dataset.look || 'normal');
    if (seat.dataset.spoken) return; seat.dataset.spoken = '1';
    sayLine(seat.querySelector('.seat-say'));
  }
  function pickSeat() {
    var vh = innerHeight, best = null, bd = 1e9;
    seats.forEach(function (s) {
      var r = s.querySelector('.seat-slot').getBoundingClientRect();
      if (!r.width) return;
      var c = r.top + r.height / 2;
      if (c > vh * 0.06 && c < vh * 0.92) { var d = Math.abs(c - vh * 0.45); if (d < bd) { bd = d; best = s; } }
    });
    return best;
  }

  /* ---------- Loop ---------- */
  function sizeCanvas(r) {
    var css = Math.ceil(r * 2 + 18), settled = Math.abs(r - lastR) < .01; lastR = r;
    // grow at once, but shrink only when the size has stopped changing: resizing a canvas every frame stutters
    if (Math.abs(css - cssSize) < 2 || (css < cssSize && !settled)) return;
    cssSize = css;
    canvas.width = Math.round(css * dpr); canvas.height = Math.round(css * dpr);
    canvas.style.width = css + 'px'; canvas.style.height = css + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  var lastBlink = 0, blinkAt = 2500;
  function frame(now) {
    requestAnimationFrame(frame);
    var t = (now - t0) / 1000;
    if (mode === 'seats') {
      var s = pickSeat();
      if (s && s !== active) { active = s; speak(s); }
      var key = null;
      if (active) {
        var r = active.querySelector('.seat-slot').getBoundingClientRect();
        tg.x = r.left + r.width / 2; tg.y = r.top + r.height / 2; tg.r = r.width * 0.46; tg.morph = 1; key = active;
        if (tg.y < tg.r + 60 || tg.y > innerHeight - tg.r - 10) { tg.r = 26; tg.x = innerWidth - 26 - 22; tg.y = innerHeight - 26 - 22; key = 'park'; }
        tg.x = Math.max(tg.r + 10, Math.min(innerWidth - tg.r - 10, tg.x));
        // A seated Cue rides the page itself, so the browser scrolls it in step with its seat and it cannot shake.
        // It stays fixed to the screen when parked in the corner, or when its seat is pinned (a sticky section):
        // a pinned seat is one whose place in the document moves while its place on screen does not.
        var docY = r.top + scrollY;
        if (key === 'park') ride = false;
        else if (key !== lastKey) ride = true;
        else if (Math.abs(docY - lastDocY) > .5) ride = false;
        else if (scrollY !== lastScroll) ride = true;
        lastKey = key; lastDocY = docY; lastScroll = scrollY;
      }
      if (key && key !== curKey) {
        // a new destination: glide there along a soft arc, easing in and out
        var dx = st.x - tg.x, dy = st.y - tg.y, dist = Math.hypot(dx, dy), moving = trav && now - trav.t0 < trav.dur;
        trav = reduce || dist < 2 ? null : { fx: dx, fy: dy, fr: st.r - tg.r, t0: now, dur: Math.max(850, Math.min(1500, 700 + dist * .55)), arc: Math.min(90, dist * .14), ease: moving ? outExpo : inOut };
        curKey = key;
      }
      if (trav) {
        var p = Math.min(1, (now - trav.t0) / trav.dur), e = trav.ease(p), k = 1 - e;
        st.x = tg.x + trav.fx * k; st.y = tg.y + trav.fy * k - trav.arc * Math.sin(Math.PI * p); st.r = tg.r + trav.fr * k;
        if (p >= 1) trav = null;
      } else { st.x = tg.x; st.y = tg.y; st.r = tg.r; }
      st.vx = st.x - prevX; st.vy = st.y - prevY;
      st.morph += (tg.morph - st.morph) * 0.12;
    }
    prevX = st.x; prevY = st.y;
    // gentle bob
    var bob = reduce || mode !== 'seats' || trav ? 0 : Math.sin(t * 1.3) * 2;
    var hp = (now - hopAt) / 480; if (hp >= 0 && hp < 1) bob -= Math.sin(Math.PI * hp) * (1 - hp * .35) * st.r * .32;
    sizeCanvas(st.r);
    var x = st.x - cssSize / 2, y = st.y - cssSize / 2 + bob;
    if (mode !== 'seats') ride = false;
    if (ride !== riding) { riding = ride; root.style.position = ride ? 'absolute' : 'fixed'; }
    if (ride) { x += scrollX; y += scrollY; }
    // a small squash on every spoken word, so Cue looks like it's talking
    var tk = (now - talkAt) / 170, sq = !reduce && tk >= 0 && tk < 1 ? Math.sin(Math.PI * tk) * .045 : 0;
    root.style.transformOrigin = cssSize / 2 + 'px ' + cssSize / 2 + 'px';
    var turn = 1;
    if (spin) {
      var sp = Math.min(1, (now - spin.t0) / SPIN_MS); turn = Math.cos(inOut(sp) * 2 * Math.PI);
      if (sp >= .5 && outfit !== spin.to) { wear(spin.to); spin.then(); }
      face.style.visibility = turn > .05 ? '' : 'hidden';
      if (sp >= 1) spin = null;
    }
    root.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + (sq || turn !== 1 ? ' scale(' + (turn * (1 + sq * .6)).toFixed(3) + ',' + (1 - sq).toFixed(3) + ')' : '');
    // look toward pointer
    var lx = Math.max(-1, Math.min(1, (mouse[0] - st.x) / 400)), ly = Math.max(-1, Math.min(1, (mouse[1] - st.y) / 400));
    if (gaze && now < gaze.until) { lx = gaze.x; ly = gaze.y; } else gaze = null;
    var lk = gaze ? 1 - Math.pow(.001, 1 / Math.max(1, gaze.ms / 16.7)) : .08;
    lookMouse[0] += (lx - lookMouse[0]) * lk; lookMouse[1] += (ly - lookMouse[1]) * lk;
    var speed = trav ? Math.min(1, Math.hypot(st.vx, st.vy) / 30) : 0;
    flowSpeed += (speed - flowSpeed) * .08;
    flow += Math.min(.1, (now - (lastNow || now)) / 1000) * (1 + flowSpeed * 2); lastNow = now;
    canvas.style.opacity = fx.a; canvas.style.transform = fx.s === 1 ? '' : 'scale(' + fx.s + ')'; canvas.style.filter = fx.b > .05 ? 'blur(' + fx.b.toFixed(1) + 'px)' : '';
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    gl.uniform1f(uni.uTime, reduce ? 1.0 : flow);
    gl.uniform1f(uni.uMorph, st.morph);
    gl.uniform1f(uni.uMelt, st.melt);
    gl.uniform1f(uni.uR, st.r * dpr);
    gl.uniform2f(uni.uLook, lookMouse[0], -lookMouse[1]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // face
    var fs = st.r * 1.25, fa = Math.max(0, (st.morph - .85) / .15) * faceAlpha;
    var gx = lookMouse[0] * st.r * .12, gy = lookMouse[1] * st.r * .1;   // the face drifts toward the pointer
    face.style.width = face.style.height = fs + 'px';
    face.style.transform = 'translate(' + (cssSize / 2 - fs / 2 + gx) + 'px,' + (cssSize / 2 - fs / 2 + gy) + 'px)';
    face.style.opacity = fa;
    // hats and headphones stay on the body while the face drifts (the face box is 100 units across fs pixels)
    if (wearBody.firstChild) {
      var at = 'translate(' + (-gx * 100 / fs).toFixed(2) + ',' + (-gy * 100 / fs).toFixed(2) + ')';
      if (at !== wearAt) wearBody.setAttribute('transform', wearAt = at);
    }
    hit.style.width = hit.style.height = st.r * 2 + 'px'; hit.style.left = hit.style.top = (cssSize / 2 - st.r) + 'px';
    if (!reduce && now - lastBlink > blinkAt) { lastBlink = now; blinkAt = 2200 + Math.random() * 3200; root.classList.add('blink'); setTimeout(function () { root.classList.remove('blink'); }, 130); }
  }

  /* ---------- Outfits: click Cue and it spins round into the next one, then says a line about it ---------- */
  // drawn in the face's 100-unit box, where Cue's body is a circle of radius 80 around (50,50)
  var SPIN_MS = 950, OUTFITS = (window.CONTENT && window.CONTENT.buddy.outfits) || [];
  var WEAR = {
    phones: { body: '<path d="M-34 50 A84 84 0 0 1 134 50" stroke="#111" stroke-width="8" fill="none"/>' +
      '<rect x="-47" y="26" width="26" height="52" rx="12" fill="#111"/><rect x="121" y="26" width="26" height="52" rx="12" fill="#111"/>' +
      '<rect x="-42" y="35" width="5" height="34" rx="2.5" fill="#fff" opacity=".28"/><rect x="137" y="35" width="5" height="34" rx="2.5" fill="#fff" opacity=".28"/>' },
    shades: { face: '<path d="M20 41 L-27 35 M80 41 L127 35" stroke="#111" stroke-width="3.5" stroke-linecap="round"/>' +
      '<rect x="18" y="33" width="30" height="25" rx="10" fill="#111"/><rect x="52" y="33" width="30" height="25" rx="10" fill="#111"/>' +
      '<path d="M47 41 Q50 38 53 41" stroke="#111" stroke-width="3.5" fill="none"/>' +
      '<path d="M24 41 l8 -3 M58 41 l8 -3" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>' },
    beret: { body: '<path d="M52 -47 l5 -12" stroke="#111" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="-20" rx="68" ry="27" transform="rotate(-9 40 -20)" fill="#111"/>' +
      '<path d="M-14 -6 Q46 12 104 -14" stroke="#fff" stroke-width="2.5" fill="none" opacity=".22" stroke-linecap="round"/>' }
  };
  function wear(id) {
    outfit = id; var w = WEAR[id] || {};
    wearFace.innerHTML = w.face || '';
    wearBody.innerHTML = w.body || '';
  }
  function poke() {
    if (mode !== 'seats' || spin || !active || !OUTFITS.length) return;
    var next = OUTFITS[(OUTFITS.map(function (o) { return o.id; }).indexOf(outfit) + 1) % OUTFITS.length];
    var say = active.querySelector('.seat-say'), turn = say.turn = (say.turn || 0) + 1;
    // Cue says the outfit's line where it sits, then the seat's own line comes back (unless it was poked again meanwhile)
    function talk() {
      look(next.look); Sound.pop(); setLine(say, next.say);
      sayLine(say).then(function () {
        setTimeout(function () {
          if (say.turn !== turn) return;
          setLine(say, say.dataset.line); showAll(say); look(active ? active.dataset.look : 'normal');
        }, 2600);
      });
    }
    if (reduce) { wear(next.id); talk(); return; }
    spin = { t0: performance.now(), to: next.id, then: talk }; hopAt = spin.t0; Sound.whoosh(SPIN_MS / 1000);
  }
  window.Cue = {
    init: function () {
      root = document.createElement('div'); root.className = 'buddy'; root.setAttribute('aria-hidden', 'true');
      if (!initGL()) return false;
      root.appendChild(canvas);
      face = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      face.setAttribute('viewBox', '0 0 100 100'); face.setAttribute('class', 'buddy-face'); face.style.opacity = 0;   // no face until the first frame says so
      face.innerHTML = '<g class="feat"></g><g class="wear-face"></g><g class="wear-body"></g>';
      wearFace = face.querySelector('.wear-face'); wearBody = face.querySelector('.wear-body');
      root.appendChild(face);
      hit = document.createElement('div'); hit.className = 'buddy-hit'; root.appendChild(hit);
      hit.setAttribute('title', 'Click me'); hit.addEventListener('click', poke);
      document.body.appendChild(root);
      look('normal');
      seats = [].slice.call(document.querySelectorAll('.seat'));
      seats.forEach(prepSeat);
      addEventListener('pointermove', function (e) { mouse[0] = e.clientX; mouse[1] = e.clientY; }, { passive: true });
      requestAnimationFrame(frame);
      return true;
    },
    set: function (o) { Object.assign(st, o); Object.assign(tg, o); },
    fx: function (o) { Object.assign(fx, o); },
    gaze: function (x, y, ms, hold) { gaze = { x: x, y: y, ms: ms || 380, until: performance.now() + (hold || 4000) }; },
    hop: function () { if (!reduce) hopAt = performance.now(); },
    mode: function (m) { mode = m; root.style.zIndex = m === 'intro' ? 71 : ''; if (m === 'seats') { active = null; curKey = 'intro'; } },
    look: look,
    setLine: setLine, sayLine: sayLine,
    faceAlpha: function (v) { faceAlpha = v; },
    state: st
  };
})();
