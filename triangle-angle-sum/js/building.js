/* =========================================================
   定理大厦 · three.js 场景
   楼层：B1(地基) L(大厅) 1F..11F RF(天台)
   ========================================================= */
(function(){
  const API = { ready:false, go(){}, finale(){}, setLabels(){} };
  window.Building = API;
  if(!window.THREE){ console.warn('THREE not loaded – 3D disabled'); return; }
  const T = THREE;
  const canvas = document.getElementById('gl');
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0x0c1838, 70, 230);
  const camera = new T.PerspectiveCamera(40, innerWidth/innerHeight, .1, 600);

  // ---------- dims ----------
  const W = 13, D = 9.5, FH = 3.1;            // 宽、深、层高
  const LEVELS = ['B1','L','1F','2F','3F','4F','5F','6F','7F','8F','9F','10F','11F','RF'];
  const levelY = lv => (lv === -1 ? -3.2 : lv * FH); // lv: -1=B1, 0=L, 1..11, 12=RF
  const COL = { A:0xff6b6b, B:0xffc145, C:0x3ddbc4, gold:0xffd27a, aux:0x7cc4ff };

  // ---------- lights ----------
  scene.add(new T.HemisphereLight(0x9fc0ff, 0x3a2440, .75));
  const sun = new T.DirectionalLight(0xffc28a, 1.1); sun.position.set(-40, 30, 50); scene.add(sun);
  const rim = new T.DirectionalLight(0x6f8cff, .6); rim.position.set(40, 50, -40); scene.add(rim);

  // ---------- ground ----------
  const ground = new T.Mesh(new T.CircleGeometry(160, 80), new T.MeshStandardMaterial({color:0x101c3e, roughness:.95}));
  ground.rotation.x = -Math.PI/2; ground.position.y = -6.4; scene.add(ground);
  const grid = new T.GridHelper(260, 104, 0x2c4a8a, 0x1a2c5a);
  grid.position.y = -6.38; grid.material.transparent = true; grid.material.opacity = .45; scene.add(grid);
  // 发光圆环
  for(let i=0;i<3;i++){
    const ring = new T.Mesh(new T.RingGeometry(14+i*6, 14.15+i*6, 96), new T.MeshBasicMaterial({color:i===0?COL.gold:COL.aux, transparent:true, opacity:.35-i*.08, side:T.DoubleSide}));
    ring.rotation.x = -Math.PI/2; ring.position.y = -6.3; scene.add(ring); ring.userData.spin = (i%2?-1:1)*.002;
    scene.userData.rings = (scene.userData.rings||[]).concat(ring);
  }

  const building = new T.Group(); scene.add(building);

  // ---------- helpers ----------
  function textSprite(txt, opt={}){
    const c = document.createElement('canvas'); const s = opt.size||64;
    const ctx = c.getContext('2d');
    ctx.font = `${opt.weight||700} ${s}px "Microsoft YaHei","PingFang SC",sans-serif`;
    const w = Math.ceil(ctx.measureText(txt).width) + s*1.2; c.width = w; c.height = s*1.7;
    ctx.font = `${opt.weight||700} ${s}px "Microsoft YaHei","PingFang SC",sans-serif`;
    if(opt.bg){ ctx.fillStyle = opt.bg; roundRect(ctx, 2, 2, w-4, c.height-4, s*.4); ctx.fill();
      if(opt.stroke){ ctx.strokeStyle = opt.stroke; ctx.lineWidth = 4; ctx.stroke(); } }
    ctx.fillStyle = opt.color||'#fff'; ctx.textBaseline = 'middle'; ctx.textAlign='center';
    ctx.fillText(txt, w/2, c.height/2+2);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding; tex.anisotropy = 4;
    const sp = new T.Sprite(new T.SpriteMaterial({map:tex, transparent:true, depthWrite:false}));
    const h = opt.h||1.2; sp.scale.set(h*w/c.height, h, 1); return sp;
  }
  function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}

  function windowTex(seed, warm){
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#0a1430'; g.fillRect(0,0,512,128);
    let r = seed*9301+49297;
    const rnd = () => (r = (r*9301+49297)%233280)/233280;
    for(let i=0;i<16;i++){
      const on = rnd();
      const col = on>.55 ? (warm?`rgba(255,${190+rnd()*50|0},${110+rnd()*60|0},${.55+on*.4})`:`rgba(150,200,255,${.35+on*.4})`) : 'rgba(40,70,130,.5)';
      g.fillStyle = col; g.fillRect(i*32+3, 18, 26, 96);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(i*32+3, 18, 26, 8);
    }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }

  // ---------- 地基 B1：8 块基石 ----------
  const plinth = new T.Group(); building.add(plinth);
  const pl = new T.Mesh(new T.BoxGeometry(W+6, 3.2, D+6), new T.MeshStandardMaterial({color:0x2a3354, roughness:.8, metalness:.1}));
  pl.position.y = -4.8; plinth.add(pl);
  const stoneMat = n => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d');
    const red = n>=6; const grd = g.createLinearGradient(0,0,0,160);
    grd.addColorStop(0, red?'#7a3442':'#4a5680'); grd.addColorStop(1, red?'#4a1f2a':'#2b3456');
    g.fillStyle = grd; g.fillRect(0,0,256,160);
    g.strokeStyle = red?'#ff8a8a':'#ffd27a'; g.lineWidth = 6; g.strokeRect(8,8,240,144);
    g.fillStyle = red?'#ffb3b3':'#ffd27a'; g.font = 'bold 92px Consolas,monospace'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText(String(n), 128, 84);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    return new T.MeshStandardMaterial({map:t, roughness:.7, emissive:red?0x401018:0x101830, emissiveIntensity:.6});
  };
  const stones = [];
  for(let i=0;i<8;i++){
    const m = new T.Mesh(new T.BoxGeometry(2.05, 1.3, .6), stoneMat(i+1));
    m.position.set(-7.35 + i*2.1, -4.4, (D+6)/2 + .2); plinth.add(m); stones.push(m);
  }
  const plinthLbl = textSprite('B1 · 地基：八条基本事实', {size:56, color:'#ffd27a', h:1.0});
  plinthLbl.position.set(0, -2.6, (D+6)/2 + 1.2); plinth.add(plinthLbl);

  // ---------- 楼层 ----------
  const floors = [];
  const slabMat = new T.MeshStandardMaterial({color:0xc9d4ee, roughness:.5, metalness:.3});
  const trussMat = new T.LineBasicMaterial({color:0x7cc4ff, transparent:true, opacity:.75});
  const floorNames = ['大厅','导览台','手工坊','证明实验室','思维展厅','方法画廊','定理碑','例题工作间','判定研究所','AAS 证明','定理归纳','训练场'];
  for(let lv=0; lv<=11; lv++){
    const y = levelY(lv);
    const g = new T.Group(); g.position.y = y; building.add(g);
    // slab
    const slab = new T.Mesh(new T.BoxGeometry(W+.6, .28, D+.6), slabMat); slab.position.y = .14; g.add(slab);
    // glass with window texture
    const tex = windowTex(lv+3, lv%3!==1);
    const mats = [];
    for(let k=0;k<6;k++){
      const isSide = k<2, isTop = (k===2||k===3);
      const t2 = tex.clone(); t2.needsUpdate = true; t2.wrapS = T.RepeatWrapping; t2.repeat.set(isSide?.7:1, 1);
      mats.push(isTop ? new T.MeshStandardMaterial({color:0x0a1430, transparent:true, opacity:.0})
        : new T.MeshStandardMaterial({map:t2, emissiveMap:t2, emissive:0xffffff, emissiveIntensity:.55, transparent:true, opacity:.92, roughness:.2, metalness:.4}));
    }
    const glass = new T.Mesh(new T.BoxGeometry(W-.4, FH-.4, D-.4), mats); glass.position.y = FH/2 + .05; g.add(glass);
    // 三角桁架（斜交网格）
    const pts = [];
    const n = 8, y0 = .3, y1 = FH;
    const faces = [ // [axis along, fixed coord]
      {len:W, fix:D/2+.05, along:'x'}, {len:W, fix:-D/2-.05, along:'x'},
      {len:D, fix:W/2+.05, along:'z'}, {len:D, fix:-W/2-.05, along:'z'} ];
    faces.forEach(f=>{
      const m = f.along==='x'? n : Math.round(n*D/W);
      for(let i=0;i<m;i++){
        const a = -f.len/2 + i*f.len/m, b = a + f.len/m, mid = (a+b)/2;
        const P = (u,v)=> f.along==='x' ? new T.Vector3(u, v, f.fix) : new T.Vector3(f.fix, v, u);
        pts.push(P(a,y0), P(mid,y1), P(mid,y1), P(b,y0));
      }
      const P = (u,v)=> f.along==='x' ? new T.Vector3(u, v, f.fix) : new T.Vector3(f.fix, v, u);
      pts.push(P(-f.len/2,y1), P(f.len/2,y1));
    });
    const truss = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), trussMat.clone()); g.add(truss);
    // 楼层牌
    const lbl = textSprite(`${LEVELS[lv+1]}  ${floorNames[lv]}`, {size:54, color:'#eaf0ff', bg:'rgba(10,20,48,.82)', stroke:'rgba(124,196,255,.6)', h:1.05});
    lbl.position.set(W/2 + 3.6, FH/2+.2, D/2 - .5); g.add(lbl);
    floors.push({g, glass, mats, truss, lbl, lv});
  }
  // 楼顶 RF
  const roofY = levelY(12);
  const roof = new T.Mesh(new T.BoxGeometry(W+1.2, .5, D+1.2), slabMat); roof.position.y = roofY + .25; building.add(roof);
  // 栏杆
  const railPts = []; const rw = W/2+.5, rd = D/2+.5;
  [[-rw,-rd,rw,-rd],[rw,-rd,rw,rd],[rw,rd,-rw,rd],[-rw,rd,-rw,-rd]].forEach(([a,b,c,d])=>{
    railPts.push(new T.Vector3(a,roofY+1.4,b), new T.Vector3(c,roofY+1.4,d));
    for(let t=0;t<=10;t++){ const x=a+(c-a)*t/10, z=b+(d-b)*t/10; railPts.push(new T.Vector3(x,roofY+.5,z), new T.Vector3(x,roofY+1.4,z)); }
  });
  building.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(railPts), new T.LineBasicMaterial({color:0xffd27a, transparent:true, opacity:.8})));
  const rfLbl = textSprite('RF  天台', {size:54, color:'#1a1200', bg:'rgba(255,210,122,.95)', h:1.05});
  rfLbl.position.set(W/2+3.6, roofY+1.4, D/2-.5); building.add(rfLbl);

  // 楼顶雕塑：三角形 + 三个彩色内角
  const sculpt = new T.Group(); sculpt.position.y = roofY + 1.0; building.add(sculpt);
  const triPts = [new T.Vector2(-4.2,0), new T.Vector2(4.2,0), new T.Vector2(-.9,6.6)];
  const triShape = new T.Shape(triPts);
  const hole = new T.Path([new T.Vector2(-3.0,.7), new T.Vector2(2.9,.7), new T.Vector2(-.95,5.1)].reverse());
  triShape.holes.push(hole);
  const triGeo = new T.ExtrudeGeometry(triShape, {depth:.7, bevelEnabled:true, bevelSize:.12, bevelThickness:.12, bevelSegments:3});
  triGeo.translate(0,0,-.35);
  const tri = new T.Mesh(triGeo, new T.MeshStandardMaterial({color:0xffd27a, metalness:.85, roughness:.25, emissive:0x3a2600, emissiveIntensity:.5}));
  sculpt.add(tri);
  function wedge(at, a0, a1, color){
    const s = new T.Shape(); s.moveTo(0,0); s.absarc(0,0,1.6,a0,a1,false); s.lineTo(0,0);
    const m = new T.Mesh(new T.ExtrudeGeometry(s,{depth:.9,bevelEnabled:false}), new T.MeshStandardMaterial({color, emissive:color, emissiveIntensity:.55, metalness:.3, roughness:.4}));
    m.position.set(at.x, at.y, -.45); return m;
  }
  const ang = (p,q)=>Math.atan2(q.y-p.y, q.x-p.x);
  const [pA,pB,pC] = [triPts[2], triPts[0], triPts[1]];
  sculpt.add(wedge(pB, ang(pB,pC), ang(pB,pA), COL.B));
  sculpt.add(wedge(pC, ang(pC,pA), ang(pC,pB), COL.C));
  sculpt.add(wedge(pA, ang(pA,pB), ang(pA,pC), COL.A));
  sculpt.children.slice(1).forEach(w=>{ w.userData.base = w.position.clone(); });
  const lab180 = textSprite('∠A + ∠B + ∠C = 180°', {size:60, color:'#ffd27a', h:1.3});
  lab180.position.set(0, 8.4, 0); sculpt.add(lab180);
  // 光柱
  const beams = [];
  for(let i=0;i<3;i++){
    const b = new T.Mesh(new T.ConeGeometry(2.5, 40, 24, 1, true), new T.MeshBasicMaterial({color:[COL.A,COL.B,COL.C][i], transparent:true, opacity:.07, blending:T.AdditiveBlending, depthWrite:false, side:T.DoubleSide}));
    b.position.set([-4,0,4][i], roofY + 20, [-2,2,-2][i]); b.rotation.z = Math.PI + (i-1)*.18; building.add(b); beams.push(b);
  }

  // ---------- 外挂观光电梯 ----------
  const shaftH = levelY(12) - levelY(-1) + 4;
  const shaft = new T.Mesh(new T.CylinderGeometry(1.25,1.25,shaftH,24,1,true), new T.MeshStandardMaterial({color:0x7cc4ff, transparent:true, opacity:.12, side:T.DoubleSide, metalness:.6, roughness:.1}));
  shaft.position.set(-W/2-1.6, levelY(-1) + shaftH/2 - 1.5, 1.5); building.add(shaft);
  const rails = new T.LineSegments(new T.BufferGeometry().setFromPoints([
    new T.Vector3(-W/2-1.6-1.25, levelY(-1)-1.5, 1.5), new T.Vector3(-W/2-1.6-1.25, levelY(12)+2.5, 1.5),
    new T.Vector3(-W/2-1.6+1.25, levelY(-1)-1.5, 1.5), new T.Vector3(-W/2-1.6+1.25, levelY(12)+2.5, 1.5)]), new T.LineBasicMaterial({color:0xffd27a}));
  building.add(rails);
  const car = new T.Mesh(new T.CylinderGeometry(1.05,1.05,2.3,24), new T.MeshStandardMaterial({color:0xffd27a, emissive:0xffa94d, emissiveIntensity:.9, transparent:true, opacity:.9}));
  car.position.set(-W/2-1.6, levelY(0)+1.4, 1.5); building.add(car);

  // ---------- 塔吊（三角桁架） ----------
  const crane = new T.Group(); crane.position.set(W/2+12, -6.4, -10); scene.add(crane);
  const cp = []; const mh = 52, s = 1.2;
  for(let y=0;y<mh;y+=2){
    const c4 = [[-s,-s],[s,-s],[s,s],[-s,s]];
    for(let k=0;k<4;k++){ const [a,b]=c4[k], [c,d]=c4[(k+1)%4];
      cp.push(new T.Vector3(a,y,b), new T.Vector3(c,y,d), new T.Vector3(a,y,b), new T.Vector3(c,y+2,d), new T.Vector3(a,y,b), new T.Vector3(a,y+2,b)); }
  }
  for(let x=-10;x<30;x+=2){ cp.push(new T.Vector3(x,mh,-.8), new T.Vector3(x+2,mh,-.8), new T.Vector3(x,mh,.8), new T.Vector3(x+2,mh,.8), new T.Vector3(x,mh,-.8), new T.Vector3(x+1,mh+2,0), new T.Vector3(x+1,mh+2,0), new T.Vector3(x+2,mh,.8), new T.Vector3(x+1,mh+2,0), new T.Vector3(x+3,mh+2,0)); }
  crane.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(cp), new T.LineBasicMaterial({color:0xffb347, transparent:true, opacity:.55})));
  const hook = new T.Mesh(new T.ConeGeometry(.9,1.8,3), new T.MeshStandardMaterial({color:0x3ddbc4, emissive:0x3ddbc4, emissiveIntensity:.6}));
  hook.position.set(18, mh-14, 0); hook.rotation.x = Math.PI; crane.add(hook);
  const cable = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(18,mh,0), new T.Vector3(18,mh-13,0)]), new T.LineBasicMaterial({color:0xaabbdd}));
  crane.add(cable);
  crane.rotation.y = -.5;

  // ---------- 树（三角锥） ----------
  const treeMat = new T.MeshStandardMaterial({color:0x2a8f7a, roughness:.8, emissive:0x0a3028, emissiveIntensity:.5});
  for(let i=0;i<46;i++){
    const a = Math.random()*Math.PI*2, r = 24 + Math.random()*55;
    const h = 2.5 + Math.random()*3;
    const t = new T.Mesh(new T.ConeGeometry(h*.38, h, 3), treeMat); t.position.set(Math.cos(a)*r, -6.4 + h/2, Math.sin(a)*r);
    t.rotation.y = Math.random()*3; scene.add(t);
  }
  // 远处城市
  const cityMat = new T.MeshStandardMaterial({color:0x1a2a58, emissive:0x0d1838, roughness:.9});
  for(let i=0;i<60;i++){
    const a = Math.random()*Math.PI*2, r = 95 + Math.random()*50, h = 6+Math.random()*30;
    const b = new T.Mesh(new T.BoxGeometry(5+Math.random()*6, h, 5+Math.random()*6), cityMat);
    b.position.set(Math.cos(a)*r, -6.4+h/2, Math.sin(a)*r); scene.add(b);
  }

  // ---------- 漂浮三角形粒子 ----------
  const floaters = [];
  const fGeo = new T.CircleGeometry(.5, 3);
  [COL.A, COL.B, COL.C, COL.gold, COL.aux].forEach((c,ci)=>{
    for(let i=0;i<14;i++){
      const m = new T.Mesh(fGeo, new T.MeshBasicMaterial({color:c, transparent:true, opacity:.75, side:T.DoubleSide}));
      const a = Math.random()*Math.PI*2, r = 12 + Math.random()*22;
      m.position.set(Math.cos(a)*r, Math.random()*48-4, Math.sin(a)*r);
      m.userData = {a, r, sp:(.0006+Math.random()*.0012)*(Math.random()<.5?-1:1), rs:new T.Vector3(Math.random()*.02,Math.random()*.02,Math.random()*.02), y0:m.position.y, ph:Math.random()*6};
      m.scale.setScalar(.5+Math.random()*1.1); scene.add(m); floaters.push(m);
    }
  });
  // 星空
  const starG = new T.BufferGeometry(); const sp = [];
  for(let i=0;i<1400;i++){ const u=Math.random()*Math.PI*2, v=Math.random()*.5*Math.PI, r=260; sp.push(Math.cos(u)*Math.cos(v)*r, Math.sin(v)*r+10, Math.sin(u)*Math.cos(v)*r); }
  starG.setAttribute('position', new T.Float32BufferAttribute(sp,3));
  scene.add(new T.Points(starG, new T.PointsMaterial({color:0xdde6ff, size:.9, transparent:true, opacity:.8, fog:false})));

  // ---------- 烟花 ----------
  const fireworks = [];
  function burst(){
    const n = 160, pos = new Float32Array(n*3), vel = [];
    const c = new T.Color([COL.A,COL.B,COL.C,COL.gold,COL.aux][Math.random()*5|0]);
    const o = new T.Vector3((Math.random()-.5)*30, roofY + 14 + Math.random()*12, (Math.random()-.5)*20);
    for(let i=0;i<n;i++){ pos.set([o.x,o.y,o.z], i*3); const v = new T.Vector3().randomDirection ? new T.Vector3().randomDirection() : new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(); vel.push(v.multiplyScalar(.18+Math.random()*.12)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos,3));
    const p = new T.Points(g, new T.PointsMaterial({color:c, size:.55, transparent:true, opacity:1, blending:T.AdditiveBlending, depthWrite:false}));
    scene.add(p); fireworks.push({p, vel, life:0});
  }

  // ---------- 相机控制 ----------
  const cam = { y:18, dist:82, side:0, theta:.55, tilt:.16 };
  const tgt = { ...cam };
  let active = -99, finaleOn = false, t0 = performance.now(), drift = 0;
  let mouseX = 0, mouseY = 0;
  addEventListener('pointermove', e=>{ mouseX = e.clientX/innerWidth - .5; mouseY = e.clientY/innerHeight - .5; });

  API.go = function(o){
    // o: {level:-1..12|'all', dist, side, dim}
    const lv = o.level;
    if(lv === 'all'){ tgt.y = o.finale ? 27 : 17; tgt.dist = (o.dist||86) + (o.finale? 14 : 0); }
    else { tgt.y = levelY(lv) + (lv===12? 4 : FH/2); tgt.dist = o.dist || 30; }
    tgt.side = o.side ?? 0; tgt.tilt = o.tilt ?? (lv==='all'? .14 : .1);
    if(o.theta!=null) tgt.theta = o.theta;
    active = lv; finaleOn = !!o.finale;
    floors.forEach(f=>{
      const on = f.lv === lv;
      f.mats.forEach(m=>{ if(m.emissiveMap){ m.emissive.set(on?0xffd27a:0xffffff); m.emissiveIntensity = on?1.25:.5; }});
      f.truss.material.color.set(on?0xffd27a:0x7cc4ff); f.truss.material.opacity = on?1:.6;
      f.lbl.material.opacity = (lv==='all'||on)?1:.45;
      f.lbl.scale.multiplyScalar(1); f.lbl.userData.on = on;
    });
    stones.forEach(s=>{ s.material.emissiveIntensity = lv===-1? 1.4 : .5; });
    carTarget = lv==='all'? levelY(0)+1.4 : Math.max(levelY(-1)+.5, levelY(Math.min(lv,12)) + 1.4);
  };
  let carTarget = levelY(0)+1.4;

  function resize(){ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); }
  addEventListener('resize', resize);

  const tmp = new T.Vector3();
  let lastBurst = 0;
  function loop(now){
    requestAnimationFrame(loop);
    const dt = Math.min(50, now - t0); t0 = now; const k = 1 - Math.pow(.0025, dt/1000);
    drift += dt*0.00003;
    for(const key of ['y','dist','side','tilt']) cam[key] += (tgt[key]-cam[key]) * k;
    cam.theta += (tgt.theta - cam.theta) * k;
    const th = cam.theta + Math.sin(drift*3)*.22 + mouseX*.18;
    const target = new T.Vector3(0, cam.y, 0);
    const pos = new T.Vector3(Math.sin(th)*cam.dist, cam.y + cam.dist*cam.tilt - mouseY*3, Math.cos(th)*cam.dist);
    // 侧向偏移，让大楼出现在画面一侧
    const right = new T.Vector3().subVectors(target, pos).cross(new T.Vector3(0,1,0)).normalize();
    const off = right.multiplyScalar(-cam.side * cam.dist * .42);
    camera.position.copy(pos).add(off); camera.lookAt(tmp.copy(target).add(off));

    sculpt.rotation.y += dt*0.0004;
    sculpt.children.forEach((w,i)=>{ if(w.userData.base){ const pulse = (Math.sin(now*.002 + i)*.5+.5); w.position.z = w.userData.base.z + (finaleOn? pulse*.8 : 0); }});
    beams.forEach((b,i)=>{ b.material.opacity = (finaleOn?.16:.06) + Math.sin(now*.001+i*2)*.03; b.rotation.z = Math.PI + Math.sin(now*.0004+i*2)*.25; });
    car.position.y += (carTarget - car.position.y) * (1 - Math.pow(.02, dt/1000));
    floors.forEach(f=>{ if(f.lbl.userData.on){ const s = 1 + Math.sin(now*.004)*.05; f.lbl.material.rotation = 0; f.lbl.position.x = W/2 + 3.6 + Math.sin(now*.003)*.15; }});
    floaters.forEach(m=>{ const u = m.userData; u.a += u.sp*dt*.06; m.position.x = Math.cos(u.a)*u.r; m.position.z = Math.sin(u.a)*u.r; m.position.y = u.y0 + Math.sin(now*.001+u.ph)*1.2; m.rotation.x += u.rs.x; m.rotation.y += u.rs.y; });
    (scene.userData.rings||[]).forEach(r=>r.rotation.z += r.userData.spin*dt*.06);
    hook.position.y = 52-14 + Math.sin(now*.0008)*3; cable.geometry.setFromPoints([new T.Vector3(18,52,0), new T.Vector3(18,hook.position.y+1,0)]);
    crane.rotation.y = -.5 + Math.sin(now*.00015)*.35;
    if(finaleOn && now - lastBurst > 700){ burst(); lastBurst = now; }
    for(let i=fireworks.length-1;i>=0;i--){
      const f = fireworks[i]; f.life += dt; const arr = f.p.geometry.attributes.position.array;
      for(let j=0;j<f.vel.length;j++){ const v=f.vel[j]; arr[j*3]+=v.x*dt*.06; arr[j*3+1]+=v.y*dt*.06; arr[j*3+2]+=v.z*dt*.06; v.y -= .00009*dt; v.multiplyScalar(.995); }
      f.p.geometry.attributes.position.needsUpdate = true; f.p.material.opacity = Math.max(0, 1 - f.life/1800);
      if(f.life > 1800){ scene.remove(f.p); f.p.geometry.dispose(); fireworks.splice(i,1); }
    }
    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
  API.ready = true;
})();
