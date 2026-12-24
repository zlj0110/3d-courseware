/* =========================================================
   让教室成为微光汇聚的星河 · 3D 引擎
   - 校园模型：Blender 依据渭滨一校公开平面/剖面图建模 → campus.glb
   - 全部材质为手写 GLSL：窗户室内映射、雷步进星云、GPU 粒子星系、SDF 地面、自研 Bloom
   ========================================================= */
(function(){
  const T = THREE;
  const cv = document.getElementById('gl');
  const R = new T.WebGLRenderer({canvas:cv, antialias:false, powerPreference:'high-performance'});
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  R.setPixelRatio(DPR); R.setSize(innerWidth, innerHeight);
  R.autoClear = true;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(42, innerWidth/innerHeight, 0.05, 12000);
  const G = window.Galaxy = {ready:false};
  const CR = new T.Vector3(3000, 0, 0);    // 八六班教室所在
  const CV = new T.Vector3(-3000, 0, 0);   // 粉色洞穴楼梯所在
  const FIELD = new T.Vector2(-165, -5);

  // ------------------------------------------------------------ 共享 uniform
  const U = {
    uTime:{value:0}, uLit:{value:0}, uTwo:{value:0}, uSweep:{value:-20}, uStars:{value:1}, uDusk:{value:.6},
    uFogC:{value:new T.Color(0x060a1e)}, uFogD:{value:.0011}, uPx:{value:innerHeight*DPR},
    uFire:{value:0}, uRise:{value:0}, uGal:{value:1}, uMouse:{value:new T.Vector3(0,-999,0)}, uMouseOn:{value:0},
    uSun:{value:1}, uWipe:{value:0}, uBeam:{value:0}, uPhoto:{value:0}
  };
  const GL = `
  uniform float uTime; uniform vec3 uFogC; uniform float uFogD;
  float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float hash3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*noise3(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=.5; } return s; }
  vec3 fogMix(vec3 c, float d){ float f = 1.-exp(-d*uFogD); return mix(c, uFogC, clamp(f,0.,1.)); }
  vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
  `;
  const VS_STD = `
  varying vec3 vW; varying vec3 vN; varying vec4 vC;
  attribute vec4 color;
  void main(){
    mat4 im = mat4(1.0);
    #ifdef USE_INSTANCING
      im = instanceMatrix;
    #endif
    vec4 w = modelMatrix * im * vec4(position,1.);
    vW = w.xyz; vN = normalize(mat3(modelMatrix) * mat3(im) * normal);
    #ifdef HAS_COLOR
      vC = color;
    #else
      vC = vec4(1.);
    #endif
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

  // ------------------------------------------------------------ 材质：建筑立面
  function facadeMat(base){
    return new T.ShaderMaterial({uniforms:Object.assign({uBase:{value:new T.Color(base)}}, U), vertexShader:VS_STD, fragmentShader:GL+`
      uniform vec3 uBase; uniform float uLit, uTwo, uSweep;
      varying vec3 vW; varying vec3 vN;
      void main(){
        vec3 n = normalize(vN);
        vec3 b = uBase; float g = dot(b, vec3(.3,.59,.11));
        vec3 col = mix(vec3(g)*vec3(.92,.95,1.05), b, mix(.35, 1.0, uTwo));
        vec3 moonD = normalize(vec3(-.45,.75,.4));
        float dif = max(dot(n, moonD), 0.);
        float hemi = .55 + .45*n.y;
        vec3 c = col*(vec3(.30,.38,.72)*dif*.34 + vec3(.05,.065,.14)*hemi + .008);
        // 地面暖光（路灯、窗光反射）
        c += col*vec3(1.,.66,.36)*.42*exp(-max(vW.y,0.)*.22)*uLit*(1.-n.y);
        // 立面细噪（涂料质感）
        c *= .9 + .2*fbm(vW*1.7);
        // 光的扫描波：自下而上点亮
        float sw = exp(-pow((vW.y - uSweep)*.45, 2.));
        c += vec3(1.,.8,.5)*sw*.55*(1.-n.y*.6);
        // 亮色：立面色彩微微发光
        c += b*uTwo*.16*(.75+.25*sin(uTime*1.3 + vW.x*.04));
        float rim = pow(1.-max(dot(n, normalize(cameraPosition-vW)),0.), 4.);
        c += vec3(.25,.35,.8)*rim*.12;
        gl_FragColor = vec4(fogMix(c, length(cameraPosition-vW)), 1.);
      }`});
  }
  // ------------------------------------------------------------ 材质：窗户（室内映射 + 逐窗点亮）
  const winMat = new T.ShaderMaterial({uniforms:U, defines:{HAS_COLOR:1}, vertexShader:VS_STD, fragmentShader:GL+`
    uniform float uLit, uStars;
    varying vec3 vW; varying vec3 vN; varying vec4 vC;
    void main(){
      vec3 n = normalize(vN);
      vec3 V = normalize(vW - cameraPosition);
      vec3 t = normalize(cross(vec3(0.,1.,0.), n));
      vec2 p = vec2(dot(vW, t)/3.6, vW.y/3.9);
      vec3 rd = normalize(vec3(dot(V,t)/3.6, V.y/3.9, dot(V,-n)/5.));
      vec3 rp = vec3(fract(p)*2.-1., -1.);
      vec3 k = (sign(rd) - rp)/rd;
      float tm = min(min(k.x,k.y),k.z);
      vec3 h = rp + rd*tm;
      float rnd = vC.r, rnd2 = vC.b;
      float on = smoothstep(rnd, rnd+.04, uLit*1.04);
      vec3 warm = mix(vec3(1.,.70,.36), vec3(1.,.92,.78), rnd2);
      vec3 room;
      if(k.y <= tm + 1e-4 && rd.y > 0.) room = warm*1.7;                  // 天花板灯
      else if(k.y <= tm + 1e-4) room = warm*.35*(.7+.3*hash(floor(h.xz*4.)));   // 地面
      else if(k.z <= tm + 1e-4) room = warm*(.65+.25*rnd2);                // 后墙
      else room = warm*.48;                                                 // 侧墙
      room *= .75 + .25*(1.-abs(h.x));
      float desk = step(h.y, -.45)*step(-.9, h.y)*step(.0, h.z); room *= 1. - desk*.25;
      float flick = .92 + .08*sin(uTime*(1.5+rnd2*3.) + rnd*60.);
      vec3 off = vec3(.015,.02,.04) + vec3(.05,.07,.15)*(.5+.5*h.y);
      vec3 c = mix(off, room*flick*1.6, on);
      float fr = pow(1.-max(dot(-V,n),0.), 3.);
      c += vec3(.12,.16,.32)*fr*(1.-on*.6);
      gl_FragColor = vec4(fogMix(c, length(cameraPosition-vW)*.8), 1.);
    }`});
  const railMat = new T.ShaderMaterial({uniforms:U, vertexShader:VS_STD, transparent:true, depthWrite:false, fragmentShader:GL+`
    uniform float uLit; varying vec3 vW; varying vec3 vN;
    void main(){ float f = pow(1.-abs(dot(normalize(vN), normalize(cameraPosition-vW))), 2.);
      vec3 c = vec3(.35,.55,.9)*(.15+.6*f) + vec3(1.,.75,.45)*uLit*.12;
      gl_FragColor = vec4(fogMix(c, length(cameraPosition-vW)), .35+.3*f); }`});

  // ------------------------------------------------------------ 天空：雷步进星云 + 多层星点
  const sky = new T.Mesh(new T.SphereGeometry(5000, 48, 24), new T.ShaderMaterial({uniforms:U, side:T.BackSide, depthWrite:false, vertexShader:`
    varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:GL+`
    uniform float uStars, uDusk; varying vec3 vD;
    float starL(vec3 d, float sc, float th){ vec3 sp = d*sc; vec3 id = floor(sp); float r = hash3(id); vec3 fp = fract(sp)-.5 - (vec3(hash3(id+3.1),hash3(id+7.7),hash3(id+1.3))-.5)*.6;
      return step(th, r)*smoothstep(.12, 0., length(fp))*(.55+.45*sin(uTime*(1.+r*3.)+r*90.)); }
    void main(){
      vec3 d = normalize(vD); float h = d.y;
      vec3 col = mix(vec3(.035,.032,.09), vec3(.004,.007,.026), smoothstep(-.05,.5,h));
      col += vec3(.50,.22,.30)*exp(-max(h+.02,0.)*14.)*uDusk*.35;
      col += vec3(.16,.10,.26)*exp(-max(h,0.)*5.)*.14;
      // 银河：沿大圆带做 10 步雷步进，体积星云
      vec3 ax = normalize(vec3(.35,.55,-.76));
      float band = exp(-pow(dot(d, ax)*2.6, 2.));
      vec3 acc = vec3(0.); float tr = 1.;
      for(int i=0;i<10;i++){
        float s = float(i)/10.;
        vec3 p = d*(2.0+s*1.4) + vec3(0., 0., uTime*.004);
        float den = fbm(p*2.3 + fbm(p*4.1)*1.2);
        den = max(den - .42, 0.)*band*2.4;
        vec3 em = mix(vec3(.30,.22,.65), vec3(1.,.55,.70), smoothstep(.1,.5,den)) + vec3(.9,.8,.6)*pow(den,3.)*4.;
        acc += em*den*tr*.16; tr *= 1.-den*.18;
      }
      col += acc*uStars*smoothstep(-.1,.15,h);
      float dust = fbm(d*9.)*band; col *= 1. - dust*.35*uStars;
      float st = starL(d, 180., .975) + starL(d, 420., .985)*.7 + starL(d, 90., .993)*1.6;
      st *= 1. + band*2.;
      col += vec3(.9,.95,1.)*st*uStars*smoothstep(-.02,.12,h);
      gl_FragColor = vec4(col, 1.);
    }`}));
  sky.renderOrder = -10; scene.add(sky);

  // ------------------------------------------------------------ 地面：SDF 操场 / 球场 / 道路 / 车流
  const ground = new T.Mesh(new T.PlaneGeometry(2400, 2400, 1, 1).rotateX(-Math.PI/2), new T.ShaderMaterial({uniforms:U, vertexShader:VS_STD, fragmentShader:GL+`
    uniform float uLit, uStars; varying vec3 vW;
    float box(vec2 p, vec2 b){ vec2 d = abs(p)-b; return length(max(d,0.)) + min(max(d.x,d.y),0.); }
    void main(){
      vec2 p = vW.xz;
      vec3 c = vec3(.035,.04,.055)*(.8+.4*fbm(vec3(p*.15,0.)));
      // 操场（300m 跑道，蓝色塑胶）
      vec2 q = p - vec2(${FIELD.x.toFixed(1)}, ${FIELD.y.toFixed(1)});
      float dd = length(vec2(q.x, max(abs(q.y)-40., 0.)));
      float inner = 30.5, outer = 38.;
      if(dd < outer + 3.){
        vec3 track = vec3(.10,.22,.50);
        float lane = abs(fract((dd-inner)/1.22)-.5);
        track += vec3(.5)*smoothstep(.06,.0,lane)*step(inner,dd)*step(dd,outer);
        vec3 grass = vec3(.10,.30,.14)*(.85+.15*step(.5, fract(q.y/8.)));
        float line = smoothstep(.18,.0,abs(box(q, vec2(24., 44.)))) + smoothstep(.18,.0,abs(q.y)) + smoothstep(.18,0.,abs(length(q)-7.));
        grass += vec3(.6)*min(line,1.)*step(dd, inner);
        c = dd < inner ? grass : (dd < outer ? track : vec3(.18,.19,.22));
      }
      // 篮球场 / 羽毛球场
      vec2 cq = p - vec2(-165., 62.);
      if(abs(cq.x) < 48. && abs(cq.y) < 14.){
        vec2 cell = vec2(mod(cq.x+48., 16.)-8., cq.y);
        c = vec3(.30,.45,.62);
        c = mix(c, vec3(.75,.38,.22), step(length(cell - vec2(0.,6.)), 2.2));
        c += vec3(.5)*smoothstep(.12,0.,abs(box(cell, vec2(7.,13.))));
      }
      // 校园铺地
      float camp = box(p - vec2(-5., 3.), vec2(100., 60.));
      if(camp < 0.) c = vec3(.045,.045,.055)*(.85+.3*step(.5, fract(p.x/1.2)*fract(p.y/1.2)+.3));
      // 道路：南侧城市路、东侧城市路
      float road = min(abs(p.y - 70.) - 7., abs(p.x - 104.) - 7.);
      if(road < 0.){
        c = vec3(.03,.03,.035);
        float dash = step(.5, fract((p.x + p.y)/6.));
        c += vec3(.55)*smoothstep(.15,0., min(abs(p.y-70.), abs(p.x-104.)))*dash;
        // 车流光点
        float carA = smoothstep(1.4, 0., abs(fract(p.x/90. - uTime*.05) - .5)*90.)*smoothstep(2.,0.,abs(p.y-67.));
        float carB = smoothstep(1.4, 0., abs(fract(p.x/70. + uTime*.07) - .5)*70.)*smoothstep(2.,0.,abs(p.y-73.));
        float carC = smoothstep(1.4, 0., abs(fract(p.y/80. - uTime*.06) - .5)*80.)*smoothstep(2.,0.,abs(p.x-101.));
        c += vec3(1.,.25,.15)*carA*2.5 + vec3(1.,.9,.7)*carB*3. + vec3(1.,.85,.6)*carC*2.5;
      }
      // 路灯光池
      vec2 lp = vec2(mod(p.x, 24.)-12., p.y - 62.);
      float pool = exp(-dot(lp,lp)*.02)*step(abs(p.y-62.), 10.);
      vec2 lp2 = vec2(p.x - 96., mod(p.y, 24.)-12.);
      pool += exp(-dot(lp2,lp2)*.02)*step(abs(p.x-96.), 10.);
      c += vec3(1.,.68,.35)*pool*.35*uLit;
      // 窗光投在地面
      c += vec3(1.,.7,.4)*.06*uLit*exp(-max(camp,0.)*.08);
      // 星河倒影的细碎闪光
      c += vec3(.6,.7,1.)*step(.997, hash(floor(p*2.)))*uStars*.35*(.5+.5*sin(uTime*3.+p.x));
      gl_FragColor = vec4(fogMix(c, length(cameraPosition - vW)), 1.);
    }`}));
  scene.add(ground);

  // ------------------------------------------------------------ 城市高楼（实例化 + 着色器窗格）
  (function city(){
    const spots = [];
    const rnd = (a,b)=>a+Math.random()*(b-a);
    for(let i=0;i<9;i++) spots.push([-160 + i*34 + rnd(-6,6), -150 + rnd(-10,10), rnd(35,70)]);
    for(let i=0;i<7;i++) spots.push([-150 + i*40 + rnd(-6,6), -215 + rnd(-10,10), rnd(50,90)]);
    for(let i=0;i<5;i++) spots.push([-300 + rnd(-8,8), -140 + i*40, rnd(45,80)]);
    for(let i=0;i<5;i++) spots.push([175 + rnd(-6,6), -150 + i*36, rnd(40,85)]);
    for(let i=0;i<8;i++) spots.push([-60 + i*45 + rnd(-6,6), 300 + rnd(-20,20), rnd(25,55)]);
    for(let i=0;i<10;i++) spots.push([rnd(-600,600), rnd(-700,-260), rnd(60,140)]);
    const geo = new T.BoxGeometry(1,1,1).translate(0,.5,0);
    const seeds = new Float32Array(spots.length);
    const mesh = new T.InstancedMesh(geo, new T.ShaderMaterial({uniforms:U, vertexShader:`
      attribute float aSeed; varying vec3 vW; varying vec3 vN; varying float vS; varying vec3 vL;
      void main(){ vec4 w = modelMatrix*instanceMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(instanceMatrix)*normal); vS = aSeed; vL = position;
        gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader:GL+`
      uniform float uLit, uBeam; varying vec3 vW; varying vec3 vN; varying float vS; varying vec3 vL;
      void main(){
        vec3 n = normalize(vN);
        vec2 f = abs(n.x) > .5 ? vec2(vW.z, vW.y) : vec2(vW.x, vW.y);
        vec2 cell = floor(f/vec2(3.2, 3.));
        vec2 fr = fract(f/vec2(3.2,3.));
        float win = step(.18, fr.x)*step(fr.x, .82)*step(.25, fr.y)*step(fr.y, .8);
        float r = hash(cell + vS*31.);
        float lit = step(r, .08 + .22*uLit + .3*uBeam);
        vec3 wc = mix(vec3(1.,.72,.4), vec3(.85,.9,1.), step(.7, hash(cell*1.7+vS)));
        vec3 c = vec3(.016,.018,.03)*(.6+.4*n.y) + vec3(.03,.04,.08)*max(dot(n, normalize(vec3(-.45,.75,.4))),0.);
        c += win*lit*wc*(.55 + 1.2*uBeam)*step(n.y, .5)*step(vW.y, vL.y*1e6);
        c += vec3(2.,.15,.1)*step(.995, vL.y)*step(.5,n.y)*step(length(vL.xz), .06)*(.5+.5*sin(uTime*3.+vS*10.));
        gl_FragColor = vec4(fogMix(c, length(cameraPosition - vW)*.55), 1.);
      }`}), spots.length);
    const m = new T.Matrix4();
    spots.forEach((s,i)=>{ const w = rnd(16,28), d = rnd(14,20); m.compose(new T.Vector3(s[0],0,s[1]), new T.Quaternion(), new T.Vector3(w, s[2], d)); mesh.setMatrixAt(i, m); seeds[i] = Math.random(); });
    geo.setAttribute('aSeed', new T.InstancedBufferAttribute(seeds, 1));
    scene.add(mesh); G._city = spots;
  })();

  // ------------------------------------------------------------ GPU 粒子星系（星系 / 火 / 升腾 三态变形）
  const GAL_POS = new T.Vector3(-20, 190, -260);
  // 聚合点在校园上方的夜空，火光与建筑保持距离。
  const FIRE_POS = new T.Vector3(-20,156,15);
  const galaxy = (function(){
    const N = 70000;
    const g = new T.BufferGeometry();
    const pos = new Float32Array(N*3), seed = new Float32Array(N*4), par = new Float32Array(N*4);
    for(let i=0;i<N;i++){
      const arm = i%3, core = Math.random() < .18;
      const r = core ? Math.pow(Math.random(), 2.2)*.28 : .12 + Math.pow(Math.random(), .9)*.95;
      const spread = (core ? 1.2 : .38)*(1.2 - r*.6);
      const a = arm*2.094 + r*5.2 + (Math.random()-.5)*spread + (Math.random()-.5)*.25;
      const hgt = (Math.random()-.5)*(core ? .05 : .035)*(1.-r*.5);
      par[i*4] = r; par[i*4+1] = a; par[i*4+2] = hgt; par[i*4+3] = core ? 0 : (Math.random()<.04 ? 2 : 1);
      seed[i*4] = Math.random(); seed[i*4+1] = Math.random(); seed[i*4+2] = Math.random(); seed[i*4+3] = Math.random();
    }
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new T.BufferAttribute(seed, 4));
    g.setAttribute('aPar', new T.BufferAttribute(par, 4));
    g.boundingSphere = new T.Sphere(new T.Vector3(), 1e5);
    const mat = new T.ShaderMaterial({uniforms:Object.assign({uGalPos:{value:GAL_POS}, uFirePos:{value:FIRE_POS}}, U), transparent:true, depthWrite:false, blending:T.AdditiveBlending,
      vertexShader:`
      uniform float uTime, uPx, uFire, uRise, uGal, uMouseOn, uPhoto; uniform vec3 uGalPos, uFirePos, uMouse;
      attribute vec4 aSeed, aPar; varying vec3 vCol; varying float vA;
      void main(){
        float r = aPar.x, a = aPar.y;
        float ang = a + uTime*.035/(.25 + r);
        vec3 gp = vec3(cos(ang)*r, aPar.z, sin(ang)*r)*240.;
        // 星系倾斜
        float tilt = 1.0; gp = vec3(gp.x, gp.y*cos(tilt) - gp.z*sin(tilt), gp.y*sin(tilt) + gp.z*cos(tilt));
        gp += uGalPos;
        // 星河先旋入发光的核心，火焰升起时让出亮度。
        float fh = aSeed.x;
        float fa = aSeed.y*6.2832 + uTime*.9 + fh*3.;
        float fr = 11.*sqrt(aSeed.w);
        vec3 fp = uFirePos + vec3(cos(fa)*fr, (fh-.8)*13., sin(fa)*fr);
        // 升腾：从各楼层窗口升起的微光
        float life = fract(uTime*.05*(.5 + aSeed.z) + aSeed.w);
        vec3 rp = vec3(-90. + aSeed.x*175., 4. + aSeed.y*16. + life*260., -42. + aSeed.z*95.);
        rp.x += sin(life*8. + aSeed.y*20.)*6.; rp.z += cos(life*7. + aSeed.x*20.)*6.;
        float rw = uRise*step(aSeed.w, .2)*(1.-uFire);
        vec3 p = mix(gp, fp, uFire);
        p = mix(p, rp, rw);
        // 鼠标引力：星尘向光标汇聚旋绕
        vec3 dm = uMouse - p; float dl = length(dm);
        float pull = uMouseOn*exp(-dl*.012)*.55*(1.-uFire);
        p += dm*pull + vec3(-dm.z, 0., dm.x)/max(dl,1.)*pull*14.;
        vec4 mv = modelViewMatrix*vec4(p, 1.);
        gl_Position = projectionMatrix*mv;
        float sz = (aPar.w == 0. ? 2.2 : (aPar.w == 2. ? 4.5 : 1.5))*(.6 + aSeed.x*.9);
        sz = mix(sz, .55, uFire);
        gl_PointSize = sz*uPx*.0016*(380./max(-mv.z, 1.))*mix(1., .55, rw);
        vec3 coreC = vec3(1.,.82,.55), armC = mix(vec3(.55,.68,1.), vec3(.9,.92,1.), aSeed.y), hii = vec3(1.,.45,.62);
        vCol = aPar.w == 0. ? coreC : (aPar.w == 2. ? hii : armC);
        vCol = mix(vCol, mix(vec3(1.,.084,.002), vec3(1.,.46,.03), fh), uFire);
        vCol = mix(vCol, vec3(1.,.82,.55), rw*.8);
        vA = (aPar.w == 0. ? .9 : .65)*mix(1., (1.-fh)*1.3, uFire)*mix(uGal, 1., max(uFire, rw));
        vA *= mix(1., smoothstep(1., .6, life)*smoothstep(0., .08, life)*1.6, rw);
        vA *= .75 + .25*sin(uTime*3. + aSeed.w*50.);
        vA *= (1. - .56*uPhoto)*(1.-smoothstep(.53,.93,uFire));
      }`, fragmentShader:`
      varying vec3 vCol; varying float vA;
      void main(){ vec2 c = gl_PointCoord - .5; float d = length(c); float a = smoothstep(.5, 0., d); a = a*a + smoothstep(.12, 0., d)*.6;
        gl_FragColor = vec4(vCol*a*vA*.95, 1.); }`});
    const pts = new T.Points(g, mat); pts.frustumCulled = false; scene.add(pts);
    return {pts, mat};
  })();

  // 火焰体积采样。低频气流带动整簇火舌，高频扰动卷起边缘。
  function makeFlame(){
    const data = new Uint8Array(256*256*4);
    for(let i=0;i<data.length;i+=4) data[i]=Math.random()*256;
    for(let y=0;y<256;y++) for(let x=0;x<256;x++){
      data[4*(256*y+x)+1]=data[4*(256*((y+71)&255)+((x+37)&255))];
    }
    const noise = new T.DataTexture(data,256,256);
    noise.minFilter=noise.magFilter=T.LinearFilter;
    noise.wrapS=noise.wrapT=T.RepeatWrapping;
    noise.needsUpdate=true;
    const group = new T.Group();
    group.position.copy(FIRE_POS);
    const flame = new T.Mesh(new T.PlaneGeometry(56,64),new T.ShaderMaterial({
      uniforms:{uTime:U.uTime,uFire:U.uFire,uNoise:{value:noise}},
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        uniform float uTime,uFire;
        uniform sampler2D uNoise;
        varying vec2 vUv;
        float field(vec3 p){
          vec3 i=floor(p),f=fract(p);
          f=f*f*(3.-2.*f);
          vec2 n=texture2D(uNoise,(i.xy+vec2(37.,71.)*i.z+f.xy+.5)/256.).rg;
          return mix(n.x,n.y,f.z)-.5;
        }
        void main(){
          vec2 p=vec2((vUv.x-.5)*1.08,(vUv.y-.12)*1.23);
          float t=uTime*1.26, y=p.y;
          float wake=smoothstep(.04,.62,y);
          float gust=.04*sin(t*2.3-y*6.)+.028*sin(t*3.7-y*11.);
          p.x-=wake*gust;
          vec3 flow=vec3(5.*p.x,3.*y-t*1.72,t*.51);
          vec2 curl=vec2(field(flow),field(flow+26.4))+.41*vec2(field(flow*2.37),field(flow*2.37+52.1));
          vec3 detail=vec3(22.*p.x,10.*y-4.1*t,2.1*t);
          float wave=field(detail)+.44*field(detail*2.09+8.)+.23*field(detail*4.1+13.);
          p+=curl*vec2(.105+.16*wake,.09+.11*wake);
          p.x+=wave*(.045+.05*wake);
          float lift=smoothstep(-.025,.1,y-.73*p.x*p.x+wave*.041+curl.y*.026);
          float ribbons=field(detail*vec3(1.65,.83,1.)+vec3(12.,0.,.4*t));
          float glow=exp(-6.5*length(vec2(p.x,p.y*.68-.16)));
          float h=.82+.055*sin(t*2.5)+.038*sin(t*3.7);
          float density=0., hot=0.;
          float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
          for(int i=0;i<12;i++){
            float z=(float(i)+jitter-6.)*.052;
            vec3 q=vec3(p.x,p.y,z);
            vec3 f=q*vec3(9.,4.8,8.)+vec3(0.,-t*2.7,t*.32);
            float eddy=field(f)+.45*field(f*2.28+10.2)+.19*field(f*5.34+34.9);
            vec2 d=q.xz+vec2(eddy*.054,sin(t*2.2+p.y*9.)*.04)*wake;
            float body=.156-length(vec3(d,(q.y-.17)*1.18));
            float tongues=(1.-q.y/h)*.169-length(d-vec2(.018,.03));
            tongues=max(tongues,(1.-q.y/.67)*.11-length(d-vec2(-.17-.048*sin(t*3.+q.y*12.),.01)));
            tongues=max(tongues,(1.-q.y/.66)*.12-length(d-vec2(.162+.06*sin(q.y*11.-t*2.7),-.035)));
            tongues=max(tongues,(1.-q.y/.56)*.103-length(d-vec2(-.06+.04*sin(q.y*13.-t*3.1),-.105)));
            float heat=max(body,tongues)+(.11+.09*wake)*eddy+.066*wave+.024*ribbons;
            float flame=smoothstep(-.014,.021,heat)*lift;
            float temp=smoothstep(-.01,.138,heat)*clamp(1.22-q.y,0.,1.);
            density+=flame;
            hot+=flame*temp;
          }
          float energy=clamp((.115*density+.14*hot)*(1.+.41*wave+.32*ribbons),0.,1.55);
          vec3 c=mix(vec3(.47,.004,.0004),vec3(1.05,.061,.001),smoothstep(.0,.36,energy));
          c=mix(c,vec3(1.26,.32,.004),smoothstep(.32,.97,energy));
          c=mix(c,vec3(1.56,.86,.032),smoothstep(.88,1.55,energy));
          float edge=smoothstep(.0,.15,vUv.y)*(1.-smoothstep(.87,1.,vUv.y))*(1.-smoothstep(.34,.50,abs(vUv.x-.5)));
          float a=1.-exp(-density*1.32);
          float halo=glow*.47;
          float blend=a+(1.-a)*halo;
          vec3 col=(a*c+vec3(1.,.075,.003)*halo*(1.-a))/max(blend,.0001);
          gl_FragColor=vec4(col,blend*edge*smoothstep(.66,.98,uFire));
        }`
    }));
    group.add(flame);
    const count=132, seeds=new Float32Array(count*3);
    for(let i=0;i<seeds.length;i++) seeds[i]=Math.random();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(seeds,3));
    const embers = new T.Points(geo,new T.ShaderMaterial({
      uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float uFire,uPx,uTime; varying float vLife,vTilt;
        void main(){
          float seed=position.z;
          float age=fract(position.x+uTime*(.18+.22*seed));
          float phase=position.y*6.28318+age*1.8;
          float radius=7.+seed*6.+age*8.;
          vec3 p=vec3(radius*cos(phase),-20.+age*(38.+23.*seed),radius*sin(phase));
          p.x+=age*3.*sin(seed*41.+age*12.);
          vec4 mv=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*mv;
          gl_PointSize=clamp(uPx*(.005+.007*seed)*115./max(1.,-mv.z),3.,17.);
          vLife=smoothstep(.63,1.,uFire)*smoothstep(0.,.12,age)*(1.-smoothstep(.55,1.,age))*(.7+.3*sin(phase*23.));
          vTilt=.5*sin(phase);
        }`,
      fragmentShader:`
        varying float vLife,vTilt;
        void main(){vec2 p=gl_PointCoord-.5;p.x+=vTilt*p.y;
          float s=exp(-dot(p,p)*17.)*.16+exp(-dot(p*p,vec2(240.,27.)));
          gl_FragColor=vec4(vec3(2.,.53,.024)*vLife*s,1.);}
      `
    }));
    embers.frustumCulled=false;
    embers.renderOrder=3;
    group.add(embers);
    scene.add(group);
    return group;
  }
  let firelight;
  function updateFire(){
    const amount=G.onPhoto && world==='campus' ? U.uFire.value : 0;
    if(!firelight && amount>.25) firelight=makeFlame();
    if(firelight){
      firelight.visible=amount>.63;
      if(firelight.visible){
        firelight.quaternion.copy(cam.quaternion);
        firelight.scale.setScalar((.45+.55*amount)*Math.min(1,cam.aspect*1.75,photoBox.height/innerHeight*1.43));
      }
    }
    galaxy.pts.visible=amount<.93;
  }

  // ------------------------------------------------------------ 后期：自研 Bloom（双 Kawase）+ ACES + 暗角 + 颗粒
  const isGL2 = R.capabilities.isWebGL2;
  const HF = isGL2 ? T.HalfFloatType : T.UnsignedByteType;
  const mkRT = (w,h)=>new T.WebGLRenderTarget(w, h, {type:HF, minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false});
  let rtScene, mips = [], ups = [];
  const fsScene = new T.Scene(), fsCam = new T.OrthographicCamera(-1,1,1,-1,0,1);
  const FS = new T.Mesh(new T.PlaneGeometry(2,2)); FS.frustumCulled = false; fsScene.add(FS);
  const VSQ = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
  const downM = new T.ShaderMaterial({uniforms:{tSrc:{value:null}, uTexel:{value:new T.Vector2()}, uThr:{value:0}}, vertexShader:VSQ, depthTest:false, fragmentShader:`
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr; varying vec2 vUv;
    vec3 pf(vec3 c){ if(uThr <= 0.) return c; float b = max(c.r, max(c.g, c.b)); float s = clamp(b - uThr + .5, 0., 1.); s = s*s*.5; float k = max(s, b - uThr)/max(b, 1e-4); return c*k; }
    void main(){ vec2 h = uTexel*.5;
      vec3 s = pf(texture2D(tSrc, vUv).rgb)*4. + pf(texture2D(tSrc, vUv-h).rgb) + pf(texture2D(tSrc, vUv+h).rgb) + pf(texture2D(tSrc, vUv+vec2(h.x,-h.y)).rgb) + pf(texture2D(tSrc, vUv-vec2(h.x,-h.y)).rgb);
      gl_FragColor = vec4(s/8., 1.); }`});
  const upM = new T.ShaderMaterial({uniforms:{tSrc:{value:null}, tAdd:{value:null}, uTexel:{value:new T.Vector2()}}, vertexShader:VSQ, depthTest:false, fragmentShader:`
    uniform sampler2D tSrc, tAdd; uniform vec2 uTexel; varying vec2 vUv;
    void main(){ vec2 h = uTexel*.5;
      vec3 s = texture2D(tSrc, vUv+vec2(-h.x*2.,0.)).rgb + texture2D(tSrc, vUv+vec2(-h.x,h.y)).rgb*2. + texture2D(tSrc, vUv+vec2(0.,h.y*2.)).rgb + texture2D(tSrc, vUv+vec2(h.x,h.y)).rgb*2.
             + texture2D(tSrc, vUv+vec2(h.x*2.,0.)).rgb + texture2D(tSrc, vUv+vec2(h.x,-h.y)).rgb*2. + texture2D(tSrc, vUv+vec2(0.,-h.y*2.)).rgb + texture2D(tSrc, vUv+vec2(-h.x,-h.y)).rgb*2.;
      gl_FragColor = vec4(s/12.*.8 + texture2D(tAdd, vUv).rgb, 1.); }`});
  const compM = new T.ShaderMaterial({uniforms:{tScene:{value:null}, tBloom:{value:null}, uBloom:{value:.5}, uExpo:{value:1.0}, uFade:{value:0}, uTime:U.uTime, uRes:{value:new T.Vector2()}}, vertexShader:VSQ, depthTest:false, fragmentShader:`
    uniform sampler2D tScene, tBloom; uniform float uBloom, uExpo, uFade, uTime; uniform vec2 uRes; varying vec2 vUv;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
    void main(){
      vec2 o = (vUv-.5)*.0016;
      vec3 c = vec3(texture2D(tScene, vUv+o).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv-o).b);
      vec3 b = texture2D(tBloom, vUv).rgb;
      c = c + b*uBloom;
      c = aces(c*uExpo*1.15);
      c = pow(c, vec3(1./2.2));
      float v = smoothstep(1.25, .35, length((vUv-.5)*vec2(uRes.x/uRes.y, 1.)));
      c *= mix(.55, 1., v);
      float gr = fract(sin(dot(vUv*uRes + uTime*61., vec2(12.9898,78.233)))*43758.5453);
      c += (gr-.5)*.025;
      c = mix(c, vec3(1.,.93,.8), uFade);
      gl_FragColor = vec4(c, 1.);
    }`});
  function buildRT(){
    const w = Math.floor(innerWidth*DPR), h = Math.floor(innerHeight*DPR);
    [rtScene, ...mips, ...ups].forEach(r=>r && r.dispose());
    rtScene = isGL2 && T.WebGLMultisampleRenderTarget ? new T.WebGLMultisampleRenderTarget(w, h, {type:HF}) : new T.WebGLRenderTarget(w, h, {type:HF});
    mips = []; ups = [];
    let mw = w, mh = h;
    for(let i=0;i<6;i++){ mw = Math.max(2, mw>>1); mh = Math.max(2, mh>>1); mips.push(mkRT(mw, mh)); ups.push(mkRT(mw, mh)); }
    compM.uniforms.uRes.value.set(w, h);
  }
  buildRT();
  function pass(m, tgt){ FS.material = m; R.setRenderTarget(tgt); R.render(fsScene, fsCam); }
  function post(){
    R.setRenderTarget(rtScene); R.render(scene, cam);
    let src = rtScene.texture, sw = rtScene.width, sh = rtScene.height;
    mips.forEach((m,i)=>{ downM.uniforms.tSrc.value = src; downM.uniforms.uTexel.value.set(1/sw, 1/sh); downM.uniforms.uThr.value = i===0 ? 1.1 : 0; pass(downM, m); src = m.texture; sw = m.width; sh = m.height; });
    for(let i=mips.length-2;i>=0;i--){ const small = i===mips.length-2 ? mips[i+1] : ups[i+1];
      upM.uniforms.tSrc.value = small.texture; upM.uniforms.tAdd.value = mips[i].texture; upM.uniforms.uTexel.value.set(1/small.width, 1/small.height); pass(upM, ups[i]); }
    compM.uniforms.tScene.value = rtScene.texture; compM.uniforms.tBloom.value = ups[0].texture;
    pass(compM, null);
  }

  // ------------------------------------------------------------ GLB 读取（自写解析器，无需额外库）
  // Browsers isolate file URLs. Classic scripts load local bytes without file fetch or WebGL image uploads from opaque origins.
  let localTextures=null;
  function textureURL(url){
    return localTextures?.[url.slice(url.lastIndexOf('/')+1)] || url;
  }
  async function modelBytes(url){
    if(url.startsWith('data:')){
      const bytes=atob(url.slice(url.indexOf(',')+1));
      return Uint8Array.from(bytes,c=>c.charCodeAt(0)).buffer;
    }
    if(location.protocol!=='file:'){
      const response=await fetch(url);
      if(!response.ok)throw new Error('Model HTTP '+response.status);
      return response.arrayBuffer();
    }
    await new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='js/campus-local.js';
      tag.onload=()=>{tag.remove();resolve()};
      tag.onerror=()=>{tag.remove();reject(new Error('Local model bundle not found'))};
      document.head.appendChild(tag);
    });
    const data=window.CampusLocal;
    delete window.CampusLocal;
    localTextures=data.images;
    const bytes=Uint8Array.from(atob(data.glb),c=>c.charCodeAt(0));
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  }
  async function loadGLB(url){
    const buf = await modelBytes(url);
    const dv = new DataView(buf); let off = 12, json, bin;
    if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(8,true)!==buf.byteLength)throw new Error('Invalid campus model');
    while(off < buf.byteLength){ const len = dv.getUint32(off, true), type = dv.getUint32(off+4, true);
      if(type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off+8, len))); else bin = buf.slice(off+8, off+8+len);
      off += 8 + len; }
    const CT = {5126:Float32Array, 5123:Uint16Array, 5125:Uint32Array, 5121:Uint8Array};
    const NC = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4};
    const acc = i=>{ const a = json.accessors[i], bv = json.bufferViews[a.bufferView]; const C = CT[a.componentType];
      let arr = new C(bin, (bv.byteOffset||0) + (a.byteOffset||0), a.count*NC[a.type]);
      if(a.normalized){ const mx = a.componentType===5123 ? 65535 : 255; const f = new Float32Array(arr.length); for(let k=0;k<arr.length;k++) f[k] = arr[k]/mx; arr = f; }
      return {arr, n:NC[a.type]}; };
    const out = {};
    json.nodes.forEach(nd=>{ if(nd.mesh==null) return; const me = json.meshes[nd.mesh];
      out[nd.name] = me.primitives.map(p=>{ const g = new T.BufferGeometry();
        const P = acc(p.attributes.POSITION); g.setAttribute('position', new T.BufferAttribute(P.arr, 3));
        if(p.attributes.NORMAL!=null) g.setAttribute('normal', new T.BufferAttribute(acc(p.attributes.NORMAL).arr, 3));
        if(p.attributes.COLOR_0!=null){ const C = acc(p.attributes.COLOR_0); g.setAttribute('color', new T.BufferAttribute(C.arr, C.n)); }
        if(p.indices!=null) g.setIndex(new T.BufferAttribute(acc(p.indices).arr, 1));
        g.computeBoundingSphere();
        const mt = json.materials[p.material]; const bc = mt.pbrMetallicRoughness?.baseColorFactor || [1,1,1,1];
        return {geo:g, mat:mt.name, color:new T.Color(bc[0], bc[1], bc[2])}; }); });
    return out;
  }

  // ------------------------------------------------------------ 教室：日光、窗格投影、光柱、浮尘
  const room = new T.Group(); room.position.copy(CR); scene.add(room);
  const cave = new T.Group(); cave.position.copy(CV); scene.add(cave);
  const roomU = Object.assign({uBase:{value:new T.Color()}, uTex:{value:null}, uHasTex:{value:0}, uOrigin:{value:CR}}, U);
  function roomMat(name, color){
    const u = Object.assign({}, roomU, {uBase:{value:color.clone()}, uKind:{value:{light:1, glass:2, board:3, screen:4, floor:5}[name] || 0}});
    if(name==='screen'){ u.uTex = {value:null}; u.uHasTex = {value:0}; }
    const shell = (name==='wall' || name==='floor');
    return new T.ShaderMaterial({uniforms:u, side:T.DoubleSide, polygonOffset:shell, polygonOffsetFactor:shell ? 2 : 0, polygonOffsetUnits:shell ? 4 : 0, vertexShader:VS_STD.replace('varying vec4 vC;','varying vec4 vC; varying vec2 vUv;').replace('vC = vec4(1.);','vC = vec4(1.); vUv = vec2(position.x/2.5 + .5, (position.y-1.18)/1.44);').replace('#ifdef HAS_COLOR','#ifdef NEVER'),
      fragmentShader:GL+`
      uniform vec3 uBase, uOrigin; uniform float uKind, uSun, uWipe, uHasTex; uniform sampler2D uTex;
      varying vec3 vW; varying vec3 vN; varying vec2 vUv;
      // 太阳从左侧窗户射入：判断地面/桌面点向太阳方向是否穿过窗洞
      const vec3 SUN = normalize(vec3(-.75, .55, -.25));
      float sunlit(vec3 p){
        float t = (-4.5 - p.x)/SUN.x; if(t < 0.) return 0.;
        vec3 h = p + SUN*t;
        float y = step(.9, h.y)*step(h.y, 3.0);
        float z = 0.;
        z += step(-3.2, -h.z)*step(-h.z, -1.2);   // 三扇窗（教室 z 轴与 Blender y 相反）
        z += step(-.6, -h.z)*step(-h.z, 1.4);
        z += step(2.0, -h.z)*step(-h.z, 3.4);
        float mull = step(.06, abs(fract((h.y-.9)/2.1*1.)-.5));
        return y*min(z,1.);
      }
      void main(){
        vec3 p = vW - uOrigin; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        vec3 b = uBase;
        if(uKind == 1.){ gl_FragColor = vec4(vec3(1.,.97,.9)*3.2, 1.); return; }
        if(uKind == 2.){ vec3 sk = mix(vec3(.75,.85,1.), vec3(1.,.9,.75), .5+.5*p.y/3.)*2.2*uSun + vec3(.04,.06,.14)*(1.-uSun); gl_FragColor = vec4(sk, 1.); return; }
        if(uKind == 4.){
          vec3 c = vec3(.02,.03,.05);
          if(uHasTex > .5){ vec2 uv = clamp(vUv, 0., 1.); c = toLin(texture2D(uTex, uv).rgb)*1.25; }
          else { float l = smoothstep(.3,.0,length(vUv-.5)); c += vec3(.1,.15,.35)*l; }
          gl_FragColor = vec4(c, 1.); return; }
        vec3 col = b;
        if(uKind == 3.){ // 黑板：粉笔灰，擦拭后干净
          float dust = fbm(vec3(p.xy*3., 1.))*.5 + fbm(vec3(p.xy*14., 2.))*.3;
          float wiped = smoothstep(uWipe*7.-3.6, uWipe*7.-3.9, p.x + sin(p.y*6.)*.15);
          col += vec3(.22)*dust*(1.-wiped)*smoothstep(.0,.2,1.-uWipe);
        }
        if(uKind == 5.){ vec2 tl = fract(p.xz/.6); col *= .9 + .1*step(.02, tl.x)*step(.02, tl.y); col *= .92 + .08*fbm(vec3(p.xz*2.,0.)); }
        float s = sunlit(p)*max(dot(n, SUN), 0.)*uSun;
        float ao = .55 + .45*smoothstep(0., 1.2, p.y) ;
        ao *= .75 + .25*smoothstep(0., .6, min(4.5-abs(p.x), 3.9-abs(p.z)));
        vec3 amb = mix(vec3(.26,.30,.40), vec3(.50,.48,.46), uSun)*(.55+.45*n.y) ;
        amb += vec3(1.,.95,.85)*.35*exp(-(p.x+4.5)*.35)*uSun;   // 窗边天光
        vec3 night = vec3(.95,.9,.8)*.55*(.5+.5*n.y);           // 夜：灯管
        vec3 c = col*(mix(night, amb, uSun)*ao + vec3(1.,.86,.62)*s*2.6);
        gl_FragColor = vec4(c, 1.);
      }`});
  }
  // 光柱（体积光）：沿太阳方向的拉伸盒，噪声浮尘
  function shafts(){
    const grp = new T.Group();
    const m = new T.ShaderMaterial({uniforms:U, transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide, vertexShader:`varying vec3 vL; varying vec3 vW; void main(){ vL = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader:GL+`uniform float uSun; varying vec3 vL; varying vec3 vW;
        void main(){ float along = vL.z + .5; float edge = smoothstep(.5,.3,abs(vL.x))*smoothstep(.5,.3,abs(vL.y));
          float d = fbm(vW*2.2 + vec3(0., uTime*.08, 0.));
          gl_FragColor = vec4(vec3(1.,.88,.65)*edge*(1.-along)*(.04 + .06*d)*uSun, 1.); }`});
    const SUN = new T.Vector3(-.75, .55, -.25).normalize();
    [[2.2],[-.4],[-2.7]].forEach(([zc])=>{
      const geo = new T.BoxGeometry(1, 1, 1);
      const mesh = new T.Mesh(geo, m);
      const len = 6.5;
      const start = new T.Vector3(-4.5, 1.95, zc);
      const end = start.clone().addScaledVector(SUN, -len);
      mesh.position.copy(start.clone().add(end).multiplyScalar(.5));
      mesh.lookAt(start);
      mesh.scale.set(1.7, 2.1, len);
      grp.add(mesh);
    });
    return grp;
  }
  function motes(n, box, origin, color){
    const g = new T.BufferGeometry(); const p = new Float32Array(n*3), s = new Float32Array(n);
    for(let i=0;i<n;i++){ p[i*3] = (Math.random()-.5)*box[0]; p[i*3+1] = Math.random()*box[1]; p[i*3+2] = (Math.random()-.5)*box[2]; s[i] = Math.random(); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aS', new T.BufferAttribute(s, 1));
    const m = new T.ShaderMaterial({uniforms:Object.assign({uC:{value:new T.Color(color)}, uH:{value:box[1]}}, U), transparent:true, depthWrite:false, blending:T.AdditiveBlending, vertexShader:`
      uniform float uTime, uPx, uH; attribute float aS; varying float vA;
      void main(){ vec3 q = position; q.y = mod(q.y + uTime*(.03 + aS*.06), uH); q.x += sin(uTime*.3 + aS*30.)*.2; q.z += cos(uTime*.25 + aS*20.)*.2;
        vec4 mv = modelViewMatrix*vec4(q,1.); gl_Position = projectionMatrix*mv; gl_PointSize = (1.5 + aS*2.)*uPx*.0016*(6./max(-mv.z,.2)); vA = .3 + .7*fract(aS*13.7); }`,
      fragmentShader:`uniform vec3 uC; uniform float uSun; varying float vA; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(uC*smoothstep(.5,0.,d)*vA*.8, 1.); }`});
    const pts = new T.Points(g, m); pts.position.copy(origin); pts.frustumCulled = false; return pts;
  }
  // 仅晨间三看使用五角星。共用教室浮尘的三维坐标，每颗有独立的明暗与漂浮节奏。
  let roomDust, morningStars;
  const morningLight={value:1};
  function starMotes(dust){
    const g = dust.geometry.clone();
    g.setDrawRange(0, 130);
    const material = new T.ShaderMaterial({uniforms:{...U,uMorning:morningLight}, transparent:true, depthWrite:false,
      vertexShader:`
        attribute float aS;
        uniform float uTime,uPx;
        varying float light,angle;
        void main(){
          vec3 p = position;
          float phase = aS*57. + uTime*(.8+aS*.52);
          p.y = mod(p.y + uTime*(.026+.03*aS), 3.45);
          p.xz += .15*vec2(cos(phase*.34),sin(phase*.42));
          vec4 mv = modelViewMatrix*vec4(p,1.);
          gl_Position = projectionMatrix*mv;
          light = (.78+.22*sin(phase))*smoothstep(.25,1.2,-mv.z)*smoothstep(0.,.35,p.y)*(1.-smoothstep(3.15,3.45,p.y));
          angle = .34*sin(phase*.59);
          gl_PointSize = clamp(uPx*.032,21.,48.)*(.86+.36*aS)*clamp(6./max(-mv.z,.1),.82,1.6);
        }`,
      fragmentShader:`
        varying float light,angle;
        uniform float uMorning;
        void main(){
          vec2 p = gl_PointCoord*2.-1.;
          float r = length(p);
          float a = abs(mod(atan(p.x,-p.y)+angle+.628319,1.256637)-.628319);
          float edge = r*(cos(a)+2.15*sin(a));
          float star = 1.-smoothstep(.71,.87,edge);
          float glow = .23*exp(-4.*r*r);
          vec3 gold = mix(vec3(2.3,1.28,.30),vec3(1.62,.57,.055),smoothstep(.08,.73,edge));
          gl_FragColor = vec4(gold, uMorning*light*(star*.95+glow*(1.-star)));
        }`});
    const stars = new T.Points(g,material);
    stars.frustumCulled = false;
    return stars;
  }

  // 课桌布局：8 列（两两成组）× 6 行
  const DESKS = [];
  (function(){ const colX = []; let x = -3.45; for(let c=0;c<8;c++){ colX.push(x); x += .66 + (c%2 ? .52 : 0); }
    for(let r=0;r<6;r++) for(let c=0;c<8;c++) DESKS.push({x:colX[c], z:-1.95 + r*.92, r, c,
      dx:(Math.random()-.5)*.26, dz:(Math.random()-.5)*.22, dr:(Math.random()-.5)*.5,
      cz:.32 + Math.random()*.25, cx:(Math.random()-.5)*.2, cr:(Math.random()-.5)*.9,
      bx:(Math.random()-.5)*.25, bz:(Math.random()-.5)*.12, br:(Math.random()-.5)*2., bs:Math.random()<.5 }); })();
  const PAPERS = Array.from({length:16}, (_, i)=>({x:.9 + (i%4)*.8 + Math.random()*.4, z:-1.4 + Math.floor(i/4)*1.15 + Math.random()*.5, s:.8 + Math.random()*.6, r:Math.random()*6, t:0, tg:0}));
  // 晨间只用六张纸屑，离座四步保留原来的整组演示。
  const morningPapers = [[1.38,-1.39],[3.61,-1.18],[1.49,.2],[3.48,.39],[1.4,1.91],[3.65,1.76]]
    .map(([x,z])=>({x,z,s:1.25,r:Math.random()*6,t:0,tg:0}));
  let visiblePapers = PAPERS;
  const BIN = new T.Vector3(3.9, 0, 3.4);
  const roomState = {books:0, desks:0, chairs:0, paper:0, tools:0};
  const roomTarget = {books:0, desks:0, chairs:0, paper:0, tools:0};
  const inst = {};
  const tools = {};
  let screenMat = null, boardMats = [];

  function buildRoom(M){
    const add = (name, parent)=> (M[name]||[]).map(pr=>{ const m = new T.Mesh(pr.geo, roomMat(pr.mat, pr.color)); (parent||room).add(m); if(pr.mat==='board') boardMats.push(m.material); return m; });
    add('Room');
    const sc = add('Screen'); screenMat = sc[0] && sc[0].material;
    const mkInst = (name, n)=> (M[name]||[]).map(pr=>{ const m = new T.InstancedMesh(pr.geo, roomMat(pr.mat, pr.color), n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); room.add(m); return m; });
    inst.desk = mkInst('Desk', DESKS.length); inst.chair = mkInst('Chair', DESKS.length); inst.book = mkInst('Books', DESKS.length); inst.paper = mkInst('Paper', PAPERS.length);
    ['Broom','Mop','Bucket','Dustpan','Bin'].forEach(n=>{ const g = new T.Group(); add(n, g); room.add(g); tools[n] = g; });
    room.add(shafts());
    roomDust = motes(500,[8.6,3.5,7.6],new T.Vector3(),0xffe2b0);
    morningStars = starMotes(roomDust);
    room.add(roomDust, morningStars);
    updateRoom(true);
  }
  // 工具：凌乱 vs 归位（后墙角）
  const TOOLS = {
    Broom:  {mess:[3.73, 0, 3.60, 1.44, .2], tidy:[3.76, 0, 3.72, 0, 0]},
    Mop:    {mess:[2.63, 0, 3.35, -1.05, .06], tidy:[3.53, 0, 3.72, 0, 0]},
    Bucket: {mess:[3.39, 0, 3.18, 0, 0], tidy:[3.05, 0, 3.62, 0, 0]},
    Dustpan:{mess:[2.21, 0, 3.56, .8, 0], tidy:[3.33, .0, 3.68, 0, 0]},
    Bin:    {mess:[4.07, 0, 3.48, 0, 0], tidy:[4.07, 0, 3.48, 0, 0]}
  };
  const ease = t=>t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2, 3)/2;
  const stag = (p, k, n)=> ease(Math.min(1, Math.max(0, p*(1+n*.06) - k*.06)));
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3(1,1,1);
  function setM(list, i, x, y, z, ry, rx, sc){ _e.set(rx||0, ry, 0); _q.setFromEuler(_e); _s.setScalar(sc==null ? 1 : sc); _m.compose(_v.set(x,y,z), _q, _s); list.forEach(m=>m.setMatrixAt(i, _m)); }
  function updateRoom(force){
    if(!inst.desk) return;
    let dirty = force;
    for(const k in roomState){ const d = roomTarget[k] - roomState[k]; if(Math.abs(d) > .0005){ roomState[k] += Math.sign(d)*Math.min(Math.abs(d), .011); dirty = true; } }
    visiblePapers.forEach(p=>{ if(Math.abs(p.tg - p.t) > .0005) dirty = true; });
    if(!dirty) return;
    DESKS.forEach((d,i)=>{
      const pd = stag(roomState.desks, d.r, 6), pc = stag(roomState.chairs, d.r, 6), pb = stag(roomState.books, d.r, 6);
      const dx = d.dx*(1-pd), dz = d.dz*(1-pd), dr = d.dr*(1-pd);
      setM(inst.desk, i, d.x + dx, 0, d.z + dz, Math.PI + dr);
      const cz = .12 + d.cz*(1-pc), cx = d.cx*(1-pc), cr = d.cr*(1-pc);
      setM(inst.chair, i, d.x + cx + dx, 0, d.z + .2 + cz + dz, cr);
      // 书：摆到桌角（左上）
      const tbx = d.x + dx - .17, tbz = d.z + dz - .07;
      const mx = d.x + dx + d.bx, mz = d.z + dz + d.bz;
      const lift = Math.sin(pb*Math.PI)*.12;
      setM(inst.book, i, mx + (tbx-mx)*pb, .765 + lift, mz + (tbz-mz)*pb, d.br*(1-pb), 0, 1);
    });
    visiblePapers.forEach((p,i)=>{ const d = p.tg - p.t; if(Math.abs(d) > .0005){ p.t += Math.sign(d)*Math.min(Math.abs(d), .02); dirty = true; } const t = ease(p.t);
      const x = p.x + (BIN.x - p.x)*t, z = p.z + (BIN.z - p.z)*t, y = .03 + Math.sin(t*Math.PI)*1.0 + t*.35;
      setM(inst.paper, i, x, y, z, p.r + t*8, t*5, p.s*(t > .97 ? 0 : 1)); });
    Object.keys(TOOLS).forEach((n,k)=>{ const g = tools[n]; if(!g) return; const t = stag(roomState.tools, k, 5); const a = TOOLS[n].mess, b = TOOLS[n].tidy;
      g.position.set(a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t + Math.sin(t*Math.PI)*.15, a[2] + (b[2]-a[2])*t);
      g.rotation.set(0, a[4]*(1-t), a[3]*(1-t)*.5); });
    ['desk','chair','book','paper'].forEach(k=>inst[k].forEach(m=>m.instanceMatrix.needsUpdate = true));
  }

  // ------------------------------------------------------------ 洞穴楼梯：粉色壁面 + 天光
  function buildCave(M){
    const caveMat = new T.ShaderMaterial({uniforms:Object.assign({uOrigin:{value:CV}}, U), side:T.DoubleSide, vertexShader:VS_STD, fragmentShader:GL+`
      uniform vec3 uOrigin; varying vec3 vW; varying vec3 vN;
      void main(){ vec3 p = vW - uOrigin; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
        vec3 b = vec3(.86,.40,.45);
        float up = smoothstep(0., 17.6, p.y);
        vec3 toSky = normalize(vec3(0., 17.7, 0.) - p);
        float l = .16 + .48*pow(up, 1.8) + .3*max(dot(n, toSky), 0.)*up;
        float lines = .92 + .08*step(.5, fract(atan(p.z, p.x)*24./3.1416));
        vec3 c = b*l*lines + vec3(1.,.9,.85)*pow(max(dot(n,toSky),0.),8.)*up*.25;
        c *= .9 + .1*fbm(p*3.);
        gl_FragColor = vec4(c, 1.); }`});
    (M.Cave||[]).forEach(pr=>cave.add(new T.Mesh(pr.geo, caveMat)));
    (M.Skylight||[]).forEach(pr=>cave.add(new T.Mesh(pr.geo, new T.ShaderMaterial({uniforms:U, side:T.DoubleSide, vertexShader:VS_STD, fragmentShader:`void main(){ gl_FragColor = vec4(vec3(1.,.96,.9)*5., 1.); }`}))));
    // 天光光柱
    const cone = new T.Mesh(new T.CylinderGeometry(1.1, 2.0, 17.5, 32, 1, true).translate(0, 17.6/2, 0), new T.ShaderMaterial({uniforms:U, transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide,
      vertexShader:`varying vec3 vL; varying vec3 vN; varying vec3 vW; void main(){ vL = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader:GL+`varying vec3 vL; varying vec3 vN; varying vec3 vW; void main(){ float f = abs(dot(normalize(vN), normalize(cameraPosition - vW)));
        float d = fbm(vec3(vL.x*1.5, vL.y*.3 - uTime*.2, vL.z*1.5));
        gl_FragColor = vec4(vec3(1.,.92,.85)*pow(f, 2.)*(vL.y/17.6)*(.025+.05*d), 1.); }`}));
    cave.add(cone);
    cave.add(motes(400, [4.5, 17, 4.5], new T.Vector3(0,0,0), 0xffd8d0));
  }

  // ------------------------------------------------------------ 校园装配
  let campusGroup = new T.Group(); scene.add(campusGroup);
  function buildCampus(M){
    (M.Campus||[]).forEach(pr=>{ campusGroup.add(new T.Mesh(pr.geo, facadeMat(pr.color))); });
    (M.Windows||[]).forEach(pr=>{ campusGroup.add(new T.Mesh(pr.geo, winMat)); });
    (M.Rails||[]).forEach(pr=>{ const m = new T.Mesh(pr.geo, railMat); m.renderOrder = 2; campusGroup.add(m); });
    // 钻天杨：沿南侧、东侧道路 + "山谷"中庭
    const spots = [];
    for(let x=-90; x<=90; x+=6.5) spots.push([x + Math.random()*1.5, 60 + Math.random()*1.2]);
    for(let z=-60; z<=60; z+=7) spots.push([94 + Math.random()*1.5, z]);
    for(let i=0;i<16;i++) spots.push([-30 + Math.random()*75, 23 + Math.random()*22]);
    for(let z=-55; z<=60; z+=8) spots.push([-215 + Math.random()*2, z]);
    const treeGeo = M.Tree || [];
    treeGeo.forEach(pr=>{
      const mat = new T.ShaderMaterial({uniforms:Object.assign({uBase:{value:pr.color}}, U), vertexShader:`
        uniform float uTime; varying vec3 vW; varying vec3 vN; varying float vH;
        void main(){ vec3 p = position; vec4 base = instanceMatrix*vec4(0.,0.,0.,1.);
          p.x += sin(uTime*1.1 + base.x*.3)*.06*p.y; p.z += cos(uTime*.9 + base.z*.3)*.05*p.y;
          vec4 w = modelMatrix*instanceMatrix*vec4(p,1.); vW = w.xyz; vN = normalize(mat3(instanceMatrix)*normal); vH = position.y;
          gl_Position = projectionMatrix*viewMatrix*w; }`, fragmentShader:GL+`
        uniform vec3 uBase; uniform float uLit; varying vec3 vW; varying vec3 vN; varying float vH;
        void main(){ vec3 n = normalize(vN); float d = max(dot(n, normalize(vec3(-.45,.75,.4))),0.);
          vec3 c = uBase*(vec3(.25,.32,.55)*d*.6 + .07) * (.8+.4*fbm(vW*2.));
          c += vec3(1.,.7,.4)*.12*uLit*exp(-vH*.25);
          gl_FragColor = vec4(fogMix(c, length(cameraPosition-vW)), 1.); }`});
      const im = new T.InstancedMesh(pr.geo, mat, spots.length);
      spots.forEach((s,i)=>{ const sc = .8 + Math.random()*.45; _m.compose(_v.set(s[0], 0, s[1]), _q.setFromEuler(_e.set(0, Math.random()*6, 0)), _s.set(sc, sc*(.9+Math.random()*.3), sc)); im.setMatrixAt(i, _m); });
      campusGroup.add(im);
    });
    // 路灯（发光点）
    const lampG = new T.BufferGeometry(); const lp = [];
    for(let x=-96; x<=96; x+=24) lp.push(x+12, 7, 62);
    for(let z=-60; z<=60; z+=24) lp.push(96, 7, z+12);
    for(let i=0;i<10;i++) lp.push(-120 + i*12, 5, 30);
    lampG.setAttribute('position', new T.Float32BufferAttribute(lp, 3));
    const lamps = new T.Points(lampG, new T.ShaderMaterial({uniforms:U, transparent:true, depthWrite:false, blending:T.AdditiveBlending, vertexShader:`uniform float uPx, uLit; varying float vL; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = uPx*.012*(60./max(-mv.z,1.)); vL = uLit; }`,
      fragmentShader:`varying float vL; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(1.,.75,.45)*(smoothstep(.5,0.,d)*.6 + smoothstep(.1,0.,d)*2.)*vL, 1.); }`}));
    lamps.frustumCulled = false; campusGroup.add(lamps);
  }

  // ------------------------------------------------------------ 家校光束：从教学楼射向各家窗口
  const beams = (function(){
    const N = 26, g = new T.BufferGeometry(); const P = [], S = [];
    const homes = () => G._city.slice(0, 26);
    homes().forEach((h,i)=>{ const a = new T.Vector3(-10 + (i%5)*12, 14, -10), b = new T.Vector3(h[0], h[2]*(.3+Math.random()*.5), h[1] + (h[1] > 0 ? -8 : 8));
      for(let k=0;k<40;k++){ const t = k/39; const p = a.clone().lerp(b, t); p.y += Math.sin(t*Math.PI)*40; P.push(p.x, p.y, p.z); S.push(t, i/N); } });
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(S, 2));
    const m = new T.ShaderMaterial({uniforms:U, transparent:true, depthWrite:false, blending:T.AdditiveBlending, vertexShader:`
      uniform float uTime, uPx, uBeam; attribute vec2 aT; varying float vA;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
        float head = fract(uTime*.25 + aT.y*.37); float d = abs(aT.x - head);
        vA = (smoothstep(.12, 0., d)*1.4 + .12)*uBeam*smoothstep(0., uBeam*1.2, aT.x*0.+uBeam);
        gl_PointSize = uPx*.004*(120./max(-mv.z,1.))*(1. + smoothstep(.12,0.,d)*2.); }`,
      fragmentShader:`varying float vA; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(vec3(1.,.82,.55)*smoothstep(.5,0.,d)*vA, 1.); }`});
    const pts = new T.Points(g, m); pts.frustumCulled = false; scene.add(pts); return pts;
  })();

  // ------------------------------------------------------------ 照片星：星辰六班 30 张照片化作星辰
  const photoGroup = new T.Group(); photoGroup.renderOrder=5; scene.add(photoGroup);
  const photoList = [];
  const photoPlane = new T.PlaneGeometry(1,1);
  const photoBox = {left:0,top:0,width:0,height:0};
  const albumPanel = document.querySelector('[data-root="stars"] .panel');
  const albumNav = document.getElementById('nav');
  function fitPhotos(){
    const w=innerWidth, h=innerHeight, panel=albumPanel?.getBoundingClientRect();
    const portrait = w/h<=1.2 || (panel && panel.width>w*.65);
    const nav=albumNav?.getBoundingClientRect();
    const left=portrait ? 6 : Math.min(w*.46,(panel?.right || w*.39)+10);
    const top=portrait ? Math.min(h*.58,(panel?.bottom || h*.3)+10) : h*.098;
    const bottom=nav && nav.top>h*.6 ? nav.top-8 : h*.90;
    Object.assign(photoBox,{left,top,width:w-left-(portrait?6:w*.02),height:Math.max(1,bottom-top)});
  }
  if(window.ResizeObserver && albumPanel){
    const observer=new ResizeObserver(fitPhotos);
    observer.observe(albumPanel);
    if(albumNav) observer.observe(albumNav);
  }
  addEventListener('resize',fitPhotos);
  albumPanel?.addEventListener('transitionend',e=>{if(e.target===albumPanel)fitPhotos();});
  G.setPhotos = function(urls){
    for(const m of photoList){ m.material.uniforms.uTex.value.dispose(); m.material.dispose(); }
    photoGroup.clear(); photoList.length = 0;
    fitPhotos();
    const loader = new T.TextureLoader();
    urls.forEach((u,i)=>{
      const tex = loader.load(textureURL(u), t=>{ mesh.userData.aspect=t.image.width/t.image.height; mesh.visible=true; });
      tex.anisotropy = Math.min(4,R.capabilities.getMaxAnisotropy());
      const mat = new T.ShaderMaterial({uniforms:Object.assign({uTex:{value:tex}, uHover:{value:0}, uK:{value:i/urls.length}}, U), transparent:true, depthWrite:false, vertexShader:`
        varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader:GL+`
        uniform sampler2D uTex; uniform float uHover, uPhoto, uK; varying vec2 vUv;
        void main(){ vec2 c = abs(vUv-.5);
          float frame = smoothstep(.473, .486, max(c.x, c.y));
          vec3 img = toLin(texture2D(uTex, vUv).rgb);
          vec3 col = mix(img*.82,vec3(1.,.80,.5)*(1.36+uHover*1.5),frame);
          float a = smoothstep(uK*.55, uK*.55+.32, uPhoto);
          col *= 1. + uHover*.12;
          gl_FragColor = vec4(col, a); }`});
      const mesh = new T.Mesh(photoPlane, mat);
      const ring=i<5?0:i<15?1:2, start=[0,5,15][ring], count=[5,10,15][ring];
      mesh.userData={url:u,aspect:1,ring,phase:(i-start)*2*Math.PI/count+ring*.6};
      mesh.visible=false;
      photoGroup.add(mesh); photoList.push(mesh);
    });
  };
  // 三条相邻的椭圆轨道：远处的照片更小，近处略微向观众转动。
  let albumTime=0, previousFrame=0;
  const albumShift = new T.Vector3();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function updatePhotos(now){
    const strength=U.uPhoto.value;
    photoGroup.visible = strength>.01 && world==='campus' && !!G.onPhoto && photoList.length>0;
    const dt=Math.min(.12,(now-previousFrame)*.001); previousFrame=now;
    if(!photoGroup.visible) return;
    if(!drag && !reduceMotion.matches) albumTime+=dt;
    const {width:w,height:h,left,top}=photoBox;
    const unit = 2*311.45*Math.tan(cam.fov*Math.PI/360)/innerHeight;
    const size = Math.min(w*.117,h*.135);
    const rx=(w-1.5*size)/2, ry=(h-1.5*size)/2;
    // 平移镜头让星河中心始终落在讲解面板旁的空白区域。
    albumShift.set((innerWidth-w)/2-left,top-(innerHeight-h)/2,0).multiplyScalar(unit*strength*orbit.zoom);
    photoGroup.position.copy(GAL_POS);
    photoGroup.quaternion.copy(cam.quaternion);
    for(const m of photoList){
      const {aspect,phase,ring}=m.userData;
      const a=phase+albumTime*(.102-ring*.022)-orbit.yaw;
      const x=Math.cos(a),y=Math.sin(a),r=(.31+.345*ring)*strength;
      const depth=(x*.085+y*(.095+orbit.pitch*.18))*r;
      const perspective=1-depth;
      const s=size*Math.min(1,1.32/Math.sqrt(Math.max(aspect,1/aspect)));
      const p=m.userData;
      p.x=x*rx*r; p.y=y*ry*r;
      p.w=s*Math.sqrt(aspect)/perspective; p.h=p.w/aspect; p.factor=1;
      m.scale.set(s*unit*strength*Math.sqrt(aspect),s*unit*strength/Math.sqrt(aspect),1);
      m.position.set(p.x*unit*perspective+albumShift.x*depth,p.y*unit*perspective+albumShift.y*depth,311.45*depth*orbit.zoom);
      m.rotation.set(.14*y+orbit.pitch*.28,-.26*x,.044*Math.sin(a*2+phase));
    }
    // 相邻照片靠近时仅收窄这一对，保留空隙，不裁切长幅照片。
    for(let i=0;i<photoList.length;i++){
      const a=photoList[i].userData;
      for(let j=0;j<i;j++){
        const b=photoList[j].userData;
        const gap=1.84*Math.max(Math.abs(a.x-b.x)/(a.w+b.w),Math.abs(a.y-b.y)/(a.h+b.h));
        if(gap<1){a.factor=Math.min(a.factor,gap); b.factor=Math.min(b.factor,gap);}
      }
    }
    for(const m of photoList) m.scale.multiplyScalar(m.userData.factor);
    cam.position.add(albumShift.applyQuaternion(cam.quaternion));
  }

  // ------------------------------------------------------------ 镜头系统
  const VIEWS = {
    cover:   {p:[-175, 78, 118], l:[-10, 52, -70]},
    dusk:    {p:[-150, 26, 150], l:[-10, 12, 0]},
    hall:    {p:[38, 6, 102], l:[14, 8, 40]},
    aerial:  {p:[-180, 150, 140], l:[-30, 0, 0]},
    sky:     {p:[-60, 8, 120], l:[-20, 120, -160]},
    galaxy:  {p:[-40, 120, 120], l:[-20, 190, -260]},
    north:   {p:[40, 30, -12], l:[-30, 14, -24]},
    valley:  {p:[-50, 22, 30], l:[30, 10, 10]},
    terrace: {p:[-150, 92, 150], l:[-5, 22, 0]},
    field:   {p:[-240, 30, 80], l:[-140, 0, 0]},
    city:    {p:[-120, 70, 220], l:[0, 30, -60]},
    home:    {p:[-160, 90, 200], l:[0, 30, -40]},
    photos:  {p:[-20, 160, 50], l:[-20, 190, -260]},
    fire:    {p:[-80, 129, 110], l:FIRE_POS.toArray()},
    final:   {p:[-190, 72, 190], l:[-15, 62, -50]},
    // 教室（相对 CR）
    room:    {p:[3.9, 2.4, 3.6], l:[-1.2, .8, -1.5], w:'room'},
    floor:   {p:[2.3, 3.4, 3.68], l:[2.3, 0, .38], w:'room'},
    board:   {p:[2.20, 1.91, -1.52], l:[2.3, 1.95, -3.83], w:'room'},
    tools:   {p:[3.35, 2.04, 1.1], l:[3.22, .53, 3.46], w:'room'},
    desks:   {p:[3.4, 3.0, 4.1], l:[-.8, .3, -.3], w:'room'},
    front:   {p:[.4, 1.6, 1.6], l:[0, 1.75, -3.9], w:'room'},
    back:    {p:[.2, 1.6, -1.6], l:[0, 1.8, 3.9], w:'room'},
    empty:   {p:[-3.4, 2.5, 3.5], l:[1.2, .6, -1.6], w:'room'},
    // 洞穴（相对 CV）
    cave:    {p:[1.75, 1.6, .1], l:[0, 12, 0], w:'cave'}
  };
  const camS = {p:new T.Vector3(), l:new T.Vector3()}, camF = {p:new T.Vector3(), l:new T.Vector3()}, camT = {p:new T.Vector3(), l:new T.Vector3()};
  let tw = null, world = 'campus';
  const orbit = {yaw:0, pitch:0, zoom:1, ty:0, tp:0, tz:1};
  function resolve(v){ const off = v.w==='room' ? CR : v.w==='cave' ? CV : new T.Vector3(); return {p:new T.Vector3(...v.p).add(off), l:new T.Vector3(...v.l).add(off), w:v.w||'campus'}; }
  let pendingView, currentView;
  G.view = function(name, dur){
    const v = VIEWS[name]; if(!v) return; const r = resolve(v);
    if(morningStars){
      morningStars.visible = !!document.querySelector('.slide.on[data-mod="morning"]');
      roomDust.visible = !morningStars.visible;
    }
    if(photoGroup.visible && !document.querySelector('.slide.on[data-mod="stars"]')){
      photoGroup.visible = false;
      U.uPhoto.value=0;
    }
    if(!G.onPhoto && U.uFire.value>0){
      U.uFire.value=0;
      G.set('fire',0,1);
      updateFire();
    }
    clearTimeout(pendingView); currentView=name;
    if(name==='photos') fitPhotos();
    if(hoverP) hoverPick(null);
    orbit.ty = orbit.tp = 0; orbit.tz = 1; cave.userData.climb = name==='cave' ? 0 : null;
    if(r.w !== world || dur===0){
      // 换"世界"：一道金色闪光中穿越
      if(dur!==0){ flash(); pendingView=setTimeout(()=>{ world = r.w; camF.p.copy(r.p); camF.l.copy(r.l); tw = null; }, 260); }
      else { world = r.w; camF.p.copy(r.p); camF.l.copy(r.l); tw = null; }
      return;
    }
    camS.p.copy(camF.p); camS.l.copy(camF.l); camT.p.copy(r.p); camT.l.copy(r.l);
    tw = {t0:performance.now(), d:dur || 2600, lift: world==='campus' ? Math.min(60, camS.p.distanceTo(camT.p)*.18) : 0};
  };
  G.snap = function(){ if(tw){ camF.p.copy(camT.p); camF.l.copy(camT.l); tw = null; } };
  G.caveClimb = function(t){ cave.userData.climb = Math.max(0, Math.min(1, t)); };
  function flash(){ anim(compM.uniforms.uFade, 0, .85, 260, ()=>anim(compM.uniforms.uFade, .85, 0, 700)); }
  const anims = [];
  function anim(u, a, b, d, done){ anims.push({u, a, b, d, t0:performance.now(), done}); }
  G.set = function(key, val, dur){ const u = U['u'+key[0].toUpperCase()+key.slice(1)]; if(!u) return; for(let i=anims.length-1;i>=0;i--) if(anims[i].u===u) anims.splice(i,1); anim(u, u.value, val, dur==null ? 1800 : dur); };
  G.get = key=>U['u'+key[0].toUpperCase()+key.slice(1)].value;
  G.flash = flash; G.cam = cam; G.camF = camF;
  let screenRequest=0;
  const screenCache=new Map();
  G.room = {
    tidy(kind, on){
      roomTarget[kind] = on ? 1 : 0;
      if(kind==='paper') visiblePapers.forEach((p,i)=>{
        clearTimeout(p.timer); p.timer=setTimeout(()=>p.tg=on?1:0, on?i*70:0);
      });
    },
    pick(i){ visiblePapers[i].tg = 1; },
    get papers(){ return visiblePapers; },
    reset(tidy){ this.set(Object.fromEntries(Object.keys(roomTarget).map(k=>[k,tidy?1:0]))); },
    set(st, morning=false){
      for(const k in st) roomTarget[k]=roomState[k]=st[k];
      if('paper' in st){
        visiblePapers.forEach(p=>clearTimeout(p.timer));
        visiblePapers=morning?morningPapers:PAPERS;
        inst.paper.forEach(m=>m.count=visiblePapers.length);
        visiblePapers.forEach(p=>p.t=p.tg=st.paper);
      }
      updateRoom(true);
    },
    screen(url){
      if(!screenMat) return;
      const request=++screenRequest;
      if(!url){screenMat.uniforms.uHasTex.value=0;return}
      const apply=t=>{
        if(request!==screenRequest)return;
        screenMat.uniforms.uTex.value=t;screenMat.uniforms.uHasTex.value=1;
      };
      if(screenCache.has(url)){apply(screenCache.get(url));return}
      new T.TextureLoader().load(textureURL(url),t=>{t.minFilter=T.LinearFilter;screenCache.set(url,t);apply(t)});
    },
    state: roomState
  };
  // 后墙标语（画布贴图，挂在黑板报上）
  let sloganMesh = null;
  G.room.slogans = function(list){
    if(sloganMesh){ room.remove(sloganMesh); sloganMesh = null; } if(!list || !list.length) return;
    const c = document.createElement('canvas'); c.width = 1620; c.height = 450; const x = c.getContext('2d');
    x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0,0,1620,450);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    list.forEach((s,i)=>{ x.font = '900 118px "STKaiti","KaiTi","Kaiti SC",serif'; x.fillStyle = ['#ffd27a','#ff9db0','#9fd0ff'][i%3]; x.shadowColor = x.fillStyle; x.shadowBlur = 30; x.fillText(s, 270 + i*540, 225); });
    const tex = new T.CanvasTexture(c);
    sloganMesh = new T.Mesh(new T.PlaneGeometry(5.2, 1.44), new T.ShaderMaterial({uniforms:{uTex:{value:tex}, uTime:U.uTime}, transparent:true, depthWrite:false, vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`uniform sampler2D uTex; uniform float uTime; varying vec2 vUv; void main(){ vec4 t = texture2D(uTex, vUv); gl_FragColor = vec4(pow(t.rgb, vec3(2.2))*2.0, t.a); }`, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2}));
    sloganMesh.position.set(0, 1.9, 3.80); sloganMesh.rotation.y = Math.PI; room.add(sloganMesh);
  };

  // ------------------------------------------------------------ HTML 锚点：把舞台上的元素钉在 3D 坐标上
  const anchors = [];
  G.anchor = function(el, pos, w){ const a = {el, pos:resolve({p:pos, l:[0,0,0], w}).p}; anchors.push(a); const rm = ()=>{ const i = anchors.indexOf(a); if(i>=0) anchors.splice(i,1); }; rm.a = a; return rm; };
  G.clearAnchors = ()=>{ anchors.length = 0; };
  const _p = new T.Vector3();
  function stageXY(v){ _p.copy(v).project(cam); const s = Math.min(innerWidth/1600, innerHeight/900);
    const sx = (_p.x*.5+.5)*innerWidth, sy = (-_p.y*.5+.5)*innerHeight;
    return {x:(sx - (innerWidth/2 - 800*s))/s, y:(sy - (innerHeight/2 - 450*s))/s, vis:_p.z < 1 && _p.z > -1}; }
  G.stageXY = stageXY;

  // ------------------------------------------------------------ 交互：拖动环顾、滚轮推拉、星尘随光标、点照片星
  let drag = null, pendingPhoto = null;
  cv.addEventListener('pointerdown', e=>{
    if(!e.isPrimary || e.button!==0) return;
    pendingPhoto=null;
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:orbit.ty,pitch:orbit.tp,moved:0,photo:nearestPhoto(e)};
    if(currentView==='photos') cv.setPointerCapture(e.pointerId);
  });
  addEventListener('pointerup', e=>{
    if(drag?.id!==e.pointerId) return;
    const {photo,moved}=drag;
    drag=null;
    pendingPhoto=moved<6 ? photo : null;
  });
  // 等待浏览器派发 click 后再打开放大层，避免触屏的合成点击立即将其关闭。
  cv.addEventListener('click',()=>{
    const photo=pendingPhoto;
    pendingPhoto=null;
    if(photo && G.onPhoto && currentView==='photos') G.onPhoto(photo.userData.url,photo);
  });
  addEventListener('pointercancel', e=>{ if(drag?.id===e.pointerId) drag=null; });
  addEventListener('blur',()=>{drag=null;});
  addEventListener('pointermove', e=>{
    if(!e.isPrimary) return;
    if(drag){ const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx)+Math.abs(dy));
      if(world==='cave' && cave.userData.climb!=null){ G.caveClimb(cave.userData.climb - dy*.0015); window.dispatchEvent(new CustomEvent('caveclimb', {detail:cave.userData.climb})); drag.y = e.clientY; }
      else if(currentView==='photos'){ orbit.ty=drag.yaw-dx*4.2/innerWidth; orbit.tp=Math.max(-.5,Math.min(.5,drag.pitch+dy*2.4/innerHeight)); }
      else { orbit.ty = drag.yaw - dx*.004; orbit.tp = Math.max(-.6, Math.min(.5, drag.pitch + dy*.003)); } }
    // 光标在 3D 中的位置：用于星尘引力
    const ndc = new T.Vector2(e.clientX/innerWidth*2-1, -e.clientY/innerHeight*2+1);
    const ray = new T.Raycaster(); ray.setFromCamera(ndc, cam);
    U.uMouse.value.copy(ray.ray.origin).addScaledVector(ray.ray.direction, Math.min(420, camF.p.distanceTo(GAL_POS)*.9));
    hoverPick(!drag && e.pointerType==='mouse' && e.target===cv ? e : null);
  });
  addEventListener('wheel', e=>{
    if(e.target.closest && e.target.closest('.panel,.scroll,#menu,#zoom,#type-panel,.orbit,.f4-stars')) return;
    if(world==='cave' && cave.userData.climb!=null){ G.caveClimb(cave.userData.climb + e.deltaY*.0006); window.dispatchEvent(new CustomEvent('caveclimb', {detail:cave.userData.climb})); return; }
    orbit.tz = Math.max(.45, Math.min(1.8, orbit.tz*(1 + e.deltaY*.0009)));
  }, {passive:true});
  let hoverP = null;
  const photoRay=new T.Raycaster(), pointerNdc=new T.Vector2();
  function nearestPhoto(e){
    if(!e || !G.onPhoto || currentView!=='photos' || !photoGroup.visible || U.uPhoto.value<.5) return null;
    const r=cv.getBoundingClientRect();
    pointerNdc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
    photoRay.setFromCamera(pointerNdc,cam);
    const hit=photoRay.intersectObjects(photoList,false).find(({object:m})=>m.visible && U.uPhoto.value>m.material.uniforms.uK.value*.55+.12);
    return hit?.object || null;
  }
  function hoverPick(e){ const m = nearestPhoto(e); if(m !== hoverP){ if(hoverP) hoverP.material.uniforms.uHover.value = 0; hoverP = m; if(m) m.material.uniforms.uHover.value = 1; cv.style.cursor = m ? 'pointer' : ''; } }
  G.mouseStars = on=>{ G.set('mouseOn', on ? 1 : 0, 800); };

  // ------------------------------------------------------------ 循环
  addEventListener('resize', ()=>{ R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth/innerHeight; cam.updateProjectionMatrix(); U.uPx.value = innerHeight*DPR; buildRT(); });
  const look = new T.Vector3();
  function frame(now){
    requestAnimationFrame(frame);
    const t = now*.001; U.uTime.value = t;
    for(let i=anims.length-1;i>=0;i--){ const a = anims[i]; const k = Math.min(1, (now - a.t0)/a.d); a.u.value = a.a + (a.b - a.a)*ease(k); if(k>=1){ anims.splice(i,1); a.done && a.done(); } }
    if(tw){ const k = Math.min(1, (now - tw.t0)/tw.d), e = ease(k);
      camF.p.lerpVectors(camS.p, camT.p, e); camF.p.y += Math.sin(e*Math.PI)*tw.lift; camF.l.lerpVectors(camS.l, camT.l, e); if(k>=1) tw = null; }
    // 洞穴攀升：沿螺旋上行，望向天窗
    if(world==='cave' && cave.userData.climb!=null){ const c = cave.userData.climb, a = c*Math.PI*5.2;
      const target = new T.Vector3(Math.cos(a)*1.75, 1.6 + c*14.2, Math.sin(a)*1.75).add(CV);
      camF.p.lerp(target, .08); camF.l.lerp(new T.Vector3(Math.cos(a+1.2)*.6, 6 + c*12, Math.sin(a+1.2)*.6).add(CV), .08); }
    orbit.yaw += (orbit.ty - orbit.yaw)*.08; orbit.pitch += (orbit.tp - orbit.pitch)*.08; orbit.zoom += (orbit.tz - orbit.zoom)*.08;
    const off = camF.p.clone().sub(camF.l);
    const sph = new T.Spherical().setFromVector3(off); sph.theta += orbit.yaw + (world==='room' ? 0 : Math.sin(t*.12)*.012); sph.phi = Math.max(.08, Math.min(Math.PI-.1, sph.phi - orbit.pitch)); sph.radius *= orbit.zoom;
    if(world==='room') sph.radius = Math.min(sph.radius, 6.2);
    cam.position.copy(camF.l).add(new T.Vector3().setFromSpherical(sph));
    if(world==='room'){ const lp = cam.position.clone().sub(CR); lp.x = Math.max(-4.3, Math.min(4.3, lp.x)); lp.z = Math.max(-3.7, Math.min(3.7, lp.z)); lp.y = Math.max(.4, Math.min(3.4, lp.y)); cam.position.copy(lp.add(CR)); }
    look.copy(camF.l); cam.lookAt(look);
    // 将教室特写对准面板之外的可见区域，锚点和实物共用同一投影。
    const w=innerWidth, h=innerHeight, compact=w/h<=1.2, scale=Math.min(w/1600,h/900);
    const floorView=currentView==='floor';
    const focused=world==='room' && (floorView || currentView==='board' || currentView==='tools');
    morningLight.value += ((focused?0:1)-morningLight.value)*.17;
    const frontWall=world==='room' && (currentView==='front'||currentView==='back');
    const focal=focused ? (compact ? Math.min(w*.98,h*.63) : (floorView ? 954 : 885)*scale) :
      frontWall && compact ? Math.min(w*1.28,h*.93) : 0;
    const zoom=focal ? focal*2*Math.tan(cam.fov*Math.PI/360)/h : 1;
    const fireShift=G.onPhoto && world==='campus' ? U.uFire.value : 0;
    const shiftX=fireShift ? (w/2-photoBox.left-photoBox.width/2)*fireShift : compact ? 0 : (focused||frontWall ? -287*scale : 0);
    const shiftY=fireShift ? (h/2-photoBox.top-photoBox.height/2)*fireShift : compact ? (focused?h*.17:frontWall?h*.235:0) : (focused&&floorView ? 54*scale : 0);
    if(cam.zoom!==zoom || cam.view?.offsetX!==shiftX || cam.view?.offsetY!==shiftY || cam.view?.width!==w || cam.view?.height!==h){
      cam.zoom=zoom; cam.setViewOffset(w,h,shiftX,shiftY,w,h);
    }
    cam.updateMatrixWorld();
    sky.position.copy(cam.position);
    U.uFogD.value = world==='campus' ? .0016 : 0;
    updateRoom(false);
    anchors.forEach(a=>{
      const q=stageXY(a.pos);
      const x=compact ? (q.x-800)*scale+w/2 : q.x;
      const y=compact ? (q.y-450)*scale+h/2 : q.y;
      a.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      a.el.style.visibility=q.vis && world==='room' ? '' : 'hidden';
    });
    updatePhotos(now);
    updateFire();
    post();
  }

  // ------------------------------------------------------------ 启动
  G.view('cover', 0);
  requestAnimationFrame(frame);
  loadGLB('assets/campus.glb').then(M=>{
    if(!M.Campus?.length||!M.Windows?.length||!M.Room?.length||!M.Cave?.length)throw new Error('Incomplete campus model');
    buildCampus(M); buildRoom(M); buildCave(M);
    G.componentCount={campus:campusGroup.children.length,room:room.children.length,cave:cave.children.length};
    G.ready = true; window.dispatchEvent(new Event('galaxyready'));
  }).catch(e=>{
    console.error('GLB',e);
    const loader=document.getElementById('loader');
    loader.querySelector('.ring').hidden=true;
    loader.querySelector('b').textContent='校园模型未能加载';
    loader.querySelector('span').textContent=location.protocol==='file:'?'请确认课件文件夹完整，或用新版 Chrome、Edge 打开离线单文件。':'请检查网络连接后刷新页面。';
  });
})();
