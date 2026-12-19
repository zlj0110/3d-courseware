/* =========================================================
   3D 秋日山谷 · 纸船和风筝
   松鼠住山顶，小熊住山脚，小溪从山顶流下，正好从小熊家门口流过。
   ========================================================= */
(function(){
  const API = { ready:false, view(){}, mood(){}, reset(){}, sendBoat:async()=>{}, flyKite:async()=>{}, hangKites(){}, roofBoats(){}, chars(){}, word(){}, wish(){}, finale(){}, onPick:null };
  window.Valley = API;
  if(!window.THREE){ console.warn('THREE missing'); return; }
  const T = THREE;
  let renderer;
  try{ renderer = new T.WebGLRenderer({canvas:document.getElementById('gl'), antialias:true}); }catch(e){ console.warn('WebGL unavailable'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.LinearToneMapping; renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0xeaf2f0, 220, 620);
  const camera = new T.PerspectiveCamera(42, innerWidth/innerHeight, .5, 2000);

  /* ---------- 工具 ---------- */
  const mat = (c, o={}) => new T.MeshStandardMaterial({color:c, roughness:o.r??.9, metalness:0, flatShading:o.flat??true, ...o.x});
  const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  const lerp = (a,b,t)=>a+(b-a)*t;
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth = (a,b,x)=>{ const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
  function hash(x,z){ const s = Math.sin(x*127.1+z*311.7)*43758.5453; return s-Math.floor(s); }
  function noise(x,z){ const xi=Math.floor(x), zi=Math.floor(z), xf=x-xi, zf=z-zi; const u=xf*xf*(3-2*xf), v=zf*zf*(3-2*zf);
    const a=hash(xi,zi), b=hash(xi+1,zi), c=hash(xi,zi+1), d=hash(xi+1,zi+1); return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
  let rnd = 7; const rand = ()=>{ rnd = (rnd*16807)%2147483647; return (rnd-1)/2147483646; };
  function label(txt, o={}){
    const s = o.size||56, font = `900 ${s}px "Microsoft YaHei","PingFang SC",sans-serif`;
    const c = document.createElement('canvas'); const g = c.getContext('2d'); g.font = font;
    const lines = String(txt).split('\n'); const w = Math.ceil(Math.max(...lines.map(l=>g.measureText(l).width))) + s*1.2; const lh = s*1.3;
    c.width = w; c.height = Math.ceil(lh*lines.length + s*.7); g.font = font;
    if(o.bg!==null){ g.fillStyle = o.bg||'#fffaf0'; rr(g,4,4,c.width-8,c.height-8,s*.5); g.fill(); g.lineWidth = 5; g.strokeStyle = o.stroke||'#5b3a24'; g.stroke(); }
    g.fillStyle = o.color||'#4a3426'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l,i)=>g.fillText(l, c.width/2, s*.35 + lh*(i+.5)+2));
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const sp = new T.Sprite(new T.SpriteMaterial({map:tex, transparent:true, depthWrite:false, depthTest:o.depth??true, fog:false}));
    const h = (o.h||2.4)*lines.length**.85; sp.scale.set(h*c.width/c.height, h, 1); sp.renderOrder = 20; return sp;
  }
  function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
  const anims = [];
  const anim = (ms, fn) => new Promise(res=>anims.push({t0:performance.now(), ms, fn, res}));

  /* ---------- 灯光与天空 ---------- */
  const hemi = new T.HemisphereLight(0xfff6e8, 0x8a7448, .55); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff0d8, 1.0); sun.position.set(-90, 140, 90); sun.castShadow = true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera, {left:-130,right:130,top:130,bottom:-130,near:20,far:420}); sun.shadow.bias = -.0006;
  scene.add(sun); scene.add(sun.target);
  const amb = new T.AmbientLight(0xffffff, .15); scene.add(amb);
  const skyU = { top:{value:new T.Color(0x8fcff5)}, bot:{value:new T.Color(0xfff0d6)}, camPos:{value:new T.Vector3()} };
  const sky = new T.Mesh(new T.SphereGeometry(1200, 32, 16), new T.ShaderMaterial({uniforms:skyU, side:T.BackSide, depthWrite:false, fog:false,
    vertexShader:'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:'uniform vec3 top; uniform vec3 bot; uniform vec3 camPos; varying vec3 vP; void main(){ float h=normalize(vP-camPos).y; gl_FragColor=vec4(mix(bot,top,smoothstep(-0.02,0.55,h)),1.); }'}));
  sky.renderOrder = -10; scene.add(sky);
  // 星星
  const starG = new T.BufferGeometry(); { const p=[]; for(let i=0;i<700;i++){ const th=rand()*Math.PI*2, ph=rand()*1.2+.15; p.push(Math.cos(th)*Math.cos(ph)*1000, Math.sin(ph)*1000, Math.sin(th)*Math.cos(ph)*1000); } starG.setAttribute('position', new T.Float32BufferAttribute(p,3)); }
  const stars = new T.Points(starG, new T.PointsMaterial({color:0xffffff, size:2.2, sizeAttenuation:false, transparent:true, opacity:0, fog:false, depthWrite:false})); scene.add(stars);

  /* ---------- 地形 ---------- */
  const SUM = new T.Vector3(-30, 0, -32), BEAR = new T.Vector3(32, 0, 30);
  function baseH(x,z){
    const d = Math.hypot(x-SUM.x, z-SUM.z), dd = Math.max(0, d-7);
    let h = 60*Math.exp(-dd*dd/(2*27*27));
    const nw = smooth(6,14,d) * (1 - smooth(4,13,Math.hypot(x-BEAR.x,z-BEAR.z)));
    h += nw*(4*noise(x*.045,z*.045) + 1.6*noise(x*.12+9,z*.12-4) - 2);
    h += 16*Math.exp(-((x-58)**2+(z+48)**2)/(2*24*24)) + 12*Math.exp(-((x+72)**2+(z-40)**2)/(2*22*22)) + 9*Math.exp(-((x-8)**2+(z-78)**2)/(2*20*20));
    const bw = 1 - smooth(6,15,Math.hypot(x-BEAR.x,z-BEAR.z)); h = lerp(h, 2.2, bw);
    return h;
  }
  // 小溪中心线
  const sPts = [[-24,-27],[-19,-22],[-13,-16],[-14,-8],[-9,-1],[-2,4],[5,8],[10,14],[16,19],[21,24],[25,29],[24,37],[28,46],[34,54]];
  const DOOR_I = 10;
  const sCurve2 = new T.CatmullRomCurve3(sPts.map(([x,z])=>new T.Vector3(x,0,z)), false, 'catmullrom', .5);
  const sSamp = sCurve2.getSpacedPoints(400);
  function streamDist(x,z){ let m = 1e9, mi = 0; for(let i=0;i<sSamp.length;i++){ const dx=sSamp[i].x-x, dz=sSamp[i].z-z, d=dx*dx+dz*dz; if(d<m){ m=d; mi=i; } } return [Math.sqrt(m), mi]; }
  const GROOVE = 1.5;
  function H(x,z){ const [d] = streamDist(x,z); return baseH(x,z) - GROOVE*(1-smooth(0,3.6,d)); }
  // 水面高度：沿程单调下降（平滑），避免水往高处流
  const waterY = sSamp.map(p=>baseH(p.x,p.z) - .95);
  for(let i=1;i<waterY.length;i++) waterY[i] = Math.min(waterY[i], waterY[i-1]);
  for(let k=0;k<3;k++) for(let i=1;i<waterY.length-1;i++) waterY[i] = Math.min(waterY[i-1], (waterY[i-1]+waterY[i]+waterY[i+1])/3);
  const SIZE = 240, SEG = 120;
  const tg = new T.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI/2);
  { const p = tg.attributes.position, col = [];
    const cGrass = new T.Color(0xae8a38), cGreen = new T.Color(0x7c9440), cOrange = new T.Color(0xc4702c), cRock = new T.Color(0x9a8468), cBank = new T.Color(0x6e6040), tmp = new T.Color();
    for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); const [d] = streamDist(x,z); const h = baseH(x,z) - GROOVE*(1-smooth(0,3.6,d)); p.setY(i,h);
      const n = noise(x*.09,z*.09);
      tmp.copy(cGrass).lerp(cGreen, smooth(.35,.75,n)).lerp(cOrange, smooth(.6,.95,noise(x*.05+3,z*.05)) * .7).lerp(cRock, smooth(34,56,h)*.8).lerp(cBank, 1-smooth(1.5,4,d));
      col.push(tmp.r, tmp.g, tmp.b); }
    tg.setAttribute('color', new T.Float32BufferAttribute(col,3)); tg.computeVertexNormals(); }
  const terrain = new T.Mesh(tg, new T.MeshStandardMaterial({vertexColors:true, flatShading:true, roughness:.95})); terrain.receiveShadow = true; scene.add(terrain);
  const outer = new T.Mesh(new T.CircleGeometry(1100, 48), mat(0xa98a3e)); outer.rotation.x = -Math.PI/2; outer.position.y = -.6; outer.receiveShadow = true; scene.add(outer);
  // 远山
  for(let i=0;i<22;i++){ const a = i/22*Math.PI*2 + rand()*.2, r = 380 + rand()*160, w = 90+rand()*70, h = 40 + rand()*60;
    const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), mat([0xa38f5e,0x8e9363,0xb08a58,0x86906c][i%4])); m.scale.set(w, h, w*.8); m.position.set(Math.cos(a)*r, -h*.25, Math.sin(a)*r); m.rotation.y = rand()*3; scene.add(m); }
  /* ---------- 小溪 ---------- */
  const wc = document.createElement('canvas'); wc.width = 256; wc.height = 64; { const g = wc.getContext('2d'); const gr = g.createLinearGradient(0,0,0,64); gr.addColorStop(0,'#7cc7ea'); gr.addColorStop(.5,'#a9def3'); gr.addColorStop(1,'#7cc7ea'); g.fillStyle = gr; g.fillRect(0,0,256,64);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.lineCap = 'round'; for(let i=0;i<14;i++){ const x = rand()*256, y = 8+rand()*48, l = 20+rand()*40; g.beginPath(); g.moveTo(x,y); g.lineTo(x+l,y+(rand()-.5)*4); g.stroke(); } }
  const wTex = new T.CanvasTexture(wc); wTex.wrapS = wTex.wrapT = T.RepeatWrapping; wTex.encoding = T.sRGBEncoding;
  const WW = 1.9;
  { const pos=[], uv=[], idx=[]; let len = 0;
    for(let i=0;i<sSamp.length;i++){ const p = sSamp[i], q = sSamp[Math.min(i+1,sSamp.length-1)], o = sSamp[Math.max(i-1,0)];
      const tx = q.x-o.x, tz = q.z-o.z, tl = Math.hypot(tx,tz)||1; const sx = -tz/tl, sz = tx/tl; if(i) len += p.distanceTo(sSamp[i-1]);
      const w = WW * (i>sSamp.length-12 ? 1+ (i-(sSamp.length-12))*.25 : 1);
      pos.push(p.x+sx*w, waterY[i], p.z+sz*w, p.x-sx*w, waterY[i], p.z-sz*w); uv.push(len/9, 0, len/9, 1);
      if(i){ const a = (i-1)*2; idx.push(a, a+2, a+1, a+1, a+2, a+3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos,3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals();
    const water = new T.Mesh(g, new T.MeshStandardMaterial({map:wTex, roughness:.25, metalness:.05, transparent:true, opacity:.95, side:T.DoubleSide, emissive:0x3a7fa8, emissiveIntensity:.18}));
    water.receiveShadow = true; scene.add(water); }
  const sEnd = sSamp[sSamp.length-1];
  const pond = new T.Mesh(new T.CircleGeometry(6, 24), new T.MeshStandardMaterial({map:wTex, roughness:.25, emissive:0x3a7fa8, emissiveIntensity:.18})); pond.rotation.x = -Math.PI/2; pond.position.set(sEnd.x+2, waterY[waterY.length-1]+.01, sEnd.z+3); scene.add(pond);
  // 泉眼（山顶溪流源头）
  const spring = new T.Mesh(new T.CircleGeometry(2.2, 16), new T.MeshStandardMaterial({map:wTex, roughness:.2, emissive:0x3a7fa8, emissiveIntensity:.2})); spring.rotation.x = -Math.PI/2; spring.position.set(sSamp[0].x-1, waterY[0]+.02, sSamp[0].z-1); scene.add(spring);
  // 岸边石头
  for(let i=6;i<sSamp.length;i+=7){ const p = sSamp[i]; for(const s of [-1,1]){ if(rand()<.7) continue; const r = .4+rand()*.5; const st = new T.Mesh(new T.DodecahedronGeometry(r,0), mat(0x8f8676)); const q = sSamp[i+1]||p; const tx=q.x-p.x, tz=q.z-p.z, tl=Math.hypot(tx,tz)||1;
      const x = p.x + (-tz/tl)*s*(WW+.6+rand()*.6), z = p.z + (tx/tl)*s*(WW+.6+rand()*.6); st.position.set(x, H(x,z)+r*.4, z); st.castShadow = true; scene.add(st); } }

  /* ---------- 树 ---------- */
  const trees = [];
  const crownCols = [0xe0782f, 0xd4532f, 0xf0b23c, 0xe8913a, 0xb8462c, 0xc9a640, 0x8fae4a];
  function tree(x, z, s=1, kind){
    const g = new T.Group(); const y = H(x,z); g.position.set(x, y-.2, z); scene.add(g);
    const tr = new T.Mesh(new T.CylinderGeometry(.22*s,.38*s,2.4*s,6), mat(0x7a4d2c)); tr.position.y = 1.2*s; tr.castShadow = true; g.add(tr);
    if(kind==='pine'){ for(let k=0;k<3;k++){ const c = new T.Mesh(new T.ConeGeometry((1.9-k*.45)*s, 2.2*s, 7), mat(0x557a3e)); c.position.y = (2.6+k*1.2)*s; c.castShadow = true; g.add(c); } }
    else { const col = crownCols[(rand()*crownCols.length)|0]; const n = 2+((rand()*2)|0);
      for(let k=0;k<n;k++){ const c = new T.Mesh(new T.IcosahedronGeometry((1.5+rand()*.6)*s, 0), mat(col)); c.position.set((rand()-.5)*1.4*s, (3+rand()*1.2)*s, (rand()-.5)*1.4*s); c.castShadow = true; g.add(c); } }
    g.rotation.y = rand()*6; g.userData.sway = rand()*6; trees.push(g); return g;
  }
  function segD(x,z,ax,az,bx,bz){ const vx=bx-ax, vz=bz-az; const t = clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1); return Math.hypot(x-ax-vx*t, z-az-vz*t); }
  for(let i=0;i<190;i++){ const a = rand()*Math.PI*2, r = 10 + Math.sqrt(rand())*105; const x = Math.cos(a)*r + 5, z = Math.sin(a)*r;
    if(Math.abs(x)>SIZE/2-6 || Math.abs(z)>SIZE/2-6) continue;
    if(streamDist(x,z)[0] < 4.5) continue; if(Math.hypot(x-BEAR.x+2, z-BEAR.z+10) < 9 || segD(x,z,26,28,-6,38) < 7 || segD(x,z,-28,-28,-36,2) < 6 || segD(x,z,20,20,-8,0) < 5) continue; if(Math.hypot(x-BEAR.x,z-BEAR.z) < 11 || Math.hypot(x-SUM.x,z-SUM.z) < 9) continue;
    tree(x, z, .8+rand()*.7, rand()<.18 ? 'pine' : null); }

  /* ---------- 松鼠家（山顶） ---------- */
  const sumY = baseH(SUM.x, SUM.z);
  const sq = new T.Group(); sq.position.set(SUM.x, sumY, SUM.z); scene.add(sq);
  { const hut = new T.Mesh(new T.CylinderGeometry(2.6, 2.9, 3.4, 12), mat(0xf3dfb8)); hut.position.y = 1.7; hut.castShadow = hut.receiveShadow = true; sq.add(hut);
    const door = new T.Mesh(new T.BoxGeometry(1.1, 1.9, .3), mat(0x8a5532)); door.position.set(1.9, .95, 1.9); door.rotation.y = Math.PI/4; sq.add(door);
    const win = new T.Mesh(new T.CircleGeometry(.5, 12), new T.MeshStandardMaterial({color:0xfff0b8, emissive:0xffc860, emissiveIntensity:0})); win.position.set(-1.2, 2.2, 2.45); win.rotation.y = -.45; sq.add(win); sq.userData.win = win;
    const roof = new T.Mesh(new T.ConeGeometry(3.7, 3.2, 12), mat(0xd6553a)); roof.position.y = 5; roof.castShadow = true; sq.add(roof);
    const knob = new T.Mesh(new T.SphereGeometry(.35, 8, 6), mat(0xf0b23c)); knob.position.y = 6.7; sq.add(knob);
    const big = tree(SUM.x-5.5, SUM.z+1, 1.6); big.position.y = sumY - .2;
    const lbl = label('松鼠家 · 山顶', {size:52, h:3}); lbl.position.set(0, 9.8, 0); sq.add(lbl); sq.userData.lbl = lbl; }
  // 屋顶上的纸船
  const roofBoatsArr = [];
  /* ---------- 小熊家（山脚） ---------- */
  const bearY = 2.2;
  const bh = new T.Group(); bh.position.set(BEAR.x, bearY, BEAR.z); scene.add(bh);
  { const lc = document.createElement('canvas'); lc.width = 128; lc.height = 128; const g = lc.getContext('2d'); g.fillStyle = '#a06a3f'; g.fillRect(0,0,128,128); for(let i=0;i<8;i++){ g.fillStyle = i%2?'#8c5a34':'#b37848'; g.fillRect(0,i*16,128,14); g.fillStyle='rgba(0,0,0,.18)'; g.fillRect(0,i*16+14,128,2); }
    const lt = new T.CanvasTexture(lc); lt.encoding = T.sRGBEncoding;
    const body = new T.Mesh(new T.BoxGeometry(7, 4.4, 6), new T.MeshStandardMaterial({map:lt, roughness:.9})); body.position.y = 2.2; body.castShadow = body.receiveShadow = true; bh.add(body);
    const roof = new T.Mesh(new T.CylinderGeometry(3.7, 3.7, 8, 3, 1), mat(0x7f9aa8)); roof.rotation.set(Math.PI/6, 0, Math.PI/2); roof.position.y = 4.4 + 1.85; roof.castShadow = true; bh.add(roof);
    const chim = new T.Mesh(new T.BoxGeometry(.9, 2.2, .9), mat(0xb8b0a4)); chim.position.set(1.8, 7, -1.2); chim.castShadow = true; bh.add(chim);
    const door = new T.Mesh(new T.BoxGeometry(.25, 2.6, 1.4), mat(0x5e3a22)); door.position.set(-3.55, 1.3, .6); bh.add(door);
    const wm = new T.MeshStandardMaterial({color:0xfff0b8, emissive:0xffc860, emissiveIntensity:0});
    const w1 = new T.Mesh(new T.BoxGeometry(.2, 1.2, 1.2), wm); w1.position.set(-3.55, 2.6, -1.6); bh.add(w1);
    const w2 = new T.Mesh(new T.BoxGeometry(1.4, 1.2, .2), wm); w2.position.set(1, 2.6, 3.05); bh.add(w2); bh.userData.win = wm;
    const fence = new T.Group(); for(let i=0;i<9;i++){ const p = new T.Mesh(new T.BoxGeometry(.2, 1.1, .2), mat(0xe8d9b8)); p.position.set(-4.8+i*1.2, .55, 4.6); fence.add(p); } const rail = new T.Mesh(new T.BoxGeometry(10, .15, .12), mat(0xe8d9b8)); rail.position.set(0, .8, 4.6); fence.add(rail); bh.add(fence);
    const lbl = label('小熊家 · 山脚', {size:52, h:3}); lbl.position.set(0, 12.5, 0); bh.add(lbl); bh.userData.lbl = lbl; }
  const bigTree = new T.Group(); { const x = BEAR.x-2, z = BEAR.z-10; bigTree.position.set(x, bearY-.2, z); scene.add(bigTree);
    const tr = new T.Mesh(new T.CylinderGeometry(.5, .9, 7, 7), mat(0x6f4527)); tr.position.y = 3.5; tr.castShadow = true; bigTree.add(tr);
    [[0,8.5,0,3.2],[2,7.4,1.2,2.3],[-2,7.6,-.8,2.4],[.6,10.2,-.4,2.2]].forEach(([a,b,c,r])=>{ const m = new T.Mesh(new T.IcosahedronGeometry(r,0), mat(0xe0782f)); m.position.set(a,b,c); m.castShadow = true; bigTree.add(m); });
    [[-1.6,5.6,0,.9],[1.5,5.9,.6,-.8]].forEach(([a,b,c,rz])=>{ const br = new T.Mesh(new T.CylinderGeometry(.14,.22,3,5), mat(0x6f4527)); br.position.set(a,b,c); br.rotation.z = rz; bigTree.add(br); }); }

  /* ---------- 角色（3D） ---------- */
  function mkBear(){
    const g = new T.Group(); const br = 0x8a5a3b, li = 0xd9b48a;
    const body = new T.Mesh(new T.SphereGeometry(1.25, 14, 10), mat(br,{flat:false})); body.scale.set(1,1.15,.9); body.position.y = 1.45; g.add(body);
    const belly = new T.Mesh(new T.SphereGeometry(.85, 12, 8), mat(li,{flat:false})); belly.position.set(0,1.35,.62); belly.scale.set(1,1.1,.5); g.add(belly);
    const head = new T.Group(); head.position.y = 3.15; g.add(head);
    head.add(new T.Mesh(new T.SphereGeometry(1, 14, 10), mat(br,{flat:false})));
    [-1,1].forEach(s=>{ const e = new T.Mesh(new T.SphereGeometry(.34, 10, 8), mat(br,{flat:false})); e.position.set(s*.72,.78,0); head.add(e); const ei = new T.Mesh(new T.SphereGeometry(.18, 8, 6), mat(li,{flat:false})); ei.position.set(s*.72,.8,.15); head.add(ei);
      const eye = new T.Mesh(new T.SphereGeometry(.11, 8, 6), mat(0x1d1a17,{flat:false})); eye.position.set(s*.36,.18,.9); head.add(eye); });
    const sn = new T.Mesh(new T.SphereGeometry(.42, 10, 8), mat(li,{flat:false})); sn.position.set(0,-.18,.82); sn.scale.set(1,.8,.8); head.add(sn);
    const nose = new T.Mesh(new T.SphereGeometry(.13, 8, 6), mat(0x2a1c14,{flat:false})); nose.position.set(0,-.05,1.15); head.add(nose);
    const arms = []; [-1,1].forEach(s=>{ const a = new T.Mesh(new T.CylinderGeometry(.3,.26,1.4,8), mat(br,{flat:false})); a.position.set(s*1.2,1.8,.2); a.rotation.z = s*.5; g.add(a); arms.push(a); });
    [-1,1].forEach(s=>{ const l = new T.Mesh(new T.SphereGeometry(.42, 10, 8), mat(br,{flat:false})); l.position.set(s*.55,.3,.25); l.scale.set(1,.7,1.2); g.add(l); });
    g.traverse(m=>{ if(m.isMesh) m.castShadow = true; }); g.userData = {head, arms}; return g;
  }
  function mkSquirrel(){
    const g = new T.Group(); const o = 0xe07a35, li = 0xfbe3c4;
    const body = new T.Mesh(new T.SphereGeometry(.85, 12, 10), mat(o,{flat:false})); body.scale.set(1,1.2,.9); body.position.y = 1.05; g.add(body);
    const belly = new T.Mesh(new T.SphereGeometry(.55, 10, 8), mat(li,{flat:false})); belly.position.set(0,1,.45); belly.scale.set(1,1.2,.5); g.add(belly);
    const head = new T.Group(); head.position.y = 2.25; g.add(head);
    head.add(new T.Mesh(new T.SphereGeometry(.72, 12, 10), mat(o,{flat:false})));
    [-1,1].forEach(s=>{ const e = new T.Mesh(new T.ConeGeometry(.24,.6,6), mat(o)); e.position.set(s*.4,.75,0); e.rotation.z = -s*.25; head.add(e);
      const eye = new T.Mesh(new T.SphereGeometry(.1, 8, 6), mat(0x1d1a17,{flat:false})); eye.position.set(s*.27,.12,.63); head.add(eye); });
    const sn = new T.Mesh(new T.SphereGeometry(.3, 10, 8), mat(li,{flat:false})); sn.position.set(0,-.15,.55); sn.scale.set(1,.8,.8); head.add(sn);
    const tail = new T.Group(); tail.position.set(0,.9,-.7); g.add(tail);
    [[0,0,0,.5],[0,.6,-.45,.62],[0,1.35,-.6,.72],[0,2.05,-.35,.7],[0,2.5,.1,.55]].forEach(([x,y,z,r])=>{ const s = new T.Mesh(new T.SphereGeometry(r, 10, 8), mat(0xd9692c,{flat:false})); s.position.set(x,y,z); tail.add(s); });
    const arms = []; [-1,1].forEach(s=>{ const a = new T.Mesh(new T.SphereGeometry(.2, 8, 6), mat(o,{flat:false})); a.position.set(s*.45,1.3,.65); g.add(a); arms.push(a); });
    g.traverse(m=>{ if(m.isMesh) m.castShadow = true; }); g.userData = {head, arms, tail}; return g;
  }
  const bear = mkBear(); bear.position.set(BEAR.x-5.2, bearY, BEAR.z+1.2); bear.rotation.y = -Math.PI/2 - .5; scene.add(bear);
  const squirrel = mkSquirrel(); { const x = SUM.x+3.6, z = SUM.z+3.4; squirrel.position.set(x, sumY, z); squirrel.rotation.y = Math.PI*.22; scene.add(squirrel); }
  let charMood = 'normal';
  // 泪滴
  const tearMat = new T.MeshBasicMaterial({color:0x8fd3ff}); const tears = [];
  function spawnTear(who){ const t = new T.Mesh(new T.SphereGeometry(.09, 6, 5), tearMat); const h = who.userData.head; const p = new T.Vector3((rand()<.5?-1:1)*.3, .05, .7); h.localToWorld(p); t.position.copy(p); t.userData.v = new T.Vector3((rand()-.5)*.02, 0, (rand()-.5)*.02); scene.add(t); tears.push({m:t, life:1.4}); }

  /* ---------- 纸船 & 风筝 ---------- */
  const paper = mat(0xfbf6ea, {x:{side:T.DoubleSide}});
  function mkBoat(color=0xfbf6ea, s=1){
    const g = new T.Group(); const m = color===0xfbf6ea ? paper : mat(color, {x:{side:T.DoubleSide}});
    const sh = new T.Shape(); sh.moveTo(-1.15,.55); sh.lineTo(1.15,.55); sh.lineTo(.62,0); sh.lineTo(-.62,0); sh.closePath();
    const hull = new T.Mesh(new T.ExtrudeGeometry(sh, {depth:.8, bevelEnabled:false}), m); hull.position.z = -.4; g.add(hull);
    const sail = new T.Shape(); sail.moveTo(-.7,.55); sail.lineTo(.7,.55); sail.lineTo(0,1.45); sail.closePath();
    const sl = new T.Mesh(new T.ExtrudeGeometry(sail, {depth:.5, bevelEnabled:false}), m); sl.position.z = -.25; sl.scale.set(1,1,1); g.add(sl);
    g.traverse(o=>{ if(o.isMesh) o.castShadow = true; }); g.scale.setScalar(s); g.rotation.order = 'YXZ'; return g;
  }
  const KCOLS = [[0xe94e3c,0xf6c445,0x3fa7e0,0x58b368],[0xf08a3c,0xffffff,0xe94e3c,0xffd24a],[0x7b6cf0,0x3fc1c9,0xf28cb1,0xffd24a],[0x3fa7e0,0xffffff,0xe94e3c,0x3fa7e0],[0xf6c445,0xe94e3c,0xf6c445,0xe94e3c]];
  function mkKite(cols=KCOLS[0], s=1, withTail=true){
    const g = new T.Group(); const P = [[0,1.7],[1.05,.35],[0,-1.7],[-1.05,.35]], C = [0,.35];
    for(let i=0;i<4;i++){ const a = P[i], b = P[(i+1)%4]; const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([C[0],C[1],0, a[0],a[1],0, b[0],b[1],0],3)); geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({color:cols[i], side:T.DoubleSide, roughness:.7})); m.castShadow = true; g.add(m); }
    const sticks = new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(0,1.7,.02),new T.Vector3(0,-1.7,.02),new T.Vector3(-1.05,.35,.02),new T.Vector3(1.05,.35,.02)]), new T.LineBasicMaterial({color:0x5b3a24})); g.add(sticks);
    if(withTail){ const n = 14; const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n*3),3)); const tail = new T.Line(tg, new T.LineBasicMaterial({color:0xe94e3c})); g.add(tail);
      const bows = []; for(let k=0;k<4;k++){ const b = new T.Mesh(new T.PlaneGeometry(.45,.25), new T.MeshBasicMaterial({color:[0xf6c445,0x3fa7e0,0xe94e3c,0x58b368][k], side:T.DoubleSide})); g.add(b); bows.push(b); }
      g.userData.tail = {line:tail, n, bows, ph:rand()*6}; }
    g.scale.setScalar(s); kites.push(g); return g;
  }
  const kites = [];
  function updateTail(k, now){ const t = k.userData.tail; if(!t) return; const p = t.line.geometry.attributes.position;
    for(let i=0;i<t.n;i++){ const y = -1.7 - i*.42; const x = Math.sin(now*.004 + t.ph + i*.55)*.18*i; p.setXYZ(i, x, y, Math.sin(now*.003+i*.4)*.08*i); }
    p.needsUpdate = true; t.bows.forEach((b,k)=>{ const i = 3+k*3; b.position.set(p.getX(i), p.getY(i), p.getZ(i)); b.rotation.z = Math.sin(now*.005+k)*.5; }); }
  // 礼物
  function mkPinecone(){ const g = new T.Group(); for(let k=0;k<4;k++){ const c = new T.Mesh(new T.ConeGeometry(.32-k*.06,.36,8), mat(0x8b5a2b)); c.position.y = .1+k*.17; c.rotation.x = Math.PI; g.add(c); } return g; }
  function mkStrawberry(){ const g = new T.Group(); const b = new T.Mesh(new T.SphereGeometry(.35, 10, 8), mat(0xe23b3b,{flat:false})); b.scale.set(1,1.25,1); g.add(b); const l = new T.Mesh(new T.ConeGeometry(.3,.18,6), mat(0x4caf50)); l.position.y = .42; l.rotation.x = Math.PI; g.add(l); return g; }

  /* ---------- 天气粒子：雨 / 落叶 ---------- */
  const RN = 2200; const rainG = new T.BufferGeometry(); const rp = new Float32Array(RN*3); for(let i=0;i<RN;i++){ rp[i*3] = (rand()-.5)*160; rp[i*3+1] = rand()*80; rp[i*3+2] = (rand()-.5)*160; } rainG.setAttribute('position', new T.BufferAttribute(rp,3));
  const rain = new T.Points(rainG, new T.PointsMaterial({color:0xd4dde8, size:.35, transparent:true, opacity:0, depthWrite:false})); scene.add(rain);
  const lc = document.createElement('canvas'); lc.width = lc.height = 32; { const g = lc.getContext('2d'); g.fillStyle = '#e9853a'; g.beginPath(); g.ellipse(16,16,13,7,.6,0,Math.PI*2); g.fill(); g.strokeStyle = '#a34f1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(6,24); g.lineTo(26,8); g.stroke(); }
  const leafTex = new T.CanvasTexture(lc); const LN = 260; const leafG = new T.BufferGeometry(); const lp = new Float32Array(LN*3); const lph = []; for(let i=0;i<LN;i++){ lp[i*3]=(rand()-.5)*140; lp[i*3+1]=rand()*55; lp[i*3+2]=(rand()-.5)*140; lph.push(rand()*6); } leafG.setAttribute('position', new T.BufferAttribute(lp,3));
  const leaves = new T.Points(leafG, new T.PointsMaterial({map:leafTex, size:1.1, transparent:true, opacity:.95, depthWrite:false, alphaTest:.3})); scene.add(leaves);
  // 云
  const cloudMat = new T.MeshStandardMaterial({color:0xffffff, roughness:1, flatShading:true}); const clouds = [];
  for(let i=0;i<16;i++){ const g = new T.Group(); const n = 3+((rand()*4)|0); for(let k=0;k<n;k++){ const s = new T.Mesh(new T.IcosahedronGeometry(4+rand()*4, 1), cloudMat); s.position.set(k*5.5-n*2.7, rand()*2.5, rand()*3); g.add(s); }
    g.position.set(-200+rand()*400, 70+rand()*30, -170+rand()*300); g.userData.v = .004+rand()*.006; scene.add(g); clouds.push(g); }
  // 彩虹
  const rainbow = new T.Group(); ['#e94e3c','#f08a3c','#f6c445','#58b368','#3fa7e0','#4b5fd6','#8a5cd0'].forEach((c,i)=>{ const m = new T.Mesh(new T.TorusGeometry(120-i*3.2, 1.6, 6, 80, Math.PI), new T.MeshBasicMaterial({color:c, transparent:true, opacity:0, fog:false, depthWrite:false})); rainbow.add(m); });
  rainbow.position.set(-60, -10, -160); rainbow.rotation.y = .55; scene.add(rainbow);
  // 鸟
  const birds = []; for(let i=0;i<5;i++){ const g = new T.Group(); [-1,1].forEach(s=>{ const w = new T.Mesh(new T.PlaneGeometry(1.4,.4), new T.MeshBasicMaterial({color:0x4a3426, side:T.DoubleSide})); w.position.x = s*.7; g.add(w); g.userData['w'+s] = w; }); g.userData.r = 40+rand()*40; g.userData.ph = rand()*6; g.userData.h = 55+rand()*15; scene.add(g); birds.push(g); }

  /* ---------- 心情 / 天气 ---------- */
  const MOODS = {
    day:    { ex:1, top:0x7cc3ef, bot:0xf8ead0, sun:0xfff0d8, si:1.0, hi:.55, rain:0, rb:0, dark:0, glow:0, stars:0, leaves:.95 },
    happy:  { ex:1.03, top:0x6fbdf0, bot:0xfbefd2, sun:0xfff2d4, si:1.1, hi:.6,  rain:0, rb:0, dark:0, glow:0, stars:0, leaves:.95 },
    sad:    { ex:0.72, top:0x5f6b7d, bot:0xaab3bd, sun:0xb8c3d0, si:.42, hi:.5,  rain:1, rb:0, dark:1, glow:.3, stars:0, leaves:.3 },
    dusk:   { ex:0.82, top:0x3a3f6e, bot:0xf2a46e, sun:0xffa060, si:.55, hi:.45, rain:0, rb:0, dark:.4, glow:1, stars:.35, leaves:.5 },
    sunset: { ex:1, top:0xf28f80, bot:0xffdca0, sun:0xffb878, si:.95, hi:.55,  rain:0, rb:1, dark:0, glow:.6, stars:0, leaves:.95 },
    night:  { ex:0.55, top:0x141c3d, bot:0x5d4f86, sun:0x8090c8, si:.35, hi:.35, rain:0, rb:0, dark:.2, glow:1, stars:1, leaves:.4 }
  };
  const cur = { ex:1, top:new T.Color(0x7cc3ef), bot:new T.Color(0xf8ead0), sun:new T.Color(0xfff0d8), si:1.0, hi:.55, rain:0, rb:0, dark:0, glow:0, stars:0, leaves:.95 };
  let want = MOODS.day, moodName = 'day';
  const _c = new T.Color();
  API.mood = (name, now) => { want = MOODS[name] || MOODS.day; moodName = name; if(now){ ['top','bot','sun'].forEach(p=>cur[p].set(want[p])); ['ex','si','hi','rain','rb','dark','glow','stars','leaves'].forEach(p=>cur[p]=want[p]); } };

  /* ---------- 镜头 ---------- */
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  const VIEWS = {
    overview:{ t:V(0,16,0),  d:135, yaw:-.62, pitch:.4 },
    valley:  { t:V(4,14,4),  d:86, yaw:-.8, pitch:.3 },
    summit:  { t:V(SUM.x+3, sumY+3, SUM.z+3), d:27, yaw:.7, pitch:.26 },
    foot:    { t:V(BEAR.x-4, 6, BEAR.z-3), d:34, yaw:-1.25, pitch:.22 },
    stream:  { t:V(2,16,4), d:78, yaw:-.95, pitch:.5 },
    sky:     { t:V(-4,46,-6), d:120, yaw:-.62, pitch:.06 },
    dusk:    { t:V(2,30,-4), d:92, yaw:-.72, pitch:.12 },
    both:    { t:V(4,20,2), d:80, yaw:-.72, pitch:.26 }
  };
  const cam = { t:VIEWS.overview.t.clone(), d:200, yaw:-.9, pitch:.6, side:0 };
  let wv = { ...VIEWS.overview, t:VIEWS.overview.t.clone(), side:0 };
  let uy = 0, up = 0, ud = 1; // 用户拖动偏移
  let follow = null; const lastLook = new T.Vector3();
  API.view = (name, side) => { const v = VIEWS[name]||VIEWS.overview; wv = { ...v, t:v.t.clone(), side: side ?? wv.side }; uy = 0; up = 0; ud = 1; };
  function orbitFrom(look){ const off = camera.position.clone().sub(look); cam.t.copy(look); cam.d = off.length(); cam.pitch = Math.asin(clamp(off.y/cam.d,-1,1)); cam.yaw = Math.atan2(off.x, off.z); cam.side = 0;
    // 让 yaw 接近目标，避免绕大圈
    while(cam.yaw - wv.yaw > Math.PI) cam.yaw -= Math.PI*2; while(cam.yaw - wv.yaw < -Math.PI) cam.yaw += Math.PI*2; }
  // 拖动环顾
  const cv = renderer.domElement; let drag = null;
  cv.addEventListener('pointerdown', e=>{ drag = {x:e.clientX, y:e.clientY, moved:0}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e=>{ if(drag){ const dx = e.clientX-drag.x, dy = e.clientY-drag.y; drag.moved += Math.abs(dx)+Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; uy -= dx*.005; up = clamp(up + dy*.004, -.25, .9); } else hover(e); });
  cv.addEventListener('pointerup', e=>{ if(drag && drag.moved < 6) pick(e); drag = null; });
  cv.addEventListener('wheel', e=>{ ud = clamp(ud * (e.deltaY>0 ? 1.08 : .93), .45, 1.8); }, {passive:true});
  addEventListener('resize', ()=>{ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); });

  /* ---------- 点选 ---------- */
  const ray = new T.Raycaster(), mv = new T.Vector2();
  const HOT = [ {name:'squirrel', obj:squirrel, tip:'松鼠：住在山顶。'}, {name:'squirrelHouse', obj:sq, tip:'松鼠家在山顶上。'}, {name:'bear', obj:bear, tip:'小熊：住在山脚。'}, {name:'bearHouse', obj:bh, tip:'小熊家在山脚，小溪正好从门口流过。'}, {name:'tree', obj:bigTree, tip:'小熊家门口的大树。'}, {name:'stream', obj:null, tip:'山上的小溪往下流。'} ];
  const tipEl = document.getElementById('tip');
  function hit(e){ mv.set(e.clientX/innerWidth*2-1, -e.clientY/innerHeight*2+1); ray.setFromCamera(mv, camera);
    for(const h of HOT){ if(h.obj && ray.intersectObject(h.obj, true).length) return h; }
    const ti = ray.intersectObject(terrain); if(ti.length){ const p = ti[0].point; if(streamDist(p.x,p.z)[0] < 3) return HOT[5]; } return null; }
  function hover(e){ const h = hit(e); cv.style.cursor = h ? 'pointer' : 'grab'; if(tipEl){ if(h){ tipEl.textContent = h.tip; tipEl.style.left = e.clientX+'px'; tipEl.style.top = e.clientY+'px'; tipEl.classList.add('on'); } else tipEl.classList.remove('on'); } }
  function pick(e){ const h = hit(e); if(!h) return; if(h.name==='bear'||h.name==='bearHouse') jump(bear); if(h.name==='squirrel'||h.name==='squirrelHouse') jump(squirrel); API.onPick && API.onPick(h.name); }
  function jump(o){ const y0 = o.position.y; anim(600, k=>{ o.position.y = y0 + Math.sin(k*Math.PI)*1.4; }); }

  /* ---------- 纸船旅行 ---------- */
  const travelers = new Set();
  let uDoor = 0; { let m = 1e9; const dp = sCurve2.points[DOOR_I]; for(let i=0;i<=400;i++){ const p = sSamp[i]; const d = (p.x-dp.x)**2+(p.z-dp.z)**2; if(d<m){ m=d; uDoor = i/400; } } }
  function streamAt(u){ const f = clamp(u,0,1)*400, i = Math.floor(f), k = f-i; const a = sSamp[Math.min(i,400)], b = sSamp[Math.min(i+1,400)]; const y = lerp(waterY[Math.min(i,400)], waterY[Math.min(i+1,400)], k); return new T.Vector3(lerp(a.x,b.x,k), y, lerp(a.z,b.z,k)); }
  API.sendBoat = function(o={}){
    const boat = mkBoat(0xfbf6ea, 1.15); scene.add(boat); travelers.add(boat);
    if(o.gift==='pinecone'){ const pc = mkPinecone(); pc.position.set(0,.55,0); boat.add(pc); }
    if(o.note){ const n = label(o.note, {size:44, h:.75, bg:'#fffdf5', stroke:'#c9a77a'}); n.position.set(0, 2.6, 0); boat.add(n); boat.userData.note = n; }
    const u0 = 0, u1 = o.to ?? uDoor, ms = o.ms || 11000; const doFollow = o.follow !== false;
    if(doFollow) follow = { obj:boat, kind:'boat' };
    return anim(ms, k=>{ const u = lerp(u0, u1, ease(k)); const p = streamAt(u), q = streamAt(Math.min(1,u+.01)); boat.position.set(p.x, p.y+.05+Math.sin(performance.now()*.004)*.06, p.z); boat.rotation.y = Math.atan2(q.x-p.x, q.z-p.z) + Math.PI/2; boat.rotation.z = Math.sin(performance.now()*.003)*.08; })
      .then(()=>{ if(follow && follow.obj===boat){ orbitFrom(lastLook); follow = null; } return boat; });
  };
  /* ---------- 风筝飞行 ---------- */
  const strings = [];
  API.flyKite = function(o={}){
    const k = mkKite(o.cols||KCOLS[1], 1.3); scene.add(k); travelers.add(k);
    if(o.gift==='strawberry'){ const s = mkStrawberry(); s.position.set(0,-.4,.25); s.scale.setScalar(1.3); k.add(s); }
    if(o.wing){ const n = label(o.wing, {size:44, h:.9, bg:'#fffdf5', stroke:'#c9a77a'}); n.position.set(0, 2.6, 0); k.add(n); }
    const hand = new T.Vector3(); const start = bear.position.clone().add(V(0,3,0));
    const end = squirrel.position.clone().add(V(-.4, 3.4, 1.4));
    const path = new T.CatmullRomCurve3([start.clone().add(V(0,1,0)), V(BEAR.x-10, 24, BEAR.z-14), V(8, 48, -4), V(-12, 62, -20), V(end.x+6, end.y+10, end.z+4), end]);
    const line = new T.Line(new T.BufferGeometry().setFromPoints([start, start]), new T.LineBasicMaterial({color:0xffffff, transparent:true, opacity:.85})); scene.add(line); strings.push(line); travelers.add(line);
    if(o.follow !== false) follow = { obj:k, kind:'kite' };
    return anim(o.ms || 10000, t=>{ const p = path.getPointAt(ease(t)); k.position.copy(p); k.lookAt(camera.position); k.rotateZ(Math.sin(performance.now()*.002)*.12);
      const holder = t<.9 ? bear.position.clone().add(V(.5,2.4,.6)) : squirrel.position.clone().add(V(0,1.8,.6)); line.geometry.setFromPoints([holder, k.position.clone().add(V(0,-1.2,0))]); })
      .then(()=>{ if(follow && follow.obj===k){ orbitFrom(lastLook); follow = null; } return k; });
  };
  /* ---------- 树上的风筝 / 屋顶的纸船 ---------- */
  const treeKites = []; [[-1.5,8.2,2.6],[2.4,7.2,2.4],[-2.8,7,-.2],[.4,10.6,2],[2.8,9,-.6],[-1,9.8,-2.4],[1.6,6.2,-2.2]].forEach((p,i)=>{ const k = mkKite(KCOLS[i%5], .55, false); k.position.set(...p); k.rotation.set(-.2, i, .3*(i%2?1:-1)); k.visible = false; bigTree.add(k); treeKites.push(k); });
  const roofB = []; for(let i=0;i<7;i++){ const a = i/7*Math.PI*2 + .3; const b = mkBoat(0xfbf6ea, .85); const r = 2.3 - (i%2)*.7; b.position.set(Math.cos(a)*r, 4.7 + (i%2)*.8, Math.sin(a)*r); b.rotation.y = -a; b.rotation.z = .35; b.visible = false; sq.add(b); roofB.push(b); }
  API.hangKites = n => treeKites.forEach((k,i)=>{ const v = i<n; if(v && !k.visible){ k.visible = true; k.scale.setScalar(.01); anim(500, t=>k.scale.setScalar(.55*ease(t))); } else if(!v) k.visible = false; });
  API.roofBoats = n => roofB.forEach((b,i)=>{ const v = i<n; if(v && !b.visible){ b.visible = true; b.scale.setScalar(.01); anim(500, t=>b.scale.setScalar(.85*ease(t))); } else if(!v) b.visible = false; });
  API.chars = m => { charMood = m; };
  /* ---------- 漂 / 飘 ---------- */
  const words = [];
  API.word = (ch, kind) => { const s = label(ch, {size:90, h:4, bg:kind==='water'?'#e3f5ff':'#fff3dd', stroke:kind==='water'?'#3fa7e0':'#f08a3c', color:kind==='water'?'#1f6fa3':'#c25a14'}); scene.add(s); travelers.add(s);
    const w = {s, kind, t0:performance.now(), u:.08+rand()*.15, ph:rand()*6, base:V(lastLook.x-24+rand()*20, lastLook.y+6+rand()*12, lastLook.z-6+rand()*12)}; words.push(w); return s; };
  /* ---------- 心愿风筝 & 终章 ---------- */
  const wishes = [];
  API.wish = text => { const k = mkKite(KCOLS[(wishes.length+1)%5], 2.3); const n = label(text, {size:46, h:1.8, bg:'#fffdf5', stroke:'#e94e3c'}); n.position.set(0,-6.8,0); k.add(n); scene.add(k);
    const start = bear.position.clone().add(V(0,3,0)); const i = wishes.length; const end = V(-40 + (i%5)*20 + rand()*6, 44 + (i%3)*8 + rand()*4, -22 + ((i/5)|0)*10);
    const w = {k, end, ph:rand()*6, ready:false}; wishes.push(w); const path = new T.CatmullRomCurve3([start, V((start.x+end.x)/2+10, 26, (start.z+end.z)/2+8), end]);
    anim(4200, t=>{ k.position.copy(path.getPointAt(ease(t))); }).then(()=>w.ready = true); return k; };
  let fin = null;
  API.finale = on => { if(fin){ fin.forEach(o=>scene.remove(o)); fin = null; } if(!on) return; fin = [];
    for(let i=0;i<34;i++){ const k = mkKite(KCOLS[i%5], 1+rand()*.8); k.position.set(-90+rand()*180, 38+rand()*40, -80+rand()*120); k.userData.base = k.position.clone(); k.userData.fin = true; scene.add(k); fin.push(k); }
    for(let i=0;i<8;i++){ const b = mkBoat(0xfbf6ea, 1); b.userData.u = i/8; b.userData.finBoat = true; scene.add(b); fin.push(b); } };
  API.reset = () => { travelers.forEach(o=>scene.remove(o)); travelers.clear(); words.length = 0; strings.length = 0; follow = null; };
  API.clearWishes = () => { wishes.forEach(w=>scene.remove(w.k)); wishes.length = 0; };
  API.showWishes = on => wishes.forEach(w=>w.k.visible = !!on);
  API.cut = (name, side=0) => { API.view(name, side); const v = VIEWS[name]||VIEWS.overview; cam.t.copy(v.t); cam.d = v.d; cam.yaw = v.yaw; cam.pitch = v.pitch; cam.side = side; };

  /* ---------- 主循环 ---------- */
  let last = performance.now();
  const right = new T.Vector3(), upv = new T.Vector3(0,1,0);
  function loop(now){
    requestAnimationFrame(loop);
    const dt = clamp(now-last, 0, 50); last = Math.max(last, now); const k = 1-Math.pow(.002, dt/1000), km = 1-Math.pow(.15, dt/1000);
    // 心情插值
    cur.top.lerp(_c.set(want.top), km); cur.bot.lerp(_c.set(want.bot), km); cur.sun.lerp(_c.set(want.sun), km);
    ['ex','si','hi','rain','rb','dark','glow','stars','leaves'].forEach(p=>cur[p] = lerp(cur[p], want[p], km)); renderer.toneMappingExposure = cur.ex;
    skyU.top.value.copy(cur.top); skyU.bot.value.copy(cur.bot); scene.fog.color.copy(cur.bot).convertSRGBToLinear();
    sun.color.copy(cur.sun); sun.intensity = cur.si; hemi.intensity = cur.hi;
    rain.material.opacity = cur.rain*.75; rainbow.children.forEach(m=>m.material.opacity = cur.rb*.55); stars.material.opacity = cur.stars;
    cloudMat.color.setRGB(lerp(1,.55,cur.dark), lerp(1,.58,cur.dark), lerp(1,.63,cur.dark));
    bh.userData.win.emissiveIntensity = cur.glow*1.2; sq.userData.win.material.emissiveIntensity = cur.glow*1.2;
    leaves.material.opacity = cur.leaves;
    // 镜头
    if(follow){
      const o = follow.obj.position; let pos, look;
      if(follow.kind==='boat'){ const fwd = V(Math.sin(follow.obj.rotation.y - Math.PI/2), 0, Math.cos(follow.obj.rotation.y - Math.PI/2)); const perp = V(-fwd.z, 0, fwd.x); pos = o.clone().addScaledVector(fwd, -9).addScaledVector(perp, 10).add(V(0, 8, 0)); pos.y = Math.max(pos.y, baseH(pos.x,pos.z)+5); look = o.clone().addScaledVector(fwd, 4).add(V(0,1,0)); }
      else { pos = o.clone().add(V(14, -4, 18)); look = o.clone(); }
      right.subVectors(look, pos).cross(upv).normalize(); const so = right.multiplyScalar(-wv.side*9); pos.add(so); look.add(so);
      camera.position.lerp(pos, 1-Math.pow(.02, dt/1000)); lastLook.lerp(look, 1-Math.pow(.01, dt/1000)); camera.lookAt(lastLook);
    } else {
      cam.t.lerp(wv.t, k); cam.d = lerp(cam.d, wv.d*ud, k); cam.pitch = lerp(cam.pitch, clamp(wv.pitch+up, .02, 1.35), k); cam.side = lerp(cam.side, wv.side, k);
      cam.yaw = lerp(cam.yaw, wv.yaw+uy, k);
      const yaw = cam.yaw + Math.sin(now*.00009)*.03, ph = cam.pitch;
      const pos = V(cam.t.x + Math.sin(yaw)*Math.cos(ph)*cam.d, cam.t.y + Math.sin(ph)*cam.d, cam.t.z + Math.cos(yaw)*Math.cos(ph)*cam.d);
      right.subVectors(cam.t, pos).cross(upv).normalize(); const off = right.multiplyScalar(-cam.side*cam.d*.36);
      camera.position.copy(pos).add(off); lastLook.copy(cam.t).add(off); camera.lookAt(lastLook);
    }
    sq.userData.lbl.visible = camera.position.distanceTo(sq.position) > 48; bh.userData.lbl.visible = camera.position.distanceTo(bh.position) > 48;
    sky.position.copy(camera.position); skyU.camPos.value.copy(camera.position); stars.position.copy(camera.position);
    sun.position.copy(cam.t).add(V(-90,140,90)); sun.target.position.copy(cam.t);
    // 动画
    for(let i=anims.length-1;i>=0;i--){ const a = anims[i]; const t = clamp((now-a.t0)/a.ms, 0, 1); a.fn(t); if(t>=1){ anims.splice(i,1); a.res(); } }
    // 雨、落叶
    const ct = lastLook; const rpA = rain.geometry.attributes.position; if(cur.rain > .02){ for(let i=0;i<RN;i++){ let y = rpA.array[i*3+1] - dt*.06; if(y<0) y += 80; rpA.array[i*3+1] = y; } rpA.needsUpdate = true; }
    rain.position.set(ct.x, Math.max(0, ct.y-30), ct.z);
    const lpA = leaves.geometry.attributes.position; for(let i=0;i<LN;i++){ let y = lpA.array[i*3+1] - dt*.004; if(y<0) y += 55; lpA.array[i*3+1] = y; lpA.array[i*3] += Math.sin(now*.001+lph[i])*.02; } lpA.needsUpdate = true;
    leaves.position.set(ct.x, Math.max(0, ct.y-22), ct.z);
    clouds.forEach(c=>{ c.position.x += c.userData.v*dt; if(c.position.x>220) c.position.x = -220; });
    trees.forEach(t=>t.rotation.z = Math.sin(now*.0012+t.userData.sway)*.025);
    birds.forEach((b,i)=>{ const a = now*.00018 + b.userData.ph; b.position.set(Math.cos(a)*b.userData.r, b.userData.h + Math.sin(now*.001+i)*2, Math.sin(a)*b.userData.r - 10); b.rotation.y = -a; const f = Math.sin(now*.012+i)*.6; b.userData['w-1'].rotation.y = f; b.userData['w1'].rotation.y = -f; b.visible = cur.rain < .3 && cur.stars < .5; });
    wTex.offset.x -= dt*.00045;
    // 角色
    const bob = Math.sin(now*.004);
    [bear, squirrel].forEach((c,i)=>{ const h = c.userData.head; let tilt = 0, bb = .04;
      if(charMood==='sad'||charMood==='cry0'){ tilt = .35; bb = .01; } if(charMood==='happy'){ bb = .12; }
      h.rotation.x = lerp(h.rotation.x, tilt, .05); c.children[0].position.y = (i?1.05:1.45) + bob*bb;
      if(c.userData.tail) c.userData.tail.rotation.x = Math.sin(now*.003)*.12; });
    if(charMood==='cry' && Math.random()<dt*.012) spawnTear(squirrel);
    for(let i=tears.length-1;i>=0;i--){ const t = tears[i]; t.life -= dt/1000; t.m.position.y -= dt*.0035; t.m.position.add(t.m.userData.v); if(t.life<=0){ scene.remove(t.m); tears.splice(i,1); } }
    // 风筝尾巴
    kites.forEach(kk=>updateTail(kk, now));
    // 漂 / 飘 的字
    words.forEach(w=>{ if(w.kind==='water'){ w.u = Math.min(.97, w.u + dt*.000025); const p = streamAt(w.u); w.s.position.set(p.x, p.y+2.2+Math.sin(now*.003+w.ph)*.25, p.z); }
      else { const t = (now-w.t0)*.001; w.s.position.set(w.base.x + Math.sin(t*.4+w.ph)*8 + (t%30)*.5, w.base.y + Math.sin(t*1.3+w.ph)*2.5, w.base.z + Math.cos(t*.3+w.ph)*6); } });
    wishes.forEach(w=>{ if(w.ready){ w.k.position.set(w.end.x + Math.sin(now*.0007+w.ph)*1.5, w.end.y + Math.sin(now*.0011+w.ph)*1.2, w.end.z); } w.k.lookAt(camera.position); w.k.rotateZ(Math.sin(now*.0015+w.ph)*.12); });
    if(fin) fin.forEach(o=>{ if(o.userData.fin){ const b = o.userData.base; o.position.set(b.x + Math.sin(now*.0006+b.z)*2, b.y + Math.sin(now*.001+b.x)*1.5, b.z); o.lookAt(camera.position); o.rotateZ(Math.sin(now*.0013+b.x)*.15); }
      else if(o.userData.finBoat){ o.userData.u = (o.userData.u + dt*.00002) % 1; const p = streamAt(o.userData.u), q = streamAt(Math.min(1,o.userData.u+.01)); o.position.set(p.x, p.y+.05, p.z); o.rotation.y = Math.atan2(q.x-p.x, q.z-p.z) + Math.PI/2; } });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
  API._d = { camera, scene, bear, squirrel, bh, sq, cam };
  API.ready = true;
})();
