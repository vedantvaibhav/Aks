/* A spiral column of work that breaks up into print grain as it travels away from the viewer.
   Plain-JavaScript port of the "dither helix carousel" reference (a React/WebGL2 component), kept to its pipeline:

     cards -> colour + channel data -> four vertical blurs -> resolve -> screen

   Each card is mapped onto the cylinder it orbits; one progression value (closeness to the top or bottom border, or
   depth into the spiral) drives the smear and then the grain. Differences from the reference, for this page:
   - each card's picture is drawn into a canvas first, with the brand's logo on it, so the logos live inside the helix;
     the card at the front plays its film, live, through the same canvas
   - the page keeps its own scroll: the wheel is not captured. Mouse drag turns the column, a click brings a card to
     the front (and opens it if it is already there), arrow keys step, and it turns on by itself while in view
   - it only draws while on screen, and plays its arrival the first time it scrolls into view

   Helix(host, { items, ratio, fov, grain, badges, hover, onChange(i), onOpen(i), onFront(rect) }) -> { step(by), go(i), active(), destroy() }
   grain: false drops the print grain (the spiral, smear and fade stay); badges: false keeps logos off the pictures
   items[i] = { poster, video, logo, mark, label }  (poster/video: URLs that send CORS headers; logo/mark: same-origin) */
(function () {
  'use strict';

  var CARD_H = 1.6, RADIUS = 3.8, RADIUS_STEP = 0.055, CAMERA_Z = 10, FOV = 48, NEAR = 0.1, FAR = 60;
  var DRAG = 0.007, SNAP_IDLE = 300, SNAP_EASE = 0.055, EASE = 0.075, CLICK_SLOP = 6;
  var BEND = 2.7, BEND_EASE = 0.12, BEND_MAX = 0.07;
  var HOVER_IN = 0.095, HOVER_OUT = 0.07, HOVER_SETTLE = 8, FOCUS_FALLOFF = 0.7;
  var ENTRY_MS = 1050, ENTRY_STAGGER_MS = 60, ENTRY_SPIN = 9.4, ENTRY_SPIN_MS = 2400, CLICK_MS = 1300;
  var AUTO_EVERY = 4200, AUTO_AFTER_INPUT = 7000;
  var ART_W = 1024;

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function inOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var BAYER = [
    'float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }',
    '#define bayer4(a) (bayer2(0.5 * (a)) * 0.25 + bayer2(a))',
    '#define bayer8(a) (bayer4(0.5 * (a)) * 0.25 + bayer2(a))'
  ].join('\n');

  var CARD_VERT = '#version 300 es\n' +
    'in vec2 aPos;\n' +
    'uniform float uIndex; uniform float uProgress; uniform float uCount; uniform float uAngleStep; uniform float uPitch;\n' +
    'uniform float uVelocity; uniform vec2 uCard; uniform float uFocal; uniform float uAspect;\n' +
    'out vec2 vUv; out float vDepth;\n' +
    'const float RADIUS = ' + RADIUS.toFixed(3) + '; const float RADIUS_STEP = ' + RADIUS_STEP.toFixed(4) + ';\n' +
    'const float CAMERA_Z = ' + CAMERA_Z.toFixed(1) + '; const float NEAR = ' + NEAR.toFixed(2) + '; const float FAR = ' + FAR.toFixed(1) + ';\n' +
    'const float BEND = ' + BEND.toFixed(2) + ';\n' +
    'void main() {\n' +
    '  vUv = vec2(aPos.x, 1.0 - aPos.y);\n' +
    '  vec2 local = (aPos - 0.5) * uCard;\n' +
    '  float slot = mod(uIndex - uProgress, uCount) - floor(uCount * 0.5);\n' +
    '  float baseAngle = slot * uAngleStep;\n' +
    '  float baseY = slot * uPitch;\n' +
    '  float ty = (aPos.y - 0.5) * 2.0;\n' +
    '  baseAngle += uVelocity * BEND * ty * ty * uAngleStep * 0.5;\n' +
    '  float r = RADIUS + slot * RADIUS_STEP;\n' +
    '  float theta = baseAngle + local.x / r;\n' +
    '  vec3 p = vec3(sin(theta) * r, local.y + baseY, cos(theta) * r);\n' +
    '  float vz = p.z - CAMERA_Z;\n' +
    '  vDepth = -vz;\n' +
    '  gl_Position = vec4(p.x * uFocal / uAspect, p.y * uFocal, ((FAR + NEAR) * vz + 2.0 * FAR * NEAR) / (NEAR - FAR), -vz);\n' +
    '}';

  var CARD_FRAG = '#version 300 es\nprecision highp float;\n' +
    'in vec2 vUv; in float vDepth;\n' +
    'uniform sampler2D uMap; uniform vec2 uImageRatio; uniform vec3 uBackground; uniform float uHover; uniform float uDim;\n' +
    'uniform float uEntry; uniform float uEntryScale; uniform float uEntryAspect;\n' +
    'layout(location = 0) out vec4 outScene;\nlayout(location = 1) out vec4 outMeta;\n' +
    'const float FOG_NEAR = 8.0; const float FOG_FAR = 20.6; const float DIM_FADE = 0.67; const float ENTRY_SOFTNESS = 0.45;\n' +
    BAYER + '\n' +
    'bool notArrived(vec2 uv) {\n' +
    '  if (uEntry <= 0.0) return false;\n' +
    '  vec2 offset = (uv - 0.5) * vec2(uEntryAspect, 1.0);\n' +
    '  float d = length(offset) / length(vec2(uEntryAspect, 1.0) * 0.5);\n' +
    '  float front = (1.0 - uEntry) * (1.0 + ENTRY_SOFTNESS);\n' +
    '  return (front - d) / ENTRY_SOFTNESS <= bayer8(gl_FragCoord.xy / uEntryScale);\n' +
    '}\n' +
    'void main() {\n' +
    '  if (notArrived(vUv)) discard;\n' +
    '  vec2 uv = (vUv - 0.5) * uImageRatio + 0.5;\n' +
    '  vec3 color = texture(uMap, uv).rgb;\n' +
    '  float fog = smoothstep(FOG_NEAR, FOG_FAR, vDepth) * (1.0 - uHover);\n' +
    '  color = mix(color, uBackground, fog);\n' +
    '  color = mix(color, uBackground, 1.0 - pow(1.0 - uDim * DIM_FADE, 2.2));\n' +
    '  outScene = vec4(color, 1.0 - fog);\n' +
    '  outMeta = vec4(0.0, uDim, uHover, 1.0 - uEntry);\n' +
    '}';

  var QUAD_VERT = '#version 300 es\nin vec2 aPos; out vec2 vUv;\nvoid main() { vUv = aPos; gl_Position = vec4(aPos * 2.0 - 1.0, 0.0, 1.0); }';

  var BLUR_FRAG = '#version 300 es\nprecision highp float;\n' +
    'in vec2 vUv; uniform sampler2D uMap; uniform vec2 uTexel; uniform float uSpread; out vec4 fragColor;\n' +
    'void main() {\n' +
    '  vec2 stride = vec2(0.0, uTexel.y) * uSpread; vec4 sum = vec4(0.0); float total = 0.0;\n' +
    '  for (int i = -8; i <= 8; i++) { float fi = float(i); float w = exp(-fi * fi / 18.0); sum += texture(uMap, vUv + stride * fi) * w; total += w; }\n' +
    '  fragColor = sum / total;\n' +
    '}';

  var COMPOSITE_FRAG = '#version 300 es\nprecision highp float;\n' +
    'in vec2 vUv;\n' +
    'uniform sampler2D uScene; uniform sampler2D uMeta; uniform sampler2D uBlur1; uniform sampler2D uBlur2; uniform sampler2D uBlur3; uniform sampler2D uBlur4;\n' +
    'uniform vec2 uResolution; uniform vec3 uBackground; uniform vec3 uAccent; uniform float uFocusSize; uniform float uGrain; uniform float uDitherScale; uniform float uEntryScale;\n' +
    'out vec4 fragColor;\n' +
    'const float EDGE_POWER = 1.65; const float BLUR_STRENGTH = 0.47; const float FADE_STRENGTH = 0.4; const float DITHER_AMOUNT = 0.77;\n' +
    'const float DITHER_START = 0.64; const float DITHER_POWER = 1.25; const float LEVELS = 8.0; const float GAMMA = 1.8; const float MONO = 0.22;\n' +
    'const float STAGING = 0.55; const float SMEAR_END = 0.55; const float GRAIN_BEGIN = 0.45; const float YIELD = 0.75;\n' +
    'const float HOVER_BLUR = 0.13; const float HOVER_DITHER = 0.3; const float HOVER_CURVE = 1.9; const float HOVER_LEVELS = 8.0;\n' +
    'const float HOVER_CUTOFF = 0.22; const float HOVER_GAMMA = 1.8; const float ENTRY_DITHER = 0.45; const float ENTRY_LEVELS = 4.0; const float ENTRY_GAMMA = 1.5;\n' +
    BAYER + '\n' +
    'float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }\n' +
    'vec3 blurStack(vec2 uv, float lvl) {\n' +
    '  vec3 c = texture(uScene, uv).rgb;\n' +
    '  c = mix(c, texture(uBlur1, uv).rgb, clamp(lvl - 0.0, 0.0, 1.0));\n' +
    '  c = mix(c, texture(uBlur2, uv).rgb, clamp(lvl - 1.0, 0.0, 1.0));\n' +
    '  c = mix(c, texture(uBlur3, uv).rgb, clamp(lvl - 2.0, 0.0, 1.0));\n' +
    '  c = mix(c, texture(uBlur4, uv).rgb, clamp(lvl - 3.0, 0.0, 1.0));\n' +
    '  return c;\n' +
    '}\n' +
    'vec3 towardPage(vec3 c, float fade) { return mix(c, uBackground, fade); }\n' +
    'vec2 latticeUv(float cell) { return (floor(gl_FragCoord.xy / cell) + 0.5) * cell / uResolution; }\n' +
    'vec3 toneScale(float t) { return t < 0.5 ? mix(uBackground, uAccent, t * 2.0) : mix(uAccent, uBackground, (t - 0.5) * 2.0); }\n' +
    'vec3 quantise(vec3 c, float threshold, float levels, float gamma) {\n' +
    '  float steps = max(levels - 1.0, 1.0);\n' +
    '  vec3 toned = toneScale(floor(pow(clamp(luma(c), 0.0, 1.0), gamma) * steps + threshold) / steps);\n' +
    '  vec3 quantized = floor(c * steps + threshold) / steps;\n' +
    '  return mix(quantized, toned, MONO);\n' +
    '}\n' +
    'void main() {\n' +
    '  float d = abs(vUv.y - 0.5) * 2.0;\n' +
    '  float edge = pow(smoothstep(uFocusSize, 1.0, d), EDGE_POWER);\n' +
    '  vec4 scene = texture(uScene, vUv); vec4 meta = texture(uMeta, vUv);\n' +
    '  float dim = meta.g; float entry = 1.0 - meta.a; float keep = 1.0 - meta.b;\n' +
    '  float distance = 1.0 - scene.a; float dissolve = max(edge, distance);\n' +
    '  float grainFree = pow(smoothstep(DITHER_START, 1.0, max(d, distance)), DITHER_POWER);\n' +
    '  float grainStaged = pow(smoothstep(GRAIN_BEGIN, 1.0, dissolve), DITHER_POWER);\n' +
    '  float smearStaged = smoothstep(0.0, SMEAR_END, dissolve) * (1.0 - grainStaged * YIELD);\n' +
    '  float blurDrive = mix(dissolve, smearStaged, STAGING);\n' +
    '  float ditherDrive = mix(grainFree, grainStaged, STAGING);\n' +
    '  float softness = max(blurDrive, dim * HOVER_BLUR) * keep;\n' +
    '  float lvl = softness * BLUR_STRENGTH * 4.0;\n' +
    '  float fade = edge * FADE_STRENGTH * keep;\n' +
    '  vec3 c = towardPage(blurStack(vUv, lvl), fade);\n' +
    '  float threshold = bayer8(gl_FragCoord.xy / uDitherScale);\n' +
    '  vec3 source = uDitherScale > 1.0 ? towardPage(blurStack(latticeUv(uDitherScale), lvl), fade) : c;\n' +
    '  vec3 result = mix(c, quantise(source, threshold, LEVELS, GAMMA), DITHER_AMOUNT * ditherDrive * keep * uGrain);\n' +
    '  float hoverRamp = smoothstep(HOVER_CUTOFF, 1.0, pow(dim, HOVER_CURVE)) * HOVER_DITHER * uGrain;\n' +
    '  float hoverThreshold = bayer8(gl_FragCoord.xy / (uDitherScale * 1.35));\n' +
    '  vec3 hoverSource = towardPage(blurStack(latticeUv(uDitherScale * 1.35), lvl), fade);\n' +
    '  result = mix(result, quantise(hoverSource, hoverThreshold, HOVER_LEVELS, HOVER_GAMMA), hoverRamp);\n' +
    '  float entryThreshold = bayer8(gl_FragCoord.xy / uEntryScale);\n' +
    '  vec3 entrySource = towardPage(blurStack(latticeUv(uEntryScale), lvl), fade);\n' +
    '  result = mix(result, quantise(entrySource, entryThreshold, ENTRY_LEVELS, ENTRY_GAMMA), entry * ENTRY_DITHER * uGrain);\n' +
    '  fragColor = vec4(clamp(result, 0.0, 1.0), 1.0);\n' +
    '}';

  function build(gl, vert, frag) {
    var program = gl.createProgram();
    var pairs = [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]];
    for (var i = 0; i < 2; i++) {
      var sh = gl.createShader(pairs[i][0]);
      gl.shaderSource(sh, pairs[i][1]); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; }
      gl.attachShader(program, sh); gl.deleteShader(sh);
    }
    gl.bindAttribLocation(program, 0, 'aPos');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return null; }
    return program;
  }
  function uniforms(gl, program) {
    var cache = {};
    return function (name) { if (!(name in cache)) cache[name] = gl.getUniformLocation(program, name); return cache[name]; };
  }
  function colorReader() {
    var probe = document.createElement('canvas'); probe.width = probe.height = 1;
    var ctx = probe.getContext('2d', { willReadFrequently: true });
    return function (css) {
      ctx.fillStyle = '#000'; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1);
      var d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255];
    };
  }
  function emptyTexture(gl, w, h) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  function loadImage(src, cors) {
    return new Promise(function (res) {
      if (!src) { res(null); return; }
      var im = new Image();
      if (cors) im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  window.Helix = function (host, opts) {
    var items = opts.items || [], count = items.length, ratio = opts.ratio || 16 / 9;
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canvas = document.createElement('canvas');
    canvas.className = 'helix-canvas';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'listbox');
    canvas.setAttribute('aria-label', opts.label || 'Work');
    host.insertBefore(canvas, host.firstChild);
    var gl = count && canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) { host.classList.add('helix-off'); return null; }

    var readColor = colorReader();
    var cardProgram = build(gl, CARD_VERT, CARD_FRAG), blurProgram = build(gl, QUAD_VERT, BLUR_FRAG), compositeProgram = build(gl, QUAD_VERT, COMPOSITE_FRAG);
    if (!cardProgram || !blurProgram || !compositeProgram) { host.classList.add('helix-off'); return null; }
    var cardU = uniforms(gl, cardProgram), blurU = uniforms(gl, blurProgram), compositeU = uniforms(gl, compositeProgram);

    // geometry: a tessellated card, so the bend while turning reads as a curve rather than a fold
    var COLS = 40, ROWS = 8, verts = [];
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) {
      var x0 = x / COLS, x1 = (x + 1) / COLS, y0 = y / ROWS, y1 = (y + 1) / ROWS;
      verts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
    var cardMesh = gl.createVertexArray(); gl.bindVertexArray(cardMesh);
    var cardBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cardBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var cardVertexCount = verts.length / 2;
    var quad = gl.createVertexArray(); gl.bindVertexArray(quad);
    var quadBuffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // render targets
    var sceneFbo = gl.createFramebuffer(), sceneTex = emptyTexture(gl, 1, 1), metaTex = emptyTexture(gl, 1, 1), depth = gl.createRenderbuffer();
    var blurFbos = [0, 1, 2, 3].map(function () { return gl.createFramebuffer(); });
    var blurTex = [0, 1, 2, 3].map(function () { return emptyTexture(gl, 1, 1); });
    function attach(w, h) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
      gl.deleteTexture(sceneTex); gl.deleteTexture(metaTex);
      sceneTex = emptyTexture(gl, w, h); metaTex = emptyTexture(gl, w, h);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, metaTex, 0);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      blurTex.forEach(function (t) { gl.deleteTexture(t); });
      blurTex = blurFbos.map(function (fbo, i) {
        var t = emptyTexture(gl, Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1)));
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        return t;
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // ---- card art: the picture (or the front card's film), cover-fitted, with the brand's logo on it ----
    var ART_H = Math.round(ART_W / ratio);
    var cards = items.map(function () { return { texture: null, art: null, poster: null, logo: null, mark: null, video: null, ready: false }; });
    function compose(i, src) {
      var c = cards[i], it = items[i], cv = c.art || (c.art = document.createElement('canvas'));
      cv.width = ART_W; cv.height = ART_H;
      var ctx = cv.getContext('2d');
      if (src) {
        var sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight, k = Math.max(ART_W / sw, ART_H / sh) * 1.15;   // the films carry letterbox bars
        ctx.drawImage(src, (ART_W - sw * k) / 2, (ART_H - sh * k) / 2, sw * k, sh * k);
        if (badges) {
          var g = ctx.createLinearGradient(0, 0, 0, ART_H * .3);
          g.addColorStop(0, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, ART_W, ART_H * .3);
        }
      } else {
        var bg = ctx.createRadialGradient(ART_W * .3, ART_H * .2, 10, ART_W * .4, ART_H * .4, ART_W * .9);
        bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#ecece8');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, ART_W, ART_H);
        if (c.logo) { var lh = ART_H * .34, lw = lh * c.logo.naturalWidth / c.logo.naturalHeight; ctx.drawImage(c.logo, (ART_W - lw) / 2, (ART_H - lh) / 2, lw, lh); }
      }
      // the badge, top left: the brand's logo on white, or the ShopOS mark on dark, or the name set in type
      if (!badges || (!src && c.logo)) return upload(i);
      var H = 92, pad = 30, X = 40, Y = 40;
      ctx.font = '500 36px Inter, -apple-system, system-ui, sans-serif';
      if (it.mark && c.mark) {
        var mw = 36, tw = ctx.measureText('ShopOS').width, W = pad + mw + 14 + tw + pad;
        ctx.fillStyle = 'rgba(20,20,20,.78)'; roundRect(ctx, X, Y, W, H, H / 2); ctx.fill();
        ctx.drawImage(c.mark, X + pad, Y + (H - 39) / 2, mw, 39);
        ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText('ShopOS', X + pad + mw + 14, Y + H / 2 + 1);
      } else if (c.logo) {
        var lh2 = c.logo.naturalHeight / c.logo.naturalWidth > .5 ? 64 : 32, lw2 = lh2 * c.logo.naturalWidth / c.logo.naturalHeight;
        ctx.fillStyle = '#fff'; roundRect(ctx, X, Y, lw2 + pad * 2, H, H / 2); ctx.fill();
        ctx.drawImage(c.logo, X + pad, Y + (H - lh2) / 2, lw2, lh2);
      } else if (it.label) {
        var tw2 = ctx.measureText(it.label).width;
        ctx.fillStyle = '#fff'; roundRect(ctx, X, Y, tw2 + pad * 2, H, H / 2); ctx.fill();
        ctx.fillStyle = '#161615'; ctx.textBaseline = 'middle'; ctx.fillText(it.label, X + pad, Y + H / 2 + 1);
      }
      upload(i);
    }
    function upload(i) {
      var c = cards[i];
      if (!c.texture) c.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, c.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.art);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      c.ready = true;
    }
    var loaded = Promise.all(items.map(function (it, i) {
      return Promise.all([loadImage(it.poster, true), loadImage(it.logo, false), loadImage(it.mark, false)]).then(function (r) {
        cards[i].poster = r[0]; cards[i].logo = r[1]; cards[i].mark = r[2];
        compose(i, r[0]);
      });
    }));

    // the card at the front plays its film through its art canvas
    var playing = -1, lastVideoT = -1;
    function playFront(i) {
      if (i === playing) return;
      if (playing >= 0 && cards[playing].video) { cards[playing].video.pause(); if (cards[playing].poster) compose(playing, cards[playing].poster); }
      playing = i;
      var it = items[i]; if (!it || !it.video || reduced) return;
      var v = cards[i].video;
      if (!v) {
        v = cards[i].video = document.createElement('video');
        v.crossOrigin = 'anonymous'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.src = it.video;
      }
      lastVideoT = -1;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }

    // ---- state ----
    var width = 0, height = 0, progress = 0, goal = 0, smoothed = 0, lastInput = -1e9, snapped = true;
    var hovered = -1, pointerX = -1, pointerY = -1, pointerSpeed = 0, ticks = 0, frame = 0, entryStart = 0, visible = false, active = -1;
    var background = [1, 1, 1], accentRgb = [0, 0, 0], tween = null, autoAt = 0;
    var dim = new Float32Array(count), hover = new Float32Array(count);
    var entryOf = new Float32Array(count).fill(reduced ? 0 : 1);
    var order = items.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
    var focal = 1 / Math.tan(((opts.fov || FOV) * Math.PI) / 360), FRONT = Math.floor(count / 2);
    var grain = opts.grain !== false, badges = opts.badges !== false, hoverFx = opts.hover !== false;
    var twist = opts.twist || 0.8, rise = opts.rise || 0.79, cellPx = opts.cell || 7.5, band = opts.focusBand || 0.25;

    function resize() {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = w; height = h;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      attach(canvas.width, canvas.height);
    }
    resize();
    var ro = new ResizeObserver(resize); ro.observe(canvas);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; autoAt = performance.now() + 1800; if (!visible && playing >= 0 && cards[playing].video) cards[playing].video.pause(); else if (visible && playing >= 0 && cards[playing].video) cards[playing].video.play().catch(function () {}); }, { threshold: .2 });
    io.observe(canvas);

    function project(index) {
      var slot = ((((index - progress) % count) + count) % count) - FRONT;
      var angle = slot * twist, y = slot * rise * CARD_H, r = RADIUS + slot * RADIUS_STEP;
      var z = Math.cos(angle) * r, away = CAMERA_Z - z;
      if (away <= NEAR) return null;
      var aspect = width / Math.max(height, 1);
      return {
        x: ((Math.sin(angle) * r * focal) / aspect / away * 0.5 + 0.5) * width,
        y: (0.5 - (y * focal) / away * 0.5) * height,
        halfW: (CARD_H * ratio * focal) / aspect / away * 0.25 * width,
        halfH: (CARD_H * focal) / away * 0.25 * height,
        away: away
      };
    }
    function pick(px, py) {
      var best = -1, bestAway = Infinity;
      for (var i = 0; i < count; i++) {
        var at = project(i); if (!at) continue;
        if (Math.abs(px - at.x) > at.halfW || Math.abs(py - at.y) > at.halfH) continue;
        if (at.away < bestAway) { bestAway = at.away; best = i; }
      }
      return best;
    }
    function step(by) {
      tween = { from: goal, to: Math.round(goal) + by, at: performance.now() };
      snapped = true;
    }
    function toFront(i) {
      var want = (((i - FRONT) % count) + count) % count;
      var to = want + Math.round((goal - want) / count) * count;
      tween = { from: goal, to: to, at: performance.now() }; snapped = true;
    }

    // ---- input: mouse drag turns it, a click brings a card forward or opens the front one, keys step ----
    var dragFrom = null, dragTravel = 0, downType = 'mouse';
    function onDown(e) {
      downType = e.pointerType; dragTravel = 0;
      dragFrom = e.pointerType === 'mouse' ? e.clientY : null;
      if (dragFrom !== null) { tween = null; canvas.setPointerCapture(e.pointerId); }
      lastInput = performance.now();
    }
    function onMove(e) {
      var box = canvas.getBoundingClientRect(), nx = e.clientX - box.left, ny = e.clientY - box.top;
      pointerSpeed = Math.hypot(nx - pointerX, ny - pointerY); pointerX = nx; pointerY = ny;
      if (dragFrom !== null) {
        var travel = dragFrom - e.clientY;
        dragTravel += Math.abs(travel); dragFrom = e.clientY;
        goal += travel * DRAG; lastInput = performance.now(); snapped = false;
      }
    }
    function onUp(e) {
      var box = canvas.getBoundingClientRect();
      pointerX = e.clientX - box.left; pointerY = e.clientY - box.top;
      var wasClick = dragTravel < CLICK_SLOP;
      dragFrom = null;
      if (!wasClick) return;
      var hit = pick(pointerX, pointerY);
      lastInput = performance.now();
      if (hit < 0) return;
      if (hit === active && opts.onOpen) opts.onOpen(hit % (opts.unique || count));
      else toFront(hit);
      if (downType !== 'mouse') { pointerX = pointerY = -1; }
    }
    function onLeave() { pointerX = pointerY = -1; hovered = -1; }
    function onKey(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Enter' && opts.onOpen) opts.onOpen(active % (opts.unique || count));
      else return;
      e.preventDefault(); lastInput = performance.now();
    }
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', function () { dragFrom = null; });
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('keydown', onKey);

    function drawQuad() { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 6); }

    var allReady = false;
    loaded.then(function () { allReady = true; });

    function draw(now) {
      frame = requestAnimationFrame(draw);
      if (!width || !height || !visible) return;
      var cardW = CARD_H * ratio;
      if (ticks++ % 20 === 0) {
        var cs = getComputedStyle(canvas);
        background = readColor(cs.backgroundColor);
        accentRgb = readColor(opts.accent || cs.color);
      }
      // the arrival plays the first time it is on screen with every picture in
      if (allReady && !entryStart) entryStart = now;
      var elapsed = entryStart ? now - entryStart : 0;
      if (allReady && !reduced) {
        if (!grain) entryOf.fill(0);                     // without the grain, cards simply spin in
        else for (var rank = 0; rank < count; rank++) entryOf[order[rank]] = 1 - clamp((elapsed - rank * ENTRY_STAGGER_MS) / ENTRY_MS, 0, 1);
        if (elapsed < ENTRY_SPIN_MS) progress = goal - ENTRY_SPIN * (1 - inOutCubic(clamp(elapsed / ENTRY_SPIN_MS, 0, 1)));
      } else if (allReady) entryOf.fill(0);
      var arriving = allReady && !reduced && elapsed < ENTRY_SPIN_MS;

      // on by itself: one card at a time, unless someone is pointing at it or has just used it
      if (!reduced && allReady && !arriving && hovered < 0 && !tween && dragFrom === null && now - lastInput > AUTO_AFTER_INPUT && now > autoAt) {
        step(1); autoAt = now + AUTO_EVERY;
      }
      if (tween) {
        var t = clamp((now - tween.at) / CLICK_MS, 0, 1);
        goal = tween.from + (tween.to - tween.from) * inOutCubic(t);
        if (t >= 1) { tween = null; autoAt = Math.max(autoAt, now + AUTO_EVERY); }
      } else if (!snapped && now - lastInput > SNAP_IDLE) { goal = Math.round(goal); snapped = true; }
      var before = progress;
      if (!arriving) progress += (goal - progress) * (reduced ? 1 : snapped ? SNAP_EASE : EASE);
      var velocity = progress - before;
      smoothed += (clamp(velocity, -BEND_MAX, BEND_MAX) - smoothed) * BEND_EASE;

      var near = (((Math.round(goal) + FRONT) % count) + count) % count;
      if (near !== active) { active = near; playFront(near); if (opts.onChange) opts.onChange(near % (opts.unique || count)); }
      // the front card's film, a new frame at a time
      var fv = playing >= 0 && cards[playing].video;
      if (fv && fv.readyState >= 2 && !fv.paused && fv.currentTime !== lastVideoT && ticks % 2 === 0) { lastVideoT = fv.currentTime; compose(playing, fv); }

      if (pointerX >= 0 && pointerSpeed < HOVER_SETTLE) hovered = pick(pointerX, pointerY);
      pointerSpeed *= 0.8;
      for (var i = 0; i < count; i++) {
        var wantHover = hoverFx && i === hovered ? 1 : 0;
        hover[i] += (wantHover - hover[i]) * (wantHover > hover[i] ? HOVER_IN : HOVER_OUT);
        var wantDim = 0;
        if (hoverFx && hovered >= 0) { var gap = Math.abs(i - hovered); gap = Math.min(gap, count - gap); wantDim = clamp(gap / FOCUS_FALLOFF, 0, 1); }
        dim[i] += (wantDim - dim[i]) * (wantDim > dim[i] ? HOVER_IN : HOVER_OUT);
      }
      canvas.style.cursor = hovered >= 0 ? (hovered === active ? 'pointer' : 'grab') : '';
      if (opts.onFront) opts.onFront(hovered >= 0 && hovered === active && !tween ? project(active) : null);   // where the front card is, while the pointer is on it

      // pass one: the cards
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.DEPTH_TEST);
      gl.clearBufferfv(gl.COLOR, 0, [background[0], background[1], background[2], 1]);
      gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1]);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(cardProgram);
      gl.bindVertexArray(cardMesh);
      gl.uniform1f(cardU('uCount'), count);
      gl.uniform1f(cardU('uProgress'), progress);
      gl.uniform1f(cardU('uAngleStep'), twist);
      gl.uniform1f(cardU('uPitch'), rise * CARD_H);
      gl.uniform1f(cardU('uVelocity'), smoothed);
      gl.uniform2f(cardU('uCard'), cardW, CARD_H);
      gl.uniform1f(cardU('uFocal'), focal);
      gl.uniform1f(cardU('uAspect'), width / height);
      gl.uniform3fv(cardU('uBackground'), background);
      gl.uniform1i(cardU('uMap'), 0);
      gl.uniform1f(cardU('uEntryScale'), 9.5);
      gl.uniform1f(cardU('uEntryAspect'), ratio);
      gl.uniform2f(cardU('uImageRatio'), 1, 1);
      gl.activeTexture(gl.TEXTURE0);
      for (i = 0; i < count; i++) {
        if (!cards[i].ready) continue;
        gl.bindTexture(gl.TEXTURE_2D, cards[i].texture);
        gl.uniform1f(cardU('uIndex'), i);
        gl.uniform1f(cardU('uHover'), hover[i]);
        gl.uniform1f(cardU('uDim'), dim[i]);
        gl.uniform1f(cardU('uEntry'), entryOf[i]);
        gl.drawArrays(gl.TRIANGLES, 0, cardVertexCount);
      }
      gl.disable(gl.DEPTH_TEST);

      // pass two: the blur chain, each stage at half the size of the last
      gl.useProgram(blurProgram);
      gl.uniform1i(blurU('uMap'), 0);
      gl.uniform1f(blurU('uSpread'), 4.5);
      var source = sceneTex;
      for (i = 0; i < 4; i++) {
        var w = Math.max(1, canvas.width >> (i + 1)), h = Math.max(1, canvas.height >> (i + 1));
        gl.bindFramebuffer(gl.FRAMEBUFFER, blurFbos[i]);
        gl.viewport(0, 0, w, h);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, source);
        gl.uniform2f(blurU('uTexel'), 1 / w, 1 / h);
        drawQuad();
        source = blurTex[i];
      }

      // pass three: the resolve
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(compositeProgram);
      var bound = [sceneTex, metaTex].concat(blurTex), names = ['uScene', 'uMeta', 'uBlur1', 'uBlur2', 'uBlur3', 'uBlur4'];
      bound.forEach(function (tex, unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(compositeU(names[unit]), unit); });
      gl.uniform2f(compositeU('uResolution'), canvas.width, canvas.height);
      gl.uniform3fv(compositeU('uBackground'), background);
      gl.uniform3fv(compositeU('uAccent'), accentRgb);
      gl.uniform1f(compositeU('uFocusSize'), band);
      gl.uniform1f(compositeU('uDitherScale'), cellPx);
      gl.uniform1f(compositeU('uGrain'), grain ? 1 : 0);
      gl.uniform1f(compositeU('uEntryScale'), 9.5);
      drawQuad();
      gl.activeTexture(gl.TEXTURE0);
    }
    frame = requestAnimationFrame(draw);

    return {
      step: function (by) { step(by); lastInput = performance.now(); },
      go: function (i) { toFront(i); lastInput = performance.now(); },
      active: function () { return active % (opts.unique || count); },
      destroy: function () { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); }
    };
  };
})();
