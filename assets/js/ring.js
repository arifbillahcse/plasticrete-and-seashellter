/*
 * The transformation: loose film -> wrapped ring -> hot sand -> solid ring.
 * Raw WebGL2, no library. Scroll position drives everything through one number, "step" (0 to 4).
 * The ring outline was traced from the photograph of the finished ring, so the drawing and the photo line up.
 */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root.classList.contains('animated')) return;

  var story = document.querySelector('.story');
  var stage = document.querySelector('.stage');
  var canvas = document.querySelector('.stage-canvas');
  var photo = document.querySelector('.ring-photo');
  var panels = Array.from(document.querySelectorAll('.panel'));
  var stepLinks = Array.from(document.querySelectorAll('.step-nav a'));
  var gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });

  // Inner and outer edge of the real ring, every 5 degrees, clockwise from 3 o'clock.
  var INNER = [.64,.648,.646,.648,.643,.623,.612,.602,.588,.577,.565,.564,.562,.567,.572,.577,.583,.588,.593,.599,.604,.609,.621,.658,.636,.616,.636,.619,.615,.603,.609,.566,.577,.569,.575,.582,.593,.605,.602,.594,.582,.573,.574,.577,.58,.579,.588,.593,.591,.583,.569,.569,.571,.577,.588,.59,.586,.584,.588,.597,.609,.616,.609,.598,.596,.591,.584,.581,.59,.598,.608,.624];
  var OUTER = [.875,.885,.899,.944,.962,.952,.947,.932,.921,.914,.913,.909,.894,.885,.886,.893,.902,.913,.922,.925,.933,.942,.949,.947,.942,.939,.936,.927,.915,.905,.902,.899,.898,.896,.894,.897,.895,.907,.916,.91,.9,.896,.891,.884,.89,.896,.901,.896,.894,.9,.901,.905,.909,.91,.916,.921,.933,.951,.939,.937,.936,.924,.932,.931,.918,.912,.894,.885,.859,.845,.855,.873];

  function fallBack() { root.classList.remove('animated'); photo.removeAttribute('style'); }
  if (!gl) { fallBack(); return; }

  var NOISE = [
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}'
  ].join('\n');
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  var RADII = 'uniform vec2 uR[72];\nvec2 radii(float a){float k=fract(a/6.2831853)*72.;int i=int(k)%72;return mix(uR[i],uR[(i+1)%72],fract(k));}\n';

  // Film: translucent sheets that drift, then bend around the ring.
  var filmVS = HEAD + RADII + [
    'layout(location=0) in vec2 aUv; uniform vec2 uScale,uCenter; uniform float uTime,uGather,uSpread; uniform int uId;',
    'uniform vec4 uPlace; uniform vec2 uSize,uWind; out vec2 vUv; out vec3 vN;',
    'vec3 pos(vec2 uv){float f=float(uId);vec2 q=(uv-.5)*uSize;float t=uTime*.35+f*2.1;',
    ' float z=.13*sin(q.x*4.2+t+f)+.09*sin(q.y*6.+q.x*2.5-t*1.3+f*3.)+.05*sin(q.x*11.-q.y*7.+t*1.1);',
    ' q+=vec2(.09*sin(q.y*5.+t),.10*sin(q.x*4.+t*.8+f));',
    ' float a=uPlace.z+.16*sin(t*.5);q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;',
    ' vec2 loose=uPlace.xy*uSpread+q+vec2(.05*sin(t*.6),.07*cos(t*.5));',
    ' vec2 g2=loose-uWind;float near=exp(-dot(g2,g2)*3.2)*uPlace.w;loose+=normalize(g2+1e-4)*near*.16;z+=near*.55;',
    ' float an=(f+uv.x*1.3)/6.*6.2831853;vec2 r=radii(an);float rr=mix(r.x,r.y,uv.y);vec2 ring=vec2(cos(an),-sin(an))*rr;',
    ' float g=smoothstep(0.,1.,clamp(uGather*1.5-uv.x*.5,0.,1.));',
    ' return vec3(mix(loose,ring,g),z*(1.-g)+g*.1*sin(uv.y*3.14159));}',
    'void main(){vec3 p=pos(aUv);float e=.012;vec3 dx=pos(aUv+vec2(e,0))-p,dy=pos(aUv+vec2(0,e))-p;vN=normalize(cross(dx,dy)+1e-6);vUv=aUv;gl_Position=vec4(p.xy*uScale+uCenter,0,1);}'
  ].join('\n');
  // The crumple and the mud come from a texture (film-texture.js); the shine is a made-up sky with two bright windows.
  var filmFS = HEAD + NOISE + [
    'in vec2 vUv; in vec3 vN; out vec4 o; uniform vec3 uTint,uBack; uniform float uDepth,uFade; uniform vec2 uSize; uniform int uId; uniform sampler2D uTex;',
    'float win(vec2 r,vec2 c,vec2 s){vec2 d=abs(r-c)-s;return smoothstep(.16,-.06,max(d.x,d.y));}',
    'vec3 sky(vec3 r){vec3 c=mix(vec3(.30,.27,.23),vec3(.80,.86,.92),smoothstep(-.35,.75,r.y));c+=vec3(1.5,1.42,1.28)*win(r.xy,vec2(-.42,.55),vec2(.20,.24));c+=vec3(.75,.82,.92)*win(r.xy,vec2(.62,.18),vec2(.07,.48));return c;}',
    'void main(){float f=float(uId);vec2 q=vUv*uSize*.95+vec2(f*.37,f*.61);vec3 A=texture(uTex,q).rgb,B=texture(uTex,q*2.7+.31).rgb;',
    ' vec2 n=(A.rg-.5)*2.+(B.rg-.5)*.9;float side=smoothstep(-.10,.10,vN.z);vec3 G=vN*sign(vN.z+1e-4);vec3 N=normalize(G+vec3(n*.62,0.));',
    ' vec3 L=normalize(vec3(-.5,.65,.62));float d=max(dot(N,L),0.),wrap=dot(N,L)*.5+.5;',
    ' float mud=clamp(A.b*1.15+B.b*A.b*.5-.05,0.,1.);float dust=texture(uTex,q*.31+.7).b;',
    ' vec3 base=mix(uBack,uTint,side);base=mix(base,vec3(.46,.38,.28),dust*.30);base=mix(base,vec3(.245,.165,.095)*(.75+.5*B.g),mud*.94);',
    ' float thin=(1.-abs(G.z))*.35;vec3 c=base*(.34+.42*wrap*wrap+.50*d)+base*vec3(1.,.93,.80)*thin*(1.-mud);',
    ' vec3 V=vec3(0,0,1),R=reflect(-V,N);float F=.045+.75*pow(1.-max(N.z,0.),4.);float gloss=1.-mud*.88;c+=sky(R)*F*gloss*.85;',
    ' float s=pow(max(dot(N,normalize(L+V)),0.),90.);c+=vec3(1.,.97,.90)*s*.85*gloss;',
    ' vec2 b=min(vUv,1.-vUv)*uSize;float w=.010+.045*pow(noise(vUv*uSize*15.+f),2.);float edge=smoothstep(w,w+.007,min(b.x,b.y));',
    ' float a=mix(uDepth,1.,max(mud,.55))*edge*uFade;c=c/(1.+c*.18);o=vec4(c*a,a);}'
  ].join('\n');

  // Cardboard form, wound film and the bed of sand.
  var ringVS = HEAD + 'layout(location=0) in vec2 aUv; uniform vec2 uScale,uCenter; out vec2 p; void main(){p=(aUv-.5)*2.7;gl_Position=vec4(p*uScale+uCenter,0,1);}';
  var ringFS = HEAD + RADII + NOISE + [
    'in vec2 p; out vec4 o; uniform float uForm,uWrap,uBed,uClear,uPx;',
    'vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}',
    'void main(){float r=length(p);float a=atan(-p.y,p.x);float af=fract(a/6.2831853);vec2 R=radii(a);',
    ' float mid=(R.x+R.y)*.5,h=(R.y-R.x)*.5,u=(r-mid)/h;float aa=uPx/h*1.5;vec4 c=vec4(0);',
    ' vec2 dir=vec2(cos(a),-sin(a));',
    // cardboard
    ' float seg=floor(af*19.),sf=fract(af*19.);float uc=u/.74;float z=sqrt(max(0.,1.-uc*uc));',
    ' vec3 N=vec3(dir*uc,z);float lit=dot(N,normalize(vec3(-.45,.6,.75)));',
    ' vec3 card=vec3(.70,.54,.38)*(.62+.42*lit+.12*(hash(vec2(seg,3.))-.5));card*=1.-.28*smoothstep(.06,.0,min(sf,1.-sf));card*=.95+.1*noise(p*90.);',
    ' float ma=(1.-smoothstep(1.-aa*1.4,1.,abs(uc)))*uForm;c=vec4(card,1.)*ma;',
    // wound film
    ' float wob=noise(vec2(af*24.,u*.8));float turn=af*34.+u*.55+(wob-.5)*.35;float tf=fract(turn);float id=floor(turn);float z2=sqrt(max(0.,1.-u*u));vec3 M=vec3(dir*u,z2);',
    ' float st=fbm(vec2(turn*3.2,u*2.2+id*3.7)),st2=fbm(vec2(turn*3.2+.3,u*2.2+id*3.7));vec3 T=vec3(cos(a+1.57),-sin(a+1.57),0.);M=normalize(M+T*((tf-.5)*.30+(st2-st)*2.6)+dir.xyx*vec3(1,1,0)*(st-.5)*.6);',
    ' float l2=dot(M,normalize(vec3(-.45,.6,.75)));float sp=pow(max(dot(M,normalize(vec3(-.35,.45,1.))),0.),18.);',
    ' vec3 film=vec3(.87,.89,.90)*(.66+.40*l2);float gl=smoothstep(.55,.75,noise(vec2(turn*9.,u*5.+id*2.)));film=mix(film,vec3(1.),clamp(sp*(.35+gl),0.,1.));film*=1.-.13*smoothstep(.10,0.,tf);',
    ' float front=smoothstep(af-.004,af+.004,uWrap*1.01-.005);float mw=(1.-smoothstep(1.-aa,1.,abs(u)))*front;',
    ' c=over(vec4(film,1.)*mw*(.80+.14*st+.06*sp),c);',
    // sand bed
    ' float edge=1.2+.05*(fbm(vec2(a*3.,4.))-.5)+.03*(noise(p*24.)-.5);float disc=1.-smoothstep(edge-.02,edge+.01,r);',
    ' float fine=noise(p*190.),grit=hash(floor(p*150.));float dune=fbm(p*3.2+2.);',
    ' vec3 sand=mix(vec3(.66,.53,.39),vec3(.86,.75,.58),fine*.55+dune*.5);sand=mix(sand,vec3(.30,.25,.21),step(.965,grit)*.7);sand=mix(sand,vec3(.96,.92,.84),step(grit,.03)*.7);',
    ' sand*=.93+.14*dune;float n=fbm(p*5.+9.)*.75+noise(p*60.)*.25;',
    ' float inb=smoothstep(n-.05,n+.05,uBed*1.15-.08);float gone=smoothstep(n-.05,n+.05,uClear*1.15-.08);',
    ' c=over(vec4(sand,1.)*disc*inb*(1.-gone),c);o=c;}'
  ].join('\n');

  // Falling grains.
  var sandVS = HEAD + [
    'layout(location=0) in vec4 aG; uniform vec2 uScale,uCenter; uniform float uPour,uClear,uSizePx,uTop,uBottom; out vec4 vC;',
    'void main(){float q=clamp((uPour*1.7-aG.z)/.7,0.,1.);float d=clamp((uClear*1.7-fract(aG.z*7.3+aG.w))/.7,0.,1.);',
    ' vec2 p=aG.xy;p.y+=(1.-q*q)*(uTop+.3);p.x+=(1.-q)*(aG.w-.5)*-.5;p.y-=d*d*(uBottom+.3);p.x+=d*(aG.w-.5)*.7;',
    ' float on=step(.0001,q)*step(d,.999);gl_Position=on>.5?vec4(p*uScale+uCenter,0,1):vec4(3,3,3,1);gl_PointSize=uSizePx*(.6+aG.w*.9);',
    ' vec3 c=mix(vec3(.62,.49,.35),vec3(.89,.78,.61),fract(aG.w*17.));if(fract(aG.w*91.)>.95)c=vec3(.28,.23,.20);vC=vec4(c,1.);}'
  ].join('\n');
  var sandFS = HEAD + 'in vec4 vC; out vec4 o; void main(){vec2 q=gl_PointCoord-.5;float a=1.-smoothstep(.36,.5,length(q));o=vec4(vC.rgb*(1.08-q.y*.35),1.)*a;}';

  function build(vs, fs) {
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
      var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    var u = {}, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var name = gl.getActiveUniform(prog, i).name.replace('[0]', ''); u[name] = gl.getUniformLocation(prog, name); }
    return { p: prog, u: u };
  }
  function geometry(data, size, index) {
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    if (index) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); }
    return vao;
  }

  var film, ring, sand;
  try { film = build(filmVS, filmFS); ring = build(ringVS, ringFS); sand = build(sandVS, sandFS); }
  catch (err) { console.warn('Ring animation unavailable:', err.message); fallBack(); return; }

  // One grey pixel until the crumple texture is ready
  var filmTex = gl.createTexture(), texImg = new Image();
  gl.bindTexture(gl.TEXTURE_2D, filmTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 0, 255]));
  texImg.onload = function () {
    // Three grey pictures become the red, green and blue of one texture
    var n = texImg.width, cv = document.createElement('canvas'); cv.width = n; cv.height = n * 3;
    var cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(texImg, 0, 0);
    var src = cx.getImageData(0, 0, n, n * 3).data, px = new Uint8Array(n * n * 4), i;
    for (i = 0; i < n * n; i++) { px[i * 4] = src[i * 4]; px[i * 4 + 1] = src[(i + n * n) * 4]; px[i * 4 + 2] = src[(i + 2 * n * n) * 4]; px[i * 4 + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, filmTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    energy = 1; wake();
  };

  var GX = 90, GY = 56, verts = [], idx = [];
  for (var y = 0; y <= GY; y++) for (var x = 0; x <= GX; x++) verts.push(x / GX, y / GY);
  for (y = 0; y < GY; y++) for (x = 0; x < GX; x++) { var k = y * (GX + 1) + x; idx.push(k, k + 1, k + GX + 1, k + 1, k + GX + 2, k + GX + 1); }
  var sheetGeo = geometry(new Float32Array(verts), 2, new Uint16Array(idx));
  var quadGeo = geometry(new Float32Array([0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1]), 2);

  var small = matchMedia('(max-width: 899px)');
  var GRAINS = small.matches ? 9000 : 24000;
  var grains = new Float32Array(GRAINS * 4);
  for (var i = 0; i < GRAINS; i++) {
    var ang = Math.random() * 6.28318, rad = Math.sqrt(Math.random()) * 1.21;
    grains.set([Math.cos(ang) * rad, Math.sin(ang) * rad, Math.random(), Math.random()], i * 4);
  }
  var sandGeo = geometry(grains, 4);

  var R = new Float32Array(144);
  INNER.forEach(function (v, i) { R[i * 2] = v; R[i * 2 + 1] = OUTER[i]; });

  // x, y, rotation | width, height | outside and inside color | opacity
  var BLACK = [.13, .125, .12];
  var SHEETS = [
    { at: [.35, .62, .5], size: [1.7, .95], tint: [.86, .85, .80], back: BLACK, depth: .80 },
    { at: [-.38, -.62, -.35], size: [1.25, .8], tint: [.82, .81, .76], back: [.66, .65, .60], depth: .62 },
    { at: [.1, -.1, -.55], size: [1.35, .78], tint: [.90, .89, .85], back: BLACK, depth: .90 },
    { at: [.75, -.62, .9], size: [1.3, .8], tint: BLACK, back: [.80, .79, .74], depth: .93 },
    { at: [-.3, .6, .2], size: [1.05, .62], tint: [.84, .83, .78], back: [.68, .67, .62], depth: .55 },
    { at: [.7, .15, -1.1], size: [1.2, .55], tint: [.62, .69, .58], back: [.50, .56, .47], depth: .72 }
  ];

  var HEADER = 64, W, H, dpr, layout; // H is the canvas height, below the header
  function resize() {
    W = stage.clientWidth; H = stage.clientHeight - HEADER; dpr = Math.min(devicePixelRatio || 1, small.matches ? 2 : 1.75);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var rad, cx, cy;
    if (small.matches) { rad = Math.min(W * .39, H * .255); cx = W / 2; cy = rad * 1.16; }
    else { rad = Math.min(W * .235, H * .41); cx = W * .705; cy = H / 2; }
    layout = { rad: rad, cx: cx, cy: cy };
    photo.style.width = rad * 2 + 'px'; photo.style.left = cx - rad + 'px'; photo.style.top = HEADER + cy - rad + 'px';
    wake();
  }

  // Smooth 0 to 1 as v goes from a to b (works in either direction)
  function ramp(a, b, v) { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
  var END = 4.4; // the last fraction of the scroll holds the finished ring still
  function travel() { return story.offsetHeight - stage.offsetHeight; }
  function target() { return Math.max(0, Math.min(4, -story.getBoundingClientRect().top / travel() * END)); }
  function goTo(step) { scrollTo({ top: story.getBoundingClientRect().top + scrollY + travel() * step / END }); }

  function draw(s, time) {
    var sx = 2 * layout.rad / W, sy = 2 * layout.rad / H, cx = layout.cx / W * 2 - 1, cy = 1 - layout.cy / H * 2;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var form = ramp(1.15, 1.45, s), gather = ramp(1.3, 1.9, s), wrap = ramp(1.5, 2, s), pour = Math.max(0, Math.min(1, (s - 2.2) / .75)), bed = ramp(2.5, 2.95, s), clear = Math.max(0, Math.min(1, (s - 3.15) / .75));
    var hidden = s >= 2.97;
    var lift = small.matches ? (.5 + .75 * ramp(690, 560, H)) * (1 - ramp(.1, .9, s)) : 0; // keeps the film clear of the headline on phones
    photo.style.visibility = hidden ? 'visible' : 'hidden';

    if (form > 0 && clear < 1) {
      gl.useProgram(ring.p); gl.bindVertexArray(quadGeo);
      gl.uniform2f(ring.u.uScale, sx, sy); gl.uniform2f(ring.u.uCenter, cx, cy); gl.uniform2fv(ring.u.uR, R);
      gl.uniform1f(ring.u.uForm, hidden ? 0 : form); gl.uniform1f(ring.u.uWrap, hidden ? 0 : wrap);
      gl.uniform1f(ring.u.uBed, hidden ? 1 : bed); gl.uniform1f(ring.u.uClear, clear); gl.uniform1f(ring.u.uPx, 1 / (layout.rad * dpr));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    var fade = 1 - ramp(1.82, 2.02, s);
    if (fade > 0) {
      gl.useProgram(film.p); gl.bindVertexArray(sheetGeo);
      gl.uniform2f(film.u.uScale, sx, sy); gl.uniform2f(film.u.uCenter, cx + (small.matches ? lift * .5 : .24 * (1 - ramp(.1, .9, s))) * sx, cy + lift * sy); gl.uniform2fv(film.u.uR, R);
      gl.uniform2f(film.u.uWind, windX, windY); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, filmTex); gl.uniform1i(film.u.uTex, 0);
      gl.uniform1f(film.u.uTime, time); gl.uniform1f(film.u.uGather, gather); gl.uniform1f(film.u.uFade, fade);
      gl.uniform1f(film.u.uSpread, (small.matches ? 1 : 1.05) - .45 * ramp(.2, 1, s));
      SHEETS.forEach(function (sh, i) {
        gl.uniform1i(film.u.uId, i); gl.uniform4f(film.u.uPlace, sh.at[0], sh.at[1], sh.at[2] + s * .25, gust); gl.uniform2fv(film.u.uSize, sh.size);
        gl.uniform3fv(film.u.uTint, sh.tint); gl.uniform3fv(film.u.uBack, sh.back); gl.uniform1f(film.u.uDepth, sh.depth);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      });
    }
    if (pour > 0 && clear < 1) {
      gl.useProgram(sand.p); gl.bindVertexArray(sandGeo);
      gl.uniform2f(sand.u.uScale, sx, sy); gl.uniform2f(sand.u.uCenter, cx, cy); gl.uniform1f(sand.u.uPour, pour); gl.uniform1f(sand.u.uClear, clear);
      gl.uniform1f(sand.u.uSizePx, Math.max(1.6, layout.rad / 105) * dpr);
      gl.uniform1f(sand.u.uTop, layout.cy / layout.rad + 1.2); gl.uniform1f(sand.u.uBottom, (H - layout.cy) / layout.rad + 1.2);
      gl.drawArrays(gl.POINTS, 0, GRAINS);
    }
  }

  // Film drifts for a few seconds after loading or scrolling, then settles. Nothing loops forever.
  var now = target(), clock = 0, energy = 1, last = 0, frame = 0, visible = true, lost = false, active = -1;
  var windX = 0, windY = 0, gust = 0, aimX = 0, aimY = 0, aimG = 0;
  function tick(t) {
    frame = 0;
    var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    var k = 1 - Math.exp(-dt * 5); windX += (aimX - windX) * k; windY += (aimY - windY) * k; gust += (aimG - gust) * k;
    var goal = target(), diff = goal - now;
    now = Math.abs(diff) < .0008 ? goal : now + diff * (1 - Math.exp(-dt * 9));
    if (Math.abs(diff) > .001) energy = 1; else energy = Math.max(0, energy - dt / 10);
    clock += dt * Math.min(1, energy * 2);
    var step = Math.round(now);
    if (step !== active) { active = step; panels.forEach(function (p) { p.classList.toggle('is-active', +p.dataset.step === step); });
      stepLinks.forEach(function (a) { if (+a.dataset.go === step) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); }); }
    stage.classList.toggle('is-real', now > 3.6);
    draw(now, clock);
    if (visible && !lost && (now !== goal || (energy > 0 && now < 2.02))) frame = requestAnimationFrame(tick);
  }
  function wake() { if (!frame && visible && !lost) { last = performance.now(); frame = requestAnimationFrame(tick); } }

  addEventListener('scroll', wake, { passive: true });
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(stage);
  canvas.addEventListener('webglcontextlost', function () { lost = true; fallBack(); });

  stepLinks.forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goTo(+a.dataset.go); }); });

  // Keyboard users who tab to a link inside a hidden step are taken to that step.
  panels.forEach(function (p) {
    p.addEventListener('focusin', function () { if (!p.classList.contains('is-active')) goTo(+p.dataset.step); });
  });
  // The pointer pushes the loose film like a hand moving through it
  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || now > 1.4) return;
    var b = canvas.getBoundingClientRect(), x = (e.clientX - b.left - layout.cx) / layout.rad, y = (layout.cy - (e.clientY - b.top)) / layout.rad;
    aimX = x; aimY = y; aimG = 1; energy = 1; wake();
  });
  stage.addEventListener('pointerleave', function () { aimG = 0; energy = 1; wake(); });
  resize(); texImg.src = window.FILM_TEXTURE;
})();
