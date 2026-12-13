/* Cue: the chrome guide. A real 3D orb: the sphere, its face and everything it wears are ray-traced in one small
   WebGL shader, so they turn together in 3D. Plus seat-following, sound and voice.
   window.Cue exposes: init(), set({x,y,r}), fx(), gaze(), hop(), look(name), setLine(), sayLine(), tell(el, text),
   don(outfit), at(), faceAlpha(a), state */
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
  var shown = 0, blinkUntil = 0, form = 0, skinId = 0;
  var ROOT = (document.body && document.body.dataset.root) || '';
  function inOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function outExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function outBack(t) { var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uTime,uR,uFace,uBlink,uWear,uWearS,uForm,uSkin,uEye;uniform mat3 uRot;uniform sampler2D uTex;',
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
    // what Cue is wearing, in the orb's own space (radius 1, +z is the face). Returns distance and material.
    'vec2 wearMap(vec3 q){',
    '  vec2 d=vec2(9.,0.);',
    '  if(uWear<.5)return d;',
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
    '  return d;}',
    // outfits grow out of the orb and sink back into it when they change
    'vec2 wear(vec3 q){float s=max(uWearS,.02);vec2 d=wearMap(q/s);d.x*=s;return d;}',
    'vec3 wearN(vec3 q){vec2 e=vec2(.004,-.004);return normalize(e.xyy*wear(q+e.xyy).x+e.yyx*wear(q+e.yyx).x+e.yxy*wear(q+e.yxy).x+e.xxx*wear(q+e.xxx).x);}',
    'vec3 shadeWear(vec3 q,float m,vec3 rd){',
    '  vec3 nl=wearN(q),n=uRot*nl;',
    '  vec3 base=vec3(.045);float gloss=.55;',
    '  if(m>1.5&&m<2.5){base=vec3(.29,.28,.9);gloss=.5;}',                                    // indigo accent
    '  else if(m<3.5&&m>2.5){base=vec3(.07,.07,.085);gloss=.08;}',                           // felt
    '  else if(m<4.5&&m>3.5){base=vec3(.9,.9,.92);gloss=.35;',                               // headset shell, dark glass at the front
    '    float g=smoothstep(.55,.8,nl.z);base=mix(base,vec3(.03,.03,.05),g);gloss=mix(gloss,1.,g);}',
    '  else if(m>5.5&&m<6.5){base=vec3(.98,.76,.06);gloss=.6;}',                             // hard-hat yellow
    '  else if(m>6.5&&m<7.5){base=vec3(.85,.62,.16);gloss=.5;}',                             // gold tassel
    '  else if(m>7.5){base=vec3(.1,.1,.12);gloss=.85;}',                                     // goggle rims
    '  vec3 L=normalize(vec3(-.45,.75,.55));',
    '  float dif=clamp(dot(n,L)*.6+.4,0.,1.);',
    '  float sp=pow(max(dot(n,normalize(L-rd)),0.),mix(14.,80.,gloss));',
    '  float fr=pow(1.-max(dot(n,-rd),0.),4.);',
    '  vec3 rf=env(reflect(rd,n),uTime);',
    '  return base*(.28+.9*dif)+rf*gloss*(.1+.4*fr)+vec3(sp)*gloss*.7;}',
    'vec3 hue(float h){return .5+.5*cos(6.2832*(h+vec3(0.,.33,.67)));}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    // the ghost: a tall dome over a gently flaring column of cloth, two deep oval eye sockets, and a hem of five drips
    // of different lengths that trail and sway as it floats
    'float smax(float a,float b,float k){return -smin(-a,-b,k);}',
    'vec3 eyeP(vec3 q){return vec3(abs(q.x)-.285,q.y-.2,q.z-.64);}',
    'float ghost(vec3 q){',
    '  float sw=smoothstep(.05,-1.3,q.y);',
    '  q.x+=sw*.14*sin(uTime*1.1);q.z+=sw*.09*cos(uTime*.9);',
    '  float rad=.72+.2*smoothstep(.25,-.85,q.y);',
    '  float d=length(vec3(q.x,max(q.y-.3,0.),q.z))-rad;',
    '  d=smax(d,-(q.y+.74),.16);',
    '  float seg=1.2566,a0=atan(q.x,q.z)+.35,id=floor(a0/seg+.5),a=a0-id*seg,r=length(q.xz);',
    '  float len=.2+.15*sin(id*2.4+1.)+.04*sin(uTime*1.7+id*2.);',
    '  d=smin(d,sdCap(vec3(r*sin(a),q.y,r*cos(a)-.6),vec3(0.,-.5,0.),vec3(0.,-.7-len,0.),.26),.28);',
    '  d=smax(d,-sdEll(eyeP(q),vec3(.165,.25*uEye+.004,.2)),.03);',
    '  return d;}',
    'vec3 ghostN(vec3 q){vec2 e=vec2(.004,-.004);return normalize(e.xyy*ghost(q+e.xyy)+e.yyx*ghost(q+e.yyx)+e.yxy*ghost(q+e.yxy)+e.xxx*ghost(q+e.xxx));}',
    // fills: 0 liquid chrome, 1 dark glass with spectral ribbons circling the rim, 2 indigo glass
    'vec3 skin(vec3 n,vec3 pw,vec3 rd,vec2 p,float t){',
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
    '  vec3 ro=vec3(0.,0.,D),rd=normalize(vec3(p*k,-D)),lo=ro*uRot,ld=rd*uRot;',
    // where the head is: the whole orb, or the top of the ghost. The face and outfits live in the head's own space.
    '  vec3 hc=uForm>.5?vec3(0.,.3,0.):vec3(0.);float hr=uForm>.5?.76:1.;',
    '  float ts=1e5,al=0.,out0=1e5;vec3 col=vec3(0.),pw=vec3(0.),n=vec3(0.,0.,1.);',
    '  if(uForm<.5){',
    '    float b=dot(ro,rd),h=b*b-(D*D-1.);out0=length(p)-1.;',
    '    al=1.-smoothstep(1.-aa,1.+aa,length(p));',
    '    if(al>0.){ts=-b-sqrt(max(h,0.));pw=ro+rd*ts;n=normalize(pw);}',
    '  }else{',
    '    float bb=dot(lo,ld),hh=bb*bb-(dot(lo,lo)-2.9);',
    '    if(hh>0.){',
    '      float sq=sqrt(hh),tt=-bb-sq,te=-bb+sq,md=1e5,tm=tt;bool got=false;',
    '      for(int i=0;i<60;i++){',
    '        if(tt>te)break;',
    '        float d=ghost(lo+ld*tt);',
    '        if(d<md){md=d;tm=tt;}',
    '        if(d<.0015){got=true;break;}',
    '        tt+=d*.9;}',
    '      out0=md;al=got?1.:1.-smoothstep(0.,aa*1.6,md);',
    '      if(al>0.){ts=tm;vec3 pl=lo+ld*tm;pw=uRot*pl;n=uRot*ghostN(pl);}',
    '    }',
    '  }',
    '  if(al>0.){',
    '    vec3 ql=pw*uRot,qh=(ql-hc)/hr;',
    '    col=skin(n,pw,rd,p,t);',
    // goggle lenses: a faint blue glass over the eyes
    '    if(uWear>4.5&&uWear<5.5&&qh.z>0.){',
    '      float ld2=length(vec2(abs(qh.x)-.215*uWearS,qh.y-.06*uWearS))/max(uWearS,.02);',
    '      float lens=1.-smoothstep(.17,.185,ld2);',
    '      col=mix(col,col*vec3(.72,.86,1.)+.06,lens*.7);',
    '      col+=lens*.35*smoothstep(.03,0.,abs(qh.x*.7+qh.y-.12-.1*sign(qh.x)));}',
    // the face is painted on the front of the head, so it turns with it. On the dark and coloured fills it glows white.
    '    vec2 fu=qh.xy/1.25+.5;',
    '    if(uForm<.5&&uSkin>.5&&uSkin<1.5){',
    '      vec2 ep=vec2(abs(qh.x)-.2,qh.y-.06);float hh=.105*mix(1.,.12,uBlink);',
    '      float pd=length(vec2(ep.x,max(abs(ep.y)-hh,0.)))-.052;',
    '      col=mix(col,vec3(1.),(1.-smoothstep(-.008,.012,pd))*step(0.,qh.z)*uFace);',
    '      col+=vec3(.5,1.,.85)*exp(-max(pd,0.)*26.)*.22*step(0.,qh.z)*uFace;',
    '    }else if(uForm<.5&&qh.z>0.&&fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){',
    '      vec4 f=texture2D(uTex,vec2((fu.x+uBlink)*.5,1.-fu.y));',
    '      vec3 fc=uSkin<.5?f.rgb:mix(vec3(1.),f.rgb,step(.5,dot(f.rgb,vec3(.33))));',
    '      col=mix(col,fc,f.a*uFace*smoothstep(0.,.3,qh.z));}',
    // the ghost's eyes are hollows: dark and glossy inside, with a little light caught on the lower lip
    '    if(uForm>.5){',
    '      vec3 e=eyeP(ql);float s=sdEll(e,vec3(.165,.25*uEye+.004,.2));',
    '      float m=(1.-smoothstep(-.012,.02,s))*uFace;',
    '      vec3 dk=mix(vec3(.02,.03,.1),vec3(.05,.16,.42),smoothstep(.2,-.22,e.y));',
    '      dk+=vec3(.5,.7,1.)*smoothstep(.07,0.,length(e.xy-vec2(-.05,.1)))*.5;',
    '      col=mix(col,dk,m);',
    '      col+=vec3(1.,.8,.75)*smoothstep(.03,0.,abs(s))*smoothstep(0.,-.15,e.y)*.35*uFace;}',
    // whatever it wears casts a soft contact shadow
    '    if(uWear>.5){float o=wear(qh).x*hr;col*=mix(.5,1.,clamp(o*7.+.25,0.,1.));}',
    '    col=clamp(col,0.,1.);',
    '  }',
    // the ribbons spill a little past the edge as light trails
    '  if(uSkin>.5&&uSkin<1.5&&al<1.){',
    '    float th=atan(p.y,p.x),g=exp(-max(out0,0.)*24.)*(.55+.45*sin(th*2.+t*1.3))*.8;',
    '    vec3 hcol=hue(th/6.2832+.62+t*.11);',
    '    col=mix(hcol,col,al);al=al+(1.-al)*clamp(g,0.,1.);}',
    // the outfit: marched in the head's space, in front of or behind the body
    '  if(uWear>.5){',
    '    vec3 loH=(lo-hc)/hr;',
    '    float bb=dot(loH,ld),hh=bb*bb-(dot(loH,loH)-3.2);',
    '    if(hh>0.){',
    '      float sq=sqrt(hh),tt=-bb-sq,te=min(-bb+sq,ts/hr),md=1e5,tm=tt,mm=0.;bool got=false;',
    '      for(int i=0;i<56;i++){',
    '        if(tt>te)break;',
    '        vec2 d=wear(loH+ld*tt);',
    '        if(d.x<md){md=d.x;tm=tt;mm=d.y;}',
    '        if(d.x<.0015){got=true;break;}',
    '        tt+=d.x*.85;}',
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
    ['uRes', 'uTime', 'uR', 'uFace', 'uBlink', 'uWear', 'uWearS', 'uForm', 'uSkin', 'uEye', 'uRot', 'uTex'].forEach(function (n) { uni[n] = gl.getUniformLocation(prog, n); });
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
    if (name !== curLook || !faces[name] || !faces[name].ready) return;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, faces[name].cv);
  }
  function look(name) {
    name = LOOKS[name] ? name : 'normal';
    if (name === curLook) return;
    curLook = name;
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
      var key = String(text).replace(/\s+/g, ' ').trim(), set = window.VOICE && window.VOICE.lines && window.VOICE.lines[Voice.id], v = set && set[key], n = key.split(' ').length;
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
      if (waiting) return; waiting = true;
      document.documentElement.classList.add('voice-held');
      EVS.forEach(function (ev) { addEventListener(ev, unlock, true); });
    }
    function unlock() {
      if (!waiting) return; waiting = false;
      EVS.forEach(function (ev) { removeEventListener(ev, unlock, true); });
      document.documentElement.classList.remove('voice-held');
      Sound.unlock();
      // play the audio element once, silently, inside the tap: Safari only lets an element play after that
      try { a.muted = true; var q = a.play(); if (q && q.then) q.then(function () { a.pause(); a.muted = false; }, function () { a.muted = false; }); else a.muted = false; } catch (e) { a.muted = false; }
      setTimeout(function () { document.dispatchEvent(new CustomEvent('voice-unlocked')); }, 30);
    }
    var list = (window.VOICE && window.VOICE.voices) || [], saved = null;
    try { saved = localStorage.getItem('cue-voice'); } catch (e) {}
    var pick = list.filter(function (x) { return x.id === saved; })[0] || list[0] || { id: '' };
    return { say: say, stop: stop, id: pick.id, list: list, use: function (id) { this.id = id; try { localStorage.setItem('cue-voice', id); } catch (e) {} } };
  })();

  /* ---------- Seats & speech ---------- */
  // a line is one span per word: the whole line shows in grey and each word turns dark as it is spoken
  function setLine(say, text) {
    var m = text.match(/^(.+?[.!?])(\s|$)/), lead = (m ? m[1] : text).split(/\s+/).length;
    // data-split on a line puts its second sentence on a line of its own
    var cut = say.dataset.split != null && m && m[1].length < text.length ? lead - 1 : -1;
    say.innerHTML = text.split(/\s+/).map(function (w, i) { return '<span class="w' + (i < lead ? ' lead' : '') + '">' + w + '</span>' + (i === cut ? '<br>' : ''); }).join(' ');
  }
  function showAll(say) { say.querySelectorAll('.w').forEach(function (w) { w.classList.add('on'); }); }
  // say the line out loud, showing each word as it comes; a newer line cuts this one short (its words all show at once)
  function sayLine(say) {
    if (reduce) { showAll(say); return Promise.resolve(); }
    var ws = say.querySelectorAll('.w');
    return Voice.say(say.textContent, function (i) { if (ws[i]) ws[i].classList.add('on'); }).then(function () { showAll(say); });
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
    if (!say || say.dataset.line) return;
    say.dataset.line = say.textContent.trim(); setLine(say, say.dataset.line);
  }
  function speak(seat) {
    look(seat.dataset.look || 'normal');
    seat.classList.add('said');                         // a line only shows once Cue is there to say it
    if (seat.dataset.spoken) return; seat.dataset.spoken = '1';
    var say = seat.querySelector('.seat-say'); if (say) sayLine(say);
  }
  // turning the voice on says the line Cue is sitting next to, out loud
  document.addEventListener('sound-change', function (e) { if (e.detail) setTimeout(replay, 350); });
  function pickSeat() {
    var vh = innerHeight, best = null, bd = 1e9;
    seats.forEach(function (s) {
      var r = s.querySelector('.seat-slot').getBoundingClientRect();
      if (!r.width) return;
      var c = r.top + r.height / 2;
      if (c > vh * 0.08 && c < vh * 0.92) { var d = Math.abs(c - vh * 0.45); if (d < bd) { bd = d; best = s; } }
    });
    return best;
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
  var lastBlink = 0, blinkAt = 2500, rotM = new Float32Array(9);
  function frame(now) {
    requestAnimationFrame(frame);
    var t = (now - t0) / 1000, small = innerWidth < 700;
    var s = pickSeat();
    if (s && s !== active) { active = s; speak(s); }
    var key = null, want = 0;
    if (active) {
      var r = active.querySelector('.seat-slot').getBoundingClientRect();
      tg.x = r.left + r.width / 2; tg.y = r.top + r.height / 2; tg.r = r.width * 0.46; key = active; want = 1;
      if (tg.y < tg.r + 64 || tg.y > innerHeight - tg.r - 10) {
        // its seat has scrolled away: on a wide screen Cue waits small in the corner, on a phone it leaves the page clear
        tg.r = 22; tg.x = innerWidth - 22 - 20; tg.y = innerHeight - 22 - 20; key = 'park'; want = small ? 0 : 1;
      }
      // keep the whole canvas (it reaches PAD radii out, for the hats) on screen, or it widens the page on a phone
      var reach = Math.ceil(tg.r * PAD) + 1;
      tg.x = Math.max(reach, Math.min(document.documentElement.clientWidth - reach, tg.x));
      // A seated Cue rides the page itself, so the browser scrolls it in step with its seat and it cannot shake.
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
      trav = reduce || dist < 2 || shown < .05 ? null : { fx: dx, fy: dy, fr: st.r - tg.r, t0: now, dur: Math.max(850, Math.min(1500, 700 + dist * .55)), arc: Math.min(90, dist * .14), ease: moving ? outExpo : inOut };
      curKey = key;
    }
    if (trav) {
      var p = Math.min(1, (now - trav.t0) / trav.dur), e = trav.ease(p), k = 1 - e;
      st.x = tg.x + trav.fx * k; st.y = tg.y + trav.fy * k - trav.arc * Math.sin(Math.PI * p); st.r = tg.r + trav.fr * k;
      if (p >= 1) trav = null;
    } else { st.x = tg.x; st.y = tg.y; st.r = tg.r; }
    st.vx = st.x - prevX; st.vy = st.y - prevY;
    prevX = st.x; prevY = st.y;
    shown += (want - shown) * (reduce ? 1 : .14);
    // gentle bob
    var bob = reduce || trav ? 0 : form ? Math.sin(t * 1.1) * Math.max(3, st.r * .1) : Math.sin(t * 1.3) * 2;
    var roll = form && !reduce ? 4 + Math.sin(t * .7) * 5 + lean * 10 : 0;
    var hp = (now - hopAt) / 480; if (hp >= 0 && hp < 1) bob -= Math.sin(Math.PI * hp) * (1 - hp * .35) * st.r * .32;
    sizeCanvas(st.r);
    var x = st.x - cssSize / 2, y = st.y - cssSize / 2 + bob;
    if (ride !== riding) { riding = ride; root.style.position = ride ? 'absolute' : 'fixed'; }
    if (ride) { x += scrollX; y += scrollY; }
    // a small squash on every spoken word, so Cue looks like it's talking
    var tk = (now - talkAt) / 170, sq = !reduce && tk >= 0 && tk < 1 ? Math.sin(Math.PI * tk) * .045 : 0;
    root.style.transformOrigin = cssSize / 2 + 'px ' + cssSize / 2 + 'px';
    var sc = fx.s * (.6 + .4 * shown);
    root.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + (sc * (1 + sq * .6)).toFixed(3) + ',' + (sc * (1 - sq)).toFixed(3) + ')' + (roll ? ' rotate(' + roll.toFixed(2) + 'deg)' : '');
    root.style.opacity = (fx.a * shown).toFixed(3);
    root.style.visibility = fx.a * shown < .01 ? 'hidden' : '';
    canvas.style.filter = fx.b > .05 ? 'blur(' + fx.b.toFixed(1) + 'px)' : '';
    // the head turns toward the pointer, sways a little on its own, and leans into a glide
    var lx = Math.max(-1, Math.min(1, (mouse[0] - st.x) / 400)), ly = Math.max(-1, Math.min(1, (mouse[1] - st.y) / 400));
    if (gaze && now < gaze.until) { lx = gaze.x; ly = gaze.y; } else gaze = null;
    var lk = gaze ? 1 - Math.pow(.001, 1 / Math.max(1, gaze.ms / 16.7)) : .08;
    lookMouse[0] += (lx - lookMouse[0]) * lk; lookMouse[1] += (ly - lookMouse[1]) * lk;
    lean += ((trav ? Math.max(-1, Math.min(1, st.vx / 14)) : 0) - lean) * .1;
    var yaw = lookMouse[0] * .5 + lean * .55 + (reduce ? 0 : Math.sin(t * .55) * .14);
    var pitch = lookMouse[1] * .32 + (reduce ? 0 : Math.sin(t * .8 + 1) * .04);
    // a poke: one full turn in 3D; the old outfit sinks into the orb on the way round and the new one grows out
    if (spin) {
      var sp = Math.min(1, (now - spin.t0) / SPIN_MS);
      yaw += inOut(sp) * 2 * Math.PI;
      pitch += Math.sin(Math.PI * sp) * -.18;
      if (sp < .5) wearS = 1 - inOut(Math.min(1, sp / .42));
      else {
        if (outfit !== spin.to) { outfit = spin.to; spin.then(); }
        wearS = outBack(Math.min(1, (sp - .5) / .5));
      }
      if (sp >= 1) { spin = null; wearS = 1; if (wantWear != null && wantWear !== outfit) don(wantWear); }
    }
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), spp = Math.sin(pitch);
    rotM[0] = cy; rotM[1] = 0; rotM[2] = -sy; rotM[3] = sy * spp; rotM[4] = cp; rotM[5] = cy * spp; rotM[6] = sy * cp; rotM[7] = -spp; rotM[8] = cy * cp;
    var speed = trav ? Math.min(1, Math.hypot(st.vx, st.vy) / 30) : 0;
    flowSpeed += (speed - flowSpeed) * .08;
    flow += Math.min(.1, (now - (lastNow || now)) / 1000) * (1 + flowSpeed * 2); lastNow = now;
    if (!reduce && now - lastBlink > blinkAt) { lastBlink = now; blinkAt = 2200 + Math.random() * 3200; blinkUntil = now + 130; }
    hit.style.width = hit.style.height = st.r * 2 + 'px'; hit.style.left = hit.style.top = (cssSize / 2 - st.r) + 'px';
    hit.style.pointerEvents = shown > .5 ? 'auto' : 'none';
    if (fx.a * shown < .01) return;
    gl.uniform2f(uni.uRes, canvas.width, canvas.height);
    gl.uniform1f(uni.uTime, reduce ? 1.0 : flow);
    gl.uniform1f(uni.uR, st.r * dpr);
    gl.uniform1f(uni.uFace, faceAlpha);
    gl.uniform1f(uni.uBlink, now < blinkUntil ? 1 : 0);
    gl.uniform1f(uni.uWear, WEAR_ID[outfit] || 0);
    gl.uniform1f(uni.uWearS, wearS);
    gl.uniform1f(uni.uForm, form);
    gl.uniform1f(uni.uSkin, skinId);
    gl.uniform1f(uni.uEye, now < blinkUntil ? .1 : 1);
    gl.uniformMatrix3fv(uni.uRot, false, rotM);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- Outfits: click Cue and it turns right round in 3D into the next one, then says a line about it ---------- */
  var SPIN_MS = 1250, OUTFITS = (window.CONTENT && window.CONTENT.buddy.outfits) || [];
  var WEAR_ID = { none: 0, phones: 1, beret: 2, headset: 3, hardhat: 4, goggles: 5, gradcap: 6 };
  var wantWear = null;
  function don(id) {
    if (WEAR_ID[id] == null) id = 'none';
    wantWear = id;
    if (spin || id === outfit) return;
    if (reduce) { outfit = id; return; }
    spin = { t0: performance.now(), to: id, then: function () {} }; hopAt = spin.t0;
  }
  function poke() {
    if (spin || !active || !OUTFITS.length) return;
    wantWear = null;
    var next = OUTFITS[(OUTFITS.map(function (o) { return o.id; }).indexOf(outfit) + 1) % OUTFITS.length];
    // Cue only ever says its section's line, so an outfit change is silent: a new face for a moment, then back
    function settle() { look(next.look); Sound.pop(); setTimeout(function () { if (!spin) look(active ? active.dataset.look : 'normal'); }, 2200); }
    if (reduce) { outfit = next.id; settle(); return; }
    spin = { t0: performance.now(), to: next.id, then: settle }; hopAt = spin.t0; Sound.whoosh(SPIN_MS / 1000);
  }
  // say the line Cue is sitting next to again (used when the voice is switched on or changed)
  function replay() {
    if (!active) return;
    var say = active.querySelector('.seat-say');
    if (say) { setLine(say, say.dataset.line); sayLine(say); }
  }
  // Cue's looks: a shape (orb or ghost) and a fill (chrome, aurora, iris)
  var LOOKSETS = [
    { id: 'chrome', label: 'Chrome orb', form: 0, skin: 0 },
    { id: 'aurora', label: 'Aurora orb', form: 0, skin: 1 },
    { id: 'holo', label: 'Iridescent orb', form: 0, skin: 3 },
    { id: 'iris', label: 'Iris orb', form: 0, skin: 2 },
    { id: 'ghost', label: 'Ghost, iridescent', form: 1, skin: 3 },
    { id: 'ghost-chrome', label: 'Ghost, chrome', form: 1, skin: 0 },
    { id: 'ghost-aurora', label: 'Ghost, aurora', form: 1, skin: 1 },
    { id: 'ghost-iris', label: 'Ghost, iris', form: 1, skin: 2 }
  ], styleId = 'chrome';
  function style(id) {
    var s = LOOKSETS.filter(function (x) { return x.id === id; })[0] || LOOKSETS[0];
    styleId = s.id; form = s.form; skinId = s.skin;
    try { localStorage.setItem('cue-look', s.id); } catch (e) {}
    return s.id;
  }
  (function () {
    var q = /[?&]cue=([\w-]+)/.exec(location.search), saved = null;
    try { saved = localStorage.getItem('cue-look'); } catch (e) {}
    if (q || saved) style(q ? q[1] : saved);
  })();
  window.Cue = {
    init: function () {
      root = document.createElement('div'); root.className = 'buddy'; root.setAttribute('aria-hidden', 'true');
      if (!initGL()) return false;
      root.appendChild(canvas);
      hit = document.createElement('div'); hit.className = 'buddy-hit'; root.appendChild(hit);
      hit.setAttribute('title', 'Click me'); hit.addEventListener('click', poke);
      document.body.appendChild(root);
      var pill = document.createElement('button');
      pill.type = 'button'; pill.className = 'voice-pill';
      pill.innerHTML = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 6h2.5L8 3v10L4.5 10H2z"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12 4a5.5 5.5 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>' +
        (matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click') + ' to turn on Cue\'s voice';
      document.body.appendChild(pill);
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
    wear: function (id) { outfit = WEAR_ID[id] != null ? id : 'none'; },
    poke: poke, don: don, tell: tell, at: function () { return active; }, replay: replay, style: style, styles: LOOKSETS, currentStyle: function () { return styleId; },
    look: look,
    setLine: setLine, sayLine: sayLine,
    faceAlpha: function (v) { faceAlpha = v; },
    state: st
  };
})();
