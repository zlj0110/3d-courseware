/* =========================================================
   3D 校园沙盘 · three.js
   三楼平台（L 型，单位 m）：(0,0)(7,0)(7,3)(4,3)(4,6)(0,6)
   ========================================================= */
(function(){
  const API = { ready:false, view(){}, method(){}, tiles(){}, clearTiles(){}, reset(){} };
  window.Campus = API;
  if(!window.THREE){ console.warn('THREE not loaded'); return; }
  const T = THREE;
  const canvas = document.getElementById('gl');
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(36, innerWidth/innerHeight, .5, 900);

  const C = { pink:0xef8fa8, pink2:0xf7b6c6, white:0xf5f2ea, roof:0xd9d6cf, brick:0xb8664c, grass:0x86c97a, grass2:0x6fb866, path:0xe9dcc3, wood:0xa8743f, wood2:0x7b5229, orange:0xff7a1a, blue:0x2f6fed, track:0xd8573f, glass:0x8fc3e8 };
  const P1 = 0x2f6fed, P2 = 0xff7a1a, P3 = 0x2bb673, P4 = 0xef6f93;

  // ---------- lights ----------
  scene.add(new T.HemisphereLight(0xffffff, 0xd8c7a6, .75));
  const sun = new T.DirectionalLight(0xfff1dc, 1.05); sun.position.set(-60, 110, 70);
  sun.castShadow = true; sun.shadow.mapSize.set(2048,2048);
  const sc = sun.shadow.camera; sc.left = -110; sc.right = 110; sc.top = 90; sc.bottom = -90; sc.near = 10; sc.far = 300; sun.shadow.bias = -.0008;
  scene.add(sun);
  scene.add(new T.AmbientLight(0xffffff, .18));

  const mat = (color, o={}) => new T.MeshStandardMaterial({color, roughness:o.r??.85, metalness:o.m??0, ...o.x});
  function box(w,h,d,color,x,y,z,parent=scene, o={}){ const m = new T.Mesh(new T.BoxGeometry(w,h,d), o.material||mat(color,o)); m.position.set(x,y+h/2,z); m.castShadow = o.cast!==false; m.receiveShadow = true; parent.add(m); return m; }
  function label(txt, o={}){
    const c = document.createElement('canvas'); const s = o.size||60; const g = c.getContext('2d');
    const font = `900 ${s}px "Microsoft YaHei","PingFang SC",sans-serif`; g.font = font;
    const w = Math.ceil(g.measureText(txt).width) + s*1.1; c.width = w; c.height = s*1.75; g.font = font;
    g.fillStyle = o.bg||'#ffffff'; rr(g,3,3,w-6,c.height-6,s*.45); g.fill();
    if(o.stroke){ g.lineWidth = 5; g.strokeStyle = o.stroke; g.stroke(); }
    g.fillStyle = o.color||'#23324d'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w/2, c.height/2+2);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const sp = new T.Sprite(new T.SpriteMaterial({map:t, transparent:true, depthTest:o.depth??true, depthWrite:false}));
    const h = o.h||3; sp.scale.set(h*w/c.height, h, 1); sp.renderOrder = 10; return sp;
  }
  function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
  function windowTex(base, rows){
    const c = document.createElement('canvas'); c.width = 256; c.height = 64*rows; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0,0,c.width,c.height);
    for(let r=0;r<rows;r++){ for(let i=0;i<8;i++){ g.fillStyle = '#7fb6dc'; g.fillRect(i*32+6, r*64+18, 20, 30); g.fillStyle='rgba(255,255,255,.55)'; g.fillRect(i*32+6, r*64+18, 20, 6); }
      g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, r*64+56, 256, 4); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = T.RepeatWrapping; return t;
  }
  function building(w, floors, d, color, x, z, o={}){
    const g = new T.Group(); g.position.set(x, 0, z); world.add(g);
    const h = floors*3.4; const base = color===C.pink ? '#ef8fa8' : (color===C.brick ? '#b8664c' : '#f3f0e8');
    const tex = windowTex(base, floors); const t1 = tex.clone(); t1.needsUpdate = true; t1.repeat.set(Math.max(1,Math.round(w/8)),1);
    const t2 = tex.clone(); t2.needsUpdate = true; t2.repeat.set(Math.max(1,Math.round(d/8)),1);
    const side = new T.MeshStandardMaterial({map:t1, roughness:.8}), side2 = new T.MeshStandardMaterial({map:t2, roughness:.8});
    const top = mat(C.roof);
    const m = new T.Mesh(new T.BoxGeometry(w,h,d), [side2, side2, top, top, side, side]);
    m.position.y = h/2; m.castShadow = m.receiveShadow = true; g.add(m);
    box(w+.6, .6, d+.6, C.white, 0, h, 0, g); // parapet cap
    box(w-1.2, .35, d-1.2, C.roof, 0, h+.6, 0, g, {cast:false});
    if(o.rotate) g.rotation.y = o.rotate;
    return g;
  }
  function tree(x,z,s=1){
    const g = new T.Group(); g.position.set(x,0,z); world.add(g);
    const tr = new T.Mesh(new T.CylinderGeometry(.25*s,.35*s,1.6*s,6), mat(0x8a5a33)); tr.position.y = .8*s; tr.castShadow = true; g.add(tr);
    const cols = [0x5fb35a, 0x78c46a, 0x4e9f52];
    const cr = new T.Mesh(new T.IcosahedronGeometry(1.5*s, 0), mat(cols[Math.random()*3|0], {x:{flatShading:true}})); cr.position.y = 2.6*s; cr.castShadow = true; g.add(cr);
    g.userData.sway = Math.random()*6; trees.push(g); return g;
  }

  // ---------- 沙盘桌 ----------
  const world = new T.Group(); scene.add(world);
  const TW = 150, TD = 104;
  box(TW+8, 4, TD+8, C.wood, 0, -6, 0, scene, {r:.6});
  box(TW+4, 2.2, TD+4, C.wood2, 0, -2.9, 0, scene);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(5, 40, 5, C.wood2, a*(TW/2), -46, b*(TD/2), scene));
  const groundTexC = document.createElement('canvas'); groundTexC.width = groundTexC.height = 512; { const g = groundTexC.getContext('2d'); g.fillStyle = '#86c97a'; g.fillRect(0,0,512,512); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 4; for(let i=0;i<=512;i+=32){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,512); g.stroke(); g.beginPath(); g.moveTo(0,i); g.lineTo(512,i); g.stroke(); } }
  const gtex = new T.CanvasTexture(groundTexC); gtex.wrapS = gtex.wrapT = T.RepeatWrapping; gtex.repeat.set(6,4); gtex.encoding = T.sRGBEncoding; gtex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const ground = new T.Mesh(new T.BoxGeometry(TW, .6, TD), new T.MeshStandardMaterial({map:gtex, roughness:.95})); ground.position.y = -.3; ground.receiveShadow = true; scene.add(ground);
  const trees = [];

  // 道路与广场
  box(TW, .12, 7, C.path, 0, 0, 30, world, {cast:false});
  box(8, .16, TD, C.path, -30, 0, 0, world, {cast:false});
  box(30, .14, 22, 0xeae3d3, 4, 0, -4, world, {cast:false}); // 中庭铺装
  box(22, .2, 14, C.grass2, 4, .05, -4, world, {cast:false});  // 中庭草坪

  // 操场（跑道 + 足球场）
  const trackG = new T.Group(); trackG.position.set(-56, .08, -12); world.add(trackG);
  const trackShape = new T.Shape(); const tr1 = 13, tl = 18;
  trackShape.absarc(tl/2, 0, tr1, -Math.PI/2, Math.PI/2, false); trackShape.absarc(-tl/2, 0, tr1, Math.PI/2, Math.PI*1.5, false);
  const inner = new T.Path(); const tr2 = 8.5; inner.absarc(tl/2, 0, tr2, -Math.PI/2, Math.PI/2, false); inner.absarc(-tl/2, 0, tr2, Math.PI/2, Math.PI*1.5, false); trackShape.holes.push(inner);
  const trackM = new T.Mesh(new T.ShapeGeometry(trackShape, 32), mat(C.track)); trackM.rotation.x = -Math.PI/2; trackM.rotation.z = Math.PI/2; trackM.receiveShadow = true; trackG.add(trackM);
  const field = new T.Mesh(new T.PlaneGeometry(16, 34), mat(0x5fb35a)); field.rotation.x = -Math.PI/2; field.position.y = .02; field.receiveShadow = true; trackG.add(field);
  const fl = []; [[-8,-17,8,-17],[8,-17,8,17],[8,17,-8,17],[-8,17,-8,-17],[-8,0,8,0]].forEach(([a,b,c,d])=>fl.push(new T.Vector3(a,.05,b), new T.Vector3(c,.05,d)));
  trackG.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(fl), new T.LineBasicMaterial({color:0xffffff})));
  const goal = (z)=>{ const g = new T.Mesh(new T.TorusGeometry(2.4,.12,6,20,Math.PI), mat(0xffffff)); g.position.set(0,0,z); g.rotation.y = Math.PI/2; trackG.add(g); }; goal(-16.5); goal(16.5);

  // ---------- 教学楼群（粉白配色，围合中庭） ----------
  building(42, 4, 10, C.white, 6, -26);                 // 北楼（白）
  building(10, 4, 30, C.pink, 32, -6);                  // 东楼（粉）
  building(12, 3, 20, C.pink, -18, -14);                // 西楼（粉）
  building(26, 2, 10, C.white, 16, 16);                 // 南侧连廊
  building(18, 5, 12, C.brick, 52, -30);                // 远处高楼
  building(14, 3, 14, C.white, 56, 6);
  // 主楼：小学部（3 层），顶上是 L 型平台
  const S = 1.9; // 1 m → 1.9 单位（沙盘放大）
  const main = new T.Group(); main.position.set(-12, 0, 14); world.add(main);
  const PH = 2*3.4; // 平台在二层屋面上（三楼平台）
  // 主楼体：先放一块 L 型的两层楼体
  function lShape(){ const s = new T.Shape(); s.moveTo(0,0); s.lineTo(7,0); s.lineTo(7,3); s.lineTo(4,3); s.lineTo(4,6); s.lineTo(0,6); s.lineTo(0,0); return s; }
  const PL = { ox:-3.5*S, oz:3*S }; // 平面 (x,y) → (ox + x*S, -, oz - y*S)
  const toW = (x,y)=>new T.Vector3(PL.ox + x*S, 0, PL.oz - y*S);
  {
    const geo = new T.ExtrudeGeometry(lShape(), {depth:PH, bevelEnabled:false}); geo.scale(S,S,1);
    const tex = windowTex('#f7b6c6', 2); tex.repeat.set(.18, 1/PH); tex.wrapT = T.RepeatWrapping;
    const m = new T.Mesh(geo, [mat(C.roof), new T.MeshStandardMaterial({map:tex, roughness:.85})]);
    m.rotation.x = -Math.PI/2; m.position.set(PL.ox, 0, PL.oz); m.castShadow = m.receiveShadow = true; main.add(m);
    // 后面加一栋三层楼，平台连着三楼的门
    building(16, 3, 8, C.white, 0, 0, {}).position.set(-12, 0, 14 + PL.oz - 6*S - 4);
  }
  // 平台（可切割）
  const plat = new T.Group(); plat.position.y = PH; main.add(plat);
  const platBase = new T.Mesh(new T.ExtrudeGeometry(lShape(), {depth:.35, bevelEnabled:false}).scale(S,S,1), mat(0xf2c98f));
  platBase.rotation.x = -Math.PI/2; platBase.position.set(PL.ox, 0, PL.oz); platBase.receiveShadow = true; plat.add(platBase);
  // 栏杆
  const railPts = []; const Lp = [[0,0],[7,0],[7,3],[4,3],[4,6],[0,6]];
  for(let i=0;i<Lp.length;i++){ const a = toW(...Lp[i]), b = toW(...Lp[(i+1)%Lp.length]); a.y = b.y = 1.6; railPts.push(a.clone(), b.clone());
    const n = Math.round(a.distanceTo(b)/1.4); for(let k=0;k<=n;k++){ const p = a.clone().lerp(b,k/n); railPts.push(new T.Vector3(p.x,.35,p.z), new T.Vector3(p.x,1.6,p.z)); } }
  const rail = new T.LineSegments(new T.BufferGeometry().setFromPoints(railPts), new T.LineBasicMaterial({color:0x8c96a8})); plat.add(rail);
  // 平台发光描边
  const edgePts = []; for(let i=0;i<Lp.length;i++){ const a = toW(...Lp[i]), b = toW(...Lp[(i+1)%Lp.length]); a.y = b.y = .42; edgePts.push(a,b); }
  const edge = new T.LineSegments(new T.BufferGeometry().setFromPoints(edgePts), new T.LineBasicMaterial({color:C.orange, transparent:true, opacity:1})); plat.add(edge);
  const platLbl = label('三楼平台', {size:64, bg:'#ff7a1a', color:'#fff', h:2.4}); platLbl.position.copy(toW(2,6)).add(new T.Vector3(0,6,0)); plat.add(platLbl);
  // 施工锥
  const cone = (x,y)=>{ const p = toW(x,y); const c = new T.Mesh(new T.ConeGeometry(.45,1.3,10), mat(C.orange)); c.position.set(p.x,.95,p.z); c.castShadow = true; plat.add(c); const s = new T.Mesh(new T.CylinderGeometry(.33,.38,.22,10), mat(0xffffff)); s.position.set(p.x,1.0,p.z); plat.add(s); return c; };
  const cones = [cone(.5,5.5), cone(6.5,.5), cone(.5,.5)];
  // 尺寸标注（平面图）
  const dimLbl = [];
  function dim(txt, x, y){ const s = label(txt, {size:56, bg:'#2f6fed', color:'#fff', h:1.5}); s.position.copy(toW(x,y)).add(new T.Vector3(0,2.6,0)); plat.add(s); dimLbl.push(s); return s; }
  dim('4m', 2, 6.55); dim('6m', -.75, 3); dim('7m', 3.5, -.6); dim('3m', 7.7, 1.5);

  // ---------- 校门石碑 ----------
  const gate = new T.Group(); gate.position.set(-2, 0, 40); world.add(gate);
  box(16, 3.2, 2.2, 0xe8e6e0, 0, 0, 0, gate);
  const gl = label('渭滨第一学校', {size:70, bg:'rgba(0,0,0,0)', color:'#c8102e', h:2.2}); gl.position.set(0, 1.7, 1.25); gate.add(gl);
  box(17, .5, 3.6, 0xf2c94c, 0, 0, 1.6, gate); // 花坛
  // 树
  for(let i=0;i<14;i++) tree(-70+i*10, 46 + Math.random()*3, .9+Math.random()*.4);
  for(let i=0;i<8;i++) tree(70 + Math.random()*3, -44+i*12, .9+Math.random()*.4);
  for(let i=0;i<10;i++) tree(-12+Math.random()*28, -10+Math.random()*10, .6+Math.random()*.3);
  for(let i=0;i<10;i++) tree(-72, -44+i*9, .8+Math.random()*.4);
  // 云
  const clouds = [];
  for(let i=0;i<8;i++){
    const g = new T.Group(); const n = 3+Math.random()*3|0;
    for(let k=0;k<n;k++){ const s = new T.Mesh(new T.IcosahedronGeometry(2.6+Math.random()*2, 1), new T.MeshStandardMaterial({color:0xffffff, roughness:1, flatShading:true, transparent:true, opacity:.95})); s.position.set(k*3-n*1.5, Math.random()*1.5, Math.random()*2); g.add(s); }
    g.position.set(-90 + Math.random()*180, 34 + Math.random()*14, -60 + Math.random()*110); g.userData.v = .004 + Math.random()*.006; scene.add(g); clouds.push(g);
  }

  // ---------- 方法：切割 / 添补 / 割补 ----------
  const pieceLayer = new T.Group(); pieceLayer.position.y = .36; plat.add(pieceLayer);
  let pieces = [], ghost = null, cutLines = null, pieceLabels = [];
  function polyGeo(poly, h=.5){ const s = new T.Shape(); poly.forEach(([x,y],i)=> i? s.lineTo(x,y) : s.moveTo(x,y)); s.closePath(); const g = new T.ExtrudeGeometry(s, {depth:h, bevelEnabled:true, bevelSize:.04, bevelThickness:.04, bevelSegments:1}); g.scale(S,S,1); return g; }
  function makePiece(poly, color, opts={}){
    const m = new T.Mesh(polyGeo(poly, opts.h||.5), new T.MeshStandardMaterial({color, roughness:.5, transparent:!!opts.ghost, opacity:opts.ghost?.45:1, emissive:color, emissiveIntensity:opts.ghost?.35:.12}));
    m.rotation.x = -Math.PI/2; const g = new T.Group(); m.position.set(PL.ox, 0, PL.oz); g.add(m); m.castShadow = !opts.ghost; m.receiveShadow = true;
    pieceLayer.add(g); g.userData = {poly, color}; return g;
  }
  function clearPieces(){ pieces.forEach(p=>pieceLayer.remove(p)); pieces = []; if(ghost){ pieceLayer.remove(ghost); ghost = null; } if(cutLines){ pieceLayer.remove(cutLines); cutLines = null; } pieceLabels.forEach(l=>plat.remove(l)); pieceLabels = []; }
  function lines(segs){ const pts = []; segs.forEach(([a,b])=>{ const p = toW(...a), q = toW(...b); p.y = q.y = .9; pts.push(p,q); });
    const g = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineDashedMaterial({color:0xff3b30, dashSize:.7, gapSize:.45, linewidth:2})); g.computeLineDistances(); pieceLayer.add(g); return g; }
  function plabel(txt, x, y, color){ const s = label(txt, {size:54, bg:color, color:'#fff', h:1.7, depth:false}); s.position.copy(toW(x,y)).add(new T.Vector3(0,5,0)); plat.add(s); pieceLabels.push(s); return s; }

  const anims = [];
  function anim(ms, fn){ return new Promise(res=>anims.push({t0:performance.now(), ms, fn, res})); }
  const ease = t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const hex = n => '#'+n.toString(16).padStart(6,'0');

  const METHODS = {
    h:{ pieces:[ {poly:[[0,3],[4,3],[4,6],[0,6]], c:P1, lab:'① 4×(6−3)=12', at:[2,4.5]}, {poly:[[0,0],[7,0],[7,3],[0,3]], c:P2, lab:'② 7×3=21', at:[3.5,1.5]} ], cut:[[[0,3],[4,3]]] },
    v:{ pieces:[ {poly:[[0,0],[4,0],[4,6],[0,6]], c:P1, lab:'① 4×6=24', at:[2,3]}, {poly:[[4,0],[7,0],[7,3],[4,3]], c:P2, lab:'② (7−4)×3=9', at:[5.5,1.5]} ], cut:[[[4,0],[4,3]]] },
    t:{ pieces:[ {poly:[[0,0],[4,3],[4,6],[0,6]], c:P1, lab:'① (6+3)×4÷2=18', at:[1.7,4]}, {poly:[[0,0],[7,0],[7,3],[4,3]], c:P2, lab:'② (7+3)×3÷2=15', at:[4.6,1.3]} ], cut:[[[0,0],[4,3]]] },
    a:{ add:true },
    m1:{ move:true, from:[[5.5,0],[7,0],[7,3],[5.5,3]], d:[-1.5,3], rest:[[0,0],[5.5,0],[5.5,3],[4,3],[4,6],[0,6]], lab:'5.5×6=33', at:[2.75,3] },
    m2:{ move:true, from:[[0,3],[4,3],[4,6],[0,6]], d:[7,-3], rest:[[0,0],[7,0],[7,3],[0,3]], lab:'11×3=33', at:[5.5,1.5] }
  };
  let busy = 0;
  API.method = async function(key){
    const id = ++busy; clearPieces(); API.clearTiles(); platBase.visible = true; platLbl.visible = !key;
    if(!key){ edge.visible = true; dimLbl.forEach(d=>d.visible=true); return; }
    const M = METHODS[key]; dimLbl.forEach(d=>d.visible=true);
    if(M.pieces){
      cutLines = lines(M.cut); cutLines.material.opacity = 0; cutLines.material.transparent = true;
      await anim(500, k=>cutLines.material.opacity = k); if(id!==busy) return;
      pieces = M.pieces.map(p=>makePiece(p.poly, p.c)); platBase.visible = false;
      // 抬起并分离
      const cen = toW(3.5,3);
      const offs = M.pieces.map(p=>{ const c = toW(...p.at); return new T.Vector3(c.x-cen.x, 0, c.z-cen.z).normalize().multiplyScalar(1.6); });
      await anim(900, k=>pieces.forEach((g,i)=>{ g.position.set(offs[i].x*k, 2.2*Math.sin(k*Math.PI/2) + (i*0.6)*k, offs[i].z*k); })); if(id!==busy) return;
      M.pieces.forEach((p,i)=>{ const l = plabel(p.lab, p.at[0], p.at[1], hex(p.c)); l.position.add(offs[i]); });
    } else if(M.add){
      pieces = [makePiece(Lp, P1)]; platBase.visible = false;
      ghost = makePiece([[4,3],[7,3],[7,6],[4,6]], P4, {ghost:true}); ghost.position.y = 14;
      await anim(900, k=>{ ghost.position.y = 14*(1-ease(k)); }); if(id!==busy) return;
      plabel('大长方形 7×6=42', 3.5, 3.6, '#2f6fed'); plabel('添补正方形 3×3=9', 5.5, 6.2, '#ef6f93');
      await anim(700, k=>{}); if(id!==busy) return;
      await anim(900, k=>{ ghost.position.y = 5*ease(k); }); if(id!==busy) return;
      plabel('42 − 9 = 33', 2, 1.2, '#2bb673');
    } else if(M.move){
      const restP = makePiece(M.rest, P1), mv = makePiece(M.from, P2); pieces = [restP, mv]; platBase.visible = false;
      cutLines = lines([[M.from[0], M.from[3]]]);
      await anim(500, k=>{ mv.position.y = 2.5*ease(k); }); if(id!==busy) return;
      const d = toW(M.d[0], M.d[1]).sub(toW(0,0));
      await anim(1300, k=>{ const e = ease(k); mv.position.x = d.x*e; mv.position.z = d.z*e; mv.position.y = 2.5 + Math.sin(e*Math.PI)*2; }); if(id!==busy) return;
      await anim(500, k=>{ mv.position.y = 2.5*(1-ease(k)); }); if(id!==busy) return;
      edge.visible = key!=='m2';
      plabel(M.lab, M.at[0], M.at[1], '#2bb673');
    }
  };

  // ---------- 铺地砖 ----------
  let tiles = [];
  const tileGeo = new T.BoxGeometry(S*.94, .3, S*.94);
  API.clearTiles = ()=>{ tiles.forEach(t=>pieceLayer.remove(t)); tiles = []; };
  API.tiles = async function(onCount, colorOf){
    API.method(null); busy++; const id = busy;
    clearPieces(); const cells = [];
    for(let y=0;y<6;y++) for(let x=0;x<7;x++){ if(x>=4 && y>=3) continue; cells.push([x,y]); }
    let n = 0;
    for(const [x,y] of cells){
      if(id!==busy) return;
      const col = colorOf ? colorOf(x+.5,y+.5) : ((x+y)%2? 0xf2efe6 : 0xd9d3c3);
      const t = new T.Mesh(tileGeo, mat(col, {r:.45})); const p = toW(x+.5, y+.5); t.position.set(p.x, 9, p.z); t.castShadow = true; t.receiveShadow = true;
      pieceLayer.add(t); tiles.push(t);
      anim(420, k=>{ t.position.y = .15 + 9*(1-ease(k)); });
      n++; onCount && onCount(n);
      await new Promise(r=>setTimeout(r, 70));
    }
  };
  API.reset = ()=>{ platLbl.visible = true; busy++; clearPieces(); API.clearTiles(); platBase.visible = true; edge.visible = true; dimLbl.forEach(d=>d.visible=true); };

  // ---------- 相机 ----------
  const platW = new T.Vector3(-12 + toW(3.5,3).x, PH, 14 + toW(3.5,3).z);
  const VIEWS = {
    overview:{ target:new T.Vector3(0,0,0), dist:175, theta:.62, phi:.86 },
    campus:{ target:new T.Vector3(-6,4,0), dist:120, theta:.25, phi:.95 },
    orbit:{ target:new T.Vector3(0,0,0), dist:150, theta:0, phi:.9, spin:true },
    platform:{ target:platW.clone(), dist:62, theta:.4, phi:.5 },
    plan:{ target:platW.clone(), dist:40, theta:.0, phi:.25 },
    low:{ target:platW.clone(), dist:52, theta:.9, phi:1.12 }
  };
  const cam = { target:VIEWS.overview.target.clone(), dist:175, theta:.62, phi:.86, side:0 };
  let want = { ...VIEWS.overview, side:0 }, spin = false, spinA = 0;
  API.view = (name, side=0)=>{ const v = VIEWS[name]||VIEWS.overview; want = { ...v, target:v.target.clone(), side }; spin = !!v.spin; };
  let mx = 0, my = 0; addEventListener('pointermove', e=>{ mx = e.clientX/innerWidth-.5; my = e.clientY/innerHeight-.5; });
  addEventListener('resize', ()=>{ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); });

  let last = performance.now();
  function loop(now){
    requestAnimationFrame(loop);
    const dt = Math.min(50, now-last); last = now; const k = 1-Math.pow(.003, dt/1000);
    cam.target.lerp(want.target, k); cam.dist += (want.dist-cam.dist)*k; cam.phi += (want.phi-cam.phi)*k; cam.side += (want.side-cam.side)*k;
    if(spin){ spinA += dt*.00008; } else spinA *= .97;
    cam.theta += ((want.theta + spinA) - cam.theta)*k;
    const th = cam.theta + mx*.12 + Math.sin(now*.00012)*.04, ph = Math.max(.15, cam.phi + my*.05);
    const pos = new T.Vector3(cam.target.x + Math.sin(th)*Math.sin(ph)*cam.dist, cam.target.y + Math.cos(ph)*cam.dist, cam.target.z + Math.cos(th)*Math.sin(ph)*cam.dist);
    const right = new T.Vector3().subVectors(cam.target, pos).cross(new T.Vector3(0,1,0)).normalize();
    const off = right.multiplyScalar(-cam.side*cam.dist*.38);
    camera.position.copy(pos).add(off); camera.lookAt(cam.target.clone().add(off));
    for(let i=anims.length-1;i>=0;i--){ const a = anims[i]; const t = Math.min(1,(now-a.t0)/a.ms); a.fn(t); if(t>=1){ anims.splice(i,1); a.res(); } }
    clouds.forEach(c=>{ c.position.x += c.userData.v*dt; if(c.position.x>100) c.position.x = -100; });
    trees.forEach(t=>t.rotation.z = Math.sin(now*.001+t.userData.sway)*.03);
    edge.material.opacity = .55 + Math.sin(now*.005)*.45;
    platLbl.position.y = toW(2,6).y + 6 + Math.sin(now*.003)*.4;
    cones.forEach((c,i)=>c.rotation.y = now*.001+i);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
  API.ready = true;
})();
