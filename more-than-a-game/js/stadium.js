/* =========================================================
   Unit 8 More Than a Game · 3D 校运会体育场
   400 m 标准跑道 + 看台 + 解说间 + 终点龙门 + 大屏
   4×100 m 接力按课文剧情模拟：领先 → 交棒 → 掉棒 → 捡棒 → 追赶 → 并肩冲线 → 回看判定
   ========================================================= */
(function(){
  const API = { ready:false, onCaption:null, onRaceEnd:null };
  window.Stadium = API;
  if(!window.THREE) return;
  const T = THREE;
  let renderer;
  try{ renderer = new T.WebGLRenderer({canvas:document.getElementById('gl'), antialias:true, powerPreference:'high-performance'}); }catch(e){ console.warn('WebGL unavailable'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, innerWidth/innerHeight, .1, 1500);
  const V = (x,y,z)=>new T.Vector3(x,y,z);
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp = (a,b,t)=>a+(b-a)*t;
  const ease = t => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const FONT = '"Bahnschrift","Arial Narrow","Microsoft YaHei",sans-serif';
  function canvasTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = maxAniso; t._c = c; t._g = g; return t; }
  const std = (color, o={}) => new T.MeshStandardMaterial(Object.assign({color, roughness:.75}, o));

  /* ---------- 天空 ---------- */
  { const geo = new T.SphereGeometry(800, 32, 16);
    const mat = new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, uniforms:{},
      vertexShader:'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:'varying vec3 vp; void main(){ float h = vp.y; vec3 top = vec3(.18,.45,.86); vec3 hor = vec3(.78,.88,.98); vec3 c = mix(hor, top, smoothstep(0.,.55,h)); c = mix(c, vec3(.92,.94,.96), smoothstep(.02,-.1,h)); gl_FragColor = vec4(c,1.); }' });
    scene.add(new T.Mesh(geo, mat)); }
  // 云
  const cloudTex = canvasTex(256, 128, (g,w,h)=>{ for(let i=0;i<14;i++){ const x = 40+Math.random()*176, y = 50+Math.random()*40, r = 22+Math.random()*30; const gr = g.createRadialGradient(x,y,1,x,y,r); gr.addColorStop(0,'rgba(255,255,255,.95)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); } });
  const clouds = []; for(let i=0;i<16;i++){ const s = new T.Sprite(new T.SpriteMaterial({map:cloudTex, transparent:true, depthWrite:false, opacity:.9})); const a = Math.random()*6.28, r = 300+Math.random()*250; s.position.set(Math.cos(a)*r, 90+Math.random()*80, Math.sin(a)*r); s.scale.set(160+Math.random()*120, 60+Math.random()*40, 1); scene.add(s); clouds.push(s); }

  /* ---------- 灯光 ---------- */
  scene.add(new T.HemisphereLight(0xdfefff, 0x6b8a4a, .75));
  const sun = new T.DirectionalLight(0xfff2dc, 1.25); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left:-60, right:60, top:60, bottom:-60, near:1, far:300}); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
  scene.add(sun); scene.add(sun.target);

  /* ---------- 跑道几何 ---------- */
  const A = 42.195;                       // 直道半长（84.39 m）
  const R0 = 36.8, LW = 1.22, NL = 8;     // 第 1 道跑进线半径、道宽、道数
  const laneR = i => R0 + LW*i;
  const loopLen = R => 4*A + 2*Math.PI*R;
  // u：沿该道的弧长，从主直道起点 (-A, +R) 出发，逆时针（内侧在左）
  function loopPoint(R, u){ const L = loopLen(R); u = ((u % L) + L) % L;
    if(u < 2*A) return [ -A + u, R, 1, 0 ];
    u -= 2*A; if(u < Math.PI*R){ const th = u/R; return [ A + R*Math.sin(th), R*Math.cos(th), Math.cos(th), -Math.sin(th) ]; }
    u -= Math.PI*R; if(u < 2*A) return [ A - u, -R, -1, 0 ];
    u -= 2*A; const th = u/R; return [ -A - R*Math.sin(th), -R*Math.cos(th), -Math.cos(th), Math.sin(th) ]; }
  const FIN_U = 2*A;                      // 终点在主直道末端 x = +A
  // 第 lane 道、本道跑过 s 米 (0..400) 时的位置
  const lanePos = (lane, s, off=0) => { const R = laneR(lane) + off; const [x,z,tx,tz] = loopPoint(R, FIN_U - 400 + s); return {x, z, tx, tz}; };

  /* ---------- 地面与跑道纹理 ---------- */
  const TW = 200, TH = 112, PX = 15.36;  // 纹理覆盖 x∈[-100,100], z∈[-56,56]
  const trackTex = canvasTex(TW*PX, TH*PX, (g,w,h)=>{
    const X = x => (x+TW/2)*PX, Z = z => (z+TH/2)*PX;
    // 草地底色 + 割草条纹
    g.fillStyle = '#4f8f3a'; g.fillRect(0,0,w,h);
    for(let i=0;i<20;i++){ g.fillStyle = i%2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(X(-A-36) + i*(2*A+72)/20*PX, 0, (2*A+72)/20*PX, h); }
    const path = (R)=>{ g.beginPath(); g.moveTo(X(-A), Z(R)); g.lineTo(X(A), Z(R)); g.arc(X(A), Z(0), R*PX, Math.PI/2, -Math.PI/2, true); g.lineTo(X(-A), Z(-R)); g.arc(X(-A), Z(0), R*PX, -Math.PI/2, Math.PI/2, true); g.closePath(); };
    // 塑胶跑道
    const Rin = R0 - .3, Rout = Rin + LW*NL;
    path(Rout + .6); g.fillStyle = '#b5482f'; g.fill();
    path(Rin - .15); g.fillStyle = '#ffffff'; g.fill();
    path(Rin - .1 - .05); g.fillStyle = '#4f8f3a'; g.fill();
    // 内场草皮条纹
    g.save(); path(Rin - .2); g.clip(); for(let i=0;i<14;i++){ g.fillStyle = i%2 ? '#559a3e' : '#4a8a36'; g.fillRect(X(-A-40) + i*(2*A+80)/14*PX, 0, (2*A+80)/14*PX, h); }
      // 足球场线
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.strokeRect(X(-52), Z(-32), 104*PX, 64*PX); g.beginPath(); g.moveTo(X(0), Z(-32)); g.lineTo(X(0), Z(32)); g.stroke(); g.beginPath(); g.arc(X(0), Z(0), 9.15*PX, 0, 7); g.stroke();
      g.strokeRect(X(-52), Z(-20.15), 16.5*PX, 40.3*PX); g.strokeRect(X(52-16.5), Z(-20.15), 16.5*PX, 40.3*PX);
    g.restore();
    // 塑胶颗粒噪点
    const img = g.getImageData(0,0,w,h); const d = img.data;
    for(let i=0;i<d.length;i+=4){ if(d[i] > 150 && d[i+1] < 100){ const n = (Math.random()-.5)*26; d[i]+=n; d[i+1]+=n*.6; d[i+2]+=n*.5; } }
    g.putImageData(img,0,0);
    // 分道线
    g.strokeStyle = '#f6f1ea'; g.lineWidth = 1.3;
    for(let i=0;i<=NL;i++){ path(Rin + LW*i); g.stroke(); }
    // 终点线 + 道次号
    g.fillStyle = '#ffffff'; g.fillRect(X(A)-1.2*PX/2, Z(Rin), .3*PX, LW*NL*PX);
    g.font = `700 ${Math.round(.9*PX)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for(let i=0;i<NL;i++){ g.save(); g.translate(X(A-3), Z(laneR(i))); g.rotate(-Math.PI/2); g.fillStyle = '#ffffff'; g.fillText(String(i+1), 0, 0); g.restore(); }
    // 每道起跑线（梯形起跑）与接力区标志
    const mark = (lane, s, col, len=LW, wpx=1.6)=>{ const p = lanePos(lane, s); const nx = -p.tz, nz = p.tx; g.strokeStyle = col; g.lineWidth = wpx; g.beginPath(); g.moveTo(X(p.x - nx*len/2*-1), Z(p.z - nz*len/2*-1)); g.lineTo(X(p.x + nx*len/2*-1 - nx*0), Z(p.z + nz*len/2*-1)); g.stroke(); };
    for(let i=0;i<NL;i++){
      const seg = (s, col, wpx)=>{ const R1 = laneR(i)-LW/2+.05, R2 = laneR(i)+LW/2-.05; const [x1,z1] = loopPoint(R1, FIN_U-400+s + (R1-laneR(i))*0), [x2,z2] = loopPoint(R2, FIN_U-400+s); const [xm,zm] = loopPoint(laneR(i), FIN_U-400+s);
        // 横跨本道：沿法线
        const p = lanePos(i, s); const nx = p.tz, nz = -p.tx; g.strokeStyle = col; g.lineWidth = wpx; g.beginPath(); g.moveTo(X(p.x + nx*LW/2), Z(p.z + nz*LW/2)); g.lineTo(X(p.x - nx*LW/2), Z(p.z - nz*LW/2)); g.stroke(); };
      seg(0, '#ffffff', 2.2);
      [100,200,300].forEach(s=>{ seg(s-10, '#f2d23c', 1.6); seg(s+10, '#f2d23c', 1.6); seg(s, '#ffffff', 1); });
    }
    g.font = `800 ${Math.round(2.2*PX)}px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.92)';
    g.save(); g.translate(X(A+4), Z(laneR(3.5))); g.rotate(-Math.PI/2); g.fillText('FINISH', 0, 0); g.restore();
  });
  trackTex.anisotropy = maxAniso;
  const ground = new T.Mesh(new T.PlaneGeometry(1400, 1400), std(0x5e8f45, {roughness:1})); ground.rotation.x = -Math.PI/2; ground.position.y = -.05; ground.receiveShadow = true; scene.add(ground);
  const trackMesh = new T.Mesh(new T.PlaneGeometry(TW, TH), new T.MeshStandardMaterial({map:trackTex, roughness:.92})); trackMesh.rotation.x = -Math.PI/2; trackMesh.receiveShadow = true; scene.add(trackMesh);
  // 外圈混凝土平台
  { const ring = new T.Mesh(new T.PlaneGeometry(260, 170), std(0xb9b4aa, {roughness:.95})); ring.rotation.x = -Math.PI/2; ring.position.y = -.02; ring.receiveShadow = true; scene.add(ring); }
  // 球门
  [-1,1].forEach(s=>{ const g = new T.Group(); g.position.set(s*52, 0, 0); g.rotation.y = s>0 ? Math.PI : 0; scene.add(g); const m = std(0xffffff, {roughness:.4});
    [[-3.66],[3.66]].forEach(([z])=>{ const p = new T.Mesh(new T.CylinderGeometry(.06,.06,2.44,8), m); p.position.set(0,1.22,z); p.castShadow = true; g.add(p); });
    const bar = new T.Mesh(new T.CylinderGeometry(.06,.06,7.32,8), m); bar.rotation.x = Math.PI/2; bar.position.y = 2.44; g.add(bar);
    const net = new T.Mesh(new T.PlaneGeometry(7.32, 2.44, 10, 4), new T.MeshBasicMaterial({color:0xffffff, wireframe:true, transparent:true, opacity:.35})); net.position.set(-1.2, 1.22, 0); net.rotation.y = Math.PI/2; g.add(net); });

  /* ---------- 看台（主看台在 +z，含解说间；对面看台含大屏） ---------- */
  const crowdBodies = [], crowdHeads = [];
  const crowdData = [];
  const SKIN = [0xf1c9a5, 0xe8b88f, 0xd9a57c, 0xf3d2b4];
  const SHIRT = [0xe94b3c, 0x2f6fd6, 0xf5c242, 0x2fa36b, 0xffffff, 0xf08a2c, 0x7b5bd6, 0x1d2a44, 0xe94b3c, 0x2f6fd6];
  function stand(cz, dir, len, rows, cx=0){
    const g = new T.Group(); g.position.set(cx, 0, cz); if(dir<0) g.rotation.y = Math.PI; scene.add(g);
    const conc = std(0xd8d4cc, {roughness:.9}); const seatMat = std(0x2b5fb8, {roughness:.5});
    for(let r=0;r<rows;r++){ const step = new T.Mesh(new T.BoxGeometry(len, .55*(r+1), 1.1), conc); step.position.set(0, .55*(r+1)/2, r*1.1); step.receiveShadow = true; g.add(step); }
    const back = new T.Mesh(new T.BoxGeometry(len, .55*rows+4, .5), conc); back.position.set(0, (.55*rows+4)/2, rows*1.1); g.add(back);
    // 顶棚
    const roof = new T.Mesh(new T.BoxGeometry(len+4, .4, rows*1.1+5), std(0xf4f4f2, {roughness:.5, metalness:.2})); roof.position.set(0, .55*rows+6.5, rows*1.1/2-1.5); roof.rotation.x = .06; g.add(roof);
    for(let k=-2;k<=2;k++){ const col = new T.Mesh(new T.CylinderGeometry(.25,.3,.55*rows+6.5,10), std(0xe9e9e9, {metalness:.4, roughness:.4})); col.position.set(k*len/4.2, (.55*rows+6.5)/2, rows*1.1+.2); g.add(col); }
    // 座位与观众（实例化）
    const n = Math.floor(len/.62)*rows; const bodyGeo = new T.CylinderGeometry(.17,.2,.55,6); bodyGeo.translate(0,.28,0); const headGeo = new T.SphereGeometry(.12, 8, 6);
    const bodies = new T.InstancedMesh(bodyGeo, std(0xffffff, {roughness:.8}), n), heads = new T.InstancedMesh(headGeo, std(0xffffff, {roughness:.7}), n);
    const seats = new T.InstancedMesh(new T.BoxGeometry(.48,.12,.45), seatMat, n);
    const m4 = new T.Matrix4(), c = new T.Color(); let k = 0;
    for(let r=0;r<rows;r++) for(let i=0;i<Math.floor(len/.62);i++){
      const x = -len/2 + .31 + i*.62, y = .55*(r+1), z = r*1.1 + .1;
      m4.makeTranslation(x, y+.06, z); seats.setMatrixAt(k, m4);
      const filled = Math.random() < .82; const sc = filled ? 1 : 0.0001;
      const base = new T.Matrix4().makeTranslation(x, y+.12, z).multiply(new T.Matrix4().makeScale(sc,sc,sc));
      bodies.setMatrixAt(k, base); bodies.setColorAt(k, c.setHex(SHIRT[(Math.random()*SHIRT.length)|0]));
      const hm = new T.Matrix4().makeTranslation(x, y+.12+.68, z).multiply(new T.Matrix4().makeScale(sc,sc,sc)); heads.setMatrixAt(k, hm); heads.setColorAt(k, c.setHex(SKIN[(Math.random()*4)|0]));
      crowdData.push({mesh:bodies, head:heads, k, x, y:y+.12, z, ph:Math.random()*6.28, sc, g}); k++; }
    g.add(seats); g.add(bodies); g.add(heads); crowdBodies.push(bodies); crowdHeads.push(heads);
    return g;
  }
  const mainStand = stand(52, 1, 150, 14);     // 主看台（+z，面向跑道）
  const backStand = stand(-52, -1, 110, 10);   // 对面看台

  /* ---------- 解说间（主看台顶部，靠近终点） ---------- */
  const booth = new T.Group(); booth.position.set(A-8, 8.2, 63.5); scene.add(booth);
  { const glass = new T.MeshPhysicalMaterial({color:0xbfdcff, transparent:true, opacity:.18, roughness:.05, metalness:.1, side:T.DoubleSide});
    const frame = std(0x1f2a3c, {metalness:.5, roughness:.4});
    const floorB = new T.Mesh(new T.BoxGeometry(9, .3, 5), std(0x3a3f4a)); booth.add(floorB);
    const roofB = new T.Mesh(new T.BoxGeometry(9.4, .3, 5.4), frame); roofB.position.y = 3.2; booth.add(roofB);
    const backW = new T.Mesh(new T.BoxGeometry(9, 3.2, .2), std(0x26324a)); backW.position.set(0,1.6,2.4); booth.add(backW);
    const front = new T.Mesh(new T.PlaneGeometry(9, 2.2), glass); front.position.set(0, 2.1, -2.5); booth.add(front);
    [-4.5,4.5].forEach(x=>{ const s = new T.Mesh(new T.BoxGeometry(.2, 3.2, 5), glass); s.position.set(x,1.6,0); booth.add(s); });
    const sill = new T.Mesh(new T.BoxGeometry(9, 1, .2), frame); sill.position.set(0,.5,-2.5); booth.add(sill);
    const sign = new T.Mesh(new T.PlaneGeometry(4.2, .7), new T.MeshBasicMaterial({map:canvasTex(512,86,(g,w,h)=>{ g.fillStyle = '#d62b2b'; g.fillRect(0,0,w,h); g.fillStyle = '#fff'; g.font = `800 52px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('● LIVE  BROADCAST', w/2, h/2+2); }), toneMapped:false}));
    sign.position.set(0, 3.0, -2.62); sign.rotation.y = Math.PI; booth.add(sign);
    // 解说台
    const desk = new T.Mesh(new T.BoxGeometry(7, .9, 1.2), std(0x2d3a52, {roughness:.5})); desk.position.set(0, .6, -1.3); booth.add(desk);
    const deskTop = new T.Mesh(new T.BoxGeometry(7.2, .06, 1.4), std(0xd9dde4, {roughness:.3})); deskTop.position.set(0, 1.07, -1.3); booth.add(deskTop); }
  // 解说间监视器：实时画面（离屏渲染）
  const rt = new T.WebGLRenderTarget(640, 360, {encoding:T.sRGBEncoding}); const tvCam = new T.PerspectiveCamera(30, 16/9, .1, 800);
  const monitors = [];
  [-1.05, 1.05].forEach(x=>{ const m = new T.Group(); m.position.set(x, 1.32, -1.7); booth.add(m);
    const bez = new T.Mesh(new T.BoxGeometry(.92, .54, .05), std(0x111111, {roughness:.3})); m.add(bez);
    const scr = new T.Mesh(new T.PlaneGeometry(.86, .48), new T.MeshBasicMaterial({map:rt.texture, toneMapped:false})); scr.position.z = .035; m.add(scr);
    m.rotation.x = -.12; m.rotation.y = x > 0 ? -.2 : .2; monitors.push(m); });
  // 麦克风
  [-1.1, 1.1].forEach(x=>{ const mic = new T.Group(); mic.position.set(x, 1.1, -1.0); booth.add(mic); const st = new T.Mesh(new T.CylinderGeometry(.015,.015,.4,6), std(0x222222)); st.position.y = .2; st.rotation.x = .5; mic.add(st); const hd = new T.Mesh(new T.SphereGeometry(.06,10,8), std(0x333333, {roughness:.3})); hd.position.set(0,.37,.18); mic.add(hd); });

  /* ---------- 人物（写意卡通风的运动员模型） ---------- */
  const skinMats = SKIN.map(c=>std(c, {roughness:.65}));
  const hairMat = std(0x2a1d16, {roughness:.8});
  const shoeMat = std(0xf5f5f5, {roughness:.5});
  function bibTex(num, col){ return canvasTex(128, 128, (g,w,h)=>{ g.fillStyle = '#ffffff'; g.fillRect(0,0,w,h); g.strokeStyle = '#222'; g.lineWidth = 4; g.strokeRect(4,4,w-8,h-8); g.fillStyle = col; g.font = `800 76px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num, w/2, h/2+4); }); }
  function person(o){
    const g = new T.Group(); const skin = skinMats[o.skin ?? (Math.random()*4|0)];
    const jersey = std(o.color, {roughness:.6}); const shorts = std(o.shorts ?? o.color, {roughness:.7});
    const hips = new T.Group(); hips.position.y = .95; g.add(hips);
    const torso = new T.Group(); hips.add(torso);
    const body = new T.Mesh(new T.CylinderGeometry(.19,.15,.56,12), jersey); body.position.y = .3; body.castShadow = true; torso.add(body);
    const pelvis = new T.Mesh(new T.CylinderGeometry(.155,.16,.18,12), shorts); pelvis.position.y = -.02; pelvis.castShadow = true; hips.add(pelvis);
    if(o.bib){ const bib = new T.Mesh(new T.PlaneGeometry(.2,.2), new T.MeshStandardMaterial({map:bibTex(o.bib, o.bibColor||'#d22'), roughness:.8})); bib.position.set(0,.32,.172); bib.rotation.x = -.07; torso.add(bib);
      const bib2 = bib.clone(); bib2.position.z = -.172; bib2.rotation.y = Math.PI; torso.add(bib2); }
    const neck = new T.Group(); neck.position.y = .6; torso.add(neck);
    const head = new T.Mesh(new T.SphereGeometry(.13, 18, 14), skin); head.position.y = .14; head.scale.set(1,1.1,1); head.castShadow = true; neck.add(head);
    const hair = new T.Mesh(new T.SphereGeometry(.137, 16, 10, 0, Math.PI*2, 0, Math.PI*.55), o.hair ? std(o.hair) : hairMat); hair.position.y = .16; hair.rotation.x = -.25; neck.add(hair);
    if(o.ponytail){ const pt = new T.Mesh(new T.SphereGeometry(.07, 10, 8), hairMat); pt.position.set(0,.16,-.15); pt.scale.set(1,1.6,1); neck.add(pt); }
    const eyeM = std(0x1a1a1a, {roughness:.3}); [-.045,.045].forEach(x=>{ const e = new T.Mesh(new T.SphereGeometry(.018,8,6), eyeM); e.position.set(x,.16,.122); neck.add(e); });
    const limb = (r1, r2, len, mat)=>{ const geo = new T.CylinderGeometry(r1, r2, len, 10); geo.translate(0, -len/2, 0); const m = new T.Mesh(geo, mat); m.castShadow = true; return m; };
    const arms = [-1,1].map(s=>{ const sh = new T.Group(); sh.position.set(s*.24, .52, 0); torso.add(sh);
      const sleeve = new T.Mesh(new T.SphereGeometry(.075, 10, 8), jersey); sh.add(sleeve);
      const up = limb(.05,.045,.29, skin); sh.add(up); const el = new T.Group(); el.position.y = -.29; sh.add(el);
      const lo = limb(.045,.04,.27, skin); el.add(lo); const hand = new T.Mesh(new T.SphereGeometry(.05,8,6), skin); hand.position.y = -.29; el.add(hand);
      const handPt = new T.Object3D(); handPt.position.y = -.3; el.add(handPt);
      return {sh, el, handPt}; });
    const legs = [-1,1].map(s=>{ const hp = new T.Group(); hp.position.set(s*.09, -.05, 0); hips.add(hp);
      const th = limb(.075,.06,.44, skin); hp.add(th); const sh2 = new T.Mesh(new T.CylinderGeometry(.08,.08,.16,10), shorts); sh2.position.y = -.07; hp.add(sh2);
      const kn = new T.Group(); kn.position.y = -.44; hp.add(kn); const sn = limb(.058,.045,.44, skin); kn.add(sn);
      const shoe = new T.Mesh(new T.BoxGeometry(.1,.08,.24), o.shoe ? std(o.shoe) : shoeMat); shoe.position.set(0,-.47,.05); shoe.castShadow = true; kn.add(shoe);
      return {hp, kn}; });
    g.userData = {hips, torso, neck, arms, legs, ph:Math.random()*6, pose:'stand', blend:0};
    return g;
  }
  // 姿态：run(phase, amt) / stand / set（起跑蹲踞）/ pick（弯腰捡棒）/ shock（双手抱头）/ cheer（双臂高举）/ wave / mic
  function pose(p, kind, ph=0, t=0){
    const u = p.userData; const {hips, torso, neck, arms, legs} = u;
    let hy = .95, tl = 0, a = [[0,0],[0,0]], l = [[0,0],[0,0]], sx = [0,0];
    if(kind==='run'){ const s = Math.sin(ph), c = Math.cos(ph);
      tl = .22; hy = .93 + Math.abs(c)*.05;
      l = [[ s*.95, .25+Math.max(0, -Math.sin(ph-1.2))*1.3 ], [ -s*.95, .25+Math.max(0, Math.sin(ph-1.2))*1.3 ]];
      a = [[ -s*1.0, -1.45 ], [ s*1.0, -1.45 ]]; }
    else if(kind==='jog'){ const s = Math.sin(ph); tl = .1; hy = .94; l = [[s*.45,.2+Math.max(0,-s)*.5],[-s*.45,.2+Math.max(0,s)*.5]]; a = [[-s*.5,-1.2],[s*.5,-1.2]]; }
    else if(kind==='set'){ hy = .62; tl = .95; l = [[ -1.3, 1.6 ], [ -.4, 1.25 ]]; a = [[ -1.05, 0 ], [ -1.05, 0 ]]; }
    else if(kind==='ready'){ hy = .9; tl = .35; l = [[.35,.35],[-.25,.25]]; a = [[.6,-.6],[-.5,-.4]]; }
    else if(kind==='pick'){ hy = .62; tl = 1.15; l = [[ -.9, 1.5 ], [ -.3, 1.0 ]]; a = [[ -1.4, -.1 ], [ -.6, -.6 ]]; }
    else if(kind==='shock'){ hy = .95; tl = -.05; a = [[ -2.6, -2.1 ], [ -2.6, -2.1 ]]; sx = [.5,-.5]; }
    else if(kind==='cheer'){ const b = Math.abs(Math.sin(t*6))*.12; hy = .95 + b; a = [[ -2.9, -.2 ], [ -2.9, -.2 ]]; sx = [.35,-.35]; }
    else if(kind==='wave'){ a = [[ 0, 0 ], [ -2.6, -.4 + Math.sin(t*7)*.35 ]]; sx = [0,-.3]; }
    else if(kind==='mic'){ a = [[ -.9, -1.6 ], [ 0, 0 ]]; }
    else { const br = Math.sin(t*1.6 + u.ph)*.02; a = [[ .05+br, -.1 ], [ -.05-br, -.1 ]]; }
    hips.position.y = hy; torso.rotation.x = tl; neck.rotation.x = -tl*.6;
    arms.forEach((ar,i)=>{ ar.sh.rotation.x = a[i][0]; ar.el.rotation.x = a[i][1]; ar.sh.rotation.z = sx[i] || (i ? -.08 : .08); });
    legs.forEach((lg,i)=>{ lg.hp.rotation.x = -l[i][0]; lg.kn.rotation.x = l[i][1]; });
  }
  // 名牌
  function nameTag(text, col){ const t = canvasTex(512, 128, (g,w,h)=>{ g.font = `800 60px ${FONT}`; const tw = g.measureText(text).width + 60; g.fillStyle = col; const x0 = (w-tw)/2; g.beginPath(); g.roundRect ? g.roundRect(x0, 18, tw, 92, 20) : g.rect(x0,18,tw,92); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w/2, 66); });
    const s = new T.Sprite(new T.SpriteMaterial({map:t, depthTest:false, transparent:true})); s.scale.set(2.2, .55, 1); s.renderOrder = 10; s.center.set(.5, 0); return s; }

  /* ---------- 接力队伍 ---------- */
  const TEAMS = [
    {id:'c3', cls:'Class 3', lane:2, color:0x2fa36b, hex:'#2fa36b', speeds:[9.05, 9.1, 9.0, 8.9], names:['','','','']},
    {id:'c1', cls:'Class 1', lane:3, color:0xd93a32, hex:'#d93a32', speeds:[9.5, 9.4, 9.9, 9.85], names:['Wang Yaming','Peter','Han Lin','Teng Fei'], drop:{at:200, dur:2.4}},
    {id:'c5', cls:'Class 5', lane:4, color:0x2f6fd6, hex:'#2f6fd6', speeds:[9.2, 9.25, 9.35, 8.8], names:['','','Li Lei','Xie Tao']},
    {id:'c2', cls:'Class 2', lane:5, color:0xf2b632, hex:'#e0a21c', speeds:[9.0, 9.0, 8.95, 8.9], names:['','','','']}
  ];
  const DT = 1/60, TMAX = 52;
  function simulate(team){ const arr = new Float32Array(Math.ceil(TMAX/DT)+2); let s = 0, legT0 = 0, stallUntil = -1, dropped = false, restart = 0; const ts = {};
    for(let i=0;i<arr.length;i++){ const t = i*DT; arr[i] = s; if(s >= 400) { arr[i] = 400 + (t - ts.fin)*team.speeds[3]*.0; continue; }
      const leg = Math.min(3, Math.floor(s/100));
      if(team.drop && !dropped && s >= team.drop.at){ dropped = true; stallUntil = t + team.drop.dur; restart = stallUntil; ts.drop = t; }
      if(t < stallUntil) continue;
      let v = team.speeds[leg];
      if(leg===0) v *= 1 - Math.exp(-t/.9);
      if(dropped && t - restart < 3) v *= 1 - Math.exp(-(t-restart)/.7);
      const s0 = s; s += v*DT;
      [100,200,300].forEach(m=>{ if(s0 < m && s >= m) ts['h'+m] = t; });
      if(s >= 400 && ts.fin == null){ ts.fin = t - (s-400)/v; s = 400; }
    } return {arr, ts}; }
  let SIM = {};
  { TEAMS.forEach(tm=>SIM[tm.id] = simulate(tm));
    // 让 Class 5 与 Class 1 几乎同时冲线（腾飞以 0.02 s 险胜）
    const c5 = TEAMS[2], target = SIM.c1.ts.fin + .02; let lo = 7, hi = 11;
    for(let k=0;k<40;k++){ c5.speeds[3] = (lo+hi)/2; const r = simulate(c5); if(r.ts.fin > target) lo = c5.speeds[3]; else hi = c5.speeds[3]; }
    SIM.c5 = simulate(c5); }
  const TF = SIM.c1.ts.fin, TDROP = SIM.c1.ts.drop;
  const sAt = (id, t)=>{ const a = SIM[id].arr; if(t <= 0) return 0; const f = t/DT, i = Math.floor(f); if(i >= a.length-1) return a[a.length-1]; return lerp(a[i], a[i+1], f-i); };

  // 创建运动员
  const runners = []; // {team, leg, mesh, tag}
  const batons = {};
  TEAMS.forEach((tm,ti)=>{
    for(let leg=0;leg<4;leg++){ const m = person({color:tm.color, shorts:0x1b2233, bib:tm.cls.replace('Class ',''), bibColor:tm.hex, skin:(ti+leg)%4, hair: leg===1 && tm.id==='c1' ? 0xc89a4a : null});
      scene.add(m); const r = {team:tm, leg, mesh:m, tag:null, prevP:null};
      if(tm.names[leg]){ r.tag = nameTag(tm.names[leg], tm.hex); r.tag.position.y = 2.05; m.add(r.tag); r.tag.visible = false; }
      runners.push(r); }
    const b = new T.Mesh(new T.CylinderGeometry(.022,.022,.3,10), std(tm.id==='c1' ? 0xffd23f : 0xe8e8e8, {metalness:.6, roughness:.25})); b.castShadow = true; scene.add(b); batons[tm.id] = b;
  });
  const runnerOf = (id, leg)=>runners.find(r=>r.team.id===id && r.leg===leg);

  // 根据比赛时间 t 摆放所有运动员
  let raceT = -12; const tmpV = new T.Vector3();
  function placeRace(t, now){
    TEAMS.forEach(tm=>{
      const s = sAt(tm.id, t); const drop = tm.drop && t >= SIM[tm.id].ts.drop && t < SIM[tm.id].ts.drop + tm.drop.dur;
      for(let leg=0;leg<4;leg++){ const r = runnerOf(tm.id, leg); const m = r.mesh; const start = leg*100;
        let p, kind = 'stand', ph = 0, side = 0;
        if(leg===0 && t <= 0){ p = 0; kind = t > -3 ? 'set' : 'stand'; }
        else if(s < start - 12){ p = start; kind = t > -3 && t > 0 ? 'ready' : 'stand'; side = .18; }
        else if(s < start){ // 接力区：接棒人开始起跑
          p = start - 1 + Math.max(0, (s - (start-12)))*.18; kind = 'jog'; ph = p*2.6; side = .18; }
        else if(s < start + 100 || leg===3){ p = Math.max(s, start); kind = s >= 400 ? 'stand' : 'run'; ph = p/2.25*Math.PI*2; side = 0;
          if(tm.drop && leg===2 && t < SIM[tm.id].ts.drop + tm.drop.dur){ // 韩林：等待与捡棒
            const td = SIM[tm.id].ts.drop; p = 201.2; kind = t < td + .5 ? 'shock' : t < td + 1.9 ? 'pick' : 'run'; ph = 0; side = .18; }
          if(s >= 400){ const over = (t - SIM[tm.id].ts.fin); p = 400 + Math.min(14, Math.max(0, over)*8 - over*over*.3); kind = over < 1.6 ? 'run' : 'stand'; ph = p/2.25*Math.PI*2; if(tm.id==='c1' && over > 3.5 && raceMode!=='replay') kind = 'cheer'; }
        }
        else { // 已交棒：减速停下
          const over = s - (start+100); p = start + 100 + Math.min(9, over*.45); kind = over < 18 ? 'jog' : 'stand'; ph = p*2.6; side = -.5;
          if(tm.drop && leg===1 && drop){ p = 200.2; kind = 'shock'; }
        }
        const lp = lanePos(tm.lane, Math.max(0,p), side*LW);
        m.position.set(lp.x, 0, lp.z); m.rotation.y = Math.atan2(lp.tx, lp.tz);
        pose(m, kind, ph, now/1000);
        r.p = p; r.kind = kind;
      }
      // 接力棒
      const b = batons[tm.id]; let carrier = runnerOf(tm.id, Math.min(3, Math.floor(Math.max(0,s)/100)));
      if(drop){ const td = SIM[tm.id].ts.drop, k = clamp((t - td)/.5, 0, 1); const p0 = lanePos(tm.lane, 200.6, .05*LW);
        if(t < td + 1.5){ b.position.set(p0.x, lerp(1.0, .03, k*k), p0.z); b.rotation.set(Math.PI/2, Math.atan2(p0.tx,p0.tz) + k*2.2, 0); }
        else { carrier = runnerOf(tm.id, 2); carrier.mesh.userData.arms[1].handPt.getWorldPosition(tmpV); b.position.copy(tmpV); b.rotation.set(0,0,0); }
      } else { carrier.mesh.updateMatrixWorld(true); carrier.mesh.userData.arms[1].handPt.getWorldPosition(tmpV); b.position.copy(tmpV); b.quaternion.copy(carrier.mesh.quaternion); b.rotateX(Math.PI/2.4); }
    });
  }

  /* ---------- 终点龙门 / 计时屏 / 大屏 ---------- */
  const gantry = new T.Group(); gantry.position.set(A, 0, laneR(3.5)); scene.add(gantry);
  const clockTex = canvasTex(512, 128, (g,w,h)=>{});
  function drawClock(txt, col='#ffcf3a'){ const g = clockTex._g; g.fillStyle = '#0b0f17'; g.fillRect(0,0,512,128); g.fillStyle = col; g.font = `700 92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 68); clockTex.needsUpdate = true; }
  { const half = LW*NL/2 + 1.4; const m = std(0x1d2a44, {metalness:.4, roughness:.4});
    [-1,1].forEach(s=>{ const p = new T.Mesh(new T.BoxGeometry(.5, 5.2, .5), m); p.position.set(0, 2.6, s*half); p.castShadow = true; gantry.add(p); });
    const top = new T.Mesh(new T.BoxGeometry(.6, 1.2, half*2+.5), m); top.position.y = 5.4; gantry.add(top);
    const ban = canvasTex(1024, 128, (g,w,h)=>{ const gr = g.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#e8452e'); gr.addColorStop(1,'#f7a531'); g.fillStyle = gr; g.fillRect(0,0,w,h); g.fillStyle = '#fff'; g.font = `800 78px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FINISH  ·  4×100 m RELAY', w/2, h/2+4); });
    [-1,1].forEach(s=>{ const b = new T.Mesh(new T.PlaneGeometry(half*2+.4, 1.05), new T.MeshBasicMaterial({map:ban, toneMapped:false})); b.position.set(s*.31, 5.4, 0); b.rotation.y = s*Math.PI/2; gantry.add(b); });
    const clk = new T.Mesh(new T.PlaneGeometry(2.4, .6), new T.MeshBasicMaterial({map:clockTex, toneMapped:false})); clk.position.set(-.32, 6.35, 0); clk.rotation.y = -Math.PI/2; gantry.add(clk);
    const clkB = new T.Mesh(new T.BoxGeometry(.4, .75, 2.6), m); clkB.position.y = 6.35; gantry.add(clkB); drawClock('00.00'); }
  // 终点冲线带
  const tape = new T.Mesh(new T.BoxGeometry(.02, .05, LW*NL), std(0xffffff, {roughness:.5})); tape.position.set(A+.02, 1.15, laneR(3.5)); scene.add(tape);
  // 摄影终点相机 + 裁判台
  const judge = new T.Group(); judge.position.set(A+4, 0, laneR(0)-6); judge.rotation.y = Math.PI; scene.add(judge);
  { const tbl = new T.Mesh(new T.BoxGeometry(2.4, .8, 1), std(0x2e3a52)); tbl.position.y = .4; judge.add(tbl);
    const mon = new T.Mesh(new T.BoxGeometry(.9, .55, .05), std(0x111111)); mon.position.set(0, 1.15, -.2); mon.rotation.x = -.2; judge.add(mon);
    const scr = new T.Mesh(new T.PlaneGeometry(.82, .47), new T.MeshBasicMaterial({map:rt.texture, toneMapped:false})); scr.position.set(0, 1.15, -.17); scr.rotation.x = -.2; judge.add(scr);
    for(let k=0;k<2;k++){ const j = person({color:0x1d2a44, shorts:0x1d2a44, skin:k}); j.position.set(-.6+k*1.2, 0, .8); j.rotation.y = Math.PI; judge.add(j); j.userData.judge = true; }
    const pc = new T.Mesh(new T.BoxGeometry(.3,.3,.5), std(0x222222)); pc.position.set(0, 3.6, 0); judge.add(pc);
    const pole = new T.Mesh(new T.CylinderGeometry(.05,.05,3.5,8), std(0x888888, {metalness:.6})); pole.position.set(0,1.75,.3); judge.add(pole); }
  const judges = judge.children.filter(c=>c.userData.judge);

  // 对面看台上方大屏（LED）
  const screenTex = canvasTex(1280, 720, ()=>{});
  const bigScreen = new T.Group(); bigScreen.position.set(0, 22, -66); scene.add(bigScreen);
  { const fr = new T.Mesh(new T.BoxGeometry(30, 17.6, 1), std(0x15181f, {metalness:.4, roughness:.4})); bigScreen.add(fr);
    const sc = new T.Mesh(new T.PlaneGeometry(28.8, 16.2), new T.MeshBasicMaterial({map:screenTex, toneMapped:false})); sc.position.z = .51; bigScreen.add(sc);
    [-9, 9].forEach(x=>{ const l = new T.Mesh(new T.BoxGeometry(.8, 16, .8), std(0x3a3f4a, {metalness:.5})); l.position.set(x, -15, 0); bigScreen.add(l); }); }
  let screenMode = 'title', screenData = {};
  function drawScreen(){ const g = screenTex._g, w = 1280, h = 720; const gr = g.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#0b1a3a'); gr.addColorStop(1,'#061024'); g.fillStyle = gr; g.fillRect(0,0,w,h);
    g.fillStyle = 'rgba(255,255,255,.03)'; for(let y=0;y<h;y+=6) g.fillRect(0,y,w,2);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if(screenMode==='title'){ g.fillStyle = '#ffcf3a'; g.font = `800 64px ${FONT}`; g.fillText('2026 SCHOOL SPORTS MEET', w/2, 190); g.fillStyle = '#fff'; g.font = `800 150px ${FONT}`; g.fillText('MORE THAN', w/2, 340); g.fillText('A GAME', w/2, 490); g.fillStyle = '#9fc2ff'; g.font = `600 46px ${FONT}`; g.fillText('UNIT 8 · SECTION A 2a–2d', w/2, 610); }
    else if(screenMode==='race'){ g.fillStyle = '#ffcf3a'; g.font = `800 56px ${FONT}`; g.textAlign = 'left'; g.fillText('BOYS 4×100 m RELAY · FINAL', 60, 80); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(screenData.clock || '0.00', w-60, 80);
      const order = TEAMS.map(tm=>({tm, s:sAt(tm.id, Math.max(0,raceT))})).sort((a,b)=>b.s-a.s || (SIM[a.tm.id].ts.fin||99)-(SIM[b.tm.id].ts.fin||99));
      order.forEach((o,i)=>{ const y = 190 + i*120; g.fillStyle = i%2 ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.11)'; g.fillRect(50, y-50, w-100, 104);
        g.fillStyle = o.tm.hex; g.fillRect(50, y-50, 18, 104); g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `800 60px ${FONT}`; g.fillText(String(i+1), 100, y); g.fillText(o.tm.cls.toUpperCase(), 190, y);
        g.font = `600 40px ${FONT}`; g.fillStyle = '#b9cdf2'; g.fillText('LANE ' + (o.tm.lane+1), 560, y); g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = `700 54px ${FONT}`;
        const f = SIM[o.tm.id].ts.fin; g.fillText(raceT >= (f||99) ? (screenData.review && (o.tm.id==='c1'||o.tm.id==='c5') && !screenData.decided ? 'UNDER REVIEW' : f.toFixed(2)) : Math.round(o.s) + ' m', w-90, y); });
    }
    else if(screenMode==='review'){ g.fillStyle = '#ff5a4a'; g.font = `800 96px ${FONT}`; g.fillText('● VIDEO REVIEW', w/2, 260); g.fillStyle = '#fff'; g.font = `700 54px ${FONT}`; g.fillText('The judges are reviewing the video...', w/2, 420); }
    else if(screenMode==='winner'){ g.fillStyle = '#ffcf3a'; g.font = `800 64px ${FONT}`; g.fillText('WINNER', w/2, 150); g.fillStyle = '#fff'; g.font = `900 170px ${FONT}`; g.fillText('CLASS 1', w/2, 330); g.font = `700 64px ${FONT}`; g.fillStyle = '#ffb3ad'; g.fillText('TENG FEI · ' + TF.toFixed(2) + ' s', w/2, 500); g.fillStyle = '#9fc2ff'; g.font = `600 44px ${FONT}`; g.fillText('Class 5 · ' + SIM.c5.ts.fin.toFixed(2) + ' s', w/2, 590); }
    else if(screenMode==='pk'){ const d = screenData; g.fillStyle = '#ffcf3a'; g.font = `800 60px ${FONT}`; g.fillText('SPORTS WORDS · PK', w/2, 110);
      [1,2].forEach((p,i)=>{ const x = i ? w*.75 : w*.25; g.fillStyle = p===1 ? '#ff6b5a' : '#5a9bff'; g.font = `900 120px ${FONT}`; g.fillText('P' + p, x, 290); g.fillStyle = '#fff'; g.font = `800 96px ${FONT}`; g.fillText(((d['t'+p]||0)).toFixed(1) + 's', x, 440); g.font = `600 44px ${FONT}`; g.fillStyle = '#b9cdf2'; g.fillText((d['s'+p]||0) + ' / 12', x, 540); });
      g.fillStyle = 'rgba(255,255,255,.4)'; g.font = `800 70px ${FONT}`; g.fillText('VS', w/2, 360); if(d.win){ g.fillStyle = '#ffcf3a'; g.font = `800 64px ${FONT}`; g.fillText('P' + d.win + ' WINS!', w/2, 650); } }
    else if(screenMode==='text'){ g.fillStyle = '#ffcf3a'; g.font = `800 64px ${FONT}`; g.fillText(screenData.k || '', w/2, 200); g.fillStyle = '#fff'; g.font = `800 ${screenData.size||110}px ${FONT}`; (screenData.lines||[]).forEach((l,i)=>g.fillText(l, w/2, 360 + i*(screenData.size||110)*1.2)); }
    screenTex.needsUpdate = true; }
  API.screen = (mode, data={})=>{ screenMode = mode; screenData = data; drawScreen(); };
  drawScreen();

  /* ---------- 环境：灯塔 / 旗帜 / 校园建筑 / 树 ---------- */
  [[-110,-80],[110,-80],[-110,80],[110,80]].forEach(([x,z])=>{ const g = new T.Group(); g.position.set(x,0,z); scene.add(g); const m = std(0x9aa3ae, {metalness:.6, roughness:.4});
    const p = new T.Mesh(new T.CylinderGeometry(.5,.9,38,10), m); p.position.y = 19; g.add(p); const head = new T.Mesh(new T.BoxGeometry(8, 4, 1), m); head.position.y = 39; head.lookAt(0, 0, 0); g.add(head);
    const lamps = new T.Mesh(new T.PlaneGeometry(7.4, 3.4), new T.MeshBasicMaterial({color:0xfff7dd})); lamps.position.y = 39; lamps.lookAt(0,30,0); lamps.translateZ(.55); g.add(lamps); });
  const flags = [];
  const flagCols = ['#e94b3c','#2f6fd6','#f5c242','#2fa36b','#ffffff','#7b5bd6'];
  for(let i=0;i<14;i++){ const x = -78 + i*12, z = 49; const pole = new T.Mesh(new T.CylinderGeometry(.05,.05,6,6), std(0xdddddd, {metalness:.6})); pole.position.set(x, 3, z); scene.add(pole);
    const geo = new T.PlaneGeometry(1.6, 1, 8, 4); geo.translate(.8, 0, 0); const f = new T.Mesh(geo, new T.MeshStandardMaterial({color:flagCols[i%6], side:T.DoubleSide, roughness:.8})); f.position.set(x, 5.4, z); scene.add(f); flags.push({f, base:geo.attributes.position.array.slice(), ph:i}); }
  // 横幅
  { const t = canvasTex(2048, 128, (g,w,h)=>{ g.fillStyle = '#1d3f8f'; g.fillRect(0,0,w,h); g.fillStyle = '#fff'; g.font = `800 76px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★ 2026 SCHOOL SPORTS MEET ★ MORE THAN A GAME ★ NEVER GIVE UP ★ TRUST YOUR TEAM ★', w/2, h/2+4); });
    const b = new T.Mesh(new T.PlaneGeometry(130, 1.6), new T.MeshBasicMaterial({map:t, toneMapped:false})); b.position.set(0, .8, 50.9); b.rotation.y = Math.PI; scene.add(b);
    const b2 = b.clone(); b2.position.set(0, .8, -50.9); b2.rotation.y = 0; scene.add(b2); }
  // 教学楼
  const winTex = canvasTex(256, 256, (g,w,h)=>{ g.fillStyle = '#efe7da'; g.fillRect(0,0,w,h); for(let y=0;y<4;y++) for(let x=0;x<4;x++){ g.fillStyle = '#7fa7c9'; g.fillRect(14+x*62, 18+y*62, 36, 34); g.fillStyle = '#c8473b'; g.fillRect(0, y*64+58, w, 6); } }); winTex.wrapS = winTex.wrapT = T.RepeatWrapping;
  [[-60,-130,80,22,20],[70,-125,60,18,24],[-170,20,20,16,70],[170,-10,22,20,60]].forEach(([x,z,w,h,d])=>{ const t = winTex.clone(); t.needsUpdate = true; t.repeat.set(w/8, h/8); const b = new T.Mesh(new T.BoxGeometry(w,h,d), new T.MeshStandardMaterial({map:t, roughness:.9})); b.position.set(x, h/2, z); scene.add(b);
    const roof = new T.Mesh(new T.BoxGeometry(w+1, 1, d+1), std(0xb9533f)); roof.position.set(x, h+.5, z); scene.add(roof); });
  // 树
  { const n = 140; const trunk = new T.InstancedMesh(new T.CylinderGeometry(.3,.4,3,6), std(0x6b4a2f), n); const crown = new T.InstancedMesh(new T.IcosahedronGeometry(2.6, 1), std(0x3f7f34, {roughness:.9}), n); const m4 = new T.Matrix4(); const c = new T.Color();
    for(let i=0;i<n;i++){ let x, z; do{ x = (Math.random()-.5)*420; z = (Math.random()-.5)*360; } while(Math.abs(x) < 125 && Math.abs(z) < 95); const s = .8 + Math.random()*.8;
      m4.makeTranslation(x, 1.5*s, z).multiply(new T.Matrix4().makeScale(s,s,s)); trunk.setMatrixAt(i, m4); m4.makeTranslation(x, 4.6*s, z).multiply(new T.Matrix4().makeScale(s, s*1.15, s)); crown.setMatrixAt(i, m4); crown.setColorAt(i, c.setHSL(.27+Math.random()*.06, .45, .3+Math.random()*.1)); }
    scene.add(trunk); scene.add(crown); }

  /* ---------- 混合采访区 / 领奖台 ---------- */
  const MZ = V(A-8, 0, 20);   // 终点附近内场的混采区
  let board, cam3; const mixed = new T.Group(); mixed.position.copy(MZ); scene.add(mixed); mixed.visible = false;
  { const bd = canvasTex(1024, 512, (g,w,h)=>{ g.fillStyle = '#10264f'; g.fillRect(0,0,w,h); for(let y=0;y<4;y++) for(let x=0;x<4;x++){ g.fillStyle = (x+y)%2 ? '#ffcf3a' : '#ffffff'; g.font = `800 42px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((x+y)%2 ? 'MIXED ZONE' : 'SPORTS NEWS', 128 + x*256, 64 + y*128); } });
    board = new T.Mesh(new T.BoxGeometry(9, 3, .2), [std(0x10264f), std(0x10264f), std(0x10264f), std(0x10264f), new T.MeshStandardMaterial({map:bd, roughness:.6}), std(0x10264f)]); board.position.set(0, 1.5, -1.6); mixed.add(board); }
  const reporter = person({color:0x2a3550, shorts:0x2a3550, skin:0, ponytail:true}); reporter.position.set(-2.6, 0, 1.2); reporter.rotation.y = Math.PI*.65; mixed.add(reporter);
  { const mic = new T.Group(); const st = new T.Mesh(new T.CylinderGeometry(.02,.025,.22,8), std(0x222222)); mic.add(st); const hd = new T.Mesh(new T.SphereGeometry(.05,10,8), std(0x333333)); hd.position.y = .13; mic.add(hd);
    const flagM = new T.Mesh(new T.BoxGeometry(.07,.05,.07), std(0xd62b2b)); flagM.position.y = .06; mic.add(flagM); reporter.userData.arms[0].handPt.add(mic); mic.position.set(0, .02, .05); mic.rotation.x = Math.PI/2; }
  const camOp = person({color:0x333333, shorts:0x333333, skin:2}); camOp.position.set(-4.2, 0, 3.2); camOp.rotation.y = Math.PI*.8; mixed.add(camOp);
  { cam3 = new T.Group(); cam3.position.set(-3.7, 0, 2.6); mixed.add(cam3); const body = new T.Mesh(new T.BoxGeometry(.3,.35,.7), std(0x1d1d1d)); body.position.y = 1.5; cam3.add(body); const lens = new T.Mesh(new T.CylinderGeometry(.1,.12,.3,12), std(0x111111)); lens.rotation.x = Math.PI/2; lens.position.set(0,1.5,-.45); cam3.add(lens);
    [0,2.1,4.2].forEach(a=>{ const leg = new T.Mesh(new T.CylinderGeometry(.02,.02,1.4,6), std(0x555555)); leg.position.set(Math.cos(a)*.3, .65, Math.sin(a)*.3); leg.rotation.set(Math.sin(a)*.2, 0, -Math.cos(a)*.2); cam3.add(leg); }); cam3.rotation.y = .7; }
  // 解说员 Meimei 与 Adam（解说间内）
  const casters = [{n:'Meimei', c:0x2f6fd6, x:-2.5, pt:true, sk:0}, {n:'Adam', c:0xf2f2f2, x:2.5, pt:false, sk:3}].map(o=>{ const p = person({color:o.c, shorts:0x2a3550, skin:o.sk, ponytail:o.pt, hair:o.pt ? null : 0xc89a4a}); p.position.set(o.x, .15, -.75); p.rotation.y = Math.PI + (o.x>0 ? .5 : -.5); booth.add(p);
    const hs = new T.Mesh(new T.TorusGeometry(.15, .02, 6, 16, Math.PI), std(0x1a1a1a)); hs.position.y = .17; p.userData.neck.add(hs);
    const tg = nameTag(o.n, o.pt ? '#d62b2b' : '#2f6fd6'); tg.position.y = 1.95; tg.scale.set(1.0,.25,1); p.add(tg); return p; });
  const interviewees = ['Wang Yaming','Peter','Han Lin','Teng Fei'].map((n,i)=>{ const p = person({color:0xd93a32, shorts:0x1b2233, bib:'1', bibColor:'#d93a32', skin:(1+i)%4, hair: i===1 ? 0xc89a4a : null}); p.position.set(-.6 + i*1.15, 0, -.2 + Math.abs(i-1.5)*.25); p.rotation.y = -Math.PI*.08 - (i-1.5)*.08; mixed.add(p); const tg = nameTag(n, '#d93a32'); tg.position.y = i%2 ? 2.3 : 2.0; tg.scale.set(1.15,.29,1); p.add(tg); return p; });
  // 领奖台
  const podium = new T.Group(); podium.position.copy(MZ); scene.add(podium); podium.visible = false;
  { [[0,1.0,'1','#ffcf3a',4.4],[-3.5,.7,'2','#d6dbe3',2.4],[3.5,.45,'3','#d89a5a',2.4]].forEach(([x,h,n,c,wd])=>{ const b = new T.Mesh(new T.BoxGeometry(wd,h,1.6), [std(0xffffff),std(0xffffff),std(0xffffff),std(0xffffff), new T.MeshStandardMaterial({map:canvasTex(256,128,(g,w,hh)=>{ g.fillStyle = c; g.fillRect(0,0,w,hh); g.fillStyle = '#1d2a44'; g.font = `900 100px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w/2, hh/2+6); })}), std(0xffffff)]); b.position.set(x, h/2, 0); b.castShadow = b.receiveShadow = true; podium.add(b); }); }

  /* ---------- 彩带（3D） ---------- */
  const confetti = []; const confGeo = new T.PlaneGeometry(.12, .2);
  const confMats = ['#e94b3c','#2f6fd6','#f5c242','#2fa36b','#ffffff','#f08a2c'].map(c=>new T.MeshBasicMaterial({color:c, side:T.DoubleSide}));
  API.burst = (at, n=260)=>{ const p0 = at || V(A, 6, laneR(3.5)); for(let i=0;i<n;i++){ const m = new T.Mesh(confGeo, confMats[i%6]); m.position.copy(p0).add(V((Math.random()-.5)*6, Math.random()*2, (Math.random()-.5)*6)); scene.add(m);
      confetti.push({m, v:V((Math.random()-.5)*9, 4+Math.random()*8, (Math.random()-.5)*9), r:V(Math.random()*8, Math.random()*8, Math.random()*8), life:5+Math.random()*2}); } };

  /* ---------- 声音（WebAudio 合成：发令枪 / 观众欢呼） ---------- */
  let ac = null; const getAC = ()=>{ if(!ac){ try{ ac = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } return ac; };
  function noise(dur, filt, vol, attack=.01){ const a = getAC(); if(!a || !window.soundOn) return; const len = a.sampleRate*dur, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0); for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
    const src = a.createBufferSource(); src.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = filt; f.Q.value = .6; const g = a.createGain(); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(vol, a.currentTime+attack); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime+dur);
    src.connect(f).connect(g).connect(a.destination); src.start(); }
  API.sfx = { gun(){ noise(.5, 900, .9, .003); }, roar(d=3){ noise(d, 700, .35, .4); noise(d, 1600, .18, .5); }, whistle(){ const a = getAC(); if(!a||!window.soundOn) return; const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 2800; o.type = 'square'; g.gain.setValueAtTime(.05, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime+.6); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime+.6); } };

  /* ---------- 比赛控制：播放 / 定格 / 回放 ---------- */
  const SCRIPT = [
    [-11.5,'Meimei','Hello, everyone! Finally, here comes the exciting 4×100 m relay! I’m Song Meimei.'],
    [-7.5,'Adam','This is Adam. Welcome to the 4×100 m relay.'],
    [-4.5,'Meimei','Look. The runners are at the starting line. The race is about to start.'],
    [0.3,'Adam','They’re off! Wang Yaming for Class 1 takes the lead.'],
    [SIM.c1.ts.h100 - .6,'Meimei','He passes the baton to Peter. Peter keeps the lead.'],
    [TDROP - 3.2,'Meimei','Now for the handoff to Han Lin.'],
    [TDROP + .1,'Adam','Oh, no! Peter drops the baton!'],
    [TDROP + 1.6,'Adam','Han Lin picks it up! But the other runners run past him.'],
    [TDROP + 4.6,'Meimei','Li Lei for Class 5 takes the lead now.'],
    [TDROP + 7.4,'Meimei','Wait a minute! Han Lin is making up ground on Li Lei.'],
    [SIM.c5.ts.h300 - .9,'Adam','Here comes the final handoff. Li Lei passes the baton to Xie Tao.'],
    [SIM.c1.ts.h300 - .3,'Adam','Han Lin passes the baton to Teng Fei.'],
    [TF - 4.2,'Meimei','And here are Teng Fei and Xie Tao side by side!'],
    [TF - .6,'Meimei','They cross the line together!'],
    [TF + 2.2,'Adam','But who won?']
  ];
  API.SCRIPT = SCRIPT;
  const MOMENT = {
    start:  {t:-1, cam:'start'},     lead:{t:5.2, cam:'side', focus:'c1'},  pass:{t:SIM.c1.ts.h100 - .15, cam:'close', focus:'c1'},
    keep:   {t:SIM.c1.ts.h100 + 4, cam:'side', focus:'c1'},  handoff:{t:SIM.c1.ts.h100 - .15, cam:'close', focus:'c1'},
    drop:   {t:TDROP + .35, cam:'close', focus:'c1'}, pick:{t:TDROP + 1.4, cam:'close', focus:'c1'}, runpast:{t:TDROP+1.9, cam:'side', focus:'c1'},
    ground: {t:TDROP + 8.5, cam:'side', focus:'c15'}, final:{t:SIM.c1.ts.h300 - .1, cam:'close', focus:'c1'},
    side:   {t:TF - 1.1, cam:'side', focus:'c15'}, cross:{t:TF + .02, cam:'finish'}, review:{t:TF + .01, cam:'judge'}, champion:{t:TF + 6, cam:'podium'}
  };
  API.MOMENT = MOMENT; API.TF = TF;
  let raceMode = 'idle', raceSpeed = 1, raceEnd = 0, capIdx = 0, onEnd = null, camMode = 'view', camFocus = 'c1', camStyle = 'side', reviewStage = 0, lastClock = '';
  let wantP = V(0, 60, 140), wantL = V(0, 0, 0); const camP = wantP.clone(), camL = wantL.clone();
  const camAt = (lane, s, out, h, ahead, lookY=1)=>{ const f = lanePos(lane, s); const nx = -f.tz, nz = f.tx; return {p:V(f.x + nx*out + f.tx*ahead, h, f.z + nz*out + f.tz*ahead), l:V(f.x - f.tx*1.5, lookY, f.z - f.tz*1.5)}; };
  const VIEWS = {
    aerial:  {p:V(-150, 78, -30), l:V(5, 0, 8)},
    cover:   {p:V(-4, 8, 8),      l:V(A+6, 6, 52)},
    stand:   {p:V(A-6, 9.5, 57),  l:V(A-14, 1, 18)},
    booth:   {p:V(A-8, 10.45, 65.3), l:V(A-11, 3, 30)},
    finish:  {p:V(A+10, 3.0, 45.5), l:V(A-4, 1.1, laneR(2.5))},
    start:   camAt(3.5, 2, 8, 2.6, 7),
    screen:  {p:V(0, 17, 6),      l:V(0, 21, -66)},
    mixed:   {p:V(MZ.x+1.5, 2.1, MZ.z+8.5), l:V(MZ.x-1.6, 1.4, MZ.z)},
    podium:  {p:V(MZ.x+1.2, 3.2, MZ.z+10.5), l:V(MZ.x-4.6, 2.1, MZ.z)},
    judge:   {p:V(A+6.8, 3.4, laneR(0)-11.5), l:V(A+3.6, 1.0, laneR(0)-4.6)},
    field:   {p:V(-20, 6, 18),    l:V(A, 1, laneR(3))},
    pk:      {p:V(-10, 4.5, 58),  l:V(10, 1, laneR(1))}
  };
  API.view = name=>{ const v = VIEWS[name] || VIEWS.aerial; camMode = 'view'; wantP.copy(v.p); wantL.copy(v.l); viewName = name; };
  let viewName = 'aerial';
  API.snap = ()=>{ camP.copy(wantP); camL.copy(wantL); };
  function focusPoint(id){ if(id==='c15'){ const a = focusPoint('c1'), b = focusPoint('c5'); return a.add(b).multiplyScalar(.5); } const tm = TEAMS.find(x=>x.id===id); const s = clamp(sAt(id, Math.max(0, raceT)), 0, 412); const lp = lanePos(tm.lane, s); return Object.assign(V(lp.x, 1.1, lp.z), {tx:lp.tx, tz:lp.tz}); }
  function rig(style, id){ const f = focusPoint(id); const tx = f.tx ?? 1, tz = f.tz ?? 0; const nx = -tz, nz = tx; // 法线（向内场）
    if(style==='close') return {p:V(f.x + nx*6.5 + tx*4.5, 2.3, f.z + nz*6.5 + tz*4.5), l:V(f.x, .9, f.z)};
    if(style==='side')  return {p:V(f.x + nx*10 + tx*2, 3.6, f.z + nz*10 + tz*2), l:V(f.x + tx*1.5, 1, f.z + tz*1.5)};
    if(style==='high')  return {p:V(f.x + nx*22 - tx*6, 16, f.z + nz*22 - tz*6), l:V(f.x + tx*6, 0, f.z + tz*6)};
    return {p:V(f.x + nx*10, 4, f.z + nz*10), l:f}; }
  function applyMomentCam(m){ if(m.cam==='side'||m.cam==='close'){ camMode = 'rig'; camStyle = m.cam; camFocus = m.focus || 'c1'; } else API.view(m.cam); }
  API.race = {
    reset(){ raceMode = 'idle'; raceT = -12; capIdx = 0; reviewStage = 0; tape.visible = true; placeRace(raceT, performance.now()); API.screen('race', {clock:'0.00'}); drawClock('00.00'); },
    play(o={}){ raceMode = 'play'; raceSpeed = o.speed || 1; raceT = o.from ?? -12.5; raceEnd = o.to ?? TF + 3.2; onEnd = o.onEnd || null; captionsOn = o.captions !== false; reviewOn = !!o.review; tape.visible = raceT < TF;
      capIdx = SCRIPT.findIndex(s=>s[0] >= raceT); if(capIdx < 0) capIdx = SCRIPT.length; camMode = o.cam==='view' ? 'view' : 'rig'; camStyle = o.camStyle || 'side'; camFocus = o.focus || 'c1'; if(o.cam==='view') API.view(o.view||'stand'); API.screen('race', {}); },
    moment(key){ const m = MOMENT[key]; if(!m) return; raceMode = 'idle'; raceT = m.t; tape.visible = raceT < TF; placeRace(raceT, performance.now()); applyMomentCam(m); API.screen('race', {clock:Math.max(0,raceT).toFixed(2)}); drawClock(Math.max(0,raceT).toFixed(2).padStart(5,'0')); },
    pause(){ raceMode = 'idle'; }, get t(){ return raceT; }, get playing(){ return raceMode!=='idle'; }
  };
  let captionsOn = true, reviewOn = false;
  API.labels = on=>runners.forEach(r=>{ if(r.tag) r.tag.visible = on; });
    let mixedOn = false, podiumOn = false;
  function layoutZone(){ mixed.visible = mixedOn || podiumOn; podium.visible = podiumOn; [board, reporter, camOp, cam3].forEach(o=>o.visible = !podiumOn);
    interviewees.forEach((p,i)=>{ if(podiumOn){ p.position.set(-1.5 + i*1.0, 1.0, 0); p.rotation.y = 0; } else { p.position.set(-.6 + i*1.15, 0, -.2 + Math.abs(i-1.5)*.25); p.rotation.y = -Math.PI*.08 - (i-1.5)*.08; } }); }
  API.mixed = on=>{ mixedOn = on; layoutZone(); };
  API.podium = on=>{ podiumOn = on; layoutZone(); };
  API.interview = i=>{ const p = interviewees[i]; if(!p){ API.view('mixed'); return; } const w = new T.Vector3(); p.getWorldPosition(w); camMode = 'view'; wantP.set(w.x - 1.0, 1.85, w.z + 5.6); wantL.set(w.x - 1.6, 1.3, w.z); };
  API.pk = { // 热身 PK：两名选手在 1、2 道比赛，每答对一题前进 1/12
    on(v){ pkOn = v; camMode = v ? 'pk' : 'view'; pkRunners.forEach(r=>r.m.visible = v); if(v){ pkRunners.forEach(r=>{ r.k = 0; r.p = PK_S0; r.stumble = 0; r.win = false; }); } },
    step(p, k){ const r = pkRunners[p-1]; r.k = k; }, stumble(p){ pkRunners[p-1].stumble = performance.now(); }, win(p){ pkRunners[p-1].win = true; API.burst(V(A, 5, laneR(.5))); API.sfx.roar(3); },
    reset(){ pkRunners.forEach(r=>{ r.k = 0; r.p = PK_S0; r.stumble = 0; r.win = false; }); }
  };
  let pkOn = false;
  const pkRunners = [{m:person({color:0xff5a46, shorts:0x1b2233, bib:'P1', bibColor:'#e8452e', skin:1}), lane:0}, {m:person({color:0x3d7dff, shorts:0x1b2233, bib:'P2', bibColor:'#2f6fd6', skin:2}), lane:1}];
  pkRunners.forEach(r=>{ scene.add(r.m); r.m.visible = false; r.k = 0; r.p = 0; });
  const PK_S0 = 400 - 2*A - 12;  // 从主直道起点前 12 m 开始，冲向终点

  /* ---------- 交互：拖动环顾 / 点人 ---------- */
  const cv = renderer.domElement; let drag = null, yaw = 0, pitch = 0, dolly = 0;
  cv.addEventListener('pointerdown', e=>{ drag = {x:e.clientX, y:e.clientY}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e=>{ if(!drag) return; const dx = e.clientX-drag.x, dy = e.clientY-drag.y; drag.x = e.clientX; drag.y = e.clientY; yaw = clamp(yaw - dx*.003, -1.4, 1.4); pitch = clamp(pitch - dy*.0025, -.5, .5); });
  cv.addEventListener('pointerup', ()=>{ drag = null; });
  cv.addEventListener('wheel', e=>{ dolly = clamp(dolly + (e.deltaY>0 ? -2 : 2), -30, 30); }, {passive:true});
  API.resetLook = ()=>{ yaw = 0; pitch = 0; dolly = 0; };
  addEventListener('resize', ()=>{ renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); });

  /* ---------- 主循环 ---------- */
  let last = performance.now(), rtTick = 0; const up = V(0,1,0), dir = new T.Vector3(), rgt = new T.Vector3();
  function loop(now){
    requestAnimationFrame(loop);
    const dt = clamp((now - last)/1000, 0, .05); last = Math.max(last, now);
    // 比赛推进
    if(raceMode==='play'){ const prevT = raceT; raceT += dt*raceSpeed;
      if(prevT < 0 && raceT >= 0){ API.sfx.gun(); }
      if(prevT < TF && raceT >= TF){ tape.visible = false; API.sfx.roar(4); API.burst(V(A, 4, laneR(3.5)), 120); }
      while(captionsOn && capIdx < SCRIPT.length && raceT >= SCRIPT[capIdx][0]){ API.onCaption && API.onCaption(SCRIPT[capIdx][1], SCRIPT[capIdx][2], capIdx); capIdx++; }
      if(reviewOn && raceT >= TF + 3.4 && reviewStage===0){ reviewStage = 1; raceMode = 'review'; runReview(); }
      if(raceMode==='play' && raceT >= raceEnd){ raceMode = 'idle'; const f = onEnd; onEnd = null; f && f(); API.onRaceEnd && API.onRaceEnd(); }
      const clk = Math.max(0, Math.min(raceT, TF)).toFixed(2); if(clk !== lastClock){ lastClock = clk; drawClock(clk.padStart(5,'0')); if(Math.round(raceT*10)%3===0) API.screen('race', {clock:clk}); }
    }
    if(raceMode==='replay'){ raceT += dt*.09; if(raceT >= TF + .12){ raceMode = 'review-hold'; } }
    placeRace(raceT, now);
    // PK 选手
    if(pkOn) pkRunners.forEach((r,i)=>{ const target = PK_S0 + (r.k/12)*(400 - PK_S0) + (r.win ? 8 : 0); const sp = (target - r.p); r.p += sp*Math.min(1, dt*2.2); const st = now - r.stumble < 700;
      const lp = lanePos(r.lane, r.p); r.m.position.set(lp.x, 0, lp.z); r.m.rotation.y = Math.atan2(lp.tx, lp.tz);
      pose(r.m, st ? 'shock' : r.win && Math.abs(sp) < .5 ? 'cheer' : Math.abs(sp) > .3 ? 'run' : 'ready', r.p/2.25*Math.PI*2, now/1000); });
    // 镜头
    const k = 1 - Math.pow(.04, dt);
    if(camMode==='rig'){ const r = rig(camStyle, camFocus); wantP.copy(r.p); wantL.copy(r.l); }
    if(camMode==='pk'){ const a = pkRunners[0], b = pkRunners[1]; const mid = (a.p + b.p)/2; const lp = lanePos(0, mid); wantP.set(lp.x - 7, 3.2, lp.z + 13.5); wantL.set(lp.x + 3, 1.1, lp.z - .5); }
    camP.lerp(wantP, camMode==='rig' ? Math.min(1, k*2.2) : k); camL.lerp(wantL, camMode==='rig' ? Math.min(1, k*2.6) : k);
    dir.subVectors(camL, camP); const dist = dir.length(); dir.normalize(); rgt.crossVectors(dir, up).normalize();
    const d2 = dir.clone().applyAxisAngle(up, yaw).applyAxisAngle(rgt, pitch);
    const pos = camP.clone().addScaledVector(dir, dolly); camera.position.copy(pos); camera.lookAt(pos.clone().addScaledVector(d2, dist));
    // 太阳阴影跟随镜头焦点
    sun.position.set(camL.x + 30, 80, camL.z - 45); sun.target.position.copy(camL);
    // 观众、旗帜、云、彩带
    const excite = raceMode==='play' && raceT > 0 ? 1 : (now - cheerAt < 4000 ? 1 : .25);
    if(Math.floor(now/50) % 2 === 0){ const m4 = new T.Matrix4(); crowdData.forEach(c=>{ if(c.sc < .5) return; const b = Math.max(0, Math.sin(now*.008*excite*1.6 + c.ph))*.18*excite; m4.makeTranslation(c.x, c.y + b, c.z); c.mesh.setMatrixAt(c.k, m4); m4.makeTranslation(c.x, c.y + .68 + b, c.z); c.head.setMatrixAt(c.k, m4); });
      crowdBodies.forEach(m=>m.instanceMatrix.needsUpdate = true); crowdHeads.forEach(m=>m.instanceMatrix.needsUpdate = true); }
    flags.forEach(f=>{ const p = f.f.geometry.attributes.position; for(let i=0;i<p.count;i++){ const x = f.base[i*3]; p.setZ(i, Math.sin(now*.004 + x*2.2 + f.ph)*.12*x); } p.needsUpdate = true; });
    clouds.forEach((c,i)=>{ c.position.x += dt*(1+i%3)*.6; if(c.position.x > 600) c.position.x = -600; });
    for(let i=confetti.length-1;i>=0;i--){ const c = confetti[i]; c.v.y -= 9.8*dt*.35; c.v.multiplyScalar(.985); c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.r.x*dt; c.m.rotation.y += c.r.y*dt; c.life -= dt; if(c.life <= 0 || c.m.position.y < 0){ scene.remove(c.m); confetti.splice(i,1); } }
    judges.forEach((j,i)=>pose(j, raceMode==='review' || raceMode==='replay' ? 'stand' : 'stand', 0, now/1000 + i));
    pose(reporter, 'mic', 0, now/1000); casters.forEach((c,i)=>pose(c, raceMode==='play' && Math.sin(now/600 + i*2) > .3 ? 'wave' : 'mic', 0, now/1000 + i)); pose(camOp, 'stand', 0, now/1000);
    interviewees.forEach((p,i)=>pose(p, podiumOn ? 'cheer' : (talking===i ? 'wave' : 'stand'), 0, now/1000 + i*.7));
    // 实时画面（解说间与裁判台监视器）
    if((rtTick++ % 2)===0){ const f = focusPoint(camFocus==='c15' ? 'c15' : 'c1'); const r = raceMode==='replay'||raceMode==='review-hold' ? {p:V(A, 1.2, laneR(NL)+8), l:V(A, 1, laneR(3.5))} : rig('side', 'c15');
      tvCam.position.copy(r.p); tvCam.lookAt(r.l); if(raceMode==='replay'||raceMode==='review-hold') tvCam.fov = 12; else tvCam.fov = 30; tvCam.updateProjectionMatrix();
      renderer.setRenderTarget(rt); renderer.render(scene, tvCam); renderer.setRenderTarget(null); }
    renderer.render(scene, camera);
  }
  let cheerAt = -1e9, talking = -1;
  API.cheer = ()=>{ cheerAt = performance.now(); API.sfx.roar(3); };
  API.talk = i=>{ talking = i; };
  async function runReview(){
    const wait = ms=>new Promise(r=>setTimeout(r, ms)); let ci = SCRIPT.length; const say = (a,b)=>{ if(captionsOn && API.onCaption) API.onCaption(a, b, ci); ci++; };
    API.screen('review'); API.view('judge'); say('Meimei', 'The judges are reviewing the video to decide who the winner is.');
    await wait(3200); say('Meimei', 'Let’s wait for their final decision!');
    raceT = TF - .9; raceMode = 'replay'; API.view('finish'); tape.visible = true; await wait(9500);
    tape.visible = false; screenData.decided = true; API.screen('winner'); API.sfx.whistle(); API.sfx.roar(5); API.burst(V(A, 5, laneR(3.5)), 300);
    say('Meimei', 'Oh! The winner is Teng Fei!'); raceT = TF + 6; raceMode = 'idle'; API.view('stand'); await wait(2600); say('Adam', 'Congratulations to Class 1!');
    const f = onEnd; onEnd = null; f && f(); API.onRaceEnd && API.onRaceEnd(); }
  API.SIM = SIM; API.TEAMS = TEAMS;
  API.lookLeg = leg=>{ const s = Math.min(399, leg*100 + 2); const f = lanePos(3.5, s); const nx = -f.tz, nz = f.tx; camMode = 'view'; wantP.set(f.x + nx*7 - f.tx*5, 2.6, f.z + nz*7 - f.tz*5); wantL.set(f.x + f.tx*1.5, 1.3, f.z + f.tz*1.5); };
  API.reset = ()=>{ API.race.reset(); API.labels(false); mixedOn = false; podiumOn = false; layoutZone(); if(pkOn) API.pk.on(false); talking = -1; captionsOn = true; API.screen('title'); API.resetLook(); };
  API.race.reset();
  API.view('cover'); API.snap();
  requestAnimationFrame(loop);
  API._d = { scene, camera, camP, camL, wantP, wantL };
  API.ready = true;
})();
