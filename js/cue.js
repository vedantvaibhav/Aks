/* Cue: the guide. A real 3D orb: the sphere, its face and everything it wears are ray-traced in one small
   WebGL shader, so they turn together in 3D. Plus seat-following, sound and voice.
   Its looks ("Aura", "Bubble" and their quieter cousins, then the older chrome ones) are fills of that one shader.
   Three more are bodies of their own in the same shader: "Pearl" (a milky see-through orb with two soft lights for
   eyes), "Ghost" (a sheet of cloth whose folds and hem keep moving) , "Sprout" (a small sage-green clay bunny)
   and "Bot" (an orange toy robot whose eyes are lights on a dark screen).
   These three have no mouth until they speak, and wear their outfits in their own soft materials (the pearl wears none).
   On the new looks the face is drawn from a handful of numbers (two eyes, two brows, a mouth), so one expression
   melts into the next, the eyes blink and glance about, and the mouth moves while a line is spoken.
   Some expressions swap the eyes for a shape (hearts, stars, spirals). Round the orb it can wear "rays": a ring of
   small pen marks that barely move, one kind per seat (data-rays on .seat). On the hello it fidgets while it waits.
   window.Cue exposes: init(), set({x,y,r}), fx(), gaze(), hop(), look(name), expression(), expressions, accent(kind),
   rays(kind), raysKinds, fidget(on), quip(), setLine(), sayLine(), tell(el, text), don(outfit), at(), style(id),
   styles, faceAlpha(a), state */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));   // always at least 2x, so 3D edges stay smooth
  var PAD = 1.78;                                                     // the canvas reaches this many radii from the centre: room for hats
  var root, canvas, gl, prog, uni = {}, hit, tex;
  var st = { x: innerWidth / 2, y: innerHeight / 2, r: 36, vx: 0, vy: 0 };
  var tg = { x: st.x, y: st.y, r: 36 };
  var active = null, seats = [], lookMouse = [0, 0], mouse = [innerWidth / 2, innerHeight / 2];
  var t0 = performance.now(), cssSize = 0, faceAlpha = 1, fx = { a: 1, s: 1, b: 0 }, gaze = null, hopAt = -1e9;
  var curKey, trav = null, prevX = st.x, prevY = st.y, spin = null, outfit = 'none', wearS = 1, lean = 0;
  var ride = false, riding = false, lastKey, lastDocY = 0, lastScroll = 0, flow = 0, flowSpeed = 0, lastNow = 0, lastR = 0;
  var shown = 0, form = 0, skinId = 0, skinVar = 0, faceKind = 'aura', inkCol = [1, 1, 1], glowAmt = 1, mouthless = false, wearOk = true, tone = 0;
  var ROOT = (document.body && document.body.dataset.root) || '';
  function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function outExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function outBack(t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function outSoft(t) { var c = .9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }   // the same, with only a hint of overshoot

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTime,uR,uFace,uBlink,uWear,uWearS,uForm,uSkin,uEye,uVar;uniform vec2 uDrape;uniform float uTone;uniform mat3 uRot;uniform sampler2D uTex;',
    // the drawn face: [0..3] left and right eye, [4,5] brows, [6,7] mouth, [8] blush, chevron eyes, hue, [9] warmth, glow, grey,
    // star size, [10] how much the eyes are hearts, stars, spirals, four-pointed glints, [11] heart beat, star turn,
    // spiral turn, eye tint (towards pink, or below zero towards yellow)
    'uniform vec4 uF[12];uniform vec3 uInk;',
    'vec4 gA;vec3 gQ;',
    'const float D=7.;',
    // the room the chrome reflects: a bright ceiling, a dark floor, two soft lights
    'vec3 env(vec3 r,float t){',
    '  float y=r.y,x=r.x;',
    '  vec3 c=mix(vec3(.16,.16,.18),vec3(.99),smoothstep(-1.05,.5,y+.15*sin(x*2.+t*.4)));',
    '  float b=sin(y*6.5+x*2.2+t*.55+sin(x*3.+t*.3)*1.6);',
    '  c*=.84+.16*b;',
    '  c+=1.3*exp(-pow((x-.32)*2.6,2.)-pow((y-.5)*4.5,2.));',
    '  c+=.5*exp(-pow((x+.55)*4.,2.)-pow((y+.35)*6.,2.));',
    '  c*=1.-.45*exp(-pow((y+.08)*8.,2.));',
    '  return c;}',
    'float sdTorusZ(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}',
    'float sdRing(vec3 p,float R,vec2 h,float r){vec2 w=abs(vec2(length(p.xz)-R,p.y))-h;return length(max(w,0.))+min(max(w.x,w.y),0.)-r;}',
    'float sdRBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}',
    'float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}',
    'float sdCylX(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.yz)-r,abs(p.x)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}',
    'float sdCylY(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}',
    'float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}',
    'vec2 rot2(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}',
    'vec2 un(vec2 a,vec2 b){return a.x<b.x?a:b;}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    // what Cue is wearing, in the orb's own space (radius 1, +z is the face). Returns distance and material.
    'float longhead(vec3 q);',
    'vec2 wearMap(vec3 q){',
    '  vec2 d=vec2(9.,0.);',
    '  if(uWear<.5)return d;',
    // the bunny's head is narrower and its eyes sit higher: hats ride up between its ears, eyewear moves up to its eyes
    '  float sc=1.;',
    '  if(uForm>1.5&&uForm<2.5){',
    '    if(uWear>1.5&&uWear<2.5||uWear>3.5&&uWear<4.5||uWear>5.5&&uWear<6.5){sc=.8;q=(q-vec3(0.,.24,0.))/sc;}',
    '    else if(uWear>2.5&&uWear<3.5||uWear>4.5&&uWear<5.5){sc=.83;q=(q-vec3(0.,.317,-.09))/sc;}}',
    '  if(uWear<1.5){',                                            // headphones (music)
    '    d=un(d,vec2(max(sdTorusZ(q,1.14,.055),.02-q.y),1.));',
    '    vec3 c=vec3(abs(q.x)-1.1,q.y+.02,q.z);',
    '    d=un(d,vec2(sdCylX(c,.37,.15,.07),1.));',
    '    d=un(d,vec2(sdCylX(c-vec3(.13,0.,0.),.2,.05,.03),2.));',
    '  }else if(uWear<2.5){',                                      // beret (film director)
    '    vec3 p=q-vec3(-.12,.93,0.);p.xy=rot2(p.xy,-.22);',
    '    d=un(d,vec2(sdEll(p,vec3(.84,.25,.8)),3.));',
    '    d=un(d,vec2(sdCap(p,vec3(0.,.23,0.),vec3(.04,.37,0.),.035),3.));',
    '    d=un(d,vec2(length(vec2(length(p.xz)-.5,p.y+.17))-.055,1.));',
    '  }else if(uWear<3.5){',                                      // headset (AR and VR)
    '    vec3 p=q-vec3(0.,.1,.8);p.z+=.3*p.x*p.x;',
    '    d=un(d,vec2(sdRBox(p,vec3(.68,.31,.3),.17),4.));',
    '    d=un(d,vec2(max(sdRing(q-vec3(0.,.1,0.),1.03,vec2(.008,.085),.02),q.z-.7),1.));',
    '  }else if(uWear<4.5){',                                      // hard hat (engineering)
    '    vec3 p=q-vec3(0.,.04,0.);',
    '    float dome=max(length(p)-1.1,.4-q.y);',
    '    float ridge=max(length(p)-1.15,max(abs(q.x)-.09,.5-q.y));',
    '    float brim=sdCylY(vec3(q.x,q.y-.42,(q.z-.12)*.9),1.3,.035,.03);',
    '    d=un(d,vec2(min(min(dome,ridge),brim),6.));',
    '  }else if(uWear<5.5){',                                      // lab goggles (the scientist)
    '    vec3 e=vec3(abs(q.x)-.215,q.y-.06,q.z-.975);',
    '    d=un(d,vec2(sdTorusZ(e,.185,.04),8.));',
    '    d=un(d,vec2(sdCap(q,vec3(-.04,.09,1.01),vec3(.04,.09,1.01),.03),8.));',
    '    d=un(d,vec2(max(sdRing(q-vec3(0.,.06,0.),1.02,vec2(.006,.06),.018),q.z-.92),2.));',
    '  }else if(uWear>8.5){',                                      // round silver glasses, short grey hair, a black polo neck: in six versions (uVar)
    '    float v=uVar;vec3 m=vec3(abs(q.x),q.y,q.z);',
    '    vec3 p=q-vec3(0.,.07,1.0);p.z+=.5*p.x*p.x;',
    '    vec3 e=vec3(abs(p.x)-.285,p.y,p.z);',
    '    {',                                                                                         // the glasses, in every version
    '      d=un(d,vec2(sdTorusZ(e,.19,.015),13.));',
    '      d=un(d,vec2(sdCap(p,vec3(-.1,.03,0.),vec3(.1,.03,0.),.013),13.));',
    '      d=un(d,vec2(length(vec3(abs(p.x)-.085,p.y+.05,p.z+.03))-.022,13.));',                      // the nose pads
    '      vec3 a=vec3(abs(q.x),q.y-.07,q.z);',
    '      d=un(d,vec2(max(max(length(vec2(length(a.xz)-1.012,a.y))-.014,a.z-.86),-a.z-.1),13.));}',
    '    if(v>1.5&&v<3.5)d=un(d,vec2(max(length(e.xy)-.185,abs(e.z)-.02),9.));',                     // 2 and 3: the lenses go dark
    '    d=un(d,vec2(max(length(q)-1.042,max(q.z-.3+.35*q.y,max(q.y-.76,-q.y-.28))),14.));',    // hair round the back and sides, the crown bare
    '    {d=un(d,vec2(sdCylY(q-vec3(0.,-1.2,0.),.47,.4,.16),3.));',                                    // his black mock turtleneck: a tall neck under the chin,
    '      vec3 c=q-vec3(0.,-.86,0.);d=un(d,vec2(length(vec2(length(c.xz)-.45,c.y))-.1,3.));',            // its rolled top,
    '      vec3 c2=q-vec3(0.,-1.12,0.);d=un(d,vec2(length(vec2(length(c2.xz)-.48,c2.y))-.05,3.));',       // a soft fold,
    '      d=un(d,vec2(smin(sdCylY(q-vec3(0.,-1.3,0.),.47,.3,.16),max(sdEll(q-vec3(0.,-2.02,-.04),vec3(1.32,.66,.66)),-q.y-1.62+.07*q.x*q.x),.2),3.));}',   // and his shoulders, sloping away, ending in a clean curved edge like a bust's
    '    if(v>2.5&&v<3.5){',                                                                         // 3: white earphones, their wire meeting under the chin
    '      d=un(d,vec2(length(m-vec3(1.1,-.02,.13))-.075,16.));',
    '      d=un(d,vec2(sdCap(m,vec3(1.09,-.06,.14),vec3(1.06,-.24,.17),.03),16.));',                    // the bud and its stem
    '      d=un(d,vec2(sdCap(m,vec3(1.06,-.24,.17),vec3(.93,-.52,.33),.016),16.));',
    '      d=un(d,vec2(sdCap(m,vec3(.93,-.52,.33),vec3(.46,-.83,.64),.016),16.));',
    '      d=un(d,vec2(sdCap(m,vec3(.46,-.83,.64),vec3(0.,-.99,.8),.016),16.));',
    '      d=un(d,vec2(length(q-vec3(0.,-.99,.8))-.035,16.));',
    '      d=un(d,vec2(sdCap(q,vec3(0.,-.99,.8),vec3(0.,-1.34,.8),.02),16.));}',
    '    if(v>.5&&v<1.5){',                                                                          // 1: a black cap, its peak forward
    '      d=un(d,vec2(max(length(q-vec3(0.,.06,0.))-1.07,.4-q.y-.12*q.z),3.));',
    '      vec3 pk=q-vec3(0.,.47,.92);pk.yz=rot2(pk.yz,-.3);',
    '      d=un(d,vec2(sdEll(pk,vec3(.62,.05,.52)),3.));',
    '      d=un(d,vec2(length(q-vec3(0.,1.13,0.))-.06,3.));}',
    '    if(v>3.5&&v<4.5){',                                                                         // 4: an apple, with a bite out of it
    '      vec3 ap=q-vec3(0.,1.27,0.);',
    '      float apl=max(length(ap*vec3(1.,1.12,1.))-.3,-(length(ap-vec3(.3,.08,.12))-.15));',
    '      d=un(d,vec2(apl,19.));',
    '      d=un(d,vec2(sdCap(ap,vec3(0.,.2,0.),vec3(.03,.38,0.),.02),18.));',
    '      d=un(d,vec2(sdEll(ap-vec3(.12,.36,0.),vec3(.11,.03,.06)),20.));}',
    '    if(v>4.5){',                                                                                // 5: a mortarboard, for the commencement speech
    '      vec3 g=q;g.xy=rot2(g.xy,.1);',
    '      d=un(d,vec2(max(length(g)-1.06,.6-g.y),3.));',
    '      vec3 b=g-vec3(0.,1.1,0.);b.xz=rot2(b.xz,.785);',
    '      d=un(d,vec2(sdRBox(b,vec3(.8,.035,.8),.02),3.));',
    '      d=un(d,vec2(length(g-vec3(0.,1.15,0.))-.06,7.));',
    '      d=un(d,vec2(sdCap(g,vec3(0.,1.15,0.),vec3(.54,1.15,.54),.018),7.));',
    '      d=un(d,vec2(sdCap(g,vec3(.54,1.15,.54),vec3(.57,.74,.57),.018),7.));',
    '      d=un(d,vec2(sdCap(g,vec3(.57,.74,.57),vec3(.57,.56,.57),.05),7.));}',
    '    vec3 nq=q-vec3(0.,-.17,.955);float ns=sdEll(nq,vec3(.125,.15,.14));',                         // a soft round nose
    '    float hd=uForm>3.5?longhead(q*.8+vec3(0.,.28,0.))/.8:length(q)-1.;',                         // the head under it,
    '    ns=smin(ns,max(hd+.05,length(nq)-.34),.21);',                                               // which it grows out of: no seam where they meet
    '    d=un(d,vec2(ns,12.));',
    '    float br=smin(sdCap(m,vec3(.13,.34,.925),vec3(.3,.37,.885),.026),sdCap(m,vec3(.3,.37,.885),vec3(.43,.344,.825),.021),.05);',
    '    d=un(d,vec2(br,14.));',                                                                     // soft dark brows, rising a little: one rounded pad each, bedded into the forehead
    '    vec3 eq=m-vec3(1.,-.02,0.);float es=sdEll(eq,vec3(.11,.2,.15));',                            // ears,
    '    es=smin(es,max(hd+.05,length(eq)-.34),.14);',                                               // growing out of the head the same way
    '    d=un(d,vec2(es,12.));',
    '  }else if(uWear>7.5){',                                      // a wild white mane, a moustache, round dark glasses
    '    float hw=.035*sin(q.x*9.+1.)*sin(q.y*8.+q.z*6.);vec3 m=vec3(abs(q.x),q.y,q.z);',
    '    float mane=sdEll(q-vec3(0.,.28,-.22),vec3(1.2,1.02,1.08));',
    '    mane=smin(mane,length(m-vec3(1.02,.5,.05))-.4,.18);',
    '    mane=smin(mane,length(m-vec3(.72,1.,0.))-.4,.18);',
    '    mane=smin(mane,length(q-vec3(.05,1.2,-.02))-.42,.18);',
    '    mane=smin(mane,length(m-vec3(1.12,.02,-.2))-.36,.18);',
    '    mane=max(mane+hw,-(length(q-vec3(0.,-.32,.95))-1.12));',                                    // the face is left clear
    '    d=un(d,vec2(mane*.8,11.));',
    '    vec3 mq=vec3(abs(q.x)-.2,q.y+.31,q.z-.95);mq.xy=rot2(mq.xy,.3);',
    '    d=un(d,vec2(sdEll(mq,vec3(.26,.115,.13)),11.));',                                           // the moustache, drooping at its ends
    '    d=un(d,vec2(sdCap(m,vec3(.13,.36,.94),vec3(.42,.38,.83),.05),11.));',                       // bushy brows
    '    d=un(d,vec2(sdEll(q-vec3(0.,-.1,1.03),vec3(.16,.17,.17)),12.));',                           // a round nose
    '    vec3 p=q-vec3(0.,.07,1.0);p.z+=.5*p.x*p.x;',
    '    vec3 e=vec3(abs(p.x)-.27,p.y,p.z);',
    '    d=un(d,vec2(sdTorusZ(e,.2,.022),10.));',
    '    d=un(d,vec2(sdCap(p,vec3(-.07,.04,0.),vec3(.07,.04,0.),.018),10.));',
    '    vec3 c=q-vec3(0.,-.84,0.);',
    '    d=un(d,vec2(length(vec2(length(c.xz)-.58,c.y))-.11,16.));',                                 // the shirt collar
    '    d=un(d,vec2(sdEll(q-vec3(0.,-.98,.66),vec3(.1,.13,.08)),17.));',                            // the knot of the tie
    '    d=un(d,vec2(sdCylY(q-vec3(0.,-1.16,0.),.8,.19,.15),15.));',                                 // the jumper
    '  }else if(uWear>6.5){',                                      // black sunglasses, fitted to each face
    // eye x, eye y, how far forward the lenses sit, how much they wrap round; then lens size and the width of the head
    '    vec4 g=uForm>2.5?vec4(.31,.09,.71,0.):uForm>1.5?vec4(.19,.37,.76,.6):uForm>.5?vec4(.27,.08,1.02,.5):vec4(.26,.07,1.03,.5);',
    '    float s=uForm>2.5?1.4:uForm>1.5?1.05:uForm>.5?1.4:1.35,W=uForm>2.5?.93:uForm>1.5?.72:.99,ht=uForm>.5&&uForm<1.5?1.55:1.;',
    '    vec3 p=q-vec3(0.,g.y,g.z);p.z+=g.w*p.x*p.x;',
    '    vec3 l=vec3(abs(p.x)-g.x,p.y,p.z);l.x-=l.y*.18;',                       // a little wider at the top
    '    float le=sdRBox(l,vec3(.15,.105*ht,.014)*s,.085*s);',            // the ghost's eyes are tall: so are its lenses
    '    float fr=max(abs(sdRBox(vec3(l.xy,0.),vec3(.15,.105*ht,0.)*s,.085*s))-.024*s,abs(l.z)-.03*s);',
    '    fr=min(fr,sdCap(l,vec3(-.15,.1*ht,0.)*s,vec3(.15,.1*ht,0.)*s,.035*s));',      // the heavier brow of the frame
    '    fr=min(fr,sdCap(p,vec3(-g.x+.12*s,.07*s,.01),vec3(g.x-.12*s,.07*s,.01),.026*s));',
    // the arms run back along the sides of the head to the ears
    '    vec3 a=vec3(abs(q.x),q.y-g.y-.07*s*ht,q.z*(uForm>1.5&&uForm<2.5?1.12:1.));',
    '    float ar=uForm>2.5?sdCap(a,vec3(g.x+.2*s,0.,g.z-.04),vec3(W,0.,.25),.022):',
    '      max(max(length(vec2(length(a.xz)-W,a.y))-.02,a.z-(g.z-.12)),-a.z-.15);',
    '    d=un(d,vec2(le,9.));d=un(d,vec2(min(fr,ar),10.));',
    '  }else{',                                                    // mortarboard (IIM Ahmedabad)
    '    vec3 p=q;p.xy=rot2(p.xy,.1);',
    '    d=un(d,vec2(max(length(p)-1.06,.6-p.y),3.));',
    '    vec3 b=p-vec3(0.,1.1,0.);b.xz=rot2(b.xz,.785);',
    '    d=un(d,vec2(sdRBox(b,vec3(.8,.035,.8),.02),3.));',
    '    d=un(d,vec2(length(p-vec3(0.,1.15,0.))-.06,7.));',
    '    d=un(d,vec2(sdCap(p,vec3(0.,1.15,0.),vec3(.54,1.15,.54),.018),7.));',
    '    d=un(d,vec2(sdCap(p,vec3(.54,1.15,.54),vec3(.57,.74,.57),.018),7.));',
    '    d=un(d,vec2(sdCap(p,vec3(.57,.74,.57),vec3(.57,.56,.57),.05),7.));',
    '  }',
    '  return vec2(d.x*sc,d.y);}',
    // outfits grow out of the orb and sink back into it when they change
    'vec2 wear(vec3 q){float s=max(uWearS,.02);vec2 d=wearMap(q/s);d.x*=s;return d;}',
    'vec3 wearN(vec3 q){vec2 e=vec2(.004,-.004);return normalize(e.xyy*wear(q+e.xyy).x+e.yyx*wear(q+e.yyx).x+e.yxy*wear(q+e.yxy).x+e.xxx*wear(q+e.xxx).x);}',
    'vec3 shadeWear(vec3 q,float m,vec3 rd){',
    '  vec3 nl=wearN(q),n=uRot*nl;',
    '  vec3 base=vec3(.045);float gloss=.55;',
    '  if(m>1.5&&m<2.5){base=vec3(.29,.28,.9);gloss=.5;}',                                    // indigo accent
    '  else if(m<3.5&&m>2.5){base=vec3(.07,.07,.085);gloss=.08;',                            // felt
    '    if(uWear>8.5&&q.y<-.92&&q.y>-1.5)base*=.9+.1*sin(atan(q.z,q.x)*64.);',
    '    if(uWear>8.5&&q.y<-1.45)base*=1.-.35*smoothstep(-1.5,-1.62,q.y);}',             // (the polo neck is finely ribbed)
    '  else if(m<4.5&&m>3.5){base=vec3(.9,.9,.92);gloss=.35;',                               // headset shell, dark glass at the front
    '    float g=smoothstep(.55,.8,nl.z);base=mix(base,vec3(.03,.03,.05),g);gloss=mix(gloss,1.,g);}',
    '  else if(m>5.5&&m<6.5){base=vec3(.98,.76,.06);gloss=.6;}',                             // hard-hat yellow
    '  else if(m>6.5&&m<7.5){base=vec3(.85,.62,.16);gloss=.5;}',                             // gold tassel
    '  else if(m>7.5&&m<8.5){base=vec3(.1,.1,.12);gloss=.85;}',                              // goggle rims
    '  else if(m>8.5&&m<9.5){base=vec3(.012);gloss=1.;}',                                    // sunglass lenses: black glass
    '  else if(m>19.5){base=vec3(.3,.62,.22);gloss=.3;}',                                     // a leaf
    '  else if(m>18.5){base=mix(vec3(.82,.1,.1),vec3(.95,.3,.16),.5+.5*sin(q.x*9.+q.z*7.));gloss=.75;}',   // a red apple
    '  else if(m>17.5){base=vec3(.16,.11,.08)*(.85+.15*sin(q.x*60.+q.z*40.));gloss=.12;}',    // dark brown hair
    '  else if(m>16.5){base=vec3(.2,.3,.5);gloss=.25;}',                                      // the tie
    '  else if(m>15.5){base=vec3(.95,.95,.93);gloss=.05;}',                                   // a white shirt collar
    '  else if(m>14.5){base=vec3(.87,.62,.2)*(.93+.07*sin(q.y*70.));gloss=.03;}',            // a mustard jumper, ribbed
    '  else if(m>13.5){base=vec3(.15,.15,.17)*(.86+.14*sin(q.y*120.+sin(q.x*30.)*2.));gloss=.1;',       // short charcoal hair
    '    if(uWear>8.5){float gr=smoothstep(.05,-.35,q.y)*smoothstep(.7,.95,abs(q.x));',
    '      base=mix(base*1.5,vec3(.55,.55,.57),clamp(gr,0.,1.)*.35);}}',                              // his: salt and pepper, grey at the temples
    '  else if(m>12.5){base=vec3(.78,.8,.84);gloss=.9;}',                                     // silver rims
    '  else if(m>11.5&&uSkin>9.5&&uWear>8.5){',
    '    vec3 L=normalize(vec3(-.45,.75,.55));float dif=dot(n,L)*.5+.5,fr=pow(1.-max(dot(n,-rd),0.),2.2);',
    '    vec3 c=mix(vec3(.78,.5,.39),vec3(.99,.8,.67),smoothstep(.1,.95,dif));',
    '    c=mix(c,c*.72+vec3(.3,.25,.22),fr*.3);',
    '    c=mix(c,vec3(.95,.58,.46),smoothstep(.84,.98,abs(q.x))*smoothstep(-.1,.5,q.z+.3)*.45);',          // the ears a little redder inside
    '    c=mix(c,c*vec3(1.,.86,.84)+vec3(.03,0.,0.),smoothstep(1.02,1.1,q.z)*(1.-smoothstep(.0,.2,abs(q.x)))*.5);',   // the tip of the nose a touch warmer
    '    return c+vec3(1.)*pow(max(dot(n,normalize(L-rd)),0.),18.)*.07;}',
    '  else if(m>11.5){base=vec3(.97,.72,.6);gloss=.05;',                                    // skin: the nose (lit like the head, below)
    '    if(uWear>8.5){',                                                                    // his ears are redder inside, the tip of his nose a little pink
    '      base=mix(base,vec3(.95,.58,.46),smoothstep(.84,.98,abs(q.x))*smoothstep(-.1,.5,q.z+.3)*.55);',
    '      base=mix(base,vec3(.97,.62,.54),(1.-smoothstep(-.56,-.4,q.y))*smoothstep(.8,.95,q.z)*.6);}',
    '  }',
    '  else if(m>10.5){float an=atan(q.y-.15,q.x),st=.6*sin(an*44.+q.z*16.+sin(q.y*6.+q.x*4.)*2.4)+.4*sin(an*91.+q.z*31.);',   // white hair, in fine strands
    '    base=mix(vec3(.79,.8,.81),vec3(.93,.93,.91),.5+.5*st);gloss=.03;}',
    '  else if(m>9.5){base=vec3(.03,.03,.035);gloss=.6;}',                                    // and their frames
    // on the ghost and the clay character the same things are soft and matte, in a few muted colours of their own
    '  if(uTone>.5&&m<8.5){',
    '    base=vec3(.4,.42,.54);',
    '    if(m>1.5&&m<2.5)base=vec3(.58,.62,.95);',
    '    else if(m>2.5&&m<3.5)base=vec3(.86,.5,.4);',
    '    else if(m>3.5&&m<4.5)base=mix(vec3(.74,.84,.76),vec3(.32,.38,.36),smoothstep(.55,.8,nl.z));',
    '    else if(m>5.5&&m<6.5)base=vec3(.96,.8,.42);',
    '    else if(m>6.5&&m<7.5)base=vec3(.95,.82,.5);',
    '    else if(m>7.5)base=vec3(.66,.62,.88);',
    '    if(uTone<1.5)base=mix(base,vec3(.97),.3);',
    '    gloss=.06;}',
    '  vec3 L=normalize(vec3(-.45,.75,.55));',
    '  float dif=clamp(dot(n,L)*.6+.4,0.,1.);',
    '  float sp=pow(max(dot(n,normalize(L-rd)),0.),mix(14.,80.,gloss));',
    '  float fr=pow(1.-max(dot(n,-rd),0.),4.);',
    '  vec3 rf=env(reflect(rd,n),uTime);',
    '  return base*(.28+.9*dif)+rf*gloss*(.1+.4*fr)+vec3(sp)*gloss*.7;}',
    'vec3 hue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}',
    // the ghost: a sheet of cloth over a round head. It flares towards the hem, its folds deepen on the way down and
    // travel slowly round, the hem rises and falls in waves and the whole skirt trails a little behind as it floats.
    // Two tall oval eye sockets. The distance is scaled down because the folds make it steeper than a true one.
    'float smax(float a,float b,float k){return -smin(-a,-b,k);}',
    'float ghost(vec3 q){',
    // the skirt swings like a pendulum, later the further down it hangs, and trails behind when the ghost flies (uDrape.y)
    '  float sw=smoothstep(.2,-1.2,q.y);sw*=sw*(3.-2.*sw)*.5+.5;',
    '  q.x+=sw*(.11*sin(uTime*1.05+q.y*1.3)+.34*uDrape.y);q.z+=sw*.08*cos(uTime*.8+q.y*1.1);',
    '  float a=atan(q.x,q.z),dn=smoothstep(.4,-1.25,q.y),fa=dn*sqrt(dn);',
    // the folds stay where they hang: they breathe, lean a little from side to side, and ripples run down them to the hem
    '  float f=.6*sin(a*8.+1.3+.45*sin(uTime*.7+q.y*2.2)+.25*sin(q.y*5.+uTime*1.9))*(.82+.18*sin(uTime*1.15+a*2.))',
    '    +.4*sin(a*5.+q.y*1.6+.7*sin(uTime*.5+1.));',
    // as it sinks the skirt fills with air and lifts; as it rises it hangs long and narrow (uDrape.x)
    '  float rad=(.63+.1*dn+.21*dn*dn)*(1.+fa*(.17*f+.07*uDrape.x))+.07*smoothstep(-.75,-1.2,q.y)*max(f,0.);',
    '  float d=length(vec3(q.x,max(q.y-.34,0.),q.z))-rad;',
    '  float hem=-1.16+.05*uDrape.x+.07*sin(a*8.+1.3+.45*sin(uTime*.7-2.4)+uTime*.9)+.05*sin(a*3.-uTime*.7);',
    '  d=smax(d,hem-q.y,.05);',
    // hollow under the skirt, so the hem is a lip of cloth and not a flat base
    '  d=smax(d,-max(d+.07,q.y+.6),.03);',
    '  return d*.5;}',
    // the character: a little sage-green clay bunny, a soft pebble of a body with a cream belly and no arms or legs.
    // One ear stands up and the other leans out; both sway a little.
    'float chara(vec3 q){',
    '  q/=1.2;',
    '  float d=sdEll(q-vec3(0.,-.1,0.),vec3(.66,.8,.58));',
    '  d=smin(d,sdEll(q-vec3(0.,-.45,.02),vec3(.72,.46,.6)),.3);',
    '  float wg=.07*sin(uTime*1.3),wg2=.07*sin(uTime*1.1+1.7);',
    '  vec3 e1=q-vec3(-.25,.88,0.);e1.xy=rot2(e1.xy,-.12-wg);',
    '  vec3 e2=q-vec3(.38,.8,0.);e2.xy=rot2(e2.xy,.62+wg2);',
    '  d=smin(d,sdEll(e1,vec3(.15,.36,.12)),.14);',
    '  d=smin(d,sdEll(e2,vec3(.14,.33,.11)),.14);',
    '  return d*.96;}',
    // the bot: a rounded orange head with a dark glass screen set into its front, black ear pucks, an antenna with a
    // yellow ball that sways a little, and a small body floating just under the head, with two arms: a metal upper arm,
    // a black cuff, a yellow knuckle and a two-fingered metal claw, swinging a little out of step.
    // Returns distance and part: 0 shell, 1 screen, 2 dark trim, 3 yellow, 4 metal
    'vec2 botP(vec3 q){',
    '  q/=1.15;',
    '  vec3 h=q-vec3(0.,.28,0.);',
    '  vec2 d=vec2(sdRBox(h,vec3(.8,.54,.56),.3),0.);',
    '  float sc=sdRBox(h-vec3(0.,0.,.6),vec3(.58,.34,.1),.17);',
    '  d.x=smax(d.x,-sc,.025);if(sc<.012&&h.z>.3)d.y=1.;',
    '  vec3 m=vec3(abs(h.x)-.82,h.y-.02,h.z);',
    '  d=un(d,vec2(sdCylX(m,.21,.09,.05),2.));',
    '  float sw=.05*sin(uTime*1.3);',
    '  d=un(d,vec2(sdCylY(h-vec3(0.,.58,0.),.15,.05,.03),2.));',
    '  d=un(d,vec2(sdCap(h,vec3(0.,.6,0.),vec3(sw,.92,0.),.035),2.));',
    '  d=un(d,vec2(length(h-vec3(sw*1.1,1.,0.))-.13,3.));',
    '  vec3 b=q-vec3(0.,-.62,0.);b.xz*=1.+.25*smoothstep(.25,-.3,b.y);',
    '  d=un(d,vec2(sdRBox(b,vec3(.36,.26,.3),.2),0.));',
    '  float sd=q.x<0.?-1.:1.,aw=.06*sin(uTime*1.5+sd*1.1),ap=.04*cos(uTime*1.2+sd);',
    '  vec3 a=vec3(abs(q.x),q.y-aw,q.z-ap);',
    '  d=un(d,vec2(sdCap(a,vec3(.36,-.52,0.),vec3(.76,-.66,.08),.065),4.));',
    '  d=un(d,vec2(sdCap(a,vec3(.76,-.68,.09),vec3(.88,-.78,.15),.115),2.));',
    '  d=un(d,vec2(length(a-vec3(.95,-.86,.19))-.095,3.));',
    '  vec3 c=a-vec3(.98,-.94,.2);',
    '  float cl=min(sdCap(c,vec3(-.04,0.,0.),vec3(-.12,-.14,.02),.048),sdCap(c,vec3(-.12,-.14,.02),vec3(-.05,-.23,.03),.042));',
    '  cl=min(cl,min(sdCap(c,vec3(.04,0.,0.),vec3(.12,-.13,.0),.048),sdCap(c,vec3(.12,-.13,0.),vec3(.06,-.23,.0),.042)));',
    '  d=un(d,vec2(cl,4.));',
    '  return vec2(d.x*1.15,d.y);}',
    'float bot(vec3 q){return botP(q).x;}',
    // 4 a long head (the Jobs caricature): a ball above the eye line; below it the same ball drawn out 1.4 times as far
    // and narrowing towards the chin. Its own space (hc, hr in main) keeps the ball at radius 1, so glasses, hair and
    // hats sit as they do on the orb; what is painted or worn below the eyes is stretched with it.
    'float longhead(vec3 q){',
    '  vec3 h=(q-vec3(0.,.28,0.))/.8;h.x/=.82;h.z/=.9;',
    '  float rx=length(h.xz),yy=max(-h.y,0.)/1.5;',
    '  rx*=1.+.04*yy*yy;',                                                        // (a little narrower towards the chin)
    '  float f=h.y<0.?pow(pow(rx,4.2)+pow(yy,4.2),.2381)-1.:length(h)-1.;',      // below the eyes the sides fall straighter than a ball's, to a broad jaw and a round chin
    '  return f*.8*.82/1.05;}',
    'float body(vec3 q){return uForm<1.5?ghost(q):uForm<2.5?chara(q):uForm<3.5?bot(q):longhead(q);}',
    'vec3 ghostN(vec3 q){vec2 e=vec2(.004,-.004);return normalize(e.xyy*body(q+e.xyy)+e.yyx*body(q+e.yyx)+e.yxy*body(q+e.yxy)+e.xxx*body(q+e.xxx));}',
    // the colours of the aura, round the ring: orange, pink, violet, blue, cyan, teal, azure, violet, magenta and back.
    // Neighbours always mix cleanly, so no stretch of it turns muddy on a white page. A mood warms or greys it.
    'vec3 pal(float h){',
    '  h=fract(h+uF[8].w);',
    '  vec3 c=vec3(1.,.5,.12);',
    '  c=mix(c,vec3(1.,.3,.6),smoothstep(.05,.15,h));',
    '  c=mix(c,vec3(.6,.3,1.),smoothstep(.15,.26,h));',
    '  c=mix(c,vec3(.2,.4,1.),smoothstep(.26,.37,h));',
    '  c=mix(c,vec3(.05,.78,1.),smoothstep(.37,.5,h));',
    '  c=mix(c,vec3(.08,.86,.66),smoothstep(.5,.62,h));',
    '  c=mix(c,vec3(.14,.55,1.),smoothstep(.62,.73,h));',
    '  c=mix(c,vec3(.66,.28,1.),smoothstep(.73,.84,h));',
    '  c=mix(c,vec3(1.,.24,.6),smoothstep(.84,.93,h));',
    '  c=mix(c,vec3(1.,.5,.12),smoothstep(.93,1.,h));',
    '  if(uSkin<4.5)c=mix(c,mix(vec3(.3,.32,.98),vec3(.1,.74,.98),.5+.5*sin(6.2832*h)),uVar);',
    '  c=mix(c,mix(vec3(1.,.44,.16),vec3(1.,.28,.58),.5+.5*sin(6.2832*h+1.)),uF[9].x);',
    '  return mix(c,vec3(dot(c,vec3(.3,.5,.2))),uF[9].z);}',
    // the aura: four soft loops, each a slightly squashed ring turning slowly its own way, plus a halo that fades out.
    // Returns the colour and how much of it there is (real alpha, so it shows on a white page).
    'vec4 aura(vec2 p,float t){',
    '  float rr=length(p);',
    '  if(rr>1.62)return vec4(0.);',
    '  float th=atan(p.y,p.x)/6.2832-.06,I=0.;vec3 c=vec3(0.);',
    '  for(int k=0;k<4;k++){',
    '    float fk=float(k),a=t*(.2+.06*fk)*(1.-2.*mod(fk,2.))+fk*1.9;',
    '    vec2 q=rot2(p-.04*vec2(cos(a*1.7+fk),sin(a*1.3+fk*2.)),a);',
    '    q.y*=1.07+.03*fk;',
    '    float r=length(q),x=r-(.9-.014*fk),wd=x<0.?.04+.01*fk:.07+.016*fk;',
    '    float g=exp(-x*x/(wd*wd))+.45*exp(-x*x/.0005);',
    '    g*=.58+.42*q.x/max(r,.001);',
    '    c+=pal(th+t*.022+fk*.07+.08*q.y)*g;I+=g;}',
    '  float halo=exp(-max(rr-.93,0.)*7.5)*smoothstep(.7,.93,rr)*mix(.36,.28,uVar);',
    '  c+=pal(th+t*.022)*halo;I+=halo;',
    '  vec3 avg=c/max(I,1e-4);',
    '  avg=mix(avg,vec3(1.),smoothstep(1.2,2.6,I)*.3);',
    '  return vec4(avg,1.-exp(-I*2.1));}',
    // one feature of the face: a rounded box of half-size w,h that can bend into an arc (or a chevron), turn, lose its
    // top to a lid, and have a pupil bitten out of it. Eyes, brows and the mouth are all this one shape.
    'float feat(vec2 p,vec4 a,vec4 b,float sh){',
    '  p-=b.yz;p=rot2(p,-a.w);',
    '  float w=max(a.x,.004),h=max(a.y,.004),bd=a.z,W=w;vec2 s=p;',
    '  if(abs(bd)>.002){',
    // bent: measure along and across the circle through its two ends and its raised middle (or, for a chevron, its two arms)
    '    float R=(w*w+bd*bd)/(2.*bd),aR=abs(R),sg=sign(R),ln=sqrt(w*w+bd*bd);',
    '    vec2 v=vec2(p.x,p.y-.5*bd+R),rl=vec2(abs(p.x),p.y-.5*bd);',
    '    vec2 arc=vec2(aR*atan(v.x,v.y*sg),(length(v)-aR)*sg);',
    '    vec2 chev=vec2(sign(p.x)*dot(rl,vec2(w,-bd))/ln,dot(rl,vec2(bd,w))/ln);',
    '    s=mix(arc,chev,sh);W=mix(aR*asin(min(w/aR,1.)),ln,sh);}',
    '  float r=min(W,h);',
    '  vec2 q=abs(s)-vec2(W,h)+r;',
    '  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;',
    '  d=max(d,s.y-h*(1.-2.*b.x));',
    '  if(b.w>.001)d=max(d,b.w-length(s-vec2(W*.5,h*.5)));',
    '  return d;}',
    // eyes that are a shape: a heart, a five-pointed star, a spiral, a four-pointed glint (the space left between four
    // circles). All true distances, so they glow like the rest.
    'float dot2(vec2 v){return dot(v,v);}',
    'float sdHeart(vec2 p){p.x=abs(p.x);',
    '  if(p.y+p.x>1.)return sqrt(dot2(p-vec2(.25,.75)))-.35355;',
    '  return sqrt(min(dot2(p-vec2(0.,1.)),dot2(p-.5*max(p.x+p.y,0.))))*sign(p.x-p.y);}',
    'float sdStar(vec2 p,float r,float rf){',
    '  const vec2 k1=vec2(.809017,-.587785),k2=vec2(-.809017,-.587785);',
    '  p.x=abs(p.x);p-=2.*max(dot(k1,p),0.)*k1;p-=2.*max(dot(k2,p),0.)*k2;p.x=abs(p.x);p.y-=r;',
    '  vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0.,1.);',
    '  float h=clamp(dot(p,ba)/dot(ba,ba),0.,r);',
    '  return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y);}',
    'float sdSpiral(vec2 p,float R,float ang,float w){',
    '  float r=length(p),th=atan(p.y,p.x)+ang,T=8.2,a=R/T;',
    '  float tn=clamp(th+6.2832*floor((r/a-th)/6.2832+.5),0.,T);',
    '  return length(p-a*tn*vec2(cos(tn-ang),sin(tn-ang)))-w;}',
    // an eye: the usual feature, melting into whichever shape the expression asks for (sized from the eye's own width)
    'float eyeD(vec2 q,vec4 a,vec4 b,float sh,float sd){',
    '  float d=feat(q,a,b,sh);vec4 s=uF[10];float w=s.x+s.y+s.z+s.w;',
    '  vec2 p=q-b.yz;',
    '  if(w>.004){',
    '    float z=a.x,ds=0.;p.x*=sd;',
    '    if(s.x>.004){float k=z*2.45*uF[11].x;ds+=s.x*k*sdHeart(p/k+vec2(0.,.57));}',
    '    if(s.y>.004){float R=z*1.62*uF[9].w;ds+=s.y*(sdStar(rot2(p,uF[11].y),R*.9,.47)-R*.1);}',
    '    if(s.z>.004)ds+=s.z*sdSpiral(p,z*1.5,uF[11].z,z*.2);',
    '    if(s.w>.004){float R=z*2.5*(1.+sd*uF[11].y*1.1);ds+=s.w*(max(1.05*R-length(abs(p)-vec2(R)),length(p)-R*.68)-z*.07);}',
    '    d=mix(d,ds/w,min(w,1.));}',
    '  return d;}',
    // The two caricatures have eyes, not marks: the white stays in its socket and narrows as the eye closes, the iris
    // follows the gaze. (A smiling, shut or shaped eye is still drawn as its line, in face() below.)
    'vec3 eyeR(vec3 col,vec2 q,vec4 A,vec4 B,float k){',
    '  vec2 e0=vec2(sign(B.y)*(uWear>8.5?.3:.262),.07);',                                  // his eyes sit a little wider, in the middle of his glasses
    '  float open=clamp(A.y/.1,0.,1.1)*(1.-.55*B.x);',                                    // a blink shuts it
    '  open=mix(open,max(open,.62),step(.012,abs(A.z)));',                                 // a smile only narrows it
    '  vec2 s=(q-e0)/vec2(.128,.098*max(open,.05));float sd=length(s)-1.;',
    '  float m=(1.-smoothstep(-.07,.03,sd))*k;',
    '  vec3 w=vec3(.97,.96,.94)*(1.-.26*smoothstep(-.3,.95,s.y))*(1.-.1*smoothstep(.3,1.,abs(s.x)));',     // the lid shades the top of the white
    '  vec2 ic=e0+clamp((B.yz-e0)*1.4,vec2(-.055,-.03),vec2(.055,.03));float ir=length(q-ic);',
    '  vec3 iris=mix(vec3(.5,.3,.15),vec3(.2,.1,.05),smoothstep(.02,.064,ir))*(1.+.25*sin(atan(q.y-ic.y,q.x-ic.x)*18.));',
    '  w=mix(w,iris,1.-smoothstep(.06,.068,ir));',
    '  w=mix(w,vec3(.015),1.-smoothstep(.026,.033,ir));',
    '  w=mix(w,vec3(1.),1.-smoothstep(.011,.018,length(q-ic-vec2(.022,.028))));',
    '  col=mix(col,w,m);',
    '  col=mix(col,vec3(.2,.11,.07),(1.-smoothstep(0.,.085,abs(sd)))*smoothstep(-.25,.45,s.y)*.9*k);',     // the lash line
    '  return mix(col,col*.82,(1.-smoothstep(0.,.2,abs(sd-.22)))*smoothstep(.2,.9,s.y)*.5*k);}',          // and the crease above it
    'vec3 face(vec3 col,vec2 q,float z,float aa){',
    '  float d=min(eyeD(q,uF[0],uF[1],uF[8].y,1.),eyeD(q,uF[2],uF[3],uF[8].z,-1.)),db=1e5;',
    '  bool real=uSkin>9.5&&uF[10].x+uF[10].y+uF[10].z+uF[10].w<.004;',                // (hearts, stars and spirals stay marks)
    '  if(uF[4].x>.004)db=min(db,feat(q,vec4(uF[4].x,.023,uF[4].zw),vec4(0.,uF[1].y,uF[1].z+uF[4].y,0.),0.));',
    '  if(uF[5].x>.004)db=min(db,feat(q,vec4(uF[5].x,.023,uF[5].zw),vec4(0.,uF[3].y,uF[3].z+uF[5].y,0.),0.));',
    // a dizzy mouth is a wavy line
    '  if(uSkin>9.5)db=1e5;',                                             // their brows are hair, not marks
    '  if(real){float kr=smoothstep(0.,.3,z)*uFace;col=eyeR(col,q,uF[0],uF[1],kr);col=eyeR(col,q,uF[2],uF[3],kr);d=1e5;}',
    '  vec2 qm=q;qm.y+=uF[10].z*.021*sin((q.x-uF[7].y)*40.+uF[11].z*2.);',
    '  if(uSkin>9.5)qm.y+=uWear>8.5?.2:.28;',                             // they speak from under the nose (and the moustache)
    '  float ma=uF[7].w,dm=feat(qm,uF[6],vec4(uF[7].xyz,0.),0.),k=smoothstep(0.,.3,z)*uFace;',
    // on the pearl the eyes are soft lights: larger, with no hard edge
    '  float sf=uSkin>5.5&&uSkin<6.5?1.:0.;d-=.06*sf;float e0=aa+.085*sf,e1=aa+.04*sf;',
    '  float fe=1.-smoothstep(-e0,e1,d),fo=max(1.-smoothstep(-e0*.6,e1,db),(1.-smoothstep(-e0*.6,e1,dm))*ma);',
    '  float gl=max(exp(-max(min(d,db),0.)*20.),exp(-max(dm,0.)*20.)*ma)*uF[9].y;',
    '  vec2 bq=vec2(abs(q.x)-.47,q.y+.11);',
    '  col=mix(col,vec3(1.,.38,.52),uF[8].x*exp(-bq.x*bq.x*90.-bq.y*bq.y*260.)*.6*k);',
    '  float tn=uF[11].w;vec3 ink=mix(mix(uInk,vec3(1.,.45,.6),max(tn,0.)),vec3(1.,.86,.4),max(-tn,0.));',
    '  col+=mix(ink,vec3(.5,.85,1.),.4)*gl*.3*k;',
    '  col=mix(col,uInk,fo*k);',
    '  return mix(col,ink,fe*k);}',
    'vec3 glint(vec3 col,vec2 q){',
    '  float sh=min(uF[10].x+uF[10].y+uF[10].z+uF[10].w,1.),h=0.;',
    '  for(int i=0;i<2;i++){vec4 a=i==0?uF[0]:uF[2];vec4 b=i==0?uF[1]:uF[3];',
    '    float r=.32*min(a.x,a.y);vec2 c=b.yz+vec2(.3*a.x,.36*a.y);',
    '    h=max(h,(1.-smoothstep(r*.55,r,length(q-c)))*step(.06,a.y)*step(.05,a.x)*(1.-step(.01,abs(a.z))));}',
    '  return mix(col,vec3(1.),h*.92*uFace*(1.-sh));}',
    // fills: 0 liquid chrome, 1 dark glass with spectral ribbons circling the rim, 2 indigo glass, 3 iridescent,
    // 4 the aura's dark heart (its ring is laid over it in main), 5 a glass bubble (uVar 1: a pearl)
    //        6 the pearl: milky glass, 7 the ghost's cloth, 8 the character's clay
    'vec3 skin(vec3 n,vec3 pw,vec3 rd,vec2 p,float t){',
    '  if(uSkin>9.5){',                                                               // 10 a warm matte clay: the two caricatures
    '    vec3 L=normalize(vec3(-.45,.75,.55));float dif=dot(n,L)*.5+.5,fr=pow(1.-max(dot(n,-rd),0.),2.2);',
    '    vec3 c=mix(vec3(.78,.5,.39),vec3(.99,.8,.67),smoothstep(.1,.95,dif));',
    '    c=mix(c,c*.72+vec3(.3,.25,.22),fr*.3);',
    '    if(gQ.z>0.){',
    '      vec2 bq=vec2(abs(gQ.x)-.52,gQ.y+.2);',
    '      c=mix(c,c*vec3(1.,.8,.78)+vec3(.05,0.,0.),exp(-bq.x*bq.x*26.-bq.y*bq.y*40.)*.55);',                    // warm cheeks
    '      if(uWear>8.5){',
    '        float jaw=smoothstep(-.12,-.42,gQ.y)*smoothstep(.95,.5,abs(gQ.x));',
    '        c=mix(c,c*.8+vec3(.1,.1,.11),jaw*.55);',                                                         // a soft shadow of grey stubble
    '        float sm=gQ.y+.47-.4*gQ.x*gQ.x;',
    '        c=mix(c,vec3(.5,.26,.2),(1.-smoothstep(.006,.02,abs(sm)))*smoothstep(.25,.17,abs(gQ.x))*(1.-uF[7].w)*.85);',   // a thin, closed smile
    '      }else{',
    '        float wl=smoothstep(.02,0.,abs(sin((gQ.y-.52)*26.+gQ.x*gQ.x*3.))*.06)*smoothstep(.42,.5,gQ.y)*smoothstep(.8,.7,gQ.y)*smoothstep(.5,.3,abs(gQ.x));',
    '        c*=1.-.13*wl;}}',                                                                                       // three lines across the brow
    '    return c+vec3(1.)*pow(max(dot(n,normalize(L-rd)),0.),18.)*.07;}',
    '  if(uSkin>8.5){',
    '    float m=botP(gQ).y;',
    '    vec3 L=normalize(vec3(-.45,.75,.55));float dif=dot(n,L)*.5+.5,fr=pow(1.-max(dot(n,-rd),0.),3.);',
    '    float sp=pow(max(dot(n,normalize(L-rd)),0.),40.);',
    '    vec3 c=mix(vec3(.93,.42,.02),vec3(1.,.68,.16),smoothstep(.15,.95,dif));',     // glossy orange plastic
    '    if(m>3.5){c=mix(vec3(.3,.31,.34),vec3(.7,.71,.74),smoothstep(.15,.95,dif));',  // brushed metal
    '      return c+env(reflect(rd,n),t)*.08+vec3(1.)*sp*.5;}',
    '    if(m>2.5)c=mix(vec3(.9,.66,.02),vec3(1.,.9,.3),smoothstep(.15,.95,dif));',    // the yellow ball and knuckles
    '    else if(m>1.5)c=mix(vec3(.03),vec3(.16,.16,.18),smoothstep(.2,1.,dif));',     // black trim
    '    else if(m>.5){c=vec3(.015,.02,.045)+vec3(.05,.08,.2)*smoothstep(.5,-.4,gQ.y/1.15-.28)*.6;',   // dark glass
    '      return c+env(reflect(rd,n),t)*.08*(.3+fr)+vec3(1.)*sp*.5;}',
    '    return c*(.9+.1*fr)+vec3(1.)*sp*.35;}',
    '  if(uSkin>7.5){',
    '    vec3 L=normalize(vec3(-.45,.75,.55));float dif=dot(n,L)*.5+.5,fr=pow(1.-max(dot(n,-rd),0.),2.2);',
    '    vec2 be=(gQ.xy-vec2(0.,-.3))/vec2(.4,.42);float bm=(1.-smoothstep(.86,1.,length(be)))*smoothstep(.1,.3,gQ.z);',
    '    vec3 c=mix(vec3(.4,.53,.37),vec3(.73,.83,.62),smoothstep(.1,.95,dif));',
    '    c=mix(c,mix(vec3(.8,.78,.69),vec3(.99,.97,.91),smoothstep(.1,.95,dif)),bm);',  // the belly
    '    c=mix(c,c*.6+vec3(.42),fr*.35);',                                         // a soft clay bloom at the edges
    '    return c+vec3(1.)*pow(max(dot(n,normalize(L-rd)),0.),14.)*.06;}',
    '  if(uSkin>6.5){',
    '    vec3 L=normalize(vec3(-.4,.72,.56));float dif=dot(n,L)*.5+.5;',
    '    vec3 c=mix(vec3(.78,.79,.85),vec3(1.),smoothstep(.2,.9,dif));',
    '    c=mix(c,vec3(1.,.93,.85),smoothstep(.1,-.9,n.y)*.3);',                     // a warm bounce from underneath
    '    return mix(c,vec3(.86,.87,.91),pow(1.-max(dot(n,-rd),0.),3.)*.3);}',
    '  if(uSkin>5.5){',
    '    float r=length(p),fr=1.-max(n.z,0.);vec2 pn=normalize(p+1e-4);',
    '    float cl=.5+.5*sin(p.x*2.6+t*.35+sin(p.y*2.3-t*.27)*1.3);',
    '    vec3 c=vec3(.925,.94,.925);',
    '    c=mix(c,vec3(.72,.85,.78),smoothstep(.95,.3,r)*(.6+.3*cl));',             // mint, gathered towards the middle
    '    vec2 g=p-vec2(.03*sin(t*.4),.2+.04*sin(t*.5));',
    '    c=mix(c,vec3(.74,.77,.97),exp(-dot(g,g)*6.)*.9);',                         // a lilac heart behind the eyes
    '    c=mix(c,vec3(.97,.975,.97),smoothstep(.5,.92,fr));',                       // the milky shell
    '    c*=1.-.1*smoothstep(.88,1.,r)*smoothstep(-.2,.9,dot(pn,vec2(-.8,-.45)));',
    '    c=mix(c,vec3(.72,.74,.73),smoothstep(.965,.995,r)*.4);', // the rim darkens away from the light
    '    float ring=exp(-pow((length(p-vec2(-.04,-.04))-.84)/.06,2.));',
    '    c+=vec3(1.)*ring*smoothstep(.2,.95,dot(pn,vec2(.75,.55)))*.16;',
    '    return c+vec3(1.)*pow(max(dot(n,normalize(vec3(.35,.55,.75))),0.),40.)*.12;}',
    '  if(uSkin>4.5){',
    '    float fr=1.-max(n.z,0.),th=atan(p.y,p.x)/6.2832-.06;',
    '    vec3 ir=pal(th+t*.016+.07*sin(t*.3+p.y*2.4));',
    // two thin crescents of light just inside the rim (top left, and a fainter one opposite) and one small soft glint
    '    vec2 pn=normalize(p+1e-4);float ring=exp(-pow((length(p)-.9)/.022,2.));',
    '    float sheen=ring*(smoothstep(.55,.98,dot(pn,vec2(-.6,.8)))+.35*smoothstep(.75,.99,dot(pn,vec2(.66,-.75))));',
    '    float spec=pow(max(dot(n,normalize(vec3(-.4,.56,.72))),0.),60.);',
    '    if(uVar>.5){',
    '      vec3 c=mix(vec3(.985,.98,.99),vec3(.86,.86,.93),pow(fr,1.2));',
    '      c=mix(c,mix(c,ir,.5),smoothstep(.3,1.,fr));',
    '      c*=.94+.06*dot(n,normalize(vec3(-.4,.7,.6)));',
    '      c=mix(c,vec3(.52,.5,.7),smoothstep(.86,1.,fr)*.5);',
    '      return c+vec3(1.)*(sheen*.6+spec*.5);}',
    // dark glass: colour bleeds in from the rim, most of all low down, where a bubble gathers the light
    '    float low=smoothstep(.45,-1.,n.y);',
    '    vec3 c=vec3(.02,.023,.042)+ir*(pow(fr,1.1)*(.36+.5*low)+.1*low*low);',
    '    c=mix(c,ir*1.08+.16,smoothstep(.36,.9,fr));',
    '    return c+vec3(.92,.96,1.)*(sheen*.6+spec*.14);}',
    '  if(uSkin>3.5){',
    '    vec2 g=p-vec2(-.38,-.34);',
    '    vec3 c=vec3(.014,.018,.036)+vec3(0.,.2,.17)*exp(-dot(g,g)*5.)*.32*(1.-uF[9].z)*(1.-uF[9].x);',
    '    return c+pal(atan(p.y,p.x)/6.2832-.06+t*.022)*smoothstep(.35,.95,length(p))*.13;}',
    '  if(uSkin<.5){',
    '    vec2 w=vec2(sin(pw.y*2.3+t*.9)+.5*sin(pw.x*3.1-t*.7),cos(pw.x*2.1-t*.8)+.5*cos(pw.y*3.7+t*.6));',
    '    vec3 nn=normalize(n+vec3(w*.085,0.));',
    '    vec2 g=nn.xy;float kk=.03*length(g)+.006;',
    '    vec3 c=vec3(env(reflect(rd,normalize(nn+vec3(g*kk,0.))),t).r,env(reflect(rd,nn),t).g,env(reflect(rd,normalize(nn-vec3(g*kk,0.))),t).b);',
    '    float rim=1.-n.z;',
    '    c+=vec3(1.,.5,.12)*smoothstep(.3,.95,rim)*.3*(.5+.5*sin(p.x*4.+t));',
    '    c+=vec3(.15,.45,1.)*smoothstep(.3,.95,rim)*.3*(.5+.5*cos(p.y*4.-t));',
    '    return c;}',
    '  if(uSkin<1.5){',
    '    float rr=length(n.xy),th=atan(n.y,n.x);',
    '    vec3 c=mix(vec3(.01,.13,.12),vec3(.04,.42,.34),smoothstep(-.7,.9,n.y*.55+n.z*.5));',
    '    c+=vec3(.02,.3,.22)*pow(max(n.z,0.),5.)*.5;',
    '    c+=.07*sin(n.x*5.+t*.8+sin(n.y*4.-t*.6)*1.5)*vec3(.1,.9,.6);',
    '    for(int k=0;k<3;k++){float fk=float(k);',
    '      float ring=.78+.1*sin(th*(fk+1.)+t*(.9+.4*fk)+fk*2.1),wd=.115-.018*fk;',
    '      c+=hue(th/6.2832+.62+t*.11+fk*.21)*exp(-pow((rr-ring)/wd,2.))*(.95-.2*fk);}',
    '    c+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.4,.62,.68))),0.),46.)*.3;',
    '    return c;}',
    '  if(uSkin>2.5){',
    '    float fr=pow(1.-max(n.z,0.),2.);',
    '    vec3 c=mix(vec3(.22,.74,.96),vec3(.56,.42,.98),smoothstep(-.55,.6,n.x+.3*n.y+.18*sin(t*.6+pw.y*2.2)));',
    '    c=mix(c,vec3(1.,.62,.4),smoothstep(.05,-.95,pw.y+.3*n.y+.1*sin(t*.5+pw.x*3.))*.9);',
    '    c=mix(c,vec3(.99,.56,.78),fr*.4*(.5+.5*sin(n.y*3.+t)));',
    '    c*=.8+.28*max(dot(n,normalize(vec3(-.4,.7,.6))),0.);',
    '    c+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.3,.78,.55))),0.),26.)*.42;',
    '    c=mix(c,vec3(.18,.14,.5),fr*fr*.4);',
    '    return c;}',
    '  vec3 c=mix(vec3(.27,.25,.9),vec3(.6,.55,1.),smoothstep(.1,.95,n.y*.5+.5+.12*sin(n.x*3.+t*.7)));',
    '  c=mix(c,vec3(.94,.91,1.),pow(max(dot(n,normalize(vec3(-.35,.7,.6))),0.),3.)*.55);',
    '  c=mix(c,vec3(.14,.11,.56),pow(1.-max(n.z,0.),2.4)*.6);',
    '  c+=vec3(1.)*pow(max(dot(n,normalize(vec3(-.4,.62,.68))),0.),64.)*.65;',
    '  return c;}',
    'void main(){',
    '  vec2 p=(gl_FragCoord.xy-uRes*.5)/uR;',
    '  float t=uTime,aa=1.5/uR,k=D/sqrt(D*D-1.);',
    '  gA=vec4(0.);if(uSkin>3.5&&uSkin<4.5)gA=aura(p,t);',
    '  vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(p*k,-D)),lo=ro*uRot,ld=rd*uRot;',
    // where the head is: the whole orb, or the top of the ghost. The face and outfits live in the head's own space.
    '  vec3 hc=uForm>3.5?vec3(0.,.28,0.):uForm>2.5?vec3(0.,.345,0.):uForm>1.5?vec3(0.,-.02,0.):uForm>.5?vec3(0.,.34,0.):vec3(0.);float hr=uForm>3.5?.8:uForm>2.5?.99:uForm>1.5?.9:uForm>.5?.68:1.,ao=1.;',
    '  float ts=1e5,al=0.,out0=1e5;vec3 col=vec3(0.),pw=vec3(0.),n=vec3(0.,0.,1.);',
    '  if(uForm<.5){',
    '    float b=dot(ro,rd),h=b*b-(D*D-1.);out0=length(p)-1.;',
    '    al=1.-smoothstep(1.-aa,1.+aa,length(p));',
    '    if(al>0.){ts=-b-sqrt(max(h,0.));pw=ro+rd*ts;n=normalize(pw);}',
    '  }else{',
    '    float bb=dot(lo,ld),hh=bb*bb-(dot(lo,lo)-(uForm>2.5?3.6:3.1));',
    '    if(hh>0.){',
    '      float sq=sqrt(hh),tt=-bb-sq,te=-bb+sq,md=1e5,tm=tt;bool got=false;',
    '      for(int i=0;i<110;i++){',
    '        if(tt>te)break;',
    '        float d=body(lo+ld*tt);',
    '        if(d<md){md=d;tm=tt;}',
    '        if(d<.0015){got=true;break;}',
    '        tt+=d;}',
    '      out0=md*1.4;al=got?1.:1.-smoothstep(0.,aa,md);',
    // creases (between folds, under an arm) are a little darker
    '      if(al>0.){ts=tm;vec3 pl=lo+ld*tm,nl=ghostN(pl);pw=uRot*pl;n=uRot*nl;ao=clamp(body(pl+nl*.14)/(uForm<1.5?.06:.11),0.,1.);',
    // the inside of the ghost's skirt, seen under the hem, is in shade
    '        if(uForm<1.5)ao*=1.-.35*smoothstep(.1,-.3,dot(normalize(nl.xz+1e-4),normalize(pl.xz+1e-4)))*smoothstep(-.5,-.7,pl.y);',
    '        if(uForm<1.5)ao*=1.-.3*smoothstep(-.3,-.9,nl.y)*smoothstep(-.6,-.9,pl.y);}',
    '    }',
    '  }',
    '  if(al>0.){',
    '    vec3 ql=pw*uRot,qh=(ql-hc)/hr;gQ=uForm>1.5&&uForm<2.5?ql/1.2:ql;',
    '    if(uForm>3.5){gQ=qh;gQ.x/=.82;gQ.z/=.9;if(gQ.y<0.)gQ.y/=1.5;}',                                   // the long head is painted as the ball it was drawn out from
    '    col=skin(n,pw,rd,p,t)*mix(.84,1.,ao);',
    // goggle lenses: a faint blue glass over the eyes
    '    if(uWear>4.5&&uWear<5.5&&qh.z>0.){',
    '      vec3 gq=qh;if(uForm>1.5&&uForm<2.5)gq=(qh-vec3(0.,.317,0.))/.83;',
    '      float ld2=length(vec2(abs(gq.x)-.215*uWearS,gq.y-.06*uWearS))/max(uWearS,.02);',
    '      float lens=1.-smoothstep(.17,.185,ld2);',
    '      col=mix(col,col*vec3(.72,.86,1.)+.06,lens*.7);',
    '      col+=lens*.35*smoothstep(.03,0.,abs(gq.x*.7+gq.y-.12-.1*sign(gq.x)));}',
    // the face is painted on the front of the head, so it turns with it. On the dark and coloured fills it glows white.
    '    vec2 fu=qh.xy/1.25+.5;',
    // the bot's eyes are lights on its screen: they glow, blink and change with the expression
    '    if(uForm>3.5){',
    '      if(qh.z>0.)col=face(col,gQ.xy,qh.z,aa/hr);',
    '    }else if(uForm>2.5){',
    '      if(ql.z>0.){vec2 fq=(ql.xy-vec2(0.,.345))*.7;col=face(col,fq,.3+ql.z,aa*.7);}',
    '    }else if(uForm>1.5){',
    // the character's face is small and sits high on its front: two dots with a catch of light, pink cheeks
    '      vec2 fq=(ql.xy-vec2(0.,.26))*1.25;',
    '      if(ql.z>0.){',
    '        vec2 bq=vec2(abs(fq.x)-.5,fq.y+.1);',
    '        col=mix(col,vec3(1.,.5,.55),exp(-bq.x*bq.x*70.-bq.y*bq.y*190.)*.38*uFace);',
    '        col=glint(face(col,fq,.3+ql.z,aa*1.5),fq);}',
    // the ghost's face: big black eyes painted on the cloth, so they can smile, narrow, turn to hearts or stars
    '    }else if(uForm>.5){',
    '      if(qh.z>0.){vec2 fq=qh.xy*.8;col=glint(face(col,fq,qh.z,aa*.8),fq);}',
    '    }else if(uForm<.5&&uSkin>3.5){',
    '      if(qh.z>0.)col=face(col,qh.xy,qh.z,aa);',
    '    }else if(uForm<.5&&uSkin>.5&&uSkin<1.5){',
    '      vec2 ep=vec2(abs(qh.x)-.2,qh.y-.06);float hh=.105*mix(1.,.12,uBlink);',
    '      float pd=length(vec2(ep.x,max(abs(ep.y)-hh,0.)))-.052;',
    '      col=mix(col,vec3(1.),(1.-smoothstep(-.008,.012,pd))*step(0.,qh.z)*uFace);',
    '      col+=vec3(.5,1.,.85)*exp(-max(pd,0.)*26.)*.22*step(0.,qh.z)*uFace;',
    '    }else if(uForm<.5&&qh.z>0.&&fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){',
    '      vec4 f=texture2D(uTex,vec2((fu.x+uBlink)*.5,1.-fu.y));',
    '      vec3 fc=uSkin<.5?f.rgb:mix(vec3(1.),f.rgb,step(.5,dot(f.rgb,vec3(.33))));',
    '      col=mix(col,fc,f.a*uFace*smoothstep(0.,.3,qh.z));}',
    // the caricatures' glasses have glass in them: a faint sheen over the eyes, and a streak of light
    '    if(uSkin>9.5&&qh.z>0.&&!(uWear>8.5&&uVar>1.5&&uVar<3.5)){',
    '      float lens=1.-smoothstep(.165,.18,length(vec2(abs(qh.x)-(uWear>8.5?.285:.27),qh.y-.07)));',
    '      col=mix(col,col*vec3(.93,.96,1.)+.035,lens*.7);',
    '      col+=lens*.22*smoothstep(.022,0.,abs(qh.x*.7+qh.y-.14-.1*sign(qh.x)));}',
    // whatever it wears casts a soft contact shadow
    '    if(uWear>.5){vec2 wo=wear(qh);float o=wo.x*hr,own=uWear>8.5&&wo.y>11.5&&wo.y<12.5?1.:0.;col*=mix(mix(uWear>6.5?.85:.5,1.,clamp(o*7.+.25,0.,1.)),1.,own);}',
    '    col=clamp(col,0.,1.);',
    '  }',
    // the aura: its dark heart fades out under the ring, and the ring lies over it and past it
    '  if(uSkin>3.5&&uSkin<4.5){',
    '    al*=1.-smoothstep(.82,.97,length(p));',
    '    float a2=gA.a+al*(1.-gA.a);',
    '    col=(gA.rgb*gA.a+col*al*(1.-gA.a))/max(a2,1e-4);al=a2;}',
    // the bubble: a faint halo of its rim colour (the pearl: a soft shadow), and glass you can almost see through
    // the pearl, the ghost and the character: a soft shadow round the edge so a pale body still reads on a white page;
    // the pearl is glass you can partly see through
    '  if(uSkin>5.5){',
    '    float g=exp(-max(out0,0.)*22.)*.06;',
    '    if(uSkin<6.5)al*=mix(.84,1.,smoothstep(.35,.97,length(p)));',
    '    col=mix(vec3(.62,.64,.7),col,min(al*1.4,1.));al=al+(1.-al)*g;}',
    '  if(uSkin>4.5&&uSkin<5.5){',
    '    vec3 hc=uVar>.5?vec3(.5,.5,.66):pal(atan(p.y,p.x)/6.2832-.06+t*.016);',
    '    float g=exp(-max(out0,0.)*(uVar>.5?13.:9.))*(uVar>.5?.2:.42);',
    '    col=mix(hc,col,al);al=al+(1.-al)*g;',
    '    if(uVar<.5)al*=mix(.94,1.,smoothstep(.2,.95,length(p)));}',
    // the ribbons spill a little past the edge as light trails
    '  if(uSkin>.5&&uSkin<1.5&&al<1.){',
    '    float th=atan(p.y,p.x),g=exp(-max(out0,0.)*24.)*(.55+.45*sin(th*2.+t*1.3))*.8;',
    '    vec3 hcol=hue(th/6.2832+.62+t*.11);',
    '    col=mix(hcol,col,al);al=al+(1.-al)*clamp(g,0.,1.);}',
    // the outfit: marched in the head's space, in front of or behind the body
    '  if(uWear>.5){',
    '    vec3 loH=(lo-hc)/hr;',
    '    float bb=dot(loH,ld),hh=bb*bb-(dot(loH,loH)-(uForm>3.5?5.:uWear>8.5?4.2:3.2));',
    '    if(hh>0.){',
    // (at the head's soft rim the hair just behind it is marched too, or a pale hairline shows between hair and head)
    '      float sq=sqrt(hh),tt=-bb-sq,te=min(-bb+sq,al>.98||uWear<8.5?ts/hr:1e5),md=1e5,tm=tt,mm=0.;bool got=false;',
    '      for(int i=0;i<56;i++){',
    '        if(tt>te)break;',
    '        vec2 d=wear(loH+ld*tt);',
    '        if(d.x<md){md=d.x;tm=tt;mm=d.y;}',
    '        if(d.x<.0015){got=true;break;}',
    '        tt+=d.x*.85;}',
    // a ray that grazes the thin hair round the scalp can run out of steps before it reaches it, which left a sliver of
    // bare head between the hair and its edge on some screens: where the ray meets the scalp under the hair, it is hair
    '      if(!got&&uWear>8.5&&ts<1e4){vec3 qs=loH+ld*(ts/hr);vec2 ds=wear(qs);if(ds.x<0.&&ds.y>13.5&&ds.y<14.5){got=true;tm=ts/hr;mm=ds.y;}}',
    '      float cov=got?1.:1.-smoothstep(0.,aa*1.6/hr,md);',     // near misses soften the outfit's edge
    '      if(cov>0.){',
    '        vec3 c=clamp(shadeWear(loH+ld*tm,mm,rd),0.,1.);',
    '        col=mix(col,c,cov);al=al+(1.-al)*cov;}',
    '    }',
    '  }',
    '  gl_FragColor=vec4(col*al,al);}'
  ].join('\n');

  function initGL() {
    canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return false;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; }
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uTime', 'uR', 'uFace', 'uBlink', 'uWear', 'uWearS', 'uForm', 'uSkin', 'uEye', 'uVar', 'uDrape', 'uTone', 'uRot', 'uTex', 'uF', 'uInk'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uni.uTex, 0);
    return true;
  }

  /* ---------- Face: drawn as SVG, then painted onto the sphere as a texture (open eyes on the left, a blink on the right) ---------- */
  var blinkDraw = false;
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
    return '<g' + (blinkDraw ? ' transform="translate(0 46) scale(1 .1) translate(0 -46)"' : '') + '><ellipse cx="' + cx + '" cy="' + (46 + (11 - ry) * .6) + '" rx="8.5" ry="' + ry + '" fill="#0b0b0b"/>' +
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
  var curLook = '', faces = {};
  function paint(name) {
    if (!gl || name !== curLook || !faces[name] || !faces[name].ready) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, faces[name].cv);
  }
  // Cue.look(name) takes any of the expressions, or one of the older names the pages still use; anything else is neutral
  function look(name) {
    var ex = FACES.aura.hasOwnProperty(name) ? name : OLD_NAMES.hasOwnProperty(name) ? OLD_NAMES[name] : 'neutral';
    if (ex !== expr) { expr = ex; exprChanged(); }
    texLook(LOOKS[name] ? name : TEX_NAMES[ex]);
  }
  function texLook(name) {
    name = LOOKS[name] ? name : 'normal';
    if (name === curLook) return;
    curLook = name;
    if (!gl) return;
    if (faces[name]) { paint(name); return; }
    var S = 256, f = faces[name] = { cv: document.createElement('canvas'), ready: false, n: 0 };
    f.cv.width = S * 2; f.cv.height = S;
    [false, true].forEach(function (bl, i) {
      blinkDraw = bl;
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="' + S + '" height="' + S + '">' + LOOKS[name]() + '</svg>';
      blinkDraw = false;
      var img = new Image();
      img.onload = function () { f.cv.getContext('2d').drawImage(img, i * S, 0, S, S); if (++f.n === 2) { f.ready = true; paint(name); } };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }

  /* ---------- The drawn face (the Aura and Bubble looks): the expressions, each a short list of numbers.
     Lengths are in orb radii, measured on the front of the head. An eye is [half-width, half-height, bend, turn, lid,
     dx, dy, pupil, chevron]: bend lifts the middle into an arc (negative: a closed, smiling U), lid cuts the top off
     (0.5 leaves the lower half), chevron sharpens the bend into a "<". A brow is [half-width, height above its eye,
     bend, turn]. The mouth is [half-width, half-height, bend, turn, lid, x, y]. `acc` is the small mark that pops up
     beside the orb, `mood` is [hue shift, warmth, grey] for the ring or rim. `heart`, `star` and `spiral` turn the eyes
     into that shape (the numbers still give their place, their size and the line they blink down to), `glint` into
     four-pointed twinkles that swell in turn, `slow` makes every blink a slow one. ---------- */
  var EXPRESSIONS = ['neutral', 'welcome', 'amused', 'skeptical', 'contemplative', 'delighted', 'deadpan', 'surprised', 'proud', 'affectionate', 'confused', 'playful',
    'smitten', 'starstruck', 'dizzy', 'sleepy', 'sparkle', 'wink', 'cool', 'awake'];
  var OLD_NAMES = { normal: 'neutral', wink: 'playful', smug: 'amused', happy: 'welcome', skeptic: 'skeptical', starry: 'delighted', dizzy: 'confused', surprised: 'surprised', shy: 'affectionate' };
  // the older looks keep their painted faces: each expression borrows the nearest one
  var TEX_NAMES = { neutral: 'normal', welcome: 'happy', amused: 'smug', skeptical: 'skeptic', contemplative: 'normal', delighted: 'happy', deadpan: 'smug', surprised: 'surprised', proud: 'starry', affectionate: 'shy', confused: 'dizzy', playful: 'wink',
    smitten: 'shy', starstruck: 'starry', dizzy: 'dizzy', sleepy: 'smug', sparkle: 'starry', wink: 'wink', cool: 'smug', awake: 'normal', startled: 'surprised' };
  var EX = .26, EY = .08, NF = 48;
  function E(w, h, bend, rot, lid, dx, dy, pupil, chev) { return [w, h, bend || 0, rot || 0, lid || 0, dx || 0, dy || 0, pupil || 0, chev || 0]; }
  function M(w, h, bend, rot, lid, x, y) { return [w, h, bend || 0, rot || 0, lid || 0, x || 0, y == null ? -.22 : y, 1]; }
  var NO_MOUTH = [.04, .018, 0, 0, 0, 0, -.22, 0], NO_BROW = [0, .2, 0, 0];
  var MOODS = {
    neutral: [0, 0, 0], welcome: [.04, .22, 0], amused: [.07, .12, 0], skeptical: [-.03, 0, .3], contemplative: [-.09, 0, .12], delighted: [.05, .34, 0],
    deadpan: [0, 0, .62], surprised: [.16, .16, 0], proud: [.03, .28, 0], affectionate: [0, .82, 0], confused: [-.12, 0, .28], playful: [.2, .1, 0],
    smitten: [0, .7, 0], starstruck: [.05, .3, 0], dizzy: [-.12, 0, .2], sleepy: [-.07, 0, .4], sparkle: [.1, .18, 0], wink: [.2, .1, 0], cool: [-.05, 0, .1], awake: [.03, .1, 0], startled: [.16, .16, 0]
  };
  var FACES = {
    aura: {
      neutral: { l: E(.064, .165), r: E(.064, .165) },
      welcome: { l: E(.135, .04, .085, .06), r: E(.135, .04, .085, -.06) },
      amused: { l: E(.125, .095, 0, -.1, .5, 0, .05), r: E(.125, .095, 0, .16, .5, 0, .065), m: M(.07, .026, -.04, .3, 0, .04, -.22) },
      skeptical: { l: E(.125, .09, 0, -.04, .5, 0, .04), r: E(.105, .105, 0, .06, .5, 0, .06), br: [.11, .22, .055, .16] },
      contemplative: { l: E(.07, .1, 0, 0, 0, .05, .08, .05), r: E(.07, .1, 0, 0, 0, .05, .09, .05), m: M(.026, .026, 0, 0, 0, .1, -.16), acc: 'dots' },
      delighted: { l: E(.13, .042, .085, .05), r: E(.13, .042, .085, .14), m: M(.105, .105, -.015, .04, .5, 0, -.15), acc: 'spark' },
      deadpan: { l: E(.105, .03), r: E(.105, .03) },
      surprised: { l: E(.058, .175, 0, .07, 0, 0, .03), r: E(.058, .175, 0, -.07, 0, 0, .03), m: M(.032, .032, 0, 0, 0, .01, -.25), acc: 'spark' },
      proud: { l: E(.13, .038, -.075), r: E(.13, .038, -.075) },
      affectionate: { l: E(.125, .042, .085), r: E(.125, .042, .085), acc: 'heart' },
      confused: { l: E(.058, .125, 0, .36, 0, 0, -.035), r: E(.058, .125, 0, .36, 0, 0, .035), acc: 'question' },
      playful: { l: E(.064, .165), r: E(.125, .04, .08, .12, 0, 0, .02), acc: 'spark' },
      smitten: { l: E(.12, .12, 0, 0, 0, -.025), r: E(.12, .12, 0, 0, 0, .025), m: M(.05, .022, -.04, 0, 0, 0, -.28), heart: 1 },
      starstruck: { l: E(.12, .12, 0, 0, 0, -.025), r: E(.12, .12, 0, 0, 0, .025), m: M(.036, .042, 0, 0, 0, 0, -.29), star: 1 },
      dizzy: { l: E(.12, .12, 0, 0, 0, -.025), r: E(.12, .12, 0, 0, 0, .025), m: M(.09, .017, 0, 0, 0, 0, -.28), spiral: 1 },
      sleepy: { l: E(.125, .11, 0, .14, .52, 0, -.01), r: E(.125, .11, 0, -.14, .52, 0, -.01), m: M(.03, .024, 0, 0, 0, .015, -.27), acc: 'zzz', slow: 1 },
      sparkle: { l: E(.105, .105, 0, 0, 0, -.02), r: E(.105, .105, 0, 0, 0, .02), m: M(.046, .02, -.035, 0, 0, 0, -.28), glint: 1 },
      cool: { l: E(.175, .165, 0, 0, .45, 0, .06), r: E(.175, .165, 0, 0, .45, 0, .06), bl: [.275, .012, 0, 0], br: [.275, .012, 0, 0], m: M(.06, .022, -.035, .22, 0, .03, -.3) },
      wink: { l: E(.09, .034, .105, -1.5708, 0, 0, 0, 0, 1), r: E(.075, .15), m: M(.062, .024, -.045, -.15, 0, -.02, -.25), acc: 'spark' },
      awake: { l: E(.082, .15), r: E(.082, .15), m: M(.045, .02, -.03, 0, 0, 0, -.27) },
      startled: { l: E(.07, .17, 0, .05, 0, 0, .03), r: E(.07, .17, 0, -.05, 0, 0, .03), bl: [.085, .26, .04, .22], br: [.085, .26, .04, -.22], m: M(.034, .036, 0, 0, 0, 0, -.28) }
    },
    bubble: {
      neutral: { l: E(.054, .135), r: E(.054, .135), m: M(.045, .02) },
      welcome: { l: E(.14, .036, .1), r: E(.14, .036, .1), m: M(.06, .024, -.05), acc: 'spark' },
      amused: { l: E(.14, .09, 0, -.05, .5, 0, .05), r: E(.14, .09, 0, .14, .5, 0, .065), m: M(.062, .024, -.045, .32, 0, .02, -.22) },
      skeptical: { l: E(.14, .095, 0, -.03, .5, 0, .05), r: E(.058, .135), br: [.115, .28, .06, .26] },
      contemplative: { l: E(.12, .036, -.075, -.1, 0, -.02, -.02), r: E(.1, .036, -.065, .2, 0, -.02, 0), m: M(.05, .02, 0, .4, 0, .11, -.2), acc: 'dots' },
      delighted: { l: E(.145, .038, .11), r: E(.145, .038, .11), m: M(.095, .095, -.01, 0, .5, 0, -.15), acc: 'spark' },
      deadpan: { l: E(.13, .025), r: E(.13, .025), m: M(.04, .019) },
      surprised: { l: E(.06, .15), r: E(.06, .15), bl: [.085, .27, .045, .2], br: [.085, .27, .045, -.2], m: M(.038, .058, 0, 0, 0, 0, -.26), acc: 'spark' },
      proud: { l: E(.135, .036, -.08), r: E(.135, .036, -.08), m: M(.05, .023, -.04), acc: 'sparkle' },
      affectionate: { l: E(.135, .036, .1), r: E(.135, .036, .1), m: M(.054, .024, -.045), blush: 1, acc: 'heart' },
      confused: { l: E(.054, .115, 0, 0, 0, 0, -.03), r: E(.054, .125, 0, 0, 0, 0, 0), bl: [.095, .26, .03, .34], br: [.1, .29, .06, .16], m: M(.046, .02, 0, .35, 0, .06, -.22), acc: 'question' },
      playful: { l: E(.054, .135), r: E(.085, .032, .115, 1.5708, 0, 0, 0, 0, 1), m: M(.054, .024, -.045, 0, 0, .02, -.22), acc: 'spark' },
      smitten: { l: E(.115, .115, 0, 0, 0, -.025), r: E(.115, .115, 0, 0, 0, .025), m: M(.054, .024, -.045, 0, 0, 0, -.27), blush: 1, heart: 1 },
      starstruck: { l: E(.115, .115, 0, 0, 0, -.025), r: E(.115, .115, 0, 0, 0, .025), m: M(.038, .05, 0, 0, 0, 0, -.29), star: 1 },
      dizzy: { l: E(.115, .115, 0, 0, 0, -.025), r: E(.115, .115, 0, 0, 0, .025), m: M(.09, .017, 0, 0, 0, 0, -.28), spiral: 1 },
      sleepy: { l: E(.125, .105, 0, .13, .52, 0, -.01), r: E(.125, .105, 0, -.13, .52, 0, -.01), m: M(.032, .026, 0, 0, 0, .015, -.26), acc: 'zzz', slow: 1 },
      sparkle: { l: E(.1, .1, 0, 0, 0, -.02), r: E(.1, .1, 0, 0, 0, .02), m: M(.05, .022, -.04, 0, 0, 0, -.27), glint: 1 },
      cool: { l: E(.17, .16, 0, 0, .45, 0, .06), r: E(.17, .16, 0, 0, .45, 0, .06), bl: [.275, .012, 0, 0], br: [.275, .012, 0, 0], m: M(.06, .022, -.04, .22, 0, .03, -.29) },
      wink: { l: E(.085, .032, .115, -1.5708, 0, 0, 0, 0, 1), r: E(.06, .135), m: M(.058, .024, -.045, -.15, 0, -.02, -.24), acc: 'spark' },
      awake: { l: E(.07, .135), r: E(.07, .135), m: M(.05, .022, -.035, 0, 0, 0, -.25) },
      startled: { l: E(.06, .15), r: E(.06, .15), bl: [.085, .27, .045, .2], br: [.085, .27, .045, -.2], m: M(.038, .05, 0, 0, 0, 0, -.27) }
    }
  };
  // the character's face is the bubble's with its tall oval eyes made into round dots
  FACES.dot = {};
  Object.keys(FACES.bubble).forEach(function (name) {
    var f = FACES.bubble[name], o = FACES.dot[name] = {}, k;
    for (k in f) o[k] = f[k];
    ['l', 'r'].forEach(function (side) { var e = f[side]; if (!e[2] && !e[4] && e[1] > e[0] * 1.5) { e = e.slice(); e[0] = .078; e[1] = Math.min(.1, e[1] * .7); o[side] = e; } });
  });
  // the ghost's face is the aura's with its plain tall eyes made into big black ovals
  FACES.ghost = {};
  Object.keys(FACES.aura).forEach(function (name) {
    var f = FACES.aura[name], o = FACES.ghost[name] = {}, k;
    for (k in f) o[k] = f[k];
    ['l', 'r'].forEach(function (side) { var e = f[side]; if (!e[2] && !e[4] && e[1] > e[0] * 1.5) { e = e.slice(); e[0] = .13; e[1] = .2 * e[1] / .165; o[side] = e; } });
  });
  // flatten each face into the forty numbers the shader reads, so morphing is a plain blend of two lists
  Object.keys(FACES).forEach(function (kind) {
    Object.keys(FACES[kind]).forEach(function (name) {
      var f = FACES[kind][name], v = f.v = new Float32Array(NF), m = f.m || NO_MOUTH, bl = f.bl || NO_BROW, br = f.br || NO_BROW, mood = MOODS[name] || MOODS.neutral, i;
      for (i = 0; i < 8; i++) { v[i] = f.l[i]; v[8 + i] = f.r[i]; v[24 + i] = m[i]; }
      v[5] -= EX; v[13] += EX; v[6] += EY; v[14] += EY;
      for (i = 0; i < 4; i++) { v[16 + i] = bl[i]; v[20 + i] = br[i]; }
      v[32] = f.blush || 0; v[33] = f.l[8]; v[34] = f.r[8]; v[35] = mood[0]; v[36] = mood[1]; v[38] = mood[2];
      v[40] = f.heart || 0; v[41] = f.star || 0; v[42] = f.spiral || 0; v[43] = f.glint || 0;
    });
  });
  var expr = 'neutral', F = new Float32Array(FACES.aura.neutral.v), U = new Float32Array(NF);
  var nextBlink = 1800, blink = { t0: -1e9, c: 65, h: 35, o: 130 }, popAt = -1e9, landAt = -1e9, nodAt = -1e9;
  var eyeAt = [0, 0], talking = false, talkAmt = 0, wordAt = -1e9, tilt = 0;
  var idle = { next: 3200, type: '', t0: 0, dur: 0, x: 0, y: 0 };
  // the waiting routine (Cue.fidget): the face it wears meanwhile, where its eyes are, what it does next and when
  var fid = { on: false, face: 'awake', faceUntil: 0, gx: 0, gy: 0, gz: null, glanceAt: 0, beatAt: 0, lastG: 3, bag: [], q: [], raysUntil: -1e9 };
  function ease2(t) { return t * t * (3 - 2 * t); }
  function blinkNow(now, slow) { blink.t0 = now; blink.c = slow ? 170 : 65; blink.h = slow ? 230 : 35; blink.o = slow ? 300 : 130; }
  function blinkVal(now) {
    var e = now - blink.t0;
    if (e < 0) return 0;
    if (e < blink.c) return ease2(e / blink.c);
    e -= blink.c; if (e < blink.h) return 1;
    e -= blink.h; return e < blink.o ? 1 - ease2(e / blink.o) : 0;
  }
  function faceNow() { var set = FACES[faceKind] || FACES.aura; return set[fid.on ? fid.face : expr] || set.neutral; }
  // a new expression: the eyes close for an instant on the way, and its mark pops up (once Cue has landed, if it is flying)
  function exprChanged() {
    var now = performance.now();
    if (!reduce) { blinkNow(now); nextBlink = now + 1400 + Math.random() * 2600; popAt = now + 120; }
    accWant = true;
    if (!trav) showAccent();
  }
  // small things Cue does on its own while it sits: a glance, a slow blink, a little squash, a tilt of the head
  function idleStep(now) {
    if (idle.type && now > idle.t0 + idle.dur) idle.type = '';
    if (reduce || now < idle.next) return;
    idle.next = now + 2400 + Math.random() * 4200;
    if (trav || spin || shown < .5 || fid.on) return;        // while it fidgets, the fidgeting decides what happens
    var r = Math.random(), a = faceNow().acc;
    idle.t0 = now; idle.dur = 0;
    if (r < .36 || talking) { idle.type = 'glance'; idle.dur = 650 + Math.random() * 900; idle.x = (Math.random() < .5 ? -1 : 1) * (.045 + Math.random() * .035); idle.y = (Math.random() - .35) * .05; }
    else if (r < .54) { blinkNow(now, true); nextBlink = now + 1600 + Math.random() * 2400; }
    else if (r < .72) nodAt = now;
    else if (r < .88 || !a) { idle.type = 'tilt'; idle.dur = 1000 + Math.random() * 900; idle.x = (Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 3.5); }
    else showAccent();
  }
  // this frame's face: ease toward the expression, then lay the living things over it (blink, gaze, speech, surprise)
  function faceStep(now, dt, lx, ly) {
    var T = faceNow().v, k = reduce ? 1 : 1 - Math.exp(-dt * 11), i, e;
    for (i = 0; i < NF; i++) F[i] += (T[i] - F[i]) * k;
    U.set(F);
    if (!reduce && now > nextBlink) { blinkNow(now, !!faceNow().slow); nextBlink = now + (Math.random() < (fid.on ? .26 : .16) ? 250 : fid.on ? 1500 + Math.random() * 2200 : 1900 + Math.random() * 3600); }
    var b = blinkVal(now), pe = (now - popAt) / 420, pop = pe > 0 && pe < 1 ? Math.sin(Math.PI * Math.min(1, pe * 1.6)) * (1 - pe) : 0;
    talkAmt += ((talking ? 1 : 0) - talkAmt) * Math.min(1, dt * 10);
    var wp = Math.exp(-Math.max(0, now - wordAt - 50) / 150), open = talkAmt * (.22 + .78 * wp * (.6 + .4 * Math.sin(now * .026)));
    // the eyes lead the head: they dart toward where Cue is looking, and toward where it is flying
    var gx = lx * .05, gy = -ly * .036;
    if (idle.type === 'glance') { gx += idle.x; gy += idle.y; }
    if (fid.on) { gx += fid.gx; gy += fid.gy; }
    if (trav) { gx += Math.max(-1, Math.min(1, st.vx / 12)) * .04; gy -= Math.max(-1, Math.min(1, st.vy / 12)) * .028; }
    e = reduce ? 1 : 1 - Math.exp(-dt * 20);
    eyeAt[0] += (gx - eyeAt[0]) * e; eyeAt[1] += (gy - eyeAt[1]) * e;
    for (i = 0; i < 16; i += 8) {
      var h = U[i + 1] * (1 + .2 * pop + .05 * talkAmt * wp), shut = Math.min(h, .02);
      U[i] *= 1 + .1 * b + .06 * pop;
      U[i + 1] = h + (shut - h) * b;
      U[i + 2] *= 1 - .5 * b;
      U[i + 5] += eyeAt[0]; U[i + 6] += eyeAt[1] - .012 * b;
      U[i + 7] *= 1 - b;
    }
    U[17] += .035 * pop; U[21] += .035 * pop;
    // shaped eyes close like any others: they melt back to a line for the blink. Hearts beat a little, stars twinkle
    // (a small turn and swell), spirals turn slowly; still when motion is reduced.
    var tm = now / 1000;
    U[40] *= 1 - b; U[41] *= 1 - b; U[42] *= 1 - b; U[43] *= 1 - b;
    U[39] = reduce ? 1 : 1 + .05 * Math.sin(tm * 2.3 + 1);
    U[44] = reduce ? 1 : 1 + .045 * Math.sin(tm * 3.7) + .12 * pop;
    U[45] = reduce ? 0 : .16 * Math.sin(tm * 1.25);
    U[46] = reduce ? .6 : (tm * 1.4) % 6.28318;
    U[47] = F[40] - F[41];
    // speaking: the mouth opens on each word and flutters between them; a face with no mouth grows a small one to talk with
    U[31] = Math.max(U[31], Math.min(1, talkAmt * 1.4));
    U[25] += open * .042; U[24] += (Math.max(U[24] * .82, .04) - U[24]) * open * .6;
    U[29] += eyeAt[0] * .5; U[30] += eyeAt[1] * .5 - open * .012;
    if (mouthless) {
      var oo = Math.min(1, open * 1.25);
      U[24] = .042 + .026 * oo; U[25] = .012 + .066 * oo; U[26] = U[27] = U[28] = 0;
      U[29] = eyeAt[0] * .5; U[30] = -.25 + eyeAt[1] * .5 - oo * .02; U[31] = Math.min(1, talkAmt * 1.6);
    }
    U[37] = glowAmt;
    return b;
  }

  /* ---------- The marks beside the orb: spark lines, a heart, a question mark, thought dots, a sparkle. They pop in,
     stay a moment and fade. Plain SVG over the canvas, coloured to read on a white page. ---------- */
  var acc = null, accTimer = 0, accOn = false, accWant = false, accPos = '';
  var ACCENTS = {
    spark: '<g fill="none" stroke="#ff9d1c" stroke-width="3.6" stroke-linecap="round"><path class="s" d="M10 22 L14 7"/><path class="s" d="M18 27 L31 16"/><path class="s" d="M22 34 L35 32"/></g>',
    heart: '<path class="s" fill="#ff5277" transform="rotate(12 20 20)" d="M20 33 C8 24 4 17 7 11.5 C10 6.5 17 7 20 13 C23 7 30 6.5 33 11.5 C36 17 32 24 20 33 Z"/>',
    question: '<g class="s"><path fill="none" stroke="#7a5cff" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" d="M13 13 C13 4.5 28 4.5 28 13 C28 19 20.5 19 20.5 26.500"/><circle cx="20.5" cy="35" r="2.8" fill="#7a5cff"/></g>',
    dots: '<g fill="#8a8fa8"><circle class="s" cx="8" cy="32" r="2.8"/><circle class="s" cx="18" cy="23" r="3.7"/><circle class="s" cx="31" cy="12" r="4.8"/></g>',
    zzz: '<g fill="none" stroke="#8a7cf0" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path class="s" d="M5 27 h8.5 l-8.5 9 h8.5"/><path class="s" d="M18 9 h13 l-13 13.5 h13"/></g>',
    sparkle: '<g fill="#ffb21c"><path class="s" d="M16 8 Q17.5 21.5 30 23 Q17.5 24.5 16 38 Q14.5 24.5 2 23 Q14.5 21.5 16 8 Z"/><path class="s" d="M32 2 Q32.8 8.2 39 9 Q32.8 9.8 32 16 Q31.2 9.8 25 9 Q31.2 8.2 32 2 Z"/></g>'
  };
  var ACC_CSS = '.buddy-acc{position:absolute;left:0;top:0;pointer-events:none;opacity:0;visibility:hidden}' +
    '.buddy-acc svg{display:block;width:100%;height:100%;overflow:visible}' +
    '.buddy-acc.on{opacity:1;visibility:visible}' +
    '.buddy-acc.on .s{transform-box:fill-box;transform-origin:0% 100%;animation:cue-acc-pop .48s cubic-bezier(.3,1.7,.45,1) both}' +
    '.buddy-acc.on .s:nth-child(2){animation-delay:.08s}.buddy-acc.on .s:nth-child(3){animation-delay:.16s}' +
    '.buddy-acc.k-heart.on .s,.buddy-acc.k-question.on .s,.buddy-acc.k-sparkle.on .s{transform-origin:50% 60%}' +
    '.buddy-acc.k-heart.on .s{animation:cue-acc-pop .48s cubic-bezier(.3,1.7,.45,1) both,cue-acc-beat 1.1s ease-in-out .5s 2}' +
    '.buddy-acc.k-question.on .s{animation:cue-acc-pop .48s cubic-bezier(.3,1.7,.45,1) both,cue-acc-wag 1s ease-in-out .5s 2}' +
    '.buddy-acc.out{opacity:0;visibility:visible;transform:translate(6%,-12%);transition:opacity .45s ease,transform .45s ease}' +
    '@keyframes cue-acc-pop{0%{opacity:0;transform:scale(.1)}50%{opacity:1}100%{opacity:1;transform:scale(1)}}' +
    '@keyframes cue-acc-beat{0%,100%{transform:scale(1)}40%{transform:scale(1.16)}}' +
    '@keyframes cue-acc-wag{0%,100%{transform:rotate(0)}30%{transform:rotate(-9deg)}70%{transform:rotate(9deg)}}' +
    '@media (prefers-reduced-motion:reduce){.buddy-acc.on .s{animation:none!important}.buddy-acc.out{transition:none}}';
  function showAccent(kind, hold) {
    kind = ACCENTS[kind] ? kind : faceNow().acc;
    accWant = false;
    if (!acc) return;
    clearTimeout(accTimer);
    if (!kind) { if (accOn) hideAccent(); return; }
    acc.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true">' + ACCENTS[kind] + '</svg>';
    acc.className = 'buddy-acc k-' + kind;
    void acc.offsetWidth;                                 // start the pop again from the top
    acc.className += ' on'; accOn = true; accPos = '';
    accTimer = setTimeout(hideAccent, hold || 2600);
  }
  function hideAccent() {
    clearTimeout(accTimer);
    if (!acc || !accOn) return;
    acc.className = acc.className.replace(' on', '') + ' out';
    accTimer = setTimeout(function () { accOn = false; acc.className = 'buddy-acc'; }, 500);
  }

  /* ---------- Rays: a ring of small pen marks round the orb, outside its glow, in the page's two pen colours. Each kind
     is a short list of marks worked out once; a frame only nudges them (a few degrees of drift, a little breathing in
     length, a wobble) and strokes them on a 2D canvas that sits under the orb and moves with it. A seat picks its kind
     with data-rays; they fade out when Cue sets off or shows one of its marks, and unfold again when it has landed. ---------- */
  var RAY_KINDS = ['none', 'sun', 'burst', 'wiggle', 'dots', 'crown', 'zigzag', 'confetti', 'hearts'];
  var TAU = Math.PI * 2, RTOP = 2.55;                    // the rays' canvas is as wide as the orb's, and taller: hearts float up
  var rays = { cv: null, ctx: null, kind: 'none', cur: 'none', a: 0, bloom: 1, t: 0, calm: 0, col: ['#f2c230', '#8b5cf6'], css: 0, top: 0, inked: false, sig: '', set: {} };
  function rayInk() {
    try {
      var cs = getComputedStyle(document.documentElement);
      rays.col = [cs.getPropertyValue('--mark').trim() || '#f2c230', cs.getPropertyValue('--mark-2').trim() || '#8b5cf6'];
    } catch (e) {}
  }
  function setRays(kind) {
    kind = RAY_KINDS.indexOf(kind) > 0 ? kind : 'none';
    if (kind !== rays.kind) { rays.kind = kind; if (kind !== 'none') rayInk(); }
    return kind;
  }
  // a mark: t its type, a its angle (0 is to the right, a quarter turn is down), d how far out it starts and len how
  // long it is (both in orb radii), c which pen, ph its own phase. The same every time: the "random" is seeded.
  function rayMarks(kind) {
    if (rays.set[kind]) return rays.set[kind];
    var m = rays.set[kind] = [], seed = RAY_KINDS.indexOf(kind) * 7919 + 13, i, n;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    if (kind === 'sun') for (n = 16, i = 0; i < n; i++) m.push({ t: 'line', a: i / n * TAU + (rnd() - .5) * .07, d: 1.27, len: (i % 2 ? .14 : .29) * (.9 + rnd() * .2), c: i % 2, ph: rnd() * TAU });
    else if (kind === 'burst') for (n = 9, i = 0; i < n; i++) m.push({ t: 'taper', a: (i + .35) / n * TAU + (rnd() - .5) * .3, d: 1.25, len: .24 + rnd() * .18, w: .045 + rnd() * .02, c: i % 3 === 1 ? 1 : 0, ph: rnd() * TAU });
    else if (kind === 'wiggle') for (n = 10, i = 0; i < n; i++) m.push({ t: 'wave', a: (i + .5) / n * TAU + (rnd() - .5) * .1, d: 1.26, len: .3 + rnd() * .08, amp: .05, fq: 8 + rnd() * 2, c: i % 2, ph: rnd() * TAU });
    else if (kind === 'dots') {
      for (n = 9, i = 0; i < n; i++) m.push({ t: 'dot', a: i / n * TAU + (rnd() - .5) * .12, d: 1.31, len: 0, rad: .042 + rnd() * .018, orb: .06, dr: 0, c: 0, ph: rnd() * TAU });
      for (n = 7, i = 0; i < n; i++) m.push({ t: 'dot', a: (i + .5) / n * TAU + (rnd() - .5) * .2, d: 1.56, len: 0, rad: .03 + rnd() * .016, orb: -.045, dr: 0, c: 1, ph: rnd() * TAU });
    } else if (kind === 'crown') for (i = -2; i <= 2; i++) m.push({ t: 'pin', a: -Math.PI / 2 + i * .5, d: 1.26, len: [.32, .21, .13][Math.abs(i)], rad: .058, c: 0, ph: rnd() * TAU });
    else if (kind === 'zigzag') for (n = 9, i = 0; i < n; i++) m.push({ t: 'zig', a: (i + .2) / n * TAU + (rnd() - .5) * .14, d: 1.27, len: .27 + rnd() * .07, amp: .06, sg: i % 2 ? 1 : -1, c: i % 2, ph: rnd() * TAU });
    else if (kind === 'confetti') for (n = 15, i = 0; i < n; i++) m.push({ t: ['dash', 'dot', 'dash', 'tri', 'dot'][i % 5], a: (i + .5) / n * TAU + (rnd() - .5) * .22, d: 1.3 + rnd() * .3, len: .11 + rnd() * .04, rad: .034 + rnd() * .014, rot: rnd() * TAU, c: (i * 7 + (i % 3 ? 0 : 1)) % 2, ph: rnd() * TAU });
    else if (kind === 'hearts') for (i = 0; i < 4; i++) m.push({ t: 'heart', i: i, c: i % 2, ph: rnd() * TAU });
    return m;
  }
  function raysSize() {
    var top = Math.ceil(cssSize / 2 * RTOP / PAD), h = Math.ceil(cssSize / 2) + top, cv = rays.cv;
    rays.css = cssSize; rays.top = top;
    cv.width = Math.round(cssSize * dpr); cv.height = Math.round(h * dpr);
    cv.style.width = cssSize + 'px'; cv.style.height = h + 'px'; cv.style.top = (cssSize / 2 - top) + 'px';
  }
  function heartPath(c) { c.moveTo(0, .36); c.bezierCurveTo(-.66, -.06, -.34, -.6, 0, -.24); c.bezierCurveTo(.34, -.6, .66, -.06, 0, .36); }
  // draw this frame's marks: R is the orb's radius in CSS pixels, g how far they have unfolded, tt their own slow clock
  function raysDraw(R, g, tt, alpha) {
    var c = rays.ctx, m = rayMarks(rays.cur), lw = Math.max(1.25, R * .06), drift = Math.sin(tt * .42) * .07, pass, fillRun, i, j, k, a, D, L, ca, sa, x, y, u, o, q, n;
    c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = alpha;
    if (rays.cur === 'hearts') {
      // small hearts leave the top right one after another, sway as they rise, and fade
      for (i = 0; i < m.length; i++) {
        u = (tt / 6.4 + i / m.length) % 1;
        o = Math.min(1, u * 7) * (1 - ease2(Math.max(0, (u - .62) / .38)));
        q = R * (.3 + .07 * (i % 2)) * (.5 + .5 * ease2(Math.min(1, u * 3.5))) * g;
        x = R * (.84 + .14 * Math.sin(u * 4.4 + i * 1.9) + u * (.08 + .12 * (i % 2))); y = -R * (1.04 + u * 1.1);
        c.save(); c.translate(x, y); c.rotate(.28 * Math.sin(u * 5 + i * 2.1)); c.scale(q, q);
        c.globalAlpha = alpha * o; c.fillStyle = rays.col[m[i].c];
        c.beginPath(); heartPath(c); c.fill(); c.restore();
      }
      return;
    }
    // one stroked path and one filled path for each pen
    for (pass = 0; pass < 4; pass++) {
      fillRun = pass > 1;
      c.strokeStyle = c.fillStyle = rays.col[pass % 2];
      c.beginPath(); n = 0;
      for (i = 0; i < m.length; i++) {
        k = m[i];
        // a crown's spike is stroked in one pen and its bead filled in the other
        if (k.t === 'pin' ? (fillRun ? k.c === pass % 2 : k.c !== pass % 2) : (k.c !== pass % 2 || fillRun !== (k.t === 'dot' || k.t === 'taper'))) continue;
        n++;
        a = k.a + drift * (k.dr == null ? 1 : k.dr) + Math.sin(tt * .9 + k.ph) * .024 + (k.orb || 0) * tt;
        D = (k.d * (form ? 1.13 : 1) + Math.sin(tt * .7 + k.ph * 1.3) * .014) * R;
        L = k.len * (1 + .13 * Math.sin(tt * 1.2 + k.ph)) * g * R;
        ca = Math.cos(a); sa = Math.sin(a);
        if (k.t === 'line') { c.moveTo(ca * D, sa * D); c.lineTo(ca * (D + L), sa * (D + L)); }
        else if (k.t === 'pin') {
          if (!fillRun) { c.moveTo(ca * D, sa * D); c.lineTo(ca * (D + L), sa * (D + L)); }
          else { q = k.rad * R * g; o = D + L + q * 2.1; c.moveTo(ca * o + q, sa * o); c.arc(ca * o, sa * o, q, 0, TAU); }
        }
        else if (k.t === 'taper') {
          q = k.w * R * g; o = D + q;
          c.moveTo(ca * o - sa * q, sa * o + ca * q); c.arc(ca * o, sa * o, q, a + Math.PI / 2, a + Math.PI * 1.5);
          c.lineTo(ca * (D + L), sa * (D + L)); c.closePath();
        }
        else if (k.t === 'wave') {
          for (j = 0; j <= 8; j++) {
            u = j / 8; o = D + L * u; q = k.amp * R * (.35 + .65 * u) * Math.sin(u * k.fq + tt * 1.5 + k.ph);
            x = ca * o - sa * q; y = sa * o + ca * q;
            if (j) c.lineTo(x, y); else c.moveTo(x, y);
          }
        }
        else if (k.t === 'zig') {
          q = k.amp * R * k.sg * (1 + .18 * Math.sin(tt * 1.3 + k.ph));
          for (j = 0; j < 4; j++) {
            o = D + L * j / 3; u = j % 2 ? q : -q;
            x = ca * o - sa * u; y = sa * o + ca * u;
            if (j) c.lineTo(x, y); else c.moveTo(x, y);
          }
        }
        else if (k.t === 'dot') { q = k.rad * R * g * (1 + .1 * Math.sin(tt * 1.1 + k.ph)); c.moveTo(ca * D + q, sa * D); c.arc(ca * D, sa * D, q, 0, TAU); }
        else {
          // confetti: a dash or a tiny triangle, each turning a little about its own middle
          o = k.rot + .3 * Math.sin(tt * .6 + k.ph); q = k.len * R * g * (k.t === 'tri' ? .62 : .5); x = ca * D; y = sa * D;
          if (k.t === 'dash') { c.moveTo(x - Math.cos(o) * q, y - Math.sin(o) * q); c.lineTo(x + Math.cos(o) * q, y + Math.sin(o) * q); }
          else { for (j = 0; j < 3; j++) { u = o + j * TAU / 3; if (j) c.lineTo(x + Math.cos(u) * q, y + Math.sin(u) * q); else c.moveTo(x + Math.cos(u) * q, y + Math.sin(u) * q); } c.closePath(); }
        }
      }
      if (n) { if (fillRun) c.fill(); else c.stroke(); }
    }
  }
  function raysStep(now, dt) {
    if (!rays.ctx) return;
    var want = now < fid.raysUntil ? 'sun' : curKey === 'park' ? 'none' : rays.kind;
    if (want !== rays.cur && (reduce || rays.a < .02)) { rays.cur = want; rays.bloom = 0; }
    // out of the way while Cue travels and while one of its marks (a spark, a question mark) is showing in the same place
    var show = rays.cur !== 'none' && rays.cur === want && !trav && !accOn && shown > .5 ? 1 : 0;
    if (reduce) { rays.a = show; rays.bloom = 1; }
    else {
      rays.a += (show - rays.a) * Math.min(1, dt * (show ? 6.5 : 12));
      if (show) rays.bloom = Math.min(1, rays.bloom + dt / .6);
      // a line being spoken has the floor: they slow down and step back a little
      rays.calm += ((talking ? 1 : 0) - rays.calm) * Math.min(1, dt * 3);
      rays.t += dt * (1 - .6 * rays.calm);
    }
    var c = rays.ctx;
    if (rays.a < .012) {
      if (rays.inked) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rays.cv.width, rays.cv.height); rays.inked = false; }
      return;
    }
    if (rays.css !== cssSize) { raysSize(); rays.inked = false; }
    if (reduce) {
      // still: drawn once, and again only if the kind or the size changes
      var sig = rays.cur + '|' + cssSize + '|' + st.r.toFixed(1) + '|' + rays.col[0];
      if (rays.inked && sig === rays.sig) return;
      rays.sig = sig;
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, rays.cv.width, rays.cv.height);
    c.setTransform(dpr, 0, 0, dpr, cssSize / 2 * dpr, rays.top * dpr);
    var b = rays.bloom, g = reduce ? 1 : 1 + 2.3 * Math.pow(b - 1, 3) + 1.3 * Math.pow(b - 1, 2);
    raysDraw(st.r, g, reduce ? 1.7 : rays.t, rays.a * (1 - .3 * rays.calm));
    rays.inked = true;
  }

  /* ---------- Waiting (Cue.fidget): while Cue has nothing to say and someone has to choose, it keeps its eyes open and
     looks alive. A glance every second or so (left, right, down at the buttons, back at you), blinks, and every few
     seconds one small extra beat. All of it runs off the frame loop, so switching it off simply stops it. ---------- */
  var FID_LOOKS = [[-.8, -.1], [.8, -.05], [0, .78], [0, 0], [-.5, .55], [.55, .5], [-.6, -.42], [.65, -.36]];
  var FID_BEATS = ['brows', 'wink'];                 // only the face plays: the orb itself holds still while it waits
  var ptr = { x: 0, y: 0, at: -1e9 };
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { ptr.x = e.clientX; ptr.y = e.clientY; ptr.at = performance.now(); } }, { passive: true });
  function fidLook(x, y, ms, now) {
    fid.gz = gaze = { x: x, y: y, ms: ms || 360, until: now + 2600 };
    fid.gx = x * .07; fid.gy = -y * .055;             // the eyes go further than the head, and get there first
  }
  function fidFace(name, ms, now) { fid.face = name; fid.faceUntil = now + ms; nextBlink = now + ms + 500 + Math.random() * 1200; popAt = now + 60; }
  function fidLater(ms, fn, now) { fid.q.push({ at: now + ms, fn: fn }); }
  function fidget(on) {
    on = !!on;
    if (on === fid.on) return on;
    var now = performance.now();
    fid.on = on; fid.face = 'awake'; fid.faceUntil = 0; fid.q.length = 0; fid.gx = fid.gy = 0;
    if (on) { fid.glanceAt = now + 450; fid.beatAt = now + 2400 + Math.random() * 1200; }
    else {
      // back to whatever look was set, looking wherever it was looking before
      if (gaze && gaze === fid.gz) gaze = null;
      fid.gz = null; fid.raysUntil = -1e9; idle.type = ''; idle.next = now + 2200 + Math.random() * 2000;
    }
    if (!reduce && on) { blinkNow(now); nextBlink = now + 1300 + Math.random() * 1500; }
    return on;
  }
  function fidgetStep(now) {
    if (!fid.on || reduce) return;
    var i, g, beat;
    if (fid.faceUntil && now > fid.faceUntil) { fid.face = 'awake'; fid.faceUntil = 0; }
    while (fid.q.length && now >= fid.q[0].at) fid.q.shift().fn(now);
    if (trav || spin || shown < .5) return;
    if (now >= fid.beatAt) {
      // one extra beat, never the same twice running: each comes round once before any repeats
      if (!fid.bag.length) { fid.bag = FID_BEATS.slice().sort(function () { return Math.random() - .5; }); if (fid.bag[0] === fid.lastBeat) fid.bag.push(fid.bag.shift()); }
      beat = fid.lastBeat = fid.bag.shift();
      fid.beatAt = now + 4000 + Math.random() * 2000; fid.glanceAt = now + 1300;
      if (beat === 'brows') { fidLook(0, 0, 240, now); fidFace('startled', 780, now); }
      else if (beat === 'tilt') { idle.type = 'tilt'; idle.t0 = now; idle.dur = 1250; idle.x = (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 3); fidLook(idle.x > 0 ? .35 : -.35, -.1, 420, now); }
      else if (beat === 'hop') { hopAt = now; popAt = now + 60; fidLook(0, -.25, 260, now); }
      else if (beat === 'rays') { fid.raysUntil = now + 2100; popAt = now + 200; fidLook(0, -.3, 300, now); fid.glanceAt = now + 1700; }
      else if (beat === 'peek') {
        fidLook(0, .95, 300, now); fid.glanceAt = now + 1900;
        fidLater(640, function (t) { blinkNow(t); fidLook(0, -.7, 300, t); }, now);
        fidLater(1280, function (t) { fidLook(0, 0, 340, t); }, now);
      }
      else if (beat === 'wink') { fidLook(0, 0, 260, now); fidFace('wink', 720, now); }
      else { nodAt = now; fidLook(0, .2, 260, now); fidLater(300, function (t) { blinkNow(t); }, now); fidLater(560, function (t) { blinkNow(t); }, now); }
      return;
    }
    if (now - ptr.at < 3500) {
      // a pointer is about: the eyes follow it
      var fx = (ptr.x - st.x) / Math.max(200, innerWidth * .42), fy = (ptr.y - st.y) / Math.max(200, innerHeight * .42);
      fx = Math.max(-1, Math.min(1, fx)); fy = Math.max(-1, Math.min(1, fy));
      fid.gz = gaze = { x: fx, y: fy, ms: 140, until: now + 600 };
      fid.gx = fx * .07; fid.gy = -fy * .055;
      fid.glanceAt = now + 1200;
      return;
    }
    if (now >= fid.glanceAt) {
      // back to the viewer about one time in three, otherwise somewhere new
      if (fid.lastG !== 3 && Math.random() < .34) i = 3;
      else do { i = Math.floor(Math.random() * FID_LOOKS.length); } while (i === fid.lastG || i === 3);
      fid.lastG = i; g = FID_LOOKS[i];
      fidLook(g[0], g[1], 300 + Math.random() * 140, now);
      if (Math.random() < .3) { blinkNow(now); nextBlink = now + 1200 + Math.random() * 2000; }
      fid.glanceAt = now + 1000 + Math.random() * 600;
    }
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
      on: (function () { try { return localStorage.getItem('cue-voice-on') !== 'off'; } catch (e) { return true; } })(),
      unlock: function () { var c = make(); if (c && c.state === 'suspended') c.resume().catch(function () {}); },
      set: function (v) {
        this.on = v; try { localStorage.setItem('cue-voice-on', v ? 'on' : 'off'); } catch (e) {}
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
      // a firmer click with a little weight under it (a paragraph of the journey locking into place)
      tock: function () { var c = live(); if (!c) return; var t = c.currentTime; tone(c, 'sine', 1320, env(c, .1, .002, .06, t), t, .07, 1760); tone(c, 'sine', 190, env(c, .2, .003, .07, t), t, .09, 110); hiss(c, 'bandpass', 3400, 1.2, env(c, .09, .001, .016, t), t, .02); },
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
  var talkAt = -1e9, unlockedAt = -1e9;
  // The list under the sound button (Cue's voices and looks, Start over) is hidden for now: the button only turns the
  // sound off and on. Set this to true to bring the list back; nothing else needs changing.
  window.CUE_CHOOSER = false;
  var Voice = window.Voice = (function () {
    var a = new Audio(), timers = [], done = null;
    a.preload = 'auto';
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function stop() { clear(); talking = false; if (!a.paused) a.pause(); if (done) { var d = done; done = null; d(false); } }
    function say(text, onWord) {
      stop();
      // a look with a voice of its own (VOICE.looks) speaks only in that voice: a line it has no recording of shows as text
      var key = String(text).replace(/\s+/g, ' ').trim(), VO = window.VOICE || {}, vid = (VO.looks && VO.looks[styleId]) || Voice.id, set = VO.lines && VO.lines[vid], v = set && set[key], n = key.split(' ').length;
      return new Promise(function (res) {
        done = res; talking = true;                         // Cue's mouth moves for as long as this is true
        function finish(ok) { if (done === res) { done = null; clear(); talking = false; res(ok); } }
        // no recording, sound off, or the browser blocked playback: show the words at reading pace with the chatter blips
        function fallback() {
          clear();
          for (var i = 0; i < n; i++) (function (i) { timers.push(setTimeout(function () { if (onWord) onWord(i); wordAt = performance.now(); if (i % 2 === 0) Sound.word(); }, i * 70)); })(i);
          timers.push(setTimeout(function () { finish(true); }, n * 70 + 300));
        }
        if (!v || !Sound.on || reduce) { fallback(); return; }
        var started = false;
        a.onplaying = function () {
          if (started || done !== res) return; started = true;
          var t0 = performance.now() - a.currentTime * 1000;
          v.words.forEach(function (ms, i) { timers.push(setTimeout(function () { if (onWord) onWord(i); talkAt = wordAt = performance.now(); }, Math.max(0, t0 + ms - performance.now()))); });
        };
        a.onended = function () { if (done === res) { for (var i = 0; i < n; i++) if (onWord) onWord(i); finish(true); } };
        a.src = ROOT + v.src; a.volume = .95;
        var p = a.play();
        if (p && p.catch) p.catch(function (err) { if (err && err.name === 'NotAllowedError') held(); if (done === res) fallback(); });
      });
    }
    document.addEventListener('sound-change', function (e) { if (!e.detail) stop(); });
    // Browsers keep a page quiet until the visitor has touched it. When that happens the line shows as text, a small
    // "tap to hear Cue" pill appears, and the first tap or key anywhere unlocks the voice and says the line again.
    var waiting = false, EVS = ['pointerdown', 'keydown', 'touchend'];
    function held() {
      if (!waiting) { waiting = true; EVS.forEach(function (ev) { addEventListener(ev, unlock, true); }); }
      // The pill stays, pinned at the bottom centre, until the voice is unlocked: the visitor can scroll on without the
      // voice (the lines still show as text), but the way to turn it on is always in sight.
      document.documentElement.classList.add('voice-held');
    }
    function unlock() {
      if (!waiting) return; waiting = false; unlockedAt = performance.now();
      EVS.forEach(function (ev) { removeEventListener(ev, unlock, true); });
      document.documentElement.classList.remove('voice-held');
      Sound.unlock();
      // play the audio element once, silently, inside the tap: Safari only lets an element play after that
      try { a.muted = true; var q = a.play(); if (q && q.then) q.then(function () { a.pause(); a.muted = false; }, function () { a.muted = false; }); else a.muted = false; } catch (e) { a.muted = false; }
      setTimeout(function () { document.dispatchEvent(new CustomEvent('voice-unlocked')); }, 30);
    }
    var list = (window.VOICE && window.VOICE.voices) || [], saved = null;
    if (window.CUE_CHOOSER) try { saved = localStorage.getItem('cue-voice'); } catch (e) {}
    var pick = list.filter(function (x) { return x.id === saved; })[0] || list[0] || { id: '' };
    return { say: say, stop: stop, id: pick.id, list: list, use: function (id) { this.id = id; try { localStorage.setItem('cue-voice', id); } catch (e) {} } };
  })();

  /* ---------- Seats & speech ---------- */
  // a line is one span per word: the whole line shows in grey and each word turns dark as it is spoken
  function lookOwn() { var L = window.CONTENT && window.CONTENT.buddy && window.CONTENT.buddy.looks; return (L && L[styleId]) || null; }
  function lineFor(say) {
    var own = lookOwn(), key = (say.getAttribute('data-c') || '').replace('buddy.lines.', '');
    return own && own.lines && own.lines[key] != null ? own.lines[key] : say.dataset.base || '';      // a look may leave a seat without a line ("")
  }
  // the look has changed: every seat shows that look's line (or its usual one again)
  function relabel() {
    if (typeof seats === 'undefined' || !seats) return;
    seats.forEach(function (seat) {
      var say = seat.querySelector('.seat-say'); if (!say || say.dataset.base == null) return;
      var t = lineFor(say); if (t === say.dataset.line) return;
      say.dataset.line = t; setLine(say, t); if (seat.classList.contains('said')) showAll(say);
    });
  }
  function setLine(say, text) {
    var nl = text.indexOf('\n'), m = text.match(/^(.+?[.!?])(\s|$)/), lead = (nl >= 0 ? text.slice(0, nl).trim() : m ? m[1] : text).split(/\s+/).length;
    // a line break in the line, or data-split on its element, puts what follows the first part on a line of its own
    var cut = nl >= 0 || (say.dataset.split != null && m && m[1].length < text.length) ? lead - 1 : -1;
    text = text.trim();
    say.innerHTML = text.split(/\s+/).map(function (w, i) { return '<span class="w' + (i < lead ? ' lead' : '') + '">' + w + '</span>' + (i === cut ? '<br>' : ''); }).join(' ');
    twoLines(say);
  }
  // The rule beside a section heading: what Steve says is never more than two lines. First the type gives a little
  // (down to 13.5px); if it still needs a third line (a long line on a phone), it is shown like subtitles: a sentence
  // or two at a time, each part at most two lines, turning over as he says it.
  function linesOf(say) {
    var tops = [], ws = say.querySelectorAll('.w');
    for (var i = 0; i < ws.length; i++) { if (ws[i].offsetParent === null) continue; var t = ws[i].offsetTop; if (tops.indexOf(t) < 0) tops.push(t); }
    return tops.length;
  }
  function setPage(say, k) {
    say.dataset.pg = k;
    say.querySelectorAll('.w').forEach(function (w) { w.style.display = +w.dataset.pg === k ? '' : 'none'; });
  }
  function twoLines(say) {
    if (!say.closest('.sec-head')) return;
    say.classList.remove('paged'); say.style.fontSize = '';
    if (!say.offsetWidth || linesOf(say) <= 2) return;
    var fs = parseFloat(getComputedStyle(say).fontSize);
    while (linesOf(say) > 2 && fs > 13.5) { fs -= .5; say.style.fontSize = fs + 'px'; }
    if (linesOf(say) <= 2 || reduce) return;
    say.querySelectorAll('br').forEach(function (b) { b.remove(); });
    if (linesOf(say) <= 2) return;
    var ws = [].slice.call(say.querySelectorAll('.w')), pages = [], cur = [], sent = [];
    function fits(list) { ws.forEach(function (w) { w.style.display = list.indexOf(w) > -1 ? '' : 'none'; }); return linesOf(say) <= 2; }
    function add(group) {
      if (fits(cur.concat(group))) { cur = cur.concat(group); return; }
      if (cur.length) pages.push(cur);
      cur = [];
      if (fits(group)) { cur = group; return; }
      group.forEach(function (w) { if (fits(cur.concat([w]))) cur.push(w); else { pages.push(cur); cur = [w]; } });
    }
    ws.forEach(function (w, i) { sent.push(w); if (/[.!?]["')]?$/.test(w.textContent) || i === ws.length - 1) { add(sent); sent = []; } });
    if (cur.length) pages.push(cur);
    pages.forEach(function (pg, k) { pg.forEach(function (w) { w.dataset.pg = k; }); });
    say.classList.add('paged'); setPage(say, 0);
  }
  function showAll(say) { say.querySelectorAll('.w').forEach(function (w) { w.classList.add('on'); }); }
  // say the line out loud, showing each word as it comes; a newer line cuts this one short (its words all show at once)
  function sayLine(say) {
    if (reduce) { showAll(say); return Promise.resolve(); }
    var ws = say.querySelectorAll('.w'), paged = say.classList.contains('paged');
    return Voice.say(say.textContent, function (i) {
      if (!ws[i]) return;
      if (paged && +ws[i].dataset.pg !== +say.dataset.pg) setPage(say, +ws[i].dataset.pg);      // subtitles turn over with the voice
      ws[i].classList.add('on');
    }).then(function (ok) {
      showAll(say);
      if (paged) setTimeout(function () { if (say.classList.contains('paged')) setPage(say, 0); }, 2600);      // then back to the start
      return ok;
    });   // ok is false when it was cut short
  }
  function tell(say, text) {
    Voice.stop();
    return new Promise(function (res) {
      var had = !reduce && say.textContent.trim();
      say.classList.add('swap');
      setTimeout(function () { say.dataset.line = text; setLine(say, text); say.classList.remove('swap'); sayLine(say).then(res); }, had ? 140 : 0);
    });
  }
  function prepSeat(seat) {
    var say = seat.querySelector('.seat-say');
    if (!say || say.dataset.base != null) return;
    say.dataset.base = say.textContent.trim(); say.dataset.line = lineFor(say); setLine(say, say.dataset.line);
  }
  function speak(seat) {
    look(seat.dataset.look || 'normal');
    setRays(seat.dataset.rays);
    if (!seat.hasAttribute('data-hero-seat')) don(seat.dataset.wear || 'none');      // each section, something new to wear
    seat.classList.add('said');                         // a line only shows once Cue is there to say it
    if (seat.dataset.spoken) { var sy = seat.querySelector('.seat-say'); if (sy) more(seat, sy); return; }
    seat.dataset.spoken = '1';
    var say = seat.querySelector('.seat-say'); if (!say) return;
    // a line is said once: not again on the way back up the page, nor after a reload or a visit to another page in the
    // same sitting. Then it simply stands there, complete.
    var line = say.dataset.line || say.textContent.trim();
    if (!line) return;
    if (heard(line)) { showAll(say); more(seat, say); return; }
    // on a case study page the line just stands there as it is scrolled to: nothing is said and nothing ticks
    if (document.body.dataset.page === 'sub') { heard(line, true); showAll(say); return; }
    heard(line, true); sayOwn(seat, say, function () { more(seat, say); });
  }
  // A look may have a second thing to say at a seat for whoever stays there (lines.<seat>More): said once, a few seconds
  // after the first, if Cue is still at that seat and nothing else is being said.
  function more(seat, say) {
    var own = lookOwn(), key = (say.getAttribute('data-c') || '').replace('buddy.lines.', ''), text = own && own.lines && own.lines[key + 'More'];
    if (!text || heard(text)) return;
    setTimeout(function () {
      if (active !== seat || quipNow || ownBusy || document.documentElement.classList.contains('intro-on') || heard(text)) return;
      heard(text, true); ownBusy = seat;
      tell(say, text).then(function () { if (ownBusy === seat) ownBusy = null; });
    }, 4200);
  }
  // The seat's own line has the floor while it is being said: a click on Cue waits for it (see the click, in init).
  var ownBusy = null;
  function sayOwn(seat, say, then) { ownBusy = seat; sayLine(say).then(function (ok) { if (ownBusy === seat) { ownBusy = null; if (then && ok !== false) then(); } }); }
  // A reload is a fresh start: everything is said again. Going to another page and back in the same sitting is not.
  try { var navs = performance.getEntriesByType && performance.getEntriesByType('navigation'); if (navs && navs[0] && navs[0].type === 'reload') sessionStorage.removeItem('cue-said'); } catch (e) {}
  function heard(line, mark) {
    try {
      var a = JSON.parse(sessionStorage.getItem('cue-said') || '[]');
      if (!mark) return a.indexOf(line) > -1;
      if (a.indexOf(line) < 0) { a.push(line); sessionStorage.setItem('cue-said', JSON.stringify(a)); }
    } catch (e) {}
    return false;
  }
  /* A click also gets a quip: one short line from CONTENT.buddy.quips, said in the caption of the seat Cue is at (and
     out loud when the voice has a clip for it). Afterwards the seat's own line comes back, complete and unspoken.
     A seat with no caption just hears it. Never the same quip twice running. */
  var quipNow = null, quipTimer = 0, lastQuip = -1, quipAt = -1e9, clickTurn = {};
  // Where the seat's caption cannot be seen (Cue waiting in the corner, Cue in the bar on a phone, a seat with no line),
  // the joke shows in a small note beside Cue instead.
  var noteEl = null, noteT = 0;
  function note(text, ms) {
    if (!noteEl) { noteEl = document.createElement('p'); noteEl.className = 'buddy-note'; noteEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(noteEl); }
    clearTimeout(noteT);
    noteEl.textContent = text; noteEl.classList.toggle('top', lastKey === 'dock');
    void noteEl.offsetWidth; noteEl.classList.add('on');
    noteT = setTimeout(noteOff, ms);
  }
  function noteOff() { clearTimeout(noteT); if (noteEl) noteEl.classList.remove('on'); }
  function endQuip(quiet) {
    noteOff();
    var q = quipNow; if (!q) return;
    quipNow = null; clearTimeout(quipTimer);
    if (quiet) Voice.stop();
    if (q.say) { setLine(q.say, q.own); showAll(q.say); q.say.classList.remove('swap'); }
  }
  function quip(ver) {
    var own = lookOwn(), list = (own && own.quips) || (window.CONTENT && window.CONTENT.buddy && window.CONTENT.buddy.quips), now = performance.now();
    // a look with a line for each version a click brings (`clicks`) says that one, or nothing if the version has none
    // (several lines for one version are said in turn, one each time the clicks come round to it)
    if (own && own.clicks) {
      var turns = [].concat((ver != null && own.clicks[ver]) || []), turn = (clickTurn[ver] || 0) % (turns.length || 1);
      list = turns.length ? [turns[turn]] : null; clickTurn[ver] = turn + 1;
    }
    if (!list || !list.length || !active || now - quipAt < 320) return false;
    if (active.hasAttribute('data-intro') || document.documentElement.classList.contains('intro-on')) return false;   // the hello has the floor
    var n = Math.floor(Math.random() * list.length);
    if (list.length > 1 && n === lastQuip) n = (n + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    var text = String(list[n] == null ? '' : list[n]).replace(/\s+/g, ' ').trim();
    if (!text) return false;
    if (list.length > 1) lastQuip = n;
    return aside(text);
  }
  // say something in the caption of the seat Cue is at (or in the note beside it), then give the seat its own line back
  function aside(text) {
    var now = quipAt = performance.now();
    var say = active.querySelector('.seat-say'), own = quipNow && quipNow.say === say ? quipNow.own : say ? (say.dataset.line || say.textContent.replace(/\s+/g, ' ').trim()) : '';
    if (quipNow && quipNow.say !== say) endQuip();
    clearTimeout(quipTimer); Voice.stop();
    var q = quipNow = { seat: active, say: say, own: own };
    // long enough to read even when nothing is spoken
    function rest() { if (quipNow === q) quipTimer = setTimeout(function () { if (quipNow === q) back(); }, Math.max(900, 1300 + text.length * 45 - (performance.now() - now))); }
    function back() {
      if (!q.say || reduce) { endQuip(); return; }
      q.say.classList.add('swap');
      quipTimer = setTimeout(function () { if (quipNow === q) endQuip(); }, 140);
    }
    if (!say || lastKey === 'park' || lastKey === 'dock') {
      q.say = null; noteEl && noteEl.classList.remove('on');
      note(text, Math.max(2600, 1600 + text.length * 55));
      if (reduce) { quipNow = null; return true; }
      Voice.say(text).then(function () { if (quipNow === q) quipNow = null; }); return true;
    }
    active.classList.add('said');
    say.classList.add('swap');
    quipTimer = setTimeout(function () {
      if (quipNow !== q) return;
      setLine(say, text); say.classList.remove('swap');
      sayLine(say).then(rest);
    }, reduce ? 0 : 140);
    return true;
  }
  // Something said once because of what the visitor did, not where they are: it waits until nobody is speaking, and is
  // dropped if `still` says the moment has passed.
  function remark(text, still) {
    if (!text || heard(text) || (still && !still())) return;
    if (!active || ownBusy || quipNow || document.documentElement.classList.contains('intro-on')) { setTimeout(function () { remark(text, still); }, 400); return; }
    heard(text, true); aside(text);
  }
  // Back from another browser tab: a look's `tabs` lines, one for each return, counted for as long as this tab is open (a
  // reload does not start again). Leaving for another page and coming back to this one does not count.
  var tabLeft = false, pageGone = false;
  addEventListener('pagehide', function () { pageGone = true; });
  addEventListener('pageshow', function () { pageGone = false; });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { tabLeft = !pageGone; return; }
    var own = lookOwn(), lines = own && own.tabs, n = 0;
    if (!tabLeft || !lines || !active || document.documentElement.classList.contains('intro-on')) return;
    tabLeft = false;
    try { n = +sessionStorage.getItem('cue-tabs') || 0; sessionStorage.setItem('cue-tabs', n + 1); } catch (e) {}
    setTimeout(function () { remark(lines[n]); }, 500);
  });
  // turning the voice on says the line Cue is sitting next to, out loud
  document.addEventListener('sound-change', function (e) { if (e.detail) setTimeout(replay, 350); });
  function pickSeat() {
    var vh = innerHeight, best = null, bd = 1e9;
    // during the hello Cue belongs to its opening spot, wherever on the screen that is
    if (document.documentElement.classList.contains('intro-on')) { var hi = seats.filter(function (x) { return x.hasAttribute('data-intro'); })[0]; if (hi) return hi; }
    // at the very foot of the page nothing below can ever reach the middle of the screen: the lowest seat in view has it
    // (80px of slack: a longer joke in the last caption makes the page a line or two taller, and he must not leave over that; on a phone jokes sit in a note)
    var foot = innerHeight + scrollY >= document.documentElement.scrollHeight - (innerWidth > 640 ? 80 : 4), low = null, lowY = -1;
    seats.forEach(function (s) {
      var r = s.querySelector('.seat-slot').getBoundingClientRect();
      if (!r.width) return;
      var c = r.top + r.height / 2;
      if (foot && c > vh * 0.08 && c < vh && c > lowY) { lowY = c; low = s; }
      if (c > vh * 0.035 && c < vh * 0.94) { var d = Math.abs(c - vh * 0.45); if (d < bd) { bd = d; best = s; } }
    });
    return (foot && low) || best;
  }

  /* ---------- Loop ---------- */
  function sizeCanvas(r) {
    var css = Math.ceil(r * 2 * PAD), settled = Math.abs(r - lastR) < .01; lastR = r;
    // grow at once, but shrink only when the size has stopped changing: resizing a canvas every frame stutters
    if (Math.abs(css - cssSize) < 2 || (css < cssSize && !settled)) return;
    cssSize = css;
    canvas.width = Math.round(css * dpr); canvas.height = Math.round(css * dpr);
    canvas.style.width = css + 'px'; canvas.style.height = css + 'px';
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  var rotM = new Float32Array(9), drape = [0, 0];
  var wasDocked = false, dockSeat = null;      // the seat whose line is put away while Cue waits on top of it
  function frame(now) {
    requestAnimationFrame(frame);
    var t = (now - t0) / 1000, small = innerWidth < 700, dt = Math.min(.05, (now - (lastNow || now)) / 1000);
    var s = pickSeat();
    if (s && s !== active) {
      var was = active; endQuip(true); active = s; speak(s);
      // a look with versions comes to each section as the next one (in the journey its paragraphs choose: see don)
      if (was && !was.hasAttribute('data-intro') && fixedWear && lookVars > 1 && !s.hasAttribute('data-hero-seat')) turnTo((wantVar != null ? wantVar : skinVar) + 1);
    }
    var key = null, want = 0;
    if (active) {
      var r = active.querySelector('.seat-slot').getBoundingClientRect();
      tg.x = r.left + r.width / 2; tg.y = r.top + r.height / 2; tg.r = r.width * 0.46; key = active; want = 1;
      var docked = false;
      if (tg.y < tg.r + 72 && r.bottom > 8) { tg.y = tg.r + 72; docked = true; }      // its seat is going up under the nav: Cue waits just below it until the seat has gone
      else if (tg.y < tg.r + 64 || tg.y > innerHeight - tg.r - 10) {
        // its seat has scrolled away: on a wide screen Cue waits small in the corner, on a phone it leaves the page clear
        tg.r = 22; tg.x = innerWidth - 22 - 20; tg.y = innerHeight - 22 - 20; key = 'park'; want = small ? 0 : 1;
      }
      // keep the whole canvas (it reaches PAD radii out, for the hats) on screen, or it widens the page on a phone
      var reach = Math.ceil(tg.r * PAD) + 1;
      tg.x = Math.max(reach, Math.min(document.documentElement.clientWidth - reach, tg.x));
      // A seated Cue rides the page itself, so the browser scrolls it in step with its seat and it cannot shake.
      var docY = r.top + scrollY;
      // while Cue waits under the nav it would stand on its own line, so the line steps back until Cue is seated again
      if (docked !== wasDocked || active !== dockSeat) { if (dockSeat) dockSeat.classList.remove('cue-over'); dockSeat = active; wasDocked = docked; active.classList.toggle('cue-over', docked); }
      if (key === 'park' || docked) ride = false;
      else if (key !== lastKey) ride = true;
      else if (Math.abs(docY - lastDocY) > .5) ride = false;
      else if (scrollY !== lastScroll) ride = true;
      // On a phone Cue keeps one place, at the left of the bar along the top, whatever section is on screen: it still
      // changes its look and what it wears as the sections pass, but it never travels and its lines are not shown.
      if (innerWidth <= 640 && !active.hasAttribute('data-intro') && !document.documentElement.classList.contains('intro-on')) {
        tg.r = 19; tg.x = 18 + 20; tg.y = 33; key = 'dock'; want = 1; ride = false;
      }
      lastKey = key; lastDocY = docY; lastScroll = scrollY;
    }
    if (key && key !== curKey) {
      // a new destination: glide there along a soft arc, easing in and out
      var dx = st.x - tg.x, dy = st.y - tg.y, dist = Math.hypot(dx, dy), moving = trav && now - trav.t0 < trav.dur;
      trav = reduce || dist < 2 || shown < .05 ? null : { fx: dx, fy: dy, fr: st.r - tg.r, t0: now, dur: Math.max(850, Math.min(1500, 700 + dist * .55)), arc: Math.min(90, dist * .14), ease: moving ? outExpo : inOut };
      curKey = key;
    }
    if (trav) {
      var p = Math.min(1, (now - trav.t0) / trav.dur), e = trav.ease(p), k = 1 - e;
      st.x = tg.x + trav.fx * k; st.y = tg.y + trav.fy * k - trav.arc * Math.sin(Math.PI * p); st.r = tg.r + trav.fr * k;
      if (p >= 1) {
        // landed: it settles with a small squash, blinks, opens its eyes wide for a moment, and its mark pops up
        trav = null; landAt = now; popAt = now + 90; blinkNow(now); nextBlink = now + 1500 + Math.random() * 2500; idle.next = now + 2200 + Math.random() * 2500;
        if (curKey !== 'park' && (accWant || faceNow().acc)) showAccent(); else accWant = false;
      }
    } else { st.x = tg.x; st.y = tg.y; st.r = tg.r; }
    st.vx = st.x - prevX; st.vy = st.y - prevY;
    prevX = st.x; prevY = st.y;
    shown += (want - shown) * (reduce ? 1 : .14);
    // gentle bob
    // the ghost floats in a slow, uneven rise and fall; the clay character bounces a little on its feet
    var bob = reduce || trav ? 0 : form === 1 ? (Math.sin(t * 1.1) + .22 * Math.sin(t * 2.3 + 1)) * Math.max(2.5, st.r * .085) : form === 2 ? -Math.abs(Math.sin(t * 1.6)) * Math.max(1.5, st.r * .045) : form === 3 ? Math.sin(t * 1.4) * Math.max(2, st.r * .07) : Math.sin(t * 1.3) * 2;
    // the ghost's skirt follows its float a beat late: full as it sinks, long as it rises, and trailing when it flies
    drape[0] += ((reduce || trav ? 0 : Math.cos(t * 1.1 - .7)) - drape[0]) * Math.min(1, dt * 6);
    drape[1] += ((trav ? Math.max(-1, Math.min(1, st.vx / 10)) : 0) - drape[1]) * Math.min(1, dt * 5);
    var roll = form && !reduce ? (form === 2 ? Math.sin(t * 1.6) * 3 : 0) + lean * 10 : 0;   // the ghost's head holds still: the cloth does the moving
    var hp = (now - hopAt) / 480; if (hp >= 0 && hp < 1) bob -= Math.sin(Math.PI * hp) * (1 - hp * .35) * st.r * .32;
    // life: it breathes, settles when it lands, and now and then nods or tilts its head
    idleStep(now); fidgetStep(now);
    var ld = (now - landAt) / 620, nd = (now - nodAt) / 700, press = 0;
    if (!reduce) {
      if (ld >= 0 && ld < 1) press += Math.sin(ld * Math.PI * 2.6) * Math.exp(-ld * 4.4) * .15;
      if (nd >= 0 && nd < 1) press += Math.sin(nd * Math.PI * 2) * (1 - nd) * .05;
      press += Math.sin(t * 1.9) * .01;
      tilt += ((idle.type === 'tilt' ? idle.x : 0) - tilt) * Math.min(1, dt * 7);
      if (!form) roll = tilt; else roll += tilt;
    }
    bob += press * st.r * .85;
    sizeCanvas(st.r);
    var x = st.x - cssSize / 2, y = st.y - cssSize / 2 + bob;
    if (ride !== riding) { riding = ride; root.style.position = ride ? 'absolute' : 'fixed'; }
    if (ride) { x += scrollX; y += scrollY; }
    // a small squash on every spoken word, so Cue looks like it's talking
    var tk = (now - talkAt) / 170, sq = !reduce && tk >= 0 && tk < 1 ? Math.sin(Math.PI * tk) * .045 : 0;
    root.style.transformOrigin = cssSize / 2 + 'px ' + cssSize / 2 + 'px';
    var sc = fx.s * (.6 + .4 * shown);
    root.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + (sc * (1 + sq * .6 + press * .7)).toFixed(3) + ',' + (sc * (1 - sq - press)).toFixed(3) + ')' + (Math.abs(roll) > .02 ? ' rotate(' + roll.toFixed(2) + 'deg)' : '');
    root.style.opacity = (fx.a * shown).toFixed(3);
    root.style.visibility = fx.a * shown < .01 ? 'hidden' : '';
    canvas.style.filter = fx.b > .05 ? 'blur(' + fx.b.toFixed(1) + 'px)' : '';
    // the head turns toward the pointer, sways a little on its own, and leans into a glide
    var lx = Math.max(-1, Math.min(1, (mouse[0] - st.x) / 400)), ly = Math.max(-1, Math.min(1, (mouse[1] - st.y) / 400));
    if (gaze && now < gaze.until) { lx = gaze.x; ly = gaze.y; } else gaze = null;
    var lk = gaze ? 1 - Math.pow(.001, 1 / Math.max(1, gaze.ms / 16.7)) : .08;
    lookMouse[0] += (lx - lookMouse[0]) * lk; lookMouse[1] += (ly - lookMouse[1]) * lk;
    lean += ((trav ? Math.max(-1, Math.min(1, st.vx / 14)) : 0) - lean) * .1;
    // on the drawn-face looks the head turns less and the eyes do more of the looking, so the face stays clear of the ring
    var drawn = skinId > 3.5, turn = drawn ? .62 : 1;
    var yaw = (lookMouse[0] * .5 + lean * .55) * turn + (reduce ? 0 : Math.sin(t * .55) * .14 * turn);
    var pitch = lookMouse[1] * .32 * turn + (reduce ? 0 : Math.sin(t * .8 + 1) * .04);
    var shut = faceStep(now, dt, lx, ly) > .5;
    // a poke: one full turn in 3D; the old outfit sinks into the orb on the way round and the new one grows out
    if (spin) {
      var sp = Math.min(1, (now - spin.t0) / (spin.ms || (spin.swap ? SWAP_MS : SPIN_MS)));
      if (!spin.swap && !picSet) { yaw += inOut(sp) * 2 * Math.PI; pitch += Math.sin(Math.PI * sp) * -.18; }
      if (spin.keep) { if (sp >= .5 && !spin.done) { spin.done = true; spin.mid(); } }      // the same clothes, another version: nothing comes off
      else if (sp < .5) wearS = 1 - inOut(Math.min(1, sp / .46));
      else {
        // a swap on arriving somewhere goes straight to the latest outfit asked for, not through each one on the way
        var spTo = spin.swap && wantWear != null ? wantWear : spin.to;
        if (!spin.done) { spin.done = true; if (spin.mid) spin.mid(); if (outfit !== spTo) { outfit = spTo; spin.then(); } }
        wearS = spin.swap ? outSoft(Math.min(1, (sp - .5) / .5)) : outBack(Math.min(1, (sp - .5) / .5));
      }
      if (sp >= 1) {
        spin = null; wearS = 1; if (wantWear != null && wantWear !== outfit) don(wantWear);
        if (fixedWear && wantVar != null) { var wv = wantVar; wantVar = null; if (wv !== skinVar) turnTo(wv); }   // asked for another version meanwhile
      }
    }
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), spp = Math.sin(pitch);
    rotM[0] = cy; rotM[1] = 0; rotM[2] = -sy; rotM[3] = sy * spp; rotM[4] = cp; rotM[5] = cy * spp; rotM[6] = sy * cp; rotM[7] = -spp; rotM[8] = cy * cp;
    var speed = trav ? Math.min(1, Math.hypot(st.vx, st.vy) / 30) : 0;
    flowSpeed += (speed - flowSpeed) * .08;
    flow += Math.min(.1, (now - (lastNow || now)) / 1000) * (1 + flowSpeed * 2); lastNow = now;
    if (accOn) {
      // the mark sits up and to the right of the orb, a little further out when Cue is wearing something
      var as = Math.max(15, st.r * .8), ao = outfit === 'none' ? 0 : .2, pos = Math.round(cssSize / 2 + st.r * (.6 + ao)) + '|' + Math.round(cssSize / 2 - st.r * (1.42 + ao)) + '|' + Math.round(as);
      if (pos !== accPos) { accPos = pos; pos = pos.split('|'); acc.style.left = pos[0] + 'px'; acc.style.top = pos[1] + 'px'; acc.style.width = acc.style.height = pos[2] + 'px'; }
    }
    hit.style.width = hit.style.height = st.r * 2 + 'px'; hit.style.left = hit.style.top = (cssSize / 2 - st.r) + 'px';
    hit.style.pointerEvents = shown > .5 ? 'auto' : 'none';
    if (fx.a * shown < .01) return;
    raysStep(now, dt);
    if (picSet) { picStep(now, shut, yaw, pitch); return; }
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    gl.uniform1f(uni.uTime, reduce ? 1.0 : flow);
    gl.uniform1f(uni.uR, st.r * dpr);
    gl.uniform1f(uni.uFace, faceAlpha);
    gl.uniform1f(uni.uBlink, shut ? 1 : 0);
    gl.uniform1f(uni.uWear, WEAR_ID[outfit] || 0);
    gl.uniform1f(uni.uWearS, wearS);
    gl.uniform1f(uni.uForm, form);
    gl.uniform1f(uni.uSkin, skinId);
    gl.uniform1f(uni.uEye, shut ? .1 : 1);
    gl.uniform1f(uni.uVar, skinVar);
    gl.uniform2f(uni.uDrape, drape[0], drape[1]);
    gl.uniform1f(uni.uTone, tone);
    gl.uniform3f(uni.uInk, inkCol[0], inkCol[1], inkCol[2]);
    gl.uniform4fv(uni.uF, U);
    gl.uniformMatrix3fv(uni.uRot, false, rotM);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- Outfits: click Cue and it turns right round in 3D into the next one, then says a line about it ---------- */
  var SPIN_MS = 1250, SWAP_MS = 860, OUTFITS = (window.CONTENT && window.CONTENT.buddy.outfits) || [];
  var WEAR_ID = { none: 0, phones: 1, beret: 2, headset: 3, hardhat: 4, goggles: 5, gradcap: 6, shades: 7, einstein: 8, jobs: 9 };
  /* A look made of pictures (its `pics` in LOOKSETS): one picture for each version, with the head in the same place in
     every one, and two thin layers over it, a mouth open in speech and a pair of closed eyes. It sits where the drawn
     head would: it leans a little towards the pointer, opens its mouth on each spoken word, blinks, and flips over on its
     upright axis to change version. The drawn head (form 4) stays underneath as the look's fallback. */
  var picSet = null, picEl = null, picImg = [], picNow = '', picLoaded = {};
  function picSrc(n) { return ROOT + picSet.dir + n + '.webp'; }
  function picApply() {
    if (!picEl) return;
    picEl.style.display = picSet ? '' : 'none';
    if (typeof canvas !== 'undefined' && canvas) canvas.style.visibility = picSet ? 'hidden' : '';
    picNow = '';
    if (!picSet) return;
    picImg[1].src = picSrc(picSet.talk); picImg[2].src = picSrc(picSet.blink);
    picSet.v.forEach(function (n) { if (!picLoaded[n]) { picLoaded[n] = new Image(); picLoaded[n].src = picSrc(n); } });   // have every version ready
  }
  function picStep(now, shut, yaw, pitch) {
    var size = st.r * picSet.size, flip = 0;
    if (spin && spin.keep) {                                // a version change: turn edge-on, swap, turn back
      var sp = Math.min(1, (now - spin.t0) / (spin.ms || SPIN_MS));
      flip = sp < .5 ? 90 * inOut(sp * 2) : -90 * (1 - outSoft((sp - .5) * 2));
    }
    var name = picSet.v[skinVar] || picSet.v[0];
    if (name !== picNow) { picNow = name; picImg[0].src = picSrc(name); }
    picEl.style.width = picEl.style.height = size.toFixed(1) + 'px';
    picEl.style.left = (cssSize / 2 - size / 2).toFixed(1) + 'px'; picEl.style.top = (cssSize / 2 - st.r * picSet.up).toFixed(1) + 'px';
    picEl.style.transform = 'perspective(' + Math.round(size * 3) + 'px) rotateY(' + (yaw * 20 + flip).toFixed(2) + 'deg) rotateX(' + (-pitch * 14).toFixed(2) + 'deg)';
    picEl.style.filter = fx.b > .05 ? 'blur(' + fx.b.toFixed(1) + 'px)' : '';
    var open = !reduce && now - talkAt < 115 && !flip;      // the mouth opens on each word as it is spoken
    picImg[1].style.opacity = open ? 1 : 0;
    picImg[2].style.opacity = shut && !flip && picSet.noBlink.indexOf(name) < 0 ? 1 : 0;
  }
  var lookVars = 0, wantWear = null, wearOnly = null, fixedWear = null;      // fixedWear: what a look wears for good (its hair, its glasses): nothing swaps it
  // A look that wears its things for good can still have versions (uVar). It turns right round and comes back as the
  // one asked for; everything stays on. Each outfit of the journey has a version that stands for it.
  var VAR_OF = { none: 0, hardhat: 1, beret: 1, headset: 2, shades: 2, phones: 3, goggles: 4, gradcap: 5 }, wantVar = null;
  function turnTo(v, loud) {
    v = ((v % lookVars) + lookVars) % lookVars; wantVar = v;
    if (spin) return;                                        // it is turning already: the newest one asked for wins (see frame)
    if (v === skinVar) { wantVar = null; return; }
    if (reduce) { skinVar = v; wantVar = null; return; }
    spin = { t0: performance.now(), to: outfit, keep: true, ms: picSet ? 620 : 0, then: function () {}, mid: function () { skinVar = wantVar == null ? v : wantVar; wantVar = null; if (loud) Sound.pop(); } };
    if (loud) { hopAt = spin.t0; Sound.whoosh((spin.ms || SPIN_MS) / 1000); }
  }
  function don(id) {
    if (fixedWear) { if (lookVars > 1 && VAR_OF[id] != null) turnTo(VAR_OF[id]); return; }
    if (WEAR_ID[id] == null || !wearOk || (wearOnly && wearOnly.indexOf(id) < 0)) id = 'none';
    wantWear = id;
    if (spin || id === outfit) return;
    if (reduce) { outfit = id; return; }
    spin = { t0: performance.now(), to: id, then: function () {}, swap: true };        // arriving at a seat: an unhurried swap, the face stays on you
    if (outfit === 'none') spin.t0 -= SWAP_MS * .5;                                   // nothing to take off: the new one starts growing at once
  }
  function poke() {
    // a click turns such a look round into its next version
    // (a look may name the versions a click goes through: `cycle` in its entry in content.js)
    if (fixedWear && lookVars > 1) {
      if (!active) return null;
      // a click while he is still turning is not lost: it asks for the version after the one he is turning into
      var from = wantVar != null ? wantVar : skinVar;
      var cyc = (lookOwn() || {}).cycle, to = cyc && cyc.length ? cyc[(cyc.indexOf(from) + 1) % cyc.length] : from + 1;
      to = ((to % lookVars) + lookVars) % lookVars;
      if (spin) { wantVar = to; return to; }
      turnTo(to, true); return to;
    }
    if (!wearOk) { if (!reduce) { hopAt = performance.now(); popAt = hopAt + 60; Sound.pop(); } return; }   // nothing to put on: a little hop
    if (spin || !active || !OUTFITS.length) return;
    wantWear = null;
    var list = OUTFITS.filter(function (o) { return !wearOnly || o.id === 'none' || wearOnly.indexOf(o.id) >= 0; });
    var next = list[(list.map(function (o) { return o.id; }).indexOf(outfit) + 1) % list.length];
    // Cue only ever says its section's line, so an outfit change is silent: a new face for a moment, then back
    function settle() { look(next.look); Sound.pop(); setTimeout(function () { if (!spin) look(active ? active.dataset.look : 'normal'); }, 2200); }
    if (reduce) { outfit = next.id; settle(); return; }
    spin = { t0: performance.now(), to: next.id, then: settle }; hopAt = spin.t0; Sound.whoosh(SPIN_MS / 1000);
  }
  // say the line Cue is sitting next to again (used when the voice is switched on or changed)
  function replay() {
    if (quipNow && performance.now() - quipAt < 700) return;   // the tap that unlocked the voice was a click on Cue: its quip keeps the floor
    endQuip();
    if (!active) return;
    var say = active.querySelector('.seat-say');
    if (say && say.dataset.line) { setLine(say, say.dataset.line); sayOwn(active, say); }
  }
  // Cue's looks: a shape (orb or ghost) and a fill. The first four have the drawn face: a dark heart inside a slowly
  // turning ring of colour (Aura, and a quieter blue one), and a glass bubble (dark, and a pale pearl with ink eyes).
  var LOOKSETS = [
    { id: 'aura', label: 'Aura', form: 0, skin: 4, v: 0, face: 'aura' },     // the look everyone gets (a second, 'bubble', was tried and shelved: skin 5, face 'bubble')
    // three variations to try beside it, from the sound button's list or with ?cue=pearl, ?cue=ghost, ?cue=sprout, ?cue=bot.
    // No mouth until they speak. The pearl wears only black sunglasses; the ghost and the bunny wear their outfits soft
    // and matte (tone), but their sunglasses stay black
    { id: 'pearl', label: 'Pearl', form: 0, skin: 6, face: 'aura', mouth: false, wear: ['shades'] },
    { id: 'ghost', label: 'Ghost', form: 1, skin: 7, face: 'ghost', ink: [.02, .022, .04], glow: 0, mouth: false, tone: 1 },
    { id: 'sprout', label: 'Sprout', form: 2, skin: 8, face: 'dot', ink: [.05, .06, .05], glow: 0, mouth: false, tone: 2 },
    { id: 'bot', label: 'Bot', form: 3, skin: 9, face: 'dot', ink: [.84, .93, 1], glow: 1, mouth: false },
    // two caricatures to test (?cue=einstein, ?cue=jobs): a clay head with what each is known by, worn for good
    { id: 'einstein', label: 'Einstein', form: 0, skin: 10, face: 'dot', ink: [.17, .1, .07], glow: 0, mouth: false, always: 'einstein' },
    { id: 'jobs', label: 'Jobs', form: 0, skin: 10, face: 'dot', ink: [.15, .1, .08], glow: 0, mouth: false, always: 'jobs', vars: 6 }   // six versions, a click each
  ], styleId = '';
  function style(id, keep) {
    var s = LOOKSETS.filter(function (x) { return x.id === id; })[0] || LOOKSETS[0];
    styleId = s.id; form = s.form; skinId = s.skin; skinVar = s.v || 0;
    document.documentElement.setAttribute('data-cue', s.id);      // the stylesheet gives a look with a neck a little more room under it
    faceKind = s.face || 'aura'; inkCol = s.ink || [1, 1, 1]; glowAmt = s.glow == null ? 1 : s.glow;
    mouthless = s.mouth === false; tone = s.tone || 0; wearOk = s.wear !== false; wearOnly = Array.isArray(s.wear) ? s.wear : null;
    if (fixedWear || !wearOk || (wearOnly && wearOnly.indexOf(outfit) < 0)) { outfit = 'none'; wantWear = null; spin = null; wearS = 1; }
    fixedWear = s.always || null; lookVars = s.vars || 0;
    if (fixedWear) { wearOk = false; outfit = fixedWear; wantWear = null; spin = null; wearS = 1; }
    wantVar = null;
    picSet = s.pics || null; picApply();
    if (keep !== false) try { localStorage.setItem('cue-look', s.id); } catch (e) {}
    relabel();
    return s.id;
  }
  // Everyone gets the Steve Jobs look for now (DEFAULT_LOOK; 'aura' is the one before it). The list for choosing a look
  // and a voice is hidden (CUE_CHOOSER), so a choice saved earlier is not read either; ?cue=aura and the rest still work.
  var DEFAULT_LOOK = 'jobs';
  style(DEFAULT_LOOK, false);
  (function () {
    var q = /[?&]cue=([\w-]+)/.exec(location.search), saved = null;
    if (window.CUE_CHOOSER) try { saved = localStorage.getItem('cue-look'); } catch (e) {}
    if (q || saved) style(q ? q[1] : saved, false);
  })();
  window.Cue = {
    init: function () {
      root = document.createElement('div'); root.className = 'buddy'; root.setAttribute('aria-hidden', 'true');
      if (!initGL()) return false;
      // the rays lie under the orb, so its glow (and anything it wears) covers their inner ends
      rays.cv = document.createElement('canvas'); rays.ctx = rays.cv.getContext('2d');
      if (rays.ctx) { rays.cv.className = 'buddy-rays'; root.appendChild(rays.cv); rayInk(); }
      root.appendChild(canvas);
      picEl = document.createElement('div'); picEl.className = 'buddy-pic'; root.appendChild(picEl);
      for (var pi = 0; pi < 3; pi++) { picImg[pi] = document.createElement('img'); picImg[pi].alt = ''; picImg[pi].decoding = 'async'; picImg[pi].draggable = false; picEl.appendChild(picImg[pi]); }
      picImg[1].style.opacity = picImg[2].style.opacity = 0; picApply();
      hit = document.createElement('div'); hit.className = 'buddy-hit'; root.appendChild(hit);
      hit.setAttribute('aria-label', 'Cue. Click for a new outfit and a line.'); hit.addEventListener('click', function () {
        // the tap that has just turned the voice on changes nothing (its line follows at once). Any other click is a
        // new version and a joke, wherever Cue is.
        if (performance.now() - unlockedAt < 700) return;
        if (ownBusy && ownBusy === active) { ownBusy = null; Voice.stop(); }      // a click cuts its own line short: every click is a new version and a joke
        quip(poke());
      });
      acc = document.createElement('div'); acc.className = 'buddy-acc'; root.appendChild(acc);
      var css = document.createElement('style'); css.textContent = ACC_CSS; document.head.appendChild(css);
      (function () { var layer = document.createElement('div'); layer.className = 'buddy-layer'; layer.appendChild(root); document.body.appendChild(layer); })();
      var pill = document.createElement('button');
      pill.type = 'button'; pill.className = 'voice-pill';
      pill.innerHTML = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 4a5.5 5.5 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>' +
        (matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click') + ' to turn on the voice';
      document.body.appendChild(pill);
      look('normal');
      seats = [].slice.call(document.querySelectorAll('.seat'));
      seats.forEach(prepSeat);
      var refit = 0;                                    // a new width: lines beside headings are fitted to two lines again
      addEventListener('resize', function () {
        clearTimeout(refit); refit = setTimeout(function () {
          seats.forEach(function (seat) {
            var say = seat.querySelector('.seat-say'); if (!say || !say.dataset.line || !say.closest('.sec-head') || ownBusy === seat) return;
            setLine(say, say.dataset.line); if (seat.classList.contains('said')) showAll(say);
          });
        }, 200);
      });
      addEventListener('pointermove', function (e) { mouse[0] = e.clientX; mouse[1] = e.clientY; }, { passive: true });
      requestAnimationFrame(frame);
      return true;
    },
    set: function (o) { Object.assign(st, o); Object.assign(tg, o); },
    fx: function (o) { Object.assign(fx, o); },
    rescan: function () { seats = [].slice.call(document.querySelectorAll('.seat')); seats.forEach(prepSeat); },
    blink: function (slow) { blinkNow(performance.now(), !!slow); },
    gaze: function (x, y, ms, hold) { gaze = { x: x, y: y, ms: ms || 380, until: performance.now() + (hold || 4000) }; },
    hop: function () { if (!reduce) { hopAt = performance.now(); popAt = hopAt + 60; } },
    wear: function (id) { outfit = WEAR_ID[id] != null ? id : 'none'; },
    // for the prototype ("Start over" in the sound menu): forget everything the site remembers, except the look and the
    // voice picked, and open the home page from the very beginning, hello and all
    startOver: function () {
      try { Object.keys(localStorage).forEach(function (k) { if (/^(aks|cue)-|^akshaanVisited$/.test(k) && !/^cue-(look|voice|voice-on)$/.test(k)) localStorage.removeItem(k); }); sessionStorage.clear(); } catch (e) {}
      Voice.stop();
      try { history.scrollRestoration = 'manual'; } catch (e) {}
      scrollTo(0, 0);
      location.href = ROOT + 'index.html';
    },
    poke: poke, don: don, tell: tell, at: function () { return active; }, version: function () { return wantVar != null ? wantVar : skinVar; }, replay: replay, style: style, styles: LOOKSETS, currentStyle: function () { return styleId; },
    look: look, expression: function () { return expr; }, expressions: EXPRESSIONS,
    accent: function (kind, hold) { showAccent(kind, hold); }, quip: quip, remark: remark,
    // rays('sun') sets the marks round the orb until Cue moves to another seat (which brings its own); rays() reads them
    rays: function (kind) { return arguments.length ? setRays(kind) : rays.kind; }, raysKinds: RAY_KINDS,
    // fidget(true): eyes open, looking about, until fidget(false). Safe before init, and to call twice.
    fidget: fidget,
    setLine: setLine, sayLine: sayLine, showAll: showAll, heard: heard,
    faceAlpha: function (v) { faceAlpha = v; },
    state: st
  };
})();
