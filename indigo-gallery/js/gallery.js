/* =========================================================
   靛蓝美术馆 · 3D 展厅（写实白盒美术馆）
   一条纵深展廊，从入口（z=+6）走到尽头的策展墙（z=-118）
   ========================================================= */
window.AP = n => (window.ASSETS && window.ASSETS[n]) || ('assets/' + n);
(function(){
  const API = { ready:false, onPick:null, view(){}, reset(){} };
  window.Gallery = API;
  if(!window.THREE) return;
  const T = THREE;
  let renderer;
  try{ renderer = new T.WebGLRenderer({canvas:document.getElementById('gl'), antialias:true, powerPreference:'high-performance'}); }catch(e){ console.warn('WebGL unavailable'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.physicallyCorrectLights = false;
  const scene = new T.Scene();
  scene.background = new T.Color(0xcfcbc3);
  scene.fog = new T.Fog(0xcfcbc3, 24, 62);
  const camera = new T.PerspectiveCamera(46, innerWidth/innerHeight, .05, 300);
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp = (a,b,t)=>a+(b-a)*t;
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  const anims = []; const anim = (ms, fn) => new Promise(r=>anims.push({t0:performance.now(), ms, fn, r}));
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const SERIF = '"Songti SC","STSong","SimSun","Noto Serif SC","Source Han Serif SC",serif';

  /* ---------- 环境反射（类似摄影棚的柔光房间） ---------- */
  { const pm = new T.PMREMGenerator(renderer); const env = new T.Scene();
    const room = new T.Mesh(new T.BoxGeometry(20, 8, 40), new T.MeshBasicMaterial({color:0x7a7874, side:T.BackSide})); room.position.y = 4; env.add(room);
    const bright = new T.MeshBasicMaterial({color:new T.Color(6,5.8,5.4)});
    for(let i=0;i<5;i++){ const p = new T.Mesh(new T.PlaneGeometry(1.2, 30), bright); p.rotation.x = Math.PI/2; p.position.set(-6+i*3, 7.9, 0); env.add(p); }
    const side = new T.Mesh(new T.PlaneGeometry(30, 3), new T.MeshBasicMaterial({color:new T.Color(1.6,1.6,1.7)})); side.position.set(0,3,-19.9); env.add(side);
    scene.environment = pm.fromScene(env, .035).texture; pm.dispose(); }

  /* ---------- 纹理工具 ---------- */
  const loader = new T.TextureLoader();
  const texCache = {};
  function tex(name, cb){ if(texCache[name]){ cb && (texCache[name].image ? cb(texCache[name]) : texCache[name]._cbs.push(cb)); return texCache[name]; }
    const t = loader.load(AP(name), tt=>{ (tt._cbs||[]).forEach(f=>f(tt)); }); t._cbs = cb ? [cb] : []; t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; texCache[name] = t; return t; }
  function canvasTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; return t; }
  function noiseTex(size, base, amp, rep){ return canvasTex(size, size, (g,w,h)=>{ const d = g.createImageData(w,h); for(let i=0;i<w*h;i++){ const n = (Math.random()-.5)*amp; d.data[i*4] = base[0]+n; d.data[i*4+1] = base[1]+n; d.data[i*4+2] = base[2]+n; d.data[i*4+3] = 255; } g.putImageData(d,0,0);
    for(let k=0;k<60;k++){ g.fillStyle = `rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:255},${Math.random()<.5?0:255},.012)`; g.beginPath(); g.arc(Math.random()*w, Math.random()*h, 20+Math.random()*120, 0, 7); g.fill(); } }); }

  /* ---------- 建筑：白盒展廊 ---------- */
  const W = 14, HH = 6.4, Z0 = 8, Z1 = -122, L = Z0 - Z1, ZC = (Z0+Z1)/2;
  const wallMat = new T.MeshStandardMaterial({color:0xdcd5c9, roughness:.93, envMapIntensity:.35});
  const floorTex = noiseTex(512, [150,148,144], 26); floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping; floorTex.repeat.set(4, 36);
  const floor = new T.Mesh(new T.PlaneGeometry(W, L), new T.MeshStandardMaterial({map:floorTex, roughness:.28, metalness:0, envMapIntensity:1.0, color:0x77726b}));
  floor.rotation.x = -Math.PI/2; floor.position.set(0,0,ZC); floor.receiveShadow = true; scene.add(floor);
  // 地面分缝
  for(let z=Z0; z>Z1; z-=6){ const s = new T.Mesh(new T.PlaneGeometry(W, .012), new T.MeshBasicMaterial({color:0x8d8a85})); s.rotation.x = -Math.PI/2; s.position.set(0,.002,z); scene.add(s); }
  const ceil = new T.Mesh(new T.PlaneGeometry(W, L), new T.MeshStandardMaterial({color:0xd9d6d0, roughness:1})); ceil.rotation.x = Math.PI/2; ceil.position.set(0,HH,ZC); scene.add(ceil);
  const wl = new T.Mesh(new T.PlaneGeometry(L, HH), wallMat); wl.rotation.y = Math.PI/2; wl.position.set(-W/2, HH/2, ZC); wl.receiveShadow = true; scene.add(wl);
  const wr = new T.Mesh(new T.PlaneGeometry(L, HH), wallMat); wr.rotation.y = -Math.PI/2; wr.position.set(W/2, HH/2, ZC); wr.receiveShadow = true; scene.add(wr);
  const wend = new T.Mesh(new T.PlaneGeometry(W, HH), wallMat); wend.position.set(0, HH/2, Z1); scene.add(wend);
  // 踢脚线（阴影缝）
  [-1,1].forEach(s=>{ const k = new T.Mesh(new T.BoxGeometry(.04, .1, L), new T.MeshStandardMaterial({color:0x2b2a28, roughness:.6})); k.position.set(s*(W/2-.02), .05, ZC); scene.add(k); });
  // 天花灯槽
  const slotMat = new T.MeshBasicMaterial({color:0xfffaf0});
  [-3.2, 3.2].forEach(x=>{ const s = new T.Mesh(new T.PlaneGeometry(.22, L-4), slotMat); s.rotation.x = Math.PI/2; s.position.set(x, HH-.01, ZC); scene.add(s); });
  // 轨道射灯（装饰几何）
  const trackMat = new T.MeshStandardMaterial({color:0x1e1e1e, roughness:.4, metalness:.6});
  [-5.6, 5.6].forEach(x=>{ const tr = new T.Mesh(new T.BoxGeometry(.05,.05,L-4), trackMat); tr.position.set(x, HH-.04, ZC); scene.add(tr); });
  // 隔断门洞：每段展区之间的薄墙（让空间有“厅”的感觉）
  function portal(z){ [-1,1].forEach(s=>{ const p = new T.Mesh(new T.BoxGeometry(3.6, HH, .3), wallMat); p.position.set(s*(W/2-1.8), HH/2, z); p.castShadow = true; p.receiveShadow = true; scene.add(p); });
    const top = new T.Mesh(new T.BoxGeometry(W-7.2, 1.1, .3), wallMat); top.position.set(0, HH-.55, z); scene.add(top); }
  [-13, -28, -47, -64, -73, -94, -108].forEach(portal);

  /* ---------- 灯光 ---------- */
  const hemi = new T.HemisphereLight(0xfff8ee, 0x8a8174, .42); scene.add(hemi);
  scene.add(new T.AmbientLight(0xffffff, .06));
  const key = new T.DirectionalLight(0xfff3e2, .7); key.castShadow = true; key.shadow.mapSize.set(2048,2048);
  Object.assign(key.shadow.camera, {left:-14,right:14,top:14,bottom:-14,near:1,far:40}); key.shadow.bias = -.0004; key.shadow.radius = 4;
  scene.add(key); scene.add(key.target);
  // 墙面“光斑”：模拟射灯打在作品上的柔和光晕
  const poolTex = canvasTex(256, 256, (g,w,h)=>{ const r = g.createRadialGradient(w/2,h*.42,4,w/2,h*.5,w*.5); r.addColorStop(0,'rgba(255,246,228,1)'); r.addColorStop(.45,'rgba(255,240,215,.45)'); r.addColorStop(1,'rgba(255,240,215,0)'); g.fillStyle = r; g.fillRect(0,0,w,h); });
  function pool(w, h){ const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map:poolTex, transparent:true, opacity:.42, blending:T.AdditiveBlending, depthWrite:false})); m.renderOrder = 2; return m; }

  /* ---------- 画框 / 展签 ---------- */
  const clickables = [];
  const frameMat = new T.MeshStandardMaterial({color:0x1a1a1a, roughness:.45, metalness:.2});
  const oakMat = new T.MeshStandardMaterial({color:0x8a6a48, roughness:.6});
  const matBoard = new T.MeshStandardMaterial({color:0xf7f5ef, roughness:.95});
  function framed(img, w, h, o={}){
    const g = new T.Group(); const fw = o.frame ?? .045, pad = o.mat ?? .1, d = .05;
    const W2 = w + pad*2 + fw*2, H2 = h + pad*2 + fw*2; const fm = o.oak ? oakMat : frameMat;
    [[0, H2/2-fw/2, W2, fw],[0, -H2/2+fw/2, W2, fw],[-W2/2+fw/2, 0, fw, H2],[W2/2-fw/2, 0, fw, H2]].forEach(([x,y,bw,bh])=>{ const b = new T.Mesh(new T.BoxGeometry(bw,bh,d), fm); b.position.set(x,y,d/2); b.castShadow = true; g.add(b); });
    if(pad>0){ const m = new T.Mesh(new T.PlaneGeometry(W2-fw*2, H2-fw*2), matBoard); m.position.z = .012; g.add(m); }
    const t = typeof img==='string' ? tex(img) : img;
    const pic = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({map:t, roughness:.85, envMapIntensity:.4})); pic.position.z = .016; g.add(pic);
    const glass = new T.Mesh(new T.PlaneGeometry(W2-fw*2, H2-fw*2), new T.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.06, roughness:.02, metalness:0, envMapIntensity:1.4, depthWrite:false})); glass.position.z = d-.004; g.add(glass);
    const p = pool(W2*1.9, H2*1.7); p.position.set(0, .15, .004); g.add(p);
    g.userData = {pic, w, h, W2, H2, key:o.key};
    if(o.key){ pic.userData.key = o.key; clickables.push(pic); }
    return g;
  }
  function wallText(lines, o={}){
    const sz = o.size||64; const lh = sz*1.45; const pad = sz*.4;
    const t = canvasTex(o.w||1024, Math.ceil(lines.length*lh + pad*2), (g,w,h)=>{ g.clearRect(0,0,w,h); lines.forEach((l,i)=>{ const isSmall = typeof l==='object'; const txt = isSmall ? l.t : l; const s = isSmall ? (l.s||sz*.45) : sz;
      g.font = `${isSmall && !l.b ? 400 : 700} ${s}px ${SERIF}`; g.fillStyle = isSmall ? (l.c||'#6b6a66') : (o.color||'#1d2b4d'); g.textBaseline = 'middle'; g.textAlign = o.align||'left'; if(isSmall) g.letterSpacing = '4px';
      g.fillText(txt, o.align==='center' ? w/2 : pad, pad + lh*(i+.5)); }); });
    const m = new T.Mesh(new T.PlaneGeometry(o.wm||2.4, (o.wm||2.4)*t.image.height/t.image.width), new T.MeshBasicMaterial({map:t, transparent:true, depthWrite:false, toneMapped:false})); m.renderOrder = 3; return m;
  }
  // 挂到左墙（面向 +x）或右墙（面向 -x）
  function onLeft(obj, z, y){ obj.position.set(-W/2+.02, y, z); obj.rotation.y = Math.PI/2; scene.add(obj); return obj; }
  function onRight(obj, z, y){ obj.position.set(W/2-.02, y, z); obj.rotation.y = -Math.PI/2; scene.add(obj); return obj; }
  function plinth(w, h, d, x, z, mat){ const m = new T.Mesh(new T.BoxGeometry(w,h,d), mat || new T.MeshStandardMaterial({color:0xf4f2ed, roughness:.8})); m.position.set(x, h/2, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }

  /* ---------- 各展厅主题墙色 ---------- */
  function feature(side, z0, z1, color){ const m = new T.Mesh(new T.PlaneGeometry(z0-z1, HH-1.1), new T.MeshStandardMaterial({color, roughness:.92, envMapIntensity:.3})); m.position.set(side*(W/2-.01), (HH-1.1)/2, (z0+z1)/2); m.rotation.y = -side*Math.PI/2; m.receiveShadow = true; scene.add(m); }
  feature(-1, -13.2, -27.8, 0xcdbfa6);   // ROOM01 亚麻色
  feature(1, -28.2, -46.8, 0xe8e4dc);    // ROOM02 暖白
  feature(-1, -47.2, -63.8, 0x1d2b52);   // ROOM03 靛蓝
  feature(1, -64.2, -72.8, 0x2a2a2c);    // 影像厅 深灰
  feature(-1, -73.2, -93.8, 0xc9bcae);   // ROOM04 陶土灰
  feature(1, -73.2, -93.8, 0xe3ddd3);
  feature(-1, -94.2, -107.8, 0xd3cabb);  // ROOM05 素灰泥
  /* ---------- 0 序厅：悬挂的蓝印花布 ---------- */
  const cloths = [];
  function hanging(img, w, h, x, y, z, rot=0, o={}){
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = rot; scene.add(g);
    const t = typeof img!=='string' ? img : tex(img, tt=>{ const a = tt.image.width/tt.image.height; tt.repeat.set(1, (h/w)*a); }); if(typeof img==='string') t.wrapS = t.wrapT = T.RepeatWrapping;
    const geo = new T.PlaneGeometry(w, h, 18, 36); geo.translate(0, -h/2, 0);
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({map:t, side:T.DoubleSide, roughness:.92, envMapIntensity:.35})); m.castShadow = true; m.receiveShadow = true; g.add(m);
    const rod = new T.Mesh(new T.CylinderGeometry(.025,.025,w+.3,10), oakMat); rod.rotation.z = Math.PI/2; g.add(rod);
    if(o.wires !== false) [-1,1].forEach(s=>{ const wv = new T.Mesh(new T.CylinderGeometry(.003,.003, HH-y, 4), new T.MeshBasicMaterial({color:0x444444})); wv.position.set(s*w*.45, (HH-y)/2, 0); g.add(wv); });
    const base = geo.attributes.position.array.slice();
    const c = {g, m, geo, base, w, h, ph:Math.random()*6, amp:o.amp ?? 1}; cloths.push(c);
    if(o.key){ m.userData.key = o.key; clickables.push(m); }
    return c;
  }
  [['lanyin.jpg',-4.6,-3.5],['fish.jpg',-1.6,-5],['laran.jpg',1.6,-3.8],['zharan.jpg',4.6,-5.2],['fangjin.jpg',-3.1,-8.2],['jiaran.jpg',3.1,-8.6],['lanyin.jpg',0,-11.2]].forEach(([img,x,z],i)=>{
    hanging(img, 1.4, 3.1, x, 5.75, z, (i%2?.08:-.08)); });
  const title0 = wallText(['蓝染世界', {t:'BLUE  CALICO  ·  靛 蓝 美 术 馆', s:30}, {t:'“青，取之于蓝，而青于蓝。” —— 荀子《劝学》', s:30, c:'#8a8780'}], {w:1400, size:96, wm:3.6});
  title0.position.set(0, 2.2, -12.8); scene.add(title0);

  /* ---------- A 青出于蓝：蓝草与“打靛”五个玻璃罐 ---------- */
  const ZA = -20;
  onLeft(framed('songlan.jpg', 1.6, 1.2, {key:'songlan'}), ZA-4.2, 2.3);
  onLeft(framed('malan.jpg', 1.05, 1.37, {key:'malan'}), ZA-1.4, 2.3);
  onLeft(framed('liaolan.jpg', 1.05, 1.4, {key:'liaolan'}), ZA+1.2, 2.3);
  onLeft(wallText(['ROOM 01', '青出于蓝', {t:'菘蓝 · 马蓝 · 蓼蓝 —— 常见的蓝草', s:28}], {size:72, wm:2.1}), ZA+3.9, 2.5);
  const jarPl = plinth(.8, .95, 6.2, -4.4, ZA-1.5);
  const glassMat = new T.MeshPhysicalMaterial({color:0xffffff, roughness:.04, metalness:0, transparent:true, opacity:.22, envMapIntensity:1.6, clearcoat:1, side:T.DoubleSide, depthWrite:false});
  const jars = [];
  const JAR = [ {n:'蓝草', liq:0xdfe8d6, op:.25, leaves:true}, {n:'浸泡', liq:0x9ea445, op:.85}, {n:'打靛', liq:0x2c5a8c, op:.92, foam:true}, {n:'沉淀', liq:0xa7b5c4, op:.5, sed:true}, {n:'靛泥', liq:0x18234a, op:1, paste:true} ];
  JAR.forEach((j,i)=>{ const g = new T.Group(); g.position.set(-4.4, .95, ZA+1.1-i*1.3); scene.add(g);
    const gl = new T.Mesh(new T.CylinderGeometry(.2,.2,.5,40,1,true), glassMat); gl.position.y = .25; g.add(gl);
    const bottom = new T.Mesh(new T.CircleGeometry(.2, 40), glassMat); bottom.rotation.x = -Math.PI/2; bottom.position.y = .005; g.add(bottom);
    const lh = j.paste ? .26 : .38; const liq = new T.Mesh(new T.CylinderGeometry(.19,.19,lh,40), new T.MeshStandardMaterial({color:j.liq, roughness:j.paste?.6:.15, transparent:j.op<1, opacity:j.op, envMapIntensity:.8})); liq.position.y = lh/2+.01; g.add(liq);
    if(j.leaves) for(let k=0;k<14;k++){ const lf = new T.Mesh(new T.PlaneGeometry(.06,.16), new T.MeshStandardMaterial({color:0x4f7d38, side:T.DoubleSide, roughness:.7})); lf.position.set((Math.random()-.5)*.24, .05+Math.random()*.3, (Math.random()-.5)*.24); lf.rotation.set(Math.random()*3, Math.random()*3, Math.random()*3); g.add(lf); }
    if(j.foam){ const f = new T.Mesh(new T.CylinderGeometry(.19,.19,.05,40), new T.MeshStandardMaterial({color:0x6c7fc0, roughness:.9, emissive:0x1b2a6b, emissiveIntensity:.25})); f.position.y = lh+.03; g.add(f); for(let k=0;k<30;k++){ const b = new T.Mesh(new T.SphereGeometry(.012+Math.random()*.02, 8, 6), new T.MeshStandardMaterial({color:0x8a5bd0, roughness:.2, metalness:.3})); const a = Math.random()*6.28, r = Math.random()*.16; b.position.set(Math.cos(a)*r, lh+.06, Math.sin(a)*r); g.add(b); } }
    if(j.sed){ const s = new T.Mesh(new T.CylinderGeometry(.19,.19,.07,40), new T.MeshStandardMaterial({color:0x1d2c5c, roughness:.8})); s.position.y = .045; g.add(s); }
    const lbl = wallText([j.n], {size:80, w:512, align:'center', wm:.5}); lbl.position.set(.401, -.25, 0); lbl.rotation.y = Math.PI/2; g.add(lbl);
    const ring = pool(.9, .9); ring.rotation.x = -Math.PI/2; ring.position.y = .002; ring.material.opacity = 0; g.add(ring);
    g.userData = {ring, y0:.95}; gl.userData.key = 'jar'+i; liq.userData.key = 'jar'+i; clickables.push(gl, liq); jars.push(g); });
  API.jar = i=>{ jars.forEach((g,k)=>{ const on = k===i; const y1 = on ? 1.0 : .95; const y0 = g.position.y; anim(500, t=>{ g.position.y = lerp(y0, y1, ease(t)); g.userData.ring.material.opacity = lerp(g.userData.ring.material.opacity, on?.9:0, t); }); }); };

  /* ---------- B 四大传统印染技艺 ---------- */
  const ZB = -38;
  const TECH = [['zharan.jpg','zharan','扎染 · 绞缬'],['jiaran.jpg','jiaran','夹染 · 夹缬'],['laran.jpg','laran','蜡染 · 蜡缬'],['lanyin.jpg','lanyin','型糊染 · 灰缬（蓝印花布）']];
  const techPos = {};
  TECH.forEach(([img,k,n],i)=>{ const z = ZB-4.5+i*3; const ims = {zharan:[1.16,1.5],jiaran:[1.08,1.31],laran:[1.135,1.552],lanyin:[1.08,1.528]}[k];
    onRight(framed(img, ims[0]*1.15, ims[1]*1.15, {key:k}), z, 2.35); techPos[k] = z;
    const lb = wallText([n, {t:['捆扎 · 缝绞防染','雕版夹持防染','蜡液描绘防染','镂空花版 · 刮浆防染'][i], s:30}], {size:48, wm:1.5}); onRight(lb, z, .95); });
  onRight(wallText(['ROOM 02', '四种“防染”的智慧', {t:'中国古代四大传统印染技艺', s:28}], {size:72, wm:2.3}), ZB-7.8, 2.5);

  /* ---------- C 蓝印花布作品 ---------- */
  const ZC2 = -56; const worksPos = {};
  [['menlian.jpg','menlian',[1.0,1.61],ZC2+3.6,'多子多福门帘'],['doudou.jpg','doudou',[1.0,1.51],ZC2+.9,'长命百岁肚兜'],['fangjin.jpg','fangjin',[1.55,1.55],ZC2-2.2,'富贵长寿方巾']].forEach(([img,k,[w,h],z,n])=>{
    onLeft(framed(img, w, h, {key:k, mat:.14}), z, 2.4); worksPos[k] = z; const lb = wallText([n, {t:'蓝印花布 · 型糊染', s:30, c:'#b9c0d3'}], {size:44, wm:1.3, color:'#f1ede4'}); onLeft(lb, z, 1.05); });
  onLeft(wallText(['ROOM 03', '蓝白之美', {t:'图必有意，意必吉祥', s:30, c:'#b9c0d3'}], {size:72, wm:2.1, color:'#f1ede4'}), ZC2+6.6, 2.5);
  hanging('lanyin.jpg', 1.9, 3.6, 1.4, 5.6, ZC2-6, -.2, {key:'bigcloth', amp:.6});

  /* ---------- D 影像厅 ---------- */
  const ZD = -68.5;
  const scr = framed('craft-poster.jpg', 3.6, 2.03, {mat:0, frame:.06}); onRight(scr, ZD, 2.6);
  onRight(wallText(['一张蓝印花布的诞生', {t:'刻版 · 刮浆 · 浸染 · 除灰 · 漂洗 · 晾晒', s:30, c:'#a9a59c'}], {size:52, wm:2.6, color:'#efebe3'}), ZD, .9);

  /* ---------- E 家乡非遗：凤翔泥塑 + 转译装置 ---------- */
  const ZE = -80;
  [['clay-sheep.jpg','clay1',ZE+3.4],['clay-cat.jpg','clay2',ZE],['clay-tiger.jpg','clay3',ZE-3.4]].forEach(([img,k,z])=>onLeft(framed(img, 1.9, 1.26, {key:k, oak:true, mat:.12}), z, 2.4));
  onLeft(wallText(['ROOM 04', '家乡非遗 · 凤翔泥塑', {t:'造型夸张 · 纹样繁复 · 色彩浓烈', s:30}], {size:64, wm:2.4}), ZE+6.4, 2.5);
  // 转译装置：一块可变化的大画布
  const TRS = 1024; const trCanvas = document.createElement('canvas'); trCanvas.width = trCanvas.height = TRS; const trCtx = trCanvas.getContext('2d');
  trCtx.fillStyle = '#f4f2ec'; trCtx.fillRect(0,0,TRS,TRS);
  const trTex = new T.CanvasTexture(trCanvas); trTex.encoding = T.sRGBEncoding; trTex.anisotropy = maxAniso;
  const trFrame = framed(trTex, 2.5, 2.5, {mat:.12}); onRight(trFrame, ZE-1, 2.55);
  const zod = framed('zodiac.jpg', 3.2, 1.97, {key:'zodiac', mat:.1}); onRight(zod, ZE-6.6+.4, 2.5);
  onRight(wallText(['AI 助力：给泥塑“做减法”', {t:'抓轮廓 → 去细节 → 变平面 → 蓝白', s:28}], {size:46, wm:2.3}), ZE-1, .82);
  // 转译分层：0 原作 1 抓轮廓 2 去细节 3 变平面 4 蓝白（AI 结果）
  const stages = []; let trVal = 0;
  function cropSquare(img){ const c = document.createElement('canvas'); c.width = c.height = TRS; const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0,0,TRS,TRS);
    const s = Math.min(img.width, img.height), sc = TRS/s*.98; const w = img.width*sc, h = img.height*sc; g.drawImage(img, (TRS-w)/2, (TRS-h)/2, w, h); return c; }
  function buildStages(src, blue){
    const base = cropSquare(src); stages[0] = base;
    try{
      const g0 = base.getContext('2d'); const d = g0.getImageData(0,0,TRS,TRS).data; const N = TRS*TRS;
      const lum = new Float32Array(N); for(let i=0;i<N;i++) lum[i] = .3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
      const sat = new Float32Array(N); for(let i=0;i<N;i++){ const r=d[i*4],gg=d[i*4+1],b=d[i*4+2]; const mx=Math.max(r,gg,b), mn=Math.min(r,gg,b); sat[i] = mx-mn; }
      const blur = (a,rad)=>{ const o = new Float32Array(N), tmp = new Float32Array(N); for(let y=0;y<TRS;y++){ let s=0; for(let x=-rad;x<TRS;x++){ if(x+rad<TRS) s+=a[y*TRS+x+rad]; if(x-rad-1>=0) s-=a[y*TRS+x-rad-1]; if(x>=0) tmp[y*TRS+x] = s/(2*rad+1); } }
        for(let x=0;x<TRS;x++){ let s=0; for(let y=-rad;y<TRS;y++){ if(y+rad<TRS) s+=tmp[(y+rad)*TRS+x]; if(y-rad-1>=0) s-=tmp[(y-rad-1)*TRS+x]; if(y>=0) o[y*TRS+x] = s/(2*rad+1); } } return o; };
      const edgeOf = a=>{ const e = new Float32Array(N); for(let y=1;y<TRS-1;y++) for(let x=1;x<TRS-1;x++){ const i=y*TRS+x; const gx = -a[i-TRS-1]-2*a[i-1]-a[i+TRS-1]+a[i-TRS+1]+2*a[i+1]+a[i+TRS+1]; const gy = -a[i-TRS-1]-2*a[i-TRS]-a[i-TRS+1]+a[i+TRS-1]+2*a[i+TRS]+a[i+TRS+1]; e[i] = Math.hypot(gx,gy); } return e; };
      const mk = fn=>{ const c = document.createElement('canvas'); c.width = c.height = TRS; const g = c.getContext('2d'); const im = g.createImageData(TRS,TRS); for(let i=0;i<N;i++){ const [r,gg,b] = fn(i); im.data[i*4]=r; im.data[i*4+1]=gg; im.data[i*4+2]=b; im.data[i*4+3]=255; } g.putImageData(im,0,0); return c; };
      // 抓轮廓：主体剪影外轮廓 + 主要结构线
      const fg = new Float32Array(N);
      for(let y=0;y<TRS;y++){ const L = [0,0,0], R = [0,0,0]; for(let k=0;k<10;k++) for(let c=0;c<3;c++){ L[c] += d[(y*TRS+k)*4+c]/10; R[c] += d[(y*TRS+TRS-1-k)*4+c]/10; }
        for(let x=0;x<TRS;x++){ const i = y*TRS+x, t = x/(TRS-1); let dd = 0; for(let c=0;c<3;c++){ const bg = L[c]+(R[c]-L[c])*t; dd += (d[i*4+c]-bg)**2; } fg[i] = (Math.sqrt(dd) > 42 || sat[i] > 55) ? 1 : 0; } }
      const fgb = blur(fg, 6); const sil = new Float32Array(N); for(let i=0;i<N;i++) sil[i] = fgb[i] > .5 ? 1 : 0;
      const silE = edgeOf(sil), lumE = edgeOf(blur(lum, 2));
      stages[1] = mk(i=>{ const e = Math.min(1, silE[i]*1.2) + Math.min(1, lumE[i]/420)*.65; const v = 255 - Math.min(255, e*255); const o = d[i*4], a = .18; return [v*(1-a)+o*a, v*(1-a)+d[i*4+1]*a, v*(1-a)+d[i*4+2]*a]; });
      // 去细节：大块面概括
      const lb = blur(lum, 9), lbE = edgeOf(lb);
      stages[2] = mk(i=>{ if(!sil[i]) return [246,244,238]; const q = lb[i] > 170 ? 236 : lb[i] > 110 ? 168 : 92; const e = Math.min(1, lbE[i]/260 + silE[i]); const v = q*(1-e) + 30*e; return [v, v, v]; });
      // 变平面：蓝白两色、剪影 + 留白纹样
      const NAVY = [27,48,96];
      const fgb2 = blur(sil, 14); stages[3] = mk(i=>{ if(!sil[i]) return [244,242,236]; const inner = fgb2[i] > .62 && fgb2[i] < .72; const white = (lb[i] > 128 && lbE[i] < 70) || inner || lumE[i] > 520; return white ? [244,242,236] : NAVY; });
    }catch(e){ console.warn('canvas tainted, fallback', e); stages[1] = stages[2] = stages[3] = base; }
    stages[4] = cropSquare(blue);
    drawTr(trVal);
  }
  function drawTr(v){ if(!stages[4]) return; trVal = v; const i = Math.min(3, Math.floor(v)), f = v - i; trCtx.globalAlpha = 1; trCtx.drawImage(stages[i],0,0); if(f>0){ trCtx.globalAlpha = f; trCtx.drawImage(stages[i+1],0,0); trCtx.globalAlpha = 1; } trTex.needsUpdate = true; }
  { let a = null, b = null; const go = ()=>{ if(a && b) buildStages(a, b); };
    tex('clay-tiger.jpg', t=>{ a = t.image; go(); }); tex('clay-blue.jpg', t=>{ b = t.image; go(); }); }
  API.trans = v => drawTr(clamp(v,0,4));

  /* ---------- F 染坊工作室：刮浆防染模拟 ---------- */
  const ZF = -101;
  onLeft(framed('practice.jpg', 2.4, 1.35, {key:'practice', mat:.1}), ZF-2.5, 2.4);
  onLeft(wallText(['ROOM 05', '染坊 · 体验', {t:'刮浆 → 浸染 → 氧化 → 除灰 → 晾晒', s:28}], {size:64, wm:2.2}), ZF+3.6, 2.5);
  // 工作台
  const wood = new T.MeshStandardMaterial({map:canvasTex(512,512,(g,w,h)=>{ g.fillStyle = '#8b6a49'; g.fillRect(0,0,w,h); for(let i=0;i<180;i++){ g.strokeStyle = `rgba(${60+Math.random()*40},${40+Math.random()*20},20,${.08+Math.random()*.12})`; g.lineWidth = 1+Math.random()*3; g.beginPath(); const y = Math.random()*h; g.moveTo(0,y); g.bezierCurveTo(w*.3,y+Math.random()*20-10,w*.6,y+Math.random()*20-10,w,y+Math.random()*16-8); g.stroke(); } }), roughness:.7});
  const table = new T.Group(); table.position.set(-2.2, 0, ZF); scene.add(table);
  { const top = new T.Mesh(new T.BoxGeometry(2.6, .08, 1.7), wood); top.position.y = .9; top.castShadow = top.receiveShadow = true; table.add(top);
    [[-1.2,-.75],[1.2,-.75],[-1.2,.75],[1.2,.75]].forEach(([x,z])=>{ const l = new T.Mesh(new T.BoxGeometry(.08,.9,.08), wood); l.position.set(x,.45,z); l.castShadow = true; table.add(l); }); }
  // 染缸：粗陶大缸
  const vat = new T.Group(); vat.position.set(1.9, 0, ZF+.2); scene.add(vat);
  { const pts = []; for(let i=0;i<=16;i++){ const t = i/16; pts.push(new T.Vector2(.55 + Math.sin(t*Math.PI)*.32 - t*.05, t*1.05)); } pts.push(new T.Vector2(.82,1.05)); pts.push(new T.Vector2(.82,1.1)); pts.push(new T.Vector2(.74,1.1));
    const body = new T.Mesh(new T.LatheGeometry(pts, 64), new T.MeshStandardMaterial({color:0x2a1d15, roughness:.55, metalness:0, envMapIntensity:.12, side:T.DoubleSide})); body.castShadow = body.receiveShadow = true; vat.add(body);
    const liq = new T.Mesh(new T.CircleGeometry(.76, 64), new T.MeshStandardMaterial({color:0x08102a, roughness:.18, metalness:0, envMapIntensity:.08})); liq.rotation.x = -Math.PI/2; liq.position.y = .98; vat.add(liq);
    const flower = new T.Mesh(new T.CircleGeometry(.3, 32), new T.MeshStandardMaterial({color:0x3a3576, roughness:.8, transparent:true, opacity:.75, envMapIntensity:.1})); flower.rotation.x = -Math.PI/2; flower.position.set(.12,.985,-.1); vat.add(flower); vat.userData.liq = liq; }
  // 晾布架
  { const rack = new T.Group(); rack.position.set(0, 0, ZF-4.6); scene.add(rack);
    [-3,3].forEach(x=>{ const p = new T.Mesh(new T.CylinderGeometry(.04,.05,3.6,10), wood); p.position.set(x,1.8,0); p.castShadow = true; rack.add(p); });
    const bar = new T.Mesh(new T.CylinderGeometry(.035,.035,6.4,10), wood); bar.rotation.z = Math.PI/2; bar.position.y = 3.5; rack.add(bar); }
  hanging('fish.jpg', 1.3, 2.4, -1.8, 3.5, ZF-4.6, 0, {wires:false, amp:.5});
  hanging('laran.jpg', 1.3, 2.6, 1.8, 3.5, ZF-4.6, 0, {wires:false, amp:.5});
  // 模拟布：画布纹理
  const CS = 1024;
  const C = n=>{ const c = document.createElement('canvas'); c.width = c.height = CS; return c; };
  const cloth = C(), cg = cloth.getContext('2d');
  const stencil = C(), paste = C(), scrapeA = C(), scrapeB = C(), work = C();
  const board = C(), boardPaper = C();
  { const g = boardPaper.getContext('2d'); g.fillStyle = '#a8703a'; g.fillRect(0,0,CS,CS); const d = g.getImageData(0,0,CS,CS); for(let i=0;i<d.data.length;i+=4){ const n = (Math.random()-.5)*22; d.data[i]+=n; d.data[i+1]+=n*.8; d.data[i+2]+=n*.5; } g.putImageData(d,0,0);
    for(let k=0;k<40;k++){ g.fillStyle = `rgba(70,40,15,${Math.random()*.08})`; g.beginPath(); g.arc(Math.random()*CS, Math.random()*CS, 30+Math.random()*160, 0, 7); g.fill(); } }
  const clothTex = new T.CanvasTexture(cloth); clothTex.encoding = T.sRGBEncoding; clothTex.anisotropy = maxAniso;
  const weave = canvasTex(256,256,(g,w,h)=>{ g.fillStyle = '#808080'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=2){ g.fillStyle = `rgba(0,0,0,${.05+Math.random()*.05})`; g.fillRect(0,y,w,1); } for(let x=0;x<w;x+=2){ g.fillStyle = `rgba(255,255,255,${.04+Math.random()*.04})`; g.fillRect(x,0,1,h); } }); weave.encoding = T.LinearEncoding; weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(10,10);
  const simGeo = new T.PlaneGeometry(1.7, 1.25, 40, 30);
  const simMesh = new T.Mesh(simGeo, new T.MeshStandardMaterial({map:clothTex, bumpMap:weave, bumpScale:.004, roughness:.95, side:T.DoubleSide, envMapIntensity:.3}));
  simMesh.castShadow = true; simMesh.receiveShadow = true;
  const simG = new T.Group(); scene.add(simG); simG.add(simMesh);
  const SIM_HOME = V(-2.2, .945, ZF); const simBase = simGeo.attributes.position.array.slice();
  function homeSim(){ simG.scale.setScalar(1); simG.position.copy(SIM_HOME); simG.rotation.set(-Math.PI/2, 0, 0); setDrape(0); }
  function setDrape(k){ const p = simGeo.attributes.position; for(let i=0;i<p.count;i++){ const x = simBase[i*3], y = simBase[i*3+1]; p.setZ(i, k * (-.15*(1-Math.cos((y/1.25+.5)*Math.PI)) )); } p.needsUpdate = true; simGeo.computeVertexNormals(); }
  homeSim();
  const sim = { dye:0, ox:1, pastePhase:0, pattern:null, busy:false, board:true };
  // 靛蓝颜色：浸染次数越多越深；出缸时偏黄绿，在空气中氧化成蓝
  const DYE = ['#ede6d6', '#8fb0cc', '#3a5f92', '#16295a'];
  const GREEN = ['#ede6d6', '#a9b778', '#6a8a57', '#3b5c55'];
  function mix(a, b, t){ const pa = parseInt(a.slice(1),16), pb = parseInt(b.slice(1),16); const c = [16,8,0].map(s=>Math.round(lerp((pa>>s)&255, (pb>>s)&255, t))); return `rgb(${c})`; }
  function stencilFrom(img, invert){ const g = stencil.getContext('2d'); g.clearRect(0,0,CS,CS);
    const tmp = C(), tg = tmp.getContext('2d'); const s = Math.min(img.width, img.height); tg.drawImage(img, (img.width-s)/2, (img.height-s)/2, s, s, 0, 0, CS, CS);
    try{ const d = tg.getImageData(0,0,CS,CS); const o = g.createImageData(CS,CS); for(let i=0;i<CS*CS;i++){ const l = .3*d.data[i*4]+.59*d.data[i*4+1]+.11*d.data[i*4+2]; let on = l > 150; if(invert) on = !on; o.data[i*4]=255; o.data[i*4+1]=255; o.data[i*4+2]=255; o.data[i*4+3] = on ? 255 : 0; } g.putImageData(o,0,0); }
    catch(e){ procStencil(g); } }
  function procStencil(g){ g.clearRect(0,0,CS,CS); g.fillStyle = '#fff'; for(let y=60;y<CS;y+=120) for(let x=60;x<CS;x+=120){ g.beginPath(); g.arc(x,y,26,0,7); g.fill(); for(let k=0;k<4;k++){ g.beginPath(); g.ellipse(x+Math.cos(k*Math.PI/2)*40, y+Math.sin(k*Math.PI/2)*40, 14, 8, k*Math.PI/2, 0, 7); g.fill(); } } g.lineWidth = 18; g.strokeStyle = '#fff'; g.strokeRect(30,30,CS-60,CS-60); }
  function render(){
    const dyed = sim.dye>0; const col = dyed ? mix(GREEN[sim.dye], DYE[sim.dye], sim.ox) : DYE[0];
    cg.globalCompositeOperation = 'source-over'; cg.fillStyle = col; cg.fillRect(0,0,CS,CS);
    // 已刮上的浆 = 花版 ∩ 刮过的区域
    const pg = paste.getContext('2d'); pg.globalCompositeOperation = 'source-over'; pg.clearRect(0,0,CS,CS); pg.drawImage(stencil,0,0); pg.globalCompositeOperation = 'destination-in'; pg.drawImage(scrapeA,0,0);
    // 除灰后露出的白：浆 ∩ 除灰区域
    const wg = work.getContext('2d');
    if(sim.pastePhase>=3){ wg.globalCompositeOperation = 'source-over'; wg.clearRect(0,0,CS,CS); wg.drawImage(paste,0,0); wg.globalCompositeOperation = 'destination-in'; wg.drawImage(scrapeB,0,0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#f3efe4'; wg.fillRect(0,0,CS,CS); }
    // 浆层：去掉除灰部分
    if(sim.pastePhase>=3){ pg.globalCompositeOperation = 'destination-out'; pg.drawImage(scrapeB,0,0); }
    pg.globalCompositeOperation = 'source-in'; pg.fillStyle = dyed ? mix('#c2b088', '#7f8ba0', Math.min(1, sim.dye/3)) : '#bfa874'; pg.fillRect(0,0,CS,CS);
    cg.drawImage(paste,0,0);
    if(sim.pastePhase>=3) cg.drawImage(work,0,0);
    if(sim.board){ const bg = board.getContext('2d'); bg.globalCompositeOperation = 'source-over'; bg.drawImage(boardPaper,0,0); bg.globalCompositeOperation = 'destination-out'; bg.drawImage(stencil,0,0); cg.drawImage(board,0,0); }
    clothTex.needsUpdate = true;
  }
  function resetSim(){ [scrapeA, scrapeB].forEach(c=>c.getContext('2d').clearRect(0,0,CS,CS)); Object.assign(sim, {busy:false, dye:0, ox:1, pastePhase:0, board:true}); homeSim(); render(); }
  const PATTERNS = { fish:['fish.jpg', false], shou:['fangjin.jpg', false], clay:['clay-blue.jpg', true] };
  // 一次运布，三轮浸染。显示、颜色、布料位置共用同一时间轴。
  const OVER = V(vat.position.x, 2.18, vat.position.z);
  const UNDER = V(vat.position.x, .46, vat.position.z);
  const RACK = V(0, 3.5-1.25/2, ZF-4.55);
  const TRAVEL = 720, CYCLE = 1860, ROUNDS = DYE.length-1;
  const DIP_MS = TRAVEL*2 + CYCLE*ROUNDS;
  API.sim = {
    pattern(k){ const [img, inv] = PATTERNS[k]; sim.pattern = k; tex(img, t=>{ if(sim.pattern===k){ stencilFrom(t.image, inv); render(); } }); },
    reset: resetSim,
    phase(n){ sim.pastePhase = n; render(); },
    board(on){ sim.board = on; render(); },
    // 刮刀：在布上按 uv 涂抹（which：A=刮浆，B=除灰）
    stroke(which, u, v, pu, pv){ const g = (which==='A' ? scrapeA : scrapeB).getContext('2d'); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 150; g.beginPath(); g.moveTo(pu*CS, (1-pv)*CS); g.lineTo(u*CS, (1-v)*CS); g.stroke(); render(); },
    fill(which){ const g = (which==='A' ? scrapeA : scrapeB).getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0,0,CS,CS); render(); },
    coverage(which){ const g = (which==='A' ? scrapeA : scrapeB).getContext('2d'); const d = g.getImageData(0,0,CS,CS).data; let n = 0, s = 0; for(let i=3;i<d.length;i+=4*97){ s++; if(d[i]>0) n++; } return n/s; },
    sweep(which, t){
      const g = (which==='A' ? scrapeA : scrapeB).getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0,0,Math.ceil(CS*t),CS); render();
    },
    dipDuration:DIP_MS,
    dipFrame(ms){
      const elapsed = clamp(ms-TRAVEL, 0, CYCLE*ROUNDS);
      const round = Math.min(ROUNDS-1, Math.floor(elapsed/CYCLE));
      const t = elapsed-round*CYCLE;
      const returning = ms>=DIP_MS-TRAVEL;
      sim.busy = ms<DIP_MS;
      let action;
      if(ms<TRAVEL || returning){
        const k = ease(clamp((returning ? DIP_MS-ms : ms)/TRAVEL,0,1));
        simG.position.lerpVectors(SIM_HOME,OVER,k);
        simG.position.y += .36*Math.sin(k*Math.PI);
        simG.rotation.set(lerp(-Math.PI/2,0,k),0,0); simG.scale.setScalar(1);
        setDrape(k); action = returning ? '染成深蓝' : '移向染缸';
      }else{
        const depth = ease(clamp(Math.min(t/440, (1050-t)/460),0,1));
        simG.position.lerpVectors(OVER,UNDER,depth);
        // 布边向缸内收拢，提起后重新舒展。
        simG.scale.set(1-.36*depth,1-.24*depth,1);
        simG.rotation.set(0, .09*Math.sin(Math.PI*clamp((t-970)/890,0,1)), 0);
        setDrape(1);
        action = t<590 ? '浸入染液' : t<1050 ? '提布出缸' : '氧化变蓝';
      }
      const dye = round + (t>=430 ? 1 : 0);
      const ox = t<430 ? 1 : clamp((t-1020)/690,0,1);
      if(dye!==sim.dye || ox!==sim.ox){ sim.dye=dye; sim.ox=ox; render(); }
      if(!sim.busy) homeSim();
      // 每一格恰好对应一轮，首尾两格还包括运布时间。
      const start = round ? TRAVEL+round*CYCLE : 0;
      const end = round===ROUNDS-1 ? DIP_MS : TRAVEL+(round+1)*CYCLE;
      return {round:round+1, action, progress:(round+clamp((ms-start)/(end-start),0,1))/ROUNDS};
    },
    hangFrame(t){
      const k = ease(t); sim.busy=t<1;
      simG.position.lerpVectors(SIM_HOME,RACK,k);
      simG.position.y += .55*Math.sin(k*Math.PI);
      simG.rotation.set(lerp(-Math.PI/2,0,k),0,0);
      setDrape(.55*Math.sin(Math.PI*k));
    },
    state: sim
  };
  API.sim.pattern('fish');

  /* ---------- G 策展墙 ---------- */
  const ZG = Z1 + .02;
  const curWall = new T.Mesh(new T.PlaneGeometry(12, 5.2), new T.MeshStandardMaterial({color:0xf3f1ec, roughness:.95})); curWall.position.set(0, 2.9, ZG+.01); scene.add(curWall);
  const curTitle = wallText(['艺术节 · 非遗展区', {t:'由你来策展：方向 · 疏密 · 节奏', s:30}], {size:56, wm:3, align:'center', w:1200}); curTitle.position.set(0, 5.75, ZG+.03); scene.add(curTitle);
  const curSpots = []; for(let i=0;i<5;i++){ const s = new T.SpotLight(0xfff1dc, 0, 9, .42, .65, 1.2); s.position.set(-4.8+i*2.4, HH-.2, ZG+3.2); s.target.position.set(-4.8+i*2.4, 2.6, ZG); scene.add(s); scene.add(s.target); curSpots.push(s); }
  const pieces = []; let selected = null;
  const CUR_WORKS = { lanyin:['lanyin.jpg',.9,1.27], fish:['fish.jpg',1.1,1.1], menlian:['menlian.jpg',.75,1.2], doudou:['doudou.jpg',.8,1.21], fangjin:['fangjin.jpg',1.1,1.1], zharan:['zharan.jpg',.9,1.16], practice:['practice.jpg',1.6,.9], clay:['clay-blue.jpg',.8,1.2], zodiac:['zodiac.jpg',1.6,.99] };
  const selRing = new T.Mesh(new T.PlaneGeometry(1,1), new T.MeshBasicMaterial({color:0xc8a060, transparent:true, opacity:.55, depthWrite:false})); selRing.visible = false; scene.add(selRing);
  function selectPiece(p){ selected = p; selRing.visible = !!p; }
  API.curate = {
    add(k, x, y, deg){ const [img,w,h] = CUR_WORKS[k]; const f = framed(img, w, h, {mat:.06, frame:.03}); f.position.set(x ?? (Math.random()-.5)*6, y ?? 2.6+(Math.random()-.5)*1.2, ZG+.03 + pieces.length*.002); if(deg) f.rotation.z = -deg*Math.PI/180; f.children.forEach(c=>{ if(c.geometry && c.geometry.type==='PlaneGeometry') c.userData.piece = f; }); f.traverse(c=>c.userData.piece = f); scene.add(f); pieces.push(f); f.userData.k = k; f.userData.rot = deg||0; selectPiece(f);
      f.scale.setScalar(.01); anim(500, t=>f.scale.setScalar(ease(t))); return pieces.length; },
    rotate(deg){ if(!selected) return; selected.userData.rot = deg; const r0 = selected.rotation.z, r1 = -deg*Math.PI/180; const s = selected; anim(400, t=>s.rotation.z = lerp(r0, r1, ease(t))); },
    remove(){ if(!selected) return; scene.remove(selected); pieces.splice(pieces.indexOf(selected),1); selectPiece(null); },
    clear(){ pieces.forEach(p=>scene.remove(p)); pieces.length = 0; selectPiece(null); },
    open(on){ API.curate._opened = on; curSpots.forEach((s,i)=>anim(900+i*120, t=>s.intensity = lerp(s.intensity, on?1.6:0, t))); hemiDim = on ? .55 : 1; },
    count(){ return pieces.length; }
  };
  let hemiDim = 1;

  /* ---------- 装饰：门帘 / 纹样饰带 / 木格栅吊顶 / 地毯 / 青花瓷 / 绿植 / 长凳 ---------- */
  const INDIGO = '#1c2d58', CLOTHW = '#f1ece0';
  function crest(g, x, y, r, col){ g.fillStyle = col; for(let k=0;k<8;k++){ const a = k*Math.PI/4; g.beginPath(); g.ellipse(x+Math.cos(a)*r*.55, y+Math.sin(a)*r*.55, r*.36, r*.16, a, 0, 7); g.fill(); }
    g.beginPath(); g.arc(x, y, r*.2, 0, 7); g.fill(); g.lineWidth = r*.06; g.strokeStyle = col; g.beginPath(); g.arc(x, y, r*1.02, 0, 7); g.stroke();
    for(let k=0;k<24;k++){ const a = k*Math.PI/12; g.beginPath(); g.arc(x+Math.cos(a)*r*1.18, y+Math.sin(a)*r*1.18, r*.045, 0, 7); g.fill(); } }
  function clothBase(g, w, h){ g.fillStyle = INDIGO; g.fillRect(0,0,w,h); const d = g.getImageData(0,0,w,h); for(let i=0;i<d.data.length;i+=4){ const n = (Math.random()-.5)*14; d.data[i]+=n; d.data[i+1]+=n; d.data[i+2]+=n*1.3; } g.putImageData(d,0,0);
    for(let y=0;y<h;y+=3){ g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0,y,w,1); } }
  function norenTex(ch){ return canvasTex(512, 640, (g,w,h)=>{ clothBase(g,w,h); g.strokeStyle = CLOTHW; g.lineWidth = 6; g.strokeRect(22,22,w-44,h-44); g.lineWidth = 2; g.strokeRect(34,34,w-68,h-68);
    if(ch){ g.fillStyle = CLOTHW; g.font = `700 250px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, w/2, h*.52); }
    else crest(g, w/2, h*.5, 120, CLOTHW);
    for(let x=60;x<w-40;x+=36){ g.fillStyle = CLOTHW; g.beginPath(); g.arc(x, h-62, 5, 0, 7); g.fill(); g.beginPath(); g.arc(x, 62, 5, 0, 7); g.fill(); } }); }
  const crestTex = norenTex(null);
  [[-13,'蓝'],[-28,'技'],[-47,'美'],[-64,'影'],[-73,'承'],[-94,'染'],[-108,'展']].forEach(([z,ch])=>{
    [-2.25, 0, 2.25].forEach((x,i)=>{ hanging(i===1 ? norenTex(ch) : crestTex, 2.05, 1.25, x, 5.28, z+.2, 0, {wires:false, amp:.35}); }); });
  // 蓝印花布纹样饰带（沿两侧墙顶）
  const friezeTex = canvasTex(1024, 128, (g,w,h)=>{ clothBase(g,w,h); g.fillStyle = CLOTHW; g.fillRect(0,10,w,3); g.fillRect(0,h-13,w,3); g.fillRect(0,18,w,1); g.fillRect(0,h-19,w,1);
    for(let x=0;x<w;x+=128){ crest(g, x+64, h/2, 26, CLOTHW); for(let k=0;k<5;k++){ g.beginPath(); g.arc(x+8+k*6, h/2+Math.sin(k)*4, 3, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(x+110, h/2-12, 9, 4, .6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x+110, h/2+12, 9, 4, -.6, 0, 7); g.fill(); } });
  friezeTex.wrapS = T.RepeatWrapping; friezeTex.repeat.set(L/2.6, 1);
  [-1,1].forEach(sd=>{ const f = new T.Mesh(new T.PlaneGeometry(L, .34), new T.MeshStandardMaterial({map:friezeTex, roughness:.95})); f.position.set(sd*(W/2-.015), 5.75, ZC); f.rotation.y = -sd*Math.PI/2; scene.add(f);
    const rail = new T.Mesh(new T.BoxGeometry(.03,.02,L), new T.MeshStandardMaterial({color:0xa88a55, metalness:.8, roughness:.35})); rail.position.set(sd*(W/2-.02), 5.55, ZC); scene.add(rail); });
  // 木格栅吊顶
  { const n = Math.floor(L/.5); const bat = new T.InstancedMesh(new T.BoxGeometry(W, .09, .05), new T.MeshStandardMaterial({color:0x9b7550, roughness:.65}), n); const m4 = new T.Matrix4();
    for(let i=0;i<n;i++){ m4.makeTranslation(0, HH-.12, Z0-.25-i*.5); bat.setMatrixAt(i, m4); } scene.add(bat); }
  // 地毯（真实蓝印花布纹理）
  function rug(img, w, d, x, z, rep){ const t = loader.load(AP(img)); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]);
    const r = new T.Mesh(new T.BoxGeometry(w, .012, d), new T.MeshStandardMaterial({map:t, roughness:1, envMapIntensity:.2})); r.position.set(x, .006, z); r.receiveShadow = true; scene.add(r); return r; }
  rug('lanyin.jpg', 3.2, 9.5, 0, -6.6, [1,2]);
  rug('fish.jpg', 2.6, 4.2, 2.4, -38, [1,1.6]);
  rug('fangjin.jpg', 2.6, 2.6, 0, -86, [1,1]);
  // 长凳：橡木 + 黑钢
  const steel = new T.MeshStandardMaterial({color:0x151515, metalness:.7, roughness:.35});
  function bench(x, z, rot=0){ const g = new T.Group(); g.position.set(x,0,z); g.rotation.y = rot; scene.add(g);
    const top = new T.Mesh(new T.BoxGeometry(.55,.07,2.2), oakMat); top.position.y = .45; top.castShadow = top.receiveShadow = true; g.add(top);
    [-.85,.85].forEach(zz=>{ const fr = new T.Mesh(new T.BoxGeometry(.5,.42,.04), steel); fr.position.set(0,.21,zz); fr.castShadow = true; g.add(fr); }); }
  bench(2.4, -38); bench(0, -86); bench(-.6, -59.5);
  // 青花瓷瓶
  const porcelainTex = canvasTex(1024, 512, (g,w,h)=>{ g.fillStyle = '#f4f3ee'; g.fillRect(0,0,w,h); const B = '#22408c'; g.fillStyle = B; g.strokeStyle = B;
    [[.08,.035],[.2,.012],[.8,.012],[.9,.04]].forEach(([y,t])=>g.fillRect(0,h*y,w,h*t));
    g.lineWidth = 5; for(let x=0;x<w;x+=170){ g.beginPath(); g.moveTo(x, h*.5); g.bezierCurveTo(x+40,h*.3,x+130,h*.3,x+170,h*.5); g.stroke(); g.beginPath(); g.moveTo(x, h*.5); g.bezierCurveTo(x+40,h*.7,x+130,h*.7,x+170,h*.5); g.stroke(); crest(g, x+85, h*.5, 34, B); }
    for(let x=0;x<w;x+=32){ g.beginPath(); g.moveTo(x, h*.235); g.lineTo(x+16, h*.32); g.lineTo(x+32, h*.235); g.fill(); g.beginPath(); g.moveTo(x, h*.79); g.lineTo(x+16, h*.7); g.lineTo(x+32, h*.79); g.fill(); } });
  const porMat = new T.MeshPhysicalMaterial({map:porcelainTex, roughness:.12, clearcoat:1, clearcoatRoughness:.05, envMapIntensity:1.1});
  function vase(x, z, s=1){ plinth(.6, 1.0, .6, x, z); const pts = []; const prof = [[0,0],[.12,0],[.16,.06],[.2,.2],[.23,.36],[.2,.5],[.12,.62],[.07,.7],[.075,.8],[.1,.84],[.095,.86]];
    prof.forEach(([r,y])=>pts.push(new T.Vector2(r*s*1.25, y*s*1.25))); const v = new T.Mesh(new T.LatheGeometry(pts, 64), porMat); v.position.set(x, 1.0, z); v.castShadow = true; scene.add(v); }
  vase(-5.6, -1.2); vase(5.6, -1.2); vase(5.4, -30.2, .9); vase(-5.4, -75.5, .9);
  // 绿植：靛青釉陶盆 + 层叠叶片
  const potMat = new T.MeshPhysicalMaterial({color:0x1a2b5e, roughness:.25, clearcoat:.8, envMapIntensity:.9});
  const leafShape = new T.Shape(); leafShape.moveTo(0,0); leafShape.bezierCurveTo(.09,.12,.08,.32,0,.46); leafShape.bezierCurveTo(-.08,.32,-.09,.12,0,0);
  const leafGeo = new T.ShapeGeometry(leafShape, 6);
  const leafMats = [0x2f5a2c, 0x3d6b33, 0x27492a, 0x4a7a3a].map(c=>new T.MeshStandardMaterial({color:c, roughness:.55, side:T.DoubleSide}));
  function plant(x, z, hgt=2.2){ const g = new T.Group(); g.position.set(x,0,z); scene.add(g);
    const pts = [[.0,0],[.26,0],[.3,.05],[.34,.55],[.36,.6],[.33,.6],[.3,.12]].map(([r,y])=>new T.Vector2(r,y)); const pot = new T.Mesh(new T.LatheGeometry(pts, 48), potMat); pot.castShadow = true; g.add(pot);
    const soil = new T.Mesh(new T.CircleGeometry(.32, 32), new T.MeshStandardMaterial({color:0x2a211b, roughness:1})); soil.rotation.x = -Math.PI/2; soil.position.y = .55; g.add(soil);
    const trunkMat = new T.MeshStandardMaterial({color:0x5a4634, roughness:.9});
    for(let b=0;b<3;b++){ const tilt = (b-1)*.12; const th = hgt*(.75+Math.random()*.25); const tr = new T.Mesh(new T.CylinderGeometry(.018,.028,th,6), trunkMat); tr.position.set(Math.sin(tilt)*th/2, .55+th/2, (b-1)*.04); tr.rotation.z = -tilt; g.add(tr);
      for(let i=0;i<34;i++){ const t = .35 + Math.random()*.65; const lf = new T.Mesh(leafGeo, leafMats[(Math.random()*4)|0]); const yy = .55 + th*t; const a = Math.random()*Math.PI*2;
        lf.position.set(Math.sin(tilt)*th*t + Math.cos(a)*.04, yy, (b-1)*.04 + Math.sin(a)*.04); lf.rotation.set(0, a, 0); lf.rotateX(-(.5+Math.random()*.9)); lf.scale.setScalar(.6+Math.random()*.6); lf.castShadow = true; g.add(lf); } }
    return g; }
  [[-5.7,-11.6],[5.7,-11.6],[5.8,-45.6],[-5.8,-62.4],[5.8,-92.4],[-5.8,-106.4],[-5.9,-119.6],[5.9,-119.6]].forEach(([x,z])=>plant(x,z, 1.7+Math.random()*.6));
  // 策展厅两侧悬挂作品
  hanging('zharan.jpg', 1.0, 3.0, -6.1, 5.9, -117, .3, {amp:.5}); hanging('jiaran.jpg', 1.0, 3.0, 6.1, 5.9, -117, -.3, {amp:.5});

  /* ---------- 镜头（第一人称“漫步”） ---------- */
  const VIEWS = {
    cover:   {p:V(.6,1.6,8.8),    l:V(-4.2,3.2,-8)},
    hall:    {p:V(0,1.7,4),      l:V(0,2.2,-12)},
    plants:  {p:V(3.6,1.75,ZA-.6),  l:V(-7,1.9,ZA-3.4)},
    jars:    {p:V(2.45,2.0,ZA-3.48), l:V(-4.4,1.3,ZA-3.48)},
    tech:    {p:V(-4.6,1.75,ZB+.6),   l:V(7,2.0,ZB-2.3)},
    goals:   {p:V(0,1.7,ZB+12),  l:V(0,2.1,ZB-6)},
    works:   {p:V(4.4,1.75,ZC2+1.2), l:V(-7,2.0,ZC2-2.6)},
    video:   {p:V(-3.4,1.8,ZD),  l:V(7,2.3,ZD)},
    heritage:{p:V(0,1.7,-62),    l:V(0,2.1,-80)},
    clay:    {p:V(3.4,1.75,ZE+1.2),  l:V(-7,2.0,ZE-2.6)},
    trans:   {p:V(-1.8,1.95,ZE-.6),l:V(7,2.3,ZE-3.4)},
    zodiac:  {p:V(-1.4,1.95,ZE-5.4),l:V(7,2.35,ZE-8.4)},
    workshop:{p:V(.4,3.3,ZF+5.4), l:V(.6,.9,ZF-.8)},
    bench:   {p:V(-2.83,2.65,ZF+1.8), l:V(-2.83,.9,ZF)},
    vat:     {p:V(.87,2.52,ZF+4.55), l:V(.87,1.38,ZF+.2)},
    rack:    {p:V(-1.1,2.64,ZF-.65), l:V(-1.1,2.62,ZF-4.6)},
    curate:  {p:V(0,2.4,Z1+9),   l:V(0,2.7,Z1)},
    finale:  {p:V(0,1.7,-16),    l:V(0,2.3,-62)}
  };
  // 单件作品近看
  const closeOf = {};
  Object.entries(techPos).forEach(([k,z])=>closeOf[k] = {p:V(3.4,2.1,z-.88), l:V(7,2.2,z-.88)});
  Object.entries(worksPos).forEach(([k,z])=>closeOf[k] = {p:V(-3.4,2.2,z-.85), l:V(-7,2.3,z-.85)});
  closeOf.songlan = {p:V(-3.4,2.2,ZA-4.2), l:V(-7,2.3,ZA-4.2)}; closeOf.malan = {p:V(-3.6,2.2,ZA-1.4), l:V(-7,2.3,ZA-1.4)}; closeOf.liaolan = {p:V(-3.6,2.2,ZA+1.2), l:V(-7,2.3,ZA+1.2)};
  closeOf.clay1 = {p:V(-3.6,2.3,ZE+3.4), l:V(-7,2.35,ZE+3.4)}; closeOf.clay2 = {p:V(-3.6,2.3,ZE), l:V(-7,2.35,ZE)}; closeOf.clay3 = {p:V(-3.6,2.3,ZE-3.4), l:V(-7,2.35,ZE-3.4)};
  closeOf.zodiac = {p:V(3.0,2.4,ZE-6.2), l:V(7,2.45,ZE-6.2)};
  const cam = { p:VIEWS.cover.p.clone().add(V(0,.4,6)), l:VIEWS.cover.l.clone() };
  let want = VIEWS.cover, yaw = 0, pitch = 0, dolly = 0, side = 0, sideW = 0;
  API.view = (name, s=0) => { want = VIEWS[name] || closeOf[name] || VIEWS.cover; yaw = 0; pitch = 0; dolly = 0; sideW = s; };
  API.close = name => { if(closeOf[name]){ want = closeOf[name]; yaw = 0; pitch = 0; dolly = 0; } };
  API.hasClose = name => !!closeOf[name];
  API.snap = ()=>{ cam.p.copy(want.p); cam.l.copy(want.l); };

  /* ---------- 交互：拖动环顾 / 点选 / 刮刀 / 布展拖拽 ---------- */
  const cv = renderer.domElement; const ray = new T.Raycaster(), mv = new T.Vector2();
  let drag = null; API.tool = null; // 'A' 刮浆 | 'B' 除灰 | 'curate'
  function hitTest(e, list){ mv.set(e.clientX/innerWidth*2-1, -e.clientY/innerHeight*2+1); ray.setFromCamera(mv, camera); return ray.intersectObjects(list, true); }
  const tipEl = document.getElementById('tip');
  cv.addEventListener('pointerdown', e=>{
    if(API.tool==='A' || API.tool==='B'){ const h = hitTest(e, [simMesh])[0]; if(h){ API.onPaintStart?.(API.tool); drag = {kind:'paint', u:h.uv.x, v:h.uv.y}; API.sim.stroke(API.tool, h.uv.x, h.uv.y, h.uv.x, h.uv.y); cv.setPointerCapture(e.pointerId); return; } }
    if(API.tool==='curate'){ const h = hitTest(e, pieces)[0]; if(h){ let o = h.object; while(o && !pieces.includes(o)) o = o.parent; if(o){ selectPiece(o); const w = hitTest(e, [curWall])[0]; drag = {kind:'piece', o, off: w ? o.position.clone().sub(w.point) : V(0,0,0)}; cv.setPointerCapture(e.pointerId); return; } } else selectPiece(null); }
    drag = {kind:'look', x:e.clientX, y:e.clientY, moved:0}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e=>{
    if(!drag){ const h = hitTest(e, clickables)[0]; const k = h && h.object.userData.key; cv.style.cursor = API.tool==='A'||API.tool==='B' ? 'crosshair' : k ? 'zoom-in' : 'grab'; if(tipEl) tipEl.classList.remove('on'); return; }
    if(drag.kind==='paint'){ const h = hitTest(e, [simMesh])[0]; if(h){ API.sim.stroke(API.tool, h.uv.x, h.uv.y, drag.u, drag.v); drag.u = h.uv.x; drag.v = h.uv.y; } return; }
    if(drag.kind==='piece'){ const w = hitTest(e, [curWall])[0]; if(w){ const p = w.point.add(drag.off); drag.o.position.x = clamp(p.x, -5.4, 5.4); drag.o.position.y = clamp(p.y, .9, 4.8); } return; }
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y; drag.moved += Math.abs(dx)+Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; yaw = clamp(yaw - dx*.0032, -1.2, 1.2); pitch = clamp(pitch - dy*.0026, -.5, .45); });
  cv.addEventListener('pointerup', e=>{ const d = drag; drag = null; if(d && d.kind==='paint' && API.onPaint) API.onPaint(API.tool);
    if(d && d.kind==='look' && d.moved < 5){ const h = hitTest(e, clickables)[0]; if(h && h.object.userData.key && API.onPick) API.onPick(h.object.userData.key); } });
  cv.addEventListener('wheel', e=>{ dolly = clamp(dolly + (e.deltaY>0 ? -.6 : .6), -4, 4); }, {passive:true});
  addEventListener('resize', ()=>{ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); });

  /* ---------- 主循环 ---------- */
  let last = performance.now(); const tmp = new T.Vector3(), dir = new T.Vector3(), up = V(0,1,0), right = new T.Vector3();
  function loop(now){
    requestAnimationFrame(loop);
    const dt = clamp(now-last, 0, 50); last = Math.max(last, now); const closeWork = want===VIEWS.bench || want===VIEWS.vat || want===VIEWS.rack;
    const k = 1-Math.exp(-(closeWork ? 6 : 2.8)*dt/1000);
    for(let i=anims.length-1;i>=0;i--){ const a = anims[i]; const t = clamp((now-a.t0)/a.ms, 0, 1); a.fn(t); if(t>=1){ anims.splice(i,1); a.r(); } }
    side = lerp(side, sideW, k);
    const far = clamp((cam.p.distanceTo(want.p)-5)/10, 0, 1); tmp.copy(want.p); tmp.x *= 1-far; cam.p.lerp(tmp, k); cam.l.lerp(want.l, k);
    dir.subVectors(cam.l, cam.p); const dist = dir.length(); dir.normalize();
    right.crossVectors(dir, up).normalize();
    const d2 = dir.clone().applyAxisAngle(up, yaw); d2.applyAxisAngle(right, pitch);
    const pos = cam.p.clone().addScaledVector(dir, dolly).addScaledVector(right, -side*1.2);
    camera.position.copy(pos); camera.lookAt(tmp.copy(pos).addScaledVector(d2, dist));
    // 呼吸感：极轻微的手持漂移
    camera.position.y += Math.sin(now*.0007)*.006;
    key.position.copy(cam.p).add(V(-4, 9, 3)); key.target.position.copy(cam.p).add(V(0,0,-4));
    // 布料随空气轻轻摆动
    cloths.forEach(c=>{ const p = c.geo.attributes.position; for(let i=0;i<p.count;i++){ const x = c.base[i*3], y = c.base[i*3+1]; const d = -y/c.h; p.setZ(i, c.amp*d*d*(Math.sin(now*.0011 + c.ph + x*1.6)*.09 + Math.sin(now*.0007 + c.ph*2 + y*1.3)*.06)); } p.needsUpdate = true; c.geo.computeVertexNormals(); });
    if(selected){ selRing.position.copy(selected.position).add(V(0,0,-.006)); selRing.rotation.z = selected.rotation.z; selRing.scale.set(selected.userData.W2+.12, selected.userData.H2+.12, 1); }
    renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, hemiDim<1 ? .7 : .9, k*.5);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
  cv.addEventListener('pointercancel', ()=>{
    if(drag?.kind==='paint') API.onPaint?.(API.tool);
    drag=null;
  });
  API.reset = ()=>{ drag = null; API.tool = null; API.onPaint = API.onPaintStart = null; };
  API._d = { scene, camera, cam };
  API.ready = true;
})();
