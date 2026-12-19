/* 渭滨一校 · 示范课堂数字孪生平台
 * 校园模型：Blender 依据学校公开平面图建模（assets/campus.glb）
 * 视图层级：校园全景 → 楼栋（楼层分解）→ 楼层（教室分布）→ 教室（虚拟学生）→ 课件全屏
 */
(function(){
'use strict';
const T = THREE;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const DEV = decodeURI(location.pathname).includes('数字孪生校园');
const FH = 3.9;

// ------------------------------------------------------------------ 示范课配置（班级号可随时修改）
const COURSES = [
  {id:'paper', slug:'paper-boat-kite',   src:'纸船和风筝-3D课件',   title:'纸船和风筝',            subject:'语文', grade:2, cls:'二（3）班', teacher:'曹碧琳', b:'south', floor:1, cell:3, size:40, color:'#ff8a5c'},
  {id:'area',  slug:'composite-area',    src:'组合图形的面积-3D课件', title:'组合图形的面积',        subject:'数学', grade:5, cls:'五（2）班', teacher:'雷豆',   b:'south', floor:3, cell:5, size:44, color:'#3fe6ff'},
  {id:'tri',   slug:'triangle-angle-sum', src:'三角形内角和-3D课件', title:'三角形内角和定理',      subject:'数学', grade:8, cls:'八（1）班', teacher:'史浩',   b:'north', floor:3, cell:2, size:46, color:'#3fe6ff'},
  {id:'eng',   slug:'more-than-a-game',  src:'英语接力赛-3D课件',   title:'Unit 8 More Than a Game', subject:'英语', grade:8, cls:'八（4）班', teacher:'英语备课组', b:'north', floor:3, cell:6, size:46, color:'#7dff8a'},
  {id:'art',   slug:'indigo-gallery',    src:'蓝染世界-3D课件',     title:'蓝染世界',              subject:'美术', grade:8, cls:'美术教室', teacher:'马志达', b:'north', floor:4, cell:4, size:40, color:'#7aa8ff'},
  {id:'star',  slug:'classroom-galaxy',  src:'微光星河-3D课件',     title:'让教室成为微光汇聚的星河', subject:'班主任', grade:0, cls:'八（6）班', teacher:'王晓薇', b:'north', floor:2, cell:8, size:30, color:'#ffc861', adults:true},
];
COURSES.forEach(c=>{ c.url = DEV ? `../${c.src}/index.html` : `../${c.slug}/index.html`; c.video = `videos/${c.slug}.mp4`; c.hasVideo = false; });
const SUBJ_COLOR = {'语文':'#ff8a5c','数学':'#3fe6ff','英语':'#7dff8a','美术':'#7aa8ff','班主任':'#ffc861'};

// ------------------------------------------------------------------ 楼栋（平面图像素 → 场景坐标：x=(px-480)*.2, z=(py-280)*.2）
const R = (x0,y0,x1,y1)=>({x0:(x0-480)*.2, z0:(y0-280)*.2, x1:(x1-480)*.2, z1:(y1-280)*.2});
const BLD = {
  north:{name:'北楼 · 中学部', short:'北楼', floors:[R(340,40,790,215), R(345,44,790,208), R(355,40,800,172), R(372,34,818,150), R(372,34,818,150)],
         gradeOf:f=>['七','七','八','八','九'][f-1]},
  south:{name:'南楼 · 小学部', short:'南楼', floors:[R(440,345,745,470), R(445,350,742,465), R(450,352,742,465), R(450,352,742,465)],
         gradeOf:f=>['一','二','四','五'][f-1]},
};
const OTHER_LABELS = [
  ['体育馆', R(45,35,340,160), 10.5], ['图书馆 · 教师办公', R(700,250,860,300), 20], ['报告厅 · 校史馆', R(150,380,400,500), 10],
];
function cellsOf(b, f){
  const r = BLD[b].floors[f-1], W = r.x1 - r.x0, n = Math.floor((W - 2)/9.4), off = (W - n*9.4)/2, out = [];
  for(let i=0;i<n;i++) out.push({x:r.x0 + off + 4.7 + i*9.4, z:r.z1 - 4.5, i, row:'S'});
  for(let i=0;i<n;i++) out.push({x:r.x0 + off + 4.7 + i*9.4, z:r.z0 + 4.5, i:n+i, row:'N'});
  return out;
}
COURSES.forEach(c=>{ const cl = cellsOf(c.b, c.floor)[c.cell]; c.pos = new T.Vector3(cl.x, (c.floor-.5)*FH, cl.z); });

// ------------------------------------------------------------------ 渲染器、相机
const canvas = $('#gl');
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new T.Scene();
const BG_CAMPUS = new T.Color('#020a18'), BG_ROOM = new T.Color('#9fc4e4');
scene.background = BG_CAMPUS.clone();
scene.fog = new T.FogExp2(0x020a18, .0016);
const cam = new T.PerspectiveCamera(40, 1, .05, 6000);

const U = {uTime:{value:0}, uMode:{value:0}, uScan:{value:new T.Vector3(10,0,5)}};

// ------------------------------------------------------------------ 着色器
const VS = `varying vec3 vW; varying vec3 vN;
  void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`;
const HOLO_FS = `uniform float uTime, uMode, uGhost, uOp; uniform vec3 uBase, uScan, uTint;
  varying vec3 vW; varying vec3 vN;
  void main(){
    vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW);
    float fr = pow(1. - abs(dot(n, v)), 2.2);
    float h = clamp(vW.y/22., 0., 1.);
    vec3 holo = mix(vec3(.015,.07,.16), vec3(.04,.30,.55), h)*.85 + uTint*fr*.95;
    float fl = 1. - smoothstep(0., .1, fract(vW.y/${FH.toFixed(1)}));
    holo += uTint*fl*.28*step(.5, 1.-abs(n.y));
    float d = length(vW.xz - uScan.xz); float Rr = mod(uTime*42., 300.);
    float ring = smoothstep(5., 0., abs(d - Rr))*(1. - Rr/300.);
    holo += vec3(.35,.95,1.)*ring*1.3;
    float dif = max(dot(n, normalize(vec3(-.45,.8,.35))), 0.);
    vec3 real = uBase*(.16 + .62*dif + .14*n.y)*vec3(.82,.88,1.) + vec3(.2,.7,1.)*ring*.35 + vec3(.15,.35,.6)*fr*.12;
    vec3 c = mix(holo, real, uMode);
    float a = mix(.6 + fr*.38, 1., uMode)*(1. - uGhost*.94)*uOp;
    gl_FragColor = vec4(c, a);
  }`;
function holoMat(base, extra){
  return new T.ShaderMaterial({uniforms:Object.assign({uBase:{value:base||new T.Color(.6,.6,.6)}, uGhost:{value:0}, uOp:{value:1}, uTint:{value:new T.Color(.25,.85,1)}}, U, extra||{}),
    vertexShader:VS, fragmentShader:HOLO_FS, transparent:true, side:T.DoubleSide});
}
const campusGhost = {value:0};

// 地面：网格、雷达环、扫描波
const ground = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.ShaderMaterial({uniforms:U, extensions:{derivatives:true},
  vertexShader:`varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float uTime, uMode; uniform vec3 uScan; varying vec3 vW;
    float grid(vec2 p, float s){ vec2 q = p/s; vec2 g = abs(fract(q - .5) - .5)/fwidth(q); return 1. - min(min(g.x, g.y), 1.); }
    void main(){
      vec2 p = vW.xz; float r = length(p - uScan.xz);
      float fade = exp(-r/320.);
      vec3 c = mix(vec3(.006,.02,.045), vec3(.035,.04,.05), uMode);
      c += mix(vec3(.04,.32,.55), vec3(.05,.12,.2), uMode)*(grid(p,10.)*.22 + grid(p,50.)*.55)*fade;
      float rings = smoothstep(.6, 0., abs(fract(r/40.) - .5)*40. - 19.4)*step(r, 200.);
      c += vec3(.05,.35,.6)*rings*.25*(1.-uMode*.6);
      float Rr = mod(uTime*42., 300.); c += vec3(.2,.8,1.)*smoothstep(6., 0., abs(r - Rr))*(1. - Rr/300.)*.6;
      gl_FragColor = vec4(c, 1.);
    }`}));
ground.rotation.x = -Math.PI/2; ground.position.y = -.05; scene.add(ground);

// 操场（300 m 跑道）
const campusRoot = new T.Group(); scene.add(campusRoot);
const fieldGrp = new T.Group(); fieldGrp.position.set(-150, .02, 0); campusRoot.add(fieldGrp);
function stadiumShape(r, L){ const s = new T.Shape(); s.moveTo(-r, -L/2); s.lineTo(-r, L/2); s.absarc(0, L/2, r, Math.PI, 0, true); s.lineTo(r, -L/2); s.absarc(0, -L/2, r, 0, Math.PI, true); return s; }
const trackOuter = stadiumShape(34, 60), trackInner = stadiumShape(28, 60);
const holeShape = new T.Path(trackInner.getPoints(48).reverse()); trackOuter.holes.push(holeShape);
const trackMat = new T.MeshBasicMaterial({color:0x3fe6ff, transparent:true, opacity:.22, side:T.DoubleSide});
const grassMat = new T.MeshBasicMaterial({color:0x0f6a8a, transparent:true, opacity:.12, side:T.DoubleSide});
const trackMesh = new T.Mesh(new T.ShapeGeometry(trackOuter, 24), trackMat); trackMesh.rotation.x = -Math.PI/2; fieldGrp.add(trackMesh);
const grassMesh = new T.Mesh(new T.ShapeGeometry(trackInner, 24), grassMat); grassMesh.rotation.x = -Math.PI/2; grassMesh.position.y = -.01; fieldGrp.add(grassMesh);
[34, 31, 28].forEach(r=>{ const pts = stadiumShape(r, 60).getPoints(64).map(p=>new T.Vector3(p.x, .05, -p.y));
  fieldGrp.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color:0x3fe6ff, transparent:true, opacity:.5}))); });

// 楼栋轮廓线（数字孪生的线框感）
const outlineMat = new T.LineBasicMaterial({color:0x5feaff, transparent:true, opacity:.7});
function rectOutline(r, y0, y1, grp, mat){
  const P = [[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]], v = [];
  for(let i=0;i<4;i++){ const a = P[i], b = P[(i+1)%4]; v.push(a[0],y1,a[1], b[0],y1,b[1]); v.push(a[0],y0,a[1], a[0],y1,a[1]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const l = new T.LineSegments(g, mat||outlineMat); grp.add(l); return l;
}
const outlines = new T.Group(); campusRoot.add(outlines);
Object.values(BLD).forEach(B=>B.floors.forEach((r,i)=>rectOutline(r, i*FH, (i+1)*FH, outlines)));
rectOutline(R(45,35,340,160), 0, 2.6*FH, outlines);

// ------------------------------------------------------------------ GLB 读取
async function loadGLB(url){
  const buf = await (await fetch(url)).arrayBuffer();
  const dv = new DataView(buf); let off = 12, json, bin;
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
      g.setAttribute('position', new T.BufferAttribute(acc(p.attributes.POSITION).arr, 3));
      if(p.attributes.NORMAL!=null) g.setAttribute('normal', new T.BufferAttribute(acc(p.attributes.NORMAL).arr, 3));
      if(p.attributes.COLOR_0!=null){ const C = acc(p.attributes.COLOR_0); g.setAttribute('acol', new T.BufferAttribute(C.arr, C.n)); }
      if(p.indices!=null) g.setIndex(new T.BufferAttribute(acc(p.indices).arr, 1));
      g.computeBoundingSphere();
      const mt = json.materials[p.material]; const bc = (mt.pbrMetallicRoughness && mt.pbrMetallicRoughness.baseColorFactor) || [1,1,1,1];
      return {geo:g, mat:mt.name, color:new T.Color(bc[0], bc[1], bc[2])}; }); });
  return out;
}

// ------------------------------------------------------------------ 校园模型（全息 / 写实）
const campusMeshes = [];
const winMat = new T.ShaderMaterial({uniforms:Object.assign({uGhost:campusGhost}, U),
  vertexShader:`attribute vec4 acol; varying vec4 vC; varying vec3 vW;
    void main(){ vC = acol; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader:`uniform float uTime, uMode, uGhost; varying vec4 vC; varying vec3 vW;
    void main(){ float lit = step(vC.r, .58);
      vec3 on = mix(vec3(.35,.9,1.)*(.8+.4*vC.b), vec3(1.,.8,.48)*(.75+.45*vC.b), uMode);
      vec3 off = mix(vec3(.02,.12,.22), vec3(.05,.07,.1), uMode);
      float fl = .85 + .15*sin(uTime*2. + vC.b*40.);
      gl_FragColor = vec4(mix(off, on*fl, lit), (1. - uGhost*.95)); }`, transparent:true});
function buildCampus(M){
  ['Campus','Rails'].forEach(n=>(M[n]||[]).forEach(pr=>{
    const m = new T.Mesh(pr.geo, holoMat(pr.color, {uGhost:campusGhost})); campusRoot.add(m); campusMeshes.push(m); }));
  (M.Windows||[]).forEach(pr=>{ const m = new T.Mesh(pr.geo, winMat); campusRoot.add(m); campusMeshes.push(m); });
  // 行道树：钻天杨（实例化）
  const tr = M.Tree; if(tr){
    const spots = []; for(let i=0;i<22;i++) spots.push([-30 + i*4.6, 62]); for(let i=0;i<10;i++) spots.push([-92, -40 + i*9]);
    for(let i=0;i<12;i++) spots.push([86 + (i%2)*5, -40 + i*8]);
    tr.forEach(pr=>{ const im = new T.InstancedMesh(pr.geo, holoMat(pr.color, {uGhost:campusGhost, uTint:{value:new T.Color(.3,1,.7)}}), spots.length);
      const o = new T.Object3D(); spots.forEach((s,i)=>{ o.position.set(s[0], 0, s[1]); o.scale.setScalar(.8 + Math.random()*.4); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
      im.material.vertexShader = im.material.vertexShader.replace('vec4 w = modelMatrix*vec4(position,1.);', 'vec4 w = modelMatrix*instanceMatrix*vec4(position,1.);');
      campusRoot.add(im); campusMeshes.push(im); });
  }
}

// ------------------------------------------------------------------ 标签系统（3D 点 → 屏幕）
const labelsEl = $('#labels');
const anchors = [];
function label(html, pos, cls, layer, onClick){
  const el = document.createElement('div'); el.className = 'lb ' + (cls||''); el.innerHTML = `<div>${html}</div>`;
  labelsEl.appendChild(el);
  const a = {el, pos, layer, show:true};
  if(onClick) el.addEventListener('click', e=>{ e.stopPropagation(); onClick(); });
  anchors.push(a); return a;
}
function dropLayer(layer){ for(let i=anchors.length-1;i>=0;i--) if(anchors[i].layer===layer){ anchors[i].el.remove(); anchors.splice(i,1); } }
const _v = new T.Vector3();
function updateLabels(){
  const W = innerWidth, H = innerHeight;
  anchors.forEach(a=>{
    const on = a.show && (a.layer===view.layer || a.layer==='always');
    if(!on){ a.el.style.display = 'none'; return; }
    _v.copy(a.pos).project(cam);
    if(_v.z > 1 || Math.abs(_v.x) > 1.2 || Math.abs(_v.y) > 1.2){ a.el.style.display = 'none'; return; }
    a.el.style.display = '';
    a.el.style.transform = `translate(${((_v.x*.5+.5)*W).toFixed(1)}px,${((-_v.y*.5+.5)*H).toFixed(1)}px)`;
  });
}

// ------------------------------------------------------------------ 示范课标记：光柱 + 飞线
const beamMat = new T.ShaderMaterial({uniforms:Object.assign({uCol:{value:new T.Color(1,.8,.4)}}, U), transparent:true, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide,
  vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform vec3 uCol; uniform float uTime; varying vec2 vUv; void main(){ float a = (1. - vUv.y)*.9*(.75 + .25*sin(uTime*3. + vUv.y*8.)); gl_FragColor = vec4(uCol*a, a); }`});
const markers = new T.Group(); campusRoot.add(markers);
const ringGeo = new T.RingGeometry(1.6, 2.2, 40);
const pulseRings = [];
const flyLines = [];
const GATE = new T.Vector3(16, 0, 56);
const flyMat = new T.ShaderMaterial({uniforms:U, transparent:true, depthWrite:false, blending:T.AdditiveBlending,
  vertexShader:`attribute float u; varying float vU; void main(){ vU = u; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:`uniform float uTime; varying float vU; void main(){ float t = fract(uTime*.35 - vU); float a = smoothstep(.0,.25,t)*smoothstep(.45,.25,t);
    gl_FragColor = vec4(vec3(1.,.82,.45)*(a*1.4 + .12), a + .1); }`});
function roofOf(b){ return BLD[b].floors.length*FH; }
function buildMarkers(){
  COURSES.forEach((c, i)=>{
    const top = roofOf(c.b) + 14 + (i%3)*3;
    const beam = new T.Mesh(new T.CylinderGeometry(.35, .35, top - c.pos.y, 10, 1, true), beamMat);
    beam.position.set(c.pos.x, (top + c.pos.y)/2, c.pos.z); markers.add(beam);
    const ring = new T.Mesh(ringGeo, new T.MeshBasicMaterial({color:0xffc861, transparent:true, opacity:.8, side:T.DoubleSide, depthWrite:false}));
    ring.rotation.x = -Math.PI/2; ring.position.set(c.pos.x, roofOf(c.b) + .3, c.pos.z); markers.add(ring); pulseRings.push(ring);
    c.pin = new T.Vector3(c.pos.x, top, c.pos.z);
    label(`<div class="pin-card"><b>${c.cls} · ${c.subject}</b><i><span class="live"></span>${c.title}</i></div><div class="pin-stem"></div>`,
      c.pin, 'lb-pin', 'campus', ()=>enterRoom(c));
    // 飞线：校门 → 教室
    const mid = GATE.clone().lerp(c.pin, .5); mid.y = top + 18;
    const curve = new T.QuadraticBezierCurve3(GATE, mid, c.pin);
    const pts = curve.getPoints(80); const g = new T.BufferGeometry().setFromPoints(pts);
    g.setAttribute('u', new T.Float32BufferAttribute(pts.map((_, k)=>k/80 + i*.13), 1));
    const ln = new T.Line(g, flyMat); markers.add(ln); flyLines.push(ln);
  });
  Object.entries(BLD).forEach(([k, B])=>{ const r = B.floors[0];
    label(B.name, new T.Vector3((r.x0+r.x1)/2, roofOf(k) + 4, r.z0 - 2), 'lb-bld', 'campus'); });
  OTHER_LABELS.forEach(([n, r, h])=>label(n, new T.Vector3((r.x0+r.x1)/2, h, (r.z0+r.z1)/2), 'lb-bld', 'campus'));
  label('操场 · 300 m 跑道', new T.Vector3(-150, 3, 0), 'lb-bld', 'campus');
}

// ------------------------------------------------------------------ 楼层分解
const explodeGrp = new T.Group(); explodeGrp.visible = false; scene.add(explodeGrp);
const slabs = {};   // slabs[b] = [{mesh, lines, mat, y0, cur, tgt, op}]
function buildSlabs(){
  Object.entries(BLD).forEach(([k, B])=>{
    slabs[k] = B.floors.map((r, i)=>{
      const g = new T.Group(); explodeGrp.add(g);
      const W = r.x1 - r.x0, D = r.z1 - r.z0;
      const mat = holoMat(new T.Color(.5,.55,.6), {uOp:{value:1}});
      const box = new T.Mesh(new T.BoxGeometry(W, FH - .5, D), mat); box.position.set((r.x0+r.x1)/2, (FH-.5)/2, (r.z0+r.z1)/2);
      box.userData = {b:k, f:i+1}; g.add(box);
      const lm = new T.LineBasicMaterial({color:0x7ff0ff, transparent:true, opacity:.9});
      const ln = new T.LineSegments(new T.EdgesGeometry(box.geometry), lm); ln.position.copy(box.position); g.add(ln);
      const has = COURSES.filter(c=>c.b===k && c.floor===i+1);
      const fl = label(`${i+1}F`, new T.Vector3(r.x0 - 2, 0, r.z1), 'lb-floor' + (has.length ? ' has' : ''), 'building', ()=>goFloor(k, i+1));
      return {g, box, mat, lm, fl, y:i*FH, tgt:i*FH, op:1, opT:1, r};
    });
  });
}
const cellGrp = new T.Group(); explodeGrp.add(cellGrp);
const cellPick = [];
function buildCells(b, f, y){
  cellGrp.clear(); cellPick.length = 0; dropLayer('floor');
  const B = BLD[b];
  const taken = new Set(COURSES.filter(c=>c.b===b && c.floor===f).map(c=>(c.cls.match(/（(\d+)）/)||[])[1]));
  let nextNo = 1;
  cellsOf(b, f).forEach((cl, idx)=>{
    const demo = COURSES.find(c=>c.b===b && c.floor===f && c.cell===idx);
    const h = FH - .7;
    const mat = new T.MeshBasicMaterial({color: demo ? 0xffc861 : 0x3fe6ff, transparent:true, opacity: demo ? .35 : .08, depthWrite:false});
    const m = new T.Mesh(new T.BoxGeometry(8.8, h, 7.4), mat); m.position.set(cl.x, y + h/2 + .05, cl.z); cellGrp.add(m);
    const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({color: demo ? 0xffd27a : 0x5feaff, transparent:true, opacity: demo ? 1 : .55}));
    e.position.copy(m.position); cellGrp.add(e);
    let num = 0; if(!demo){ while(taken.has(String(nextNo))) nextNo++; num = nextNo++; }
    if(demo){ m.userData.course = demo; cellPick.push(m); m.userData.pulse = true;
      label(`${demo.cls}<small>${demo.subject} · ${demo.title}</small>`, m.position.clone().setY(y + h + 1.2), 'lb-cell demo', 'floor', ()=>enterRoom(demo));
    } else label(`${B.gradeOf(f)}（${num}）班`, m.position.clone().setY(y + h/2), 'lb-cell', 'floor');
  });
}

// ------------------------------------------------------------------ 教室场景
const ROOM_O = new T.Vector3(5000, 0, 0);
const roomGrp = new T.Group(); roomGrp.position.copy(ROOM_O); roomGrp.visible = false; scene.add(roomGrp);
const roomLights = new T.Group(); roomGrp.add(roomLights);
roomLights.add(new T.HemisphereLight(0xeaf4ff, 0x8a7a66, .6));
const sun = new T.DirectionalLight(0xfff1dc, .9); sun.position.set(-6, 5, 1); roomLights.add(sun);
[[-2,3.3,-1.5],[2,3.3,-1.5],[-2,3.3,2],[2,3.3,2]].forEach(p=>{ const l = new T.PointLight(0xfff6ea, .22, 9); l.position.set(...p); roomLights.add(l); });
const MATS = {};
function stdMat(name, color){
  const key = name + color.getHexString();
  if(MATS[key]) return MATS[key];
  let m;
  if(name==='glass') m = new T.MeshStandardMaterial({color:0xcfe8ff, transparent:true, opacity:.18, roughness:.1, side:T.DoubleSide});
  else if(name==='light') m = new T.MeshBasicMaterial({color:0xfffaf0});
  else m = new T.MeshStandardMaterial({color, roughness: name==='board' ? .6 : .85, side:T.DoubleSide});
  return MATS[key] = m;
}
let screenMesh = null, screenTex = null, screenCanvas = null;
const DESKS = [];
(function(){ const colX = []; let x = -3.45; for(let c=0;c<8;c++){ colX.push(x); x += .66 + (c%2 ? .52 : 0); }
  for(let r=0;r<6;r++) for(let c=0;c<8;c++) DESKS.push({x:colX[c], z:-1.95 + r*.92, r, c}); })();
function buildRoom(M){
  const add = n=>(M[n]||[]).map(pr=>{ const m = new T.Mesh(pr.geo, stdMat(pr.mat, pr.color)); roomGrp.add(m); return m; });
  add('Room');
  const sc = add('Screen'); screenMesh = sc[0];
  screenCanvas = document.createElement('canvas'); screenCanvas.width = 1024; screenCanvas.height = 576;
  screenTex = new T.CanvasTexture(screenCanvas); screenTex.encoding = T.sRGBEncoding;
  if(screenMesh){ screenMesh.material = new T.MeshBasicMaterial({map:screenTex}); setScreenUV(screenMesh.geometry); }
  // 窗外天光
  const sky = new T.Mesh(new T.PlaneGeometry(9, 4), new T.MeshBasicMaterial({color:0xd8ecff}));
  sky.position.set(-5.2, 2, 0); sky.rotation.y = Math.PI/2; roomGrp.add(sky);
  // 课桌椅（实例化）
  ['Desk','Chair'].forEach(n=>(M[n]||[]).forEach(pr=>{
    const im = new T.InstancedMesh(pr.geo, stdMat(pr.mat, pr.color), DESKS.length); const o = new T.Object3D();
    DESKS.forEach((d,i)=>{ o.position.set(d.x, 0, d.z + (n==='Chair' ? .42 : 0)); o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    roomGrp.add(im); }));
  (M.Books||[]).forEach(pr=>{ const im = new T.InstancedMesh(pr.geo, stdMat(pr.mat, pr.color), DESKS.length); const o = new T.Object3D();
    DESKS.forEach((d,i)=>{ o.position.set(d.x + .12, .765, d.z - .02); o.rotation.y = (Math.random()-.5)*.4; o.scale.setScalar(.8); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    roomGrp.add(im); });
}
function setScreenUV(g){
  const p = g.attributes.position, uv = new Float32Array(p.count*2);
  g.computeBoundingBox(); const bb = g.boundingBox;
  for(let i=0;i<p.count;i++){ uv[i*2] = (p.getX(i) - bb.min.x)/(bb.max.x - bb.min.x); uv[i*2+1] = (p.getY(i) - bb.min.y)/(bb.max.y - bb.min.y); }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}
function drawScreen(c){
  const x = screenCanvas.getContext('2d'), W = 1024, H = 576;
  const gr = x.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#071a36'); gr.addColorStop(1, '#0d3a6a'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(63,230,255,.15)'; for(let i=0;i<W;i+=40){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,H); x.stroke(); } for(let j=0;j<H;j+=40){ x.beginPath(); x.moveTo(0,j); x.lineTo(W,j); x.stroke(); }
  x.fillStyle = c.color; x.fillRect(70, 120, 8, 120);
  x.font = '600 30px "Microsoft YaHei"'; x.fillStyle = '#9fe9ff'; x.fillText(`${c.subject} · ${c.cls}`, 100, 150);
  x.font = `700 ${c.title.length > 10 ? 54 : 72}px "Microsoft YaHei"`; x.fillStyle = '#fff'; x.fillText(c.title, 100, 230);
  x.font = '28px "Microsoft YaHei"'; x.fillStyle = '#cfe9ff'; x.fillText(`授课：${c.teacher}　　3D 互动课件`, 100, 300);
  x.fillStyle = 'rgba(255,200,97,.95)'; x.fillRect(100, 400, 360, 72);
  x.fillStyle = '#2a1600'; x.font = '700 32px "Microsoft YaHei"'; x.fillText('▶  点击屏幕进入课件', 128, 448);
  screenTex.needsUpdate = true;
}

// ------------------------------------------------------------------ 虚拟人物（写实比例简模）
const SG = {box:new T.BoxGeometry(1,1,1), cyl:new T.CylinderGeometry(1,1,1,14), sph:new T.SphereGeometry(1,22,16),
  hair:new T.SphereGeometry(1,22,14,0,Math.PI*2,0,Math.PI*.6), rbox:new T.CylinderGeometry(1,1,1,12)};
const MC = {};
const M_ = (c, r)=>MC[c + (r||.8)] || (MC[c + (r||.8)] = new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(), roughness:r||.8}));
function part(geo, mat, s, p, parent, sid){ const m = new T.Mesh(geo, mat); m.scale.set(...s); m.position.set(...p); m.userData.sid = sid; parent.add(m); return m; }
function makePerson(o, sid){
  const g = new T.Group();
  const hips = new T.Group(); hips.position.y = .47; g.add(hips);
  part(SG.box, M_(o.bottom), [.31,.13,.25], [0,0,0], hips, sid);
  const legs = [];
  for(const sx of [-1,1]){ const th = new T.Group(); th.position.set(sx*.085, 0, 0); hips.add(th);
    part(SG.box, M_(o.bottom), [.12,.12,.42], [0,0,-.2], th, sid);
    const kn = new T.Group(); kn.position.set(0, 0, -.4); th.add(kn);
    part(SG.box, M_(o.bottom), [.105,.42,.11], [0,-.21,0], kn, sid);
    part(SG.box, M_(o.shoe||'#2a2a2e'), [.1,.07,.22], [0,-.43,-.05], kn, sid);
    legs.push({th, kn}); }
  const spine = new T.Group(); spine.position.y = .05; hips.add(spine);
  part(SG.rbox, M_(o.top), [.15,.46,.105], [0,.23,0], spine, sid);
  part(SG.rbox, M_(o.top), [.175,.1,.11], [0,.42,0], spine, sid);
  if(o.stripe) part(SG.box, M_(o.stripe), [.012,.4,.008], [0,.24,-.106], spine, sid);
  part(SG.box, M_(o.collar||'#f3f3f3'), [.13,.05,.1], [0,.47,-.01], spine, sid);
  const arms = [];
  for(const sx of [-1,1]){ const sh = new T.Group(); sh.position.set(sx*.2, .43, 0); spine.add(sh);
    part(SG.cyl, M_(o.sleeve||o.top), [.046,.29,.046], [0,-.14,0], sh, sid);
    const el = new T.Group(); el.position.y = -.28; sh.add(el);
    part(SG.cyl, M_(o.sleeve||o.top), [.04,.25,.04], [0,-.12,0], el, sid);
    part(SG.sph, M_(o.skin,.6), [.038,.05,.032], [0,-.28,0], el, sid);
    arms.push({sh, el}); }
  const neck = new T.Group(); neck.position.y = .5; spine.add(neck);
  part(SG.cyl, M_(o.skin,.6), [.045,.09,.045], [0,.04,0], neck, sid);
  const head = new T.Group(); head.position.y = .16; neck.add(head);
  part(SG.sph, M_(o.skin,.55), [.094,.114,.104], [0,0,0], head, sid);
  part(SG.sph, M_(o.skin,.55), [.02,.03,.02], [0,-.01,-.105], head, sid);
  for(const sx of [-1,1]){ part(SG.sph, M_('#141414',.3), [.013,.011,.008], [sx*.035,.018,-.097], head, sid);
    part(SG.box, M_(o.hair,.7), [.03,.006,.006], [sx*.036,.04,-.099], head, sid);
    part(SG.sph, M_(o.skin,.6), [.016,.026,.012], [sx*.094,0,0], head, sid); }
  part(SG.hair, M_(o.hair,.75), [.104,.125,.114], [0,.012,.01], head, sid);
  if(o.hs===1) part(SG.box, M_(o.hair,.75), [.19,.2,.07], [0,-.07,.07], head, sid);
  if(o.hs===2){ part(SG.sph, M_(o.hair,.75), [.042,.075,.042], [0,-.03,.14], head, sid); }
  if(o.glasses) for(const sx of [-1,1]) part(SG.box, M_('#1a1a1a',.4), [.032,.022,.004], [sx*.036,.018,-.104], head, sid);
  g.scale.setScalar(o.s);
  return {g, hips, legs, spine, arms, neck, head};
}
const SKIN = ['#e9c6a8','#e0b694','#efd2b8','#dcae8c','#e6bf9c'];
const HAIR = ['#17110d','#22170f','#2b1e15','#121212','#3a2a1e'];
const SUR = '王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛段雷侯龙史陶黎贺顾毛郝龚邵万严武戴孔汤';
const GIV = '子涵浩然欣怡梓轩宇航一诺雨桐思远若曦嘉怡博文俊熙诗涵皓轩语桐晨曦明轩可欣天佑佳琪亦辰沐阳书瑶睿泽安然奕霖知夏承宇芊芊锦程星辰思彤嘉禾乐言清越昊天紫萱一鸣家乐雨泽子墨悦宁梓萌浩宇心怡';
function rng(seed){ let s = seed >>> 0 || 1; return ()=>((s = (s*1664525 + 1013904223) >>> 0) / 4294967296); }
function randName(r){ const s = SUR[Math.floor(r()*SUR.length)]; const n = Math.floor(r()*GIV.length/2)*2;
  return s + (r() < .25 ? GIV[n] : GIV.substr(n, 2)); }

let people = [], teacher = null, curCourse = null;
const peopleGrp = new T.Group(); roomGrp.add(peopleGrp);
const pickMeshes = [];
function populate(c){
  peopleGrp.clear(); people = []; pickMeshes.length = 0; dropLayer('room');
  const r = rng([...c.id].reduce((a, ch)=>a*31 + ch.charCodeAt(0), 7));
  const s = c.adults ? 1.04 : c.grade<=2 ? .74 : c.grade<=5 ? .86 : .98;
  const seats = DESKS.slice(0, c.size);
  const used = new Set();
  seats.forEach((d, i)=>{
    let name; do { name = randName(r); } while(used.has(name)); used.add(name);
    const o = c.adults
      ? {s, top:['#5a6b7d','#7d5a5a','#3f5f4f','#8a7a66','#2f3b52','#a0a7b0','#6b5a7d'][Math.floor(r()*7)], bottom:'#2b2b33', collar:'#e9e9e9', skin:SKIN[Math.floor(r()*5)], hair:HAIR[Math.floor(r()*5)], hs: r()<.4 ? 1 : 0, glasses:r()<.35}
      : c.grade<=5
        ? {s, top:'#f4f6fa', sleeve:'#2c62c4', bottom:'#2c62c4', collar:'#ffffff', stripe:'#2c62c4', skin:SKIN[Math.floor(r()*5)], hair:HAIR[Math.floor(r()*5)], hs:Math.floor(r()*3), glasses:r()<.12}
        : {s, top:'#203868', sleeve:'#203868', bottom:'#203868', collar:'#ffffff', stripe:'#e8edf5', skin:SKIN[Math.floor(r()*5)], hair:HAIR[Math.floor(r()*5)], hs:Math.floor(r()*3), glasses:r()<.25};
    const P = makePerson(o, i);
    P.g.position.set(d.x, 0, d.z + .4 + (c.grade<=2 ? .04 : 0)); peopleGrp.add(P.g);
    P.g.traverse(m=>{ if(m.isMesh) pickMeshes.push(m); });
    const st = {P, name, d, i, base:P.g.position.clone(), p:{raise:0,write:0,stand:0,look:0,turn:0}, t:{raise:0,write:0,stand:0,look:0,turn:0},
      ph:r()*10, lookDir:r()<.5?-1:1, turnDir: d.c%2 ? -1 : 1, next:1 + r()*6};
    st.nameLb = label(name, new T.Vector3(), 'lb-name', 'room'); st.nameLb.show = false;
    people.push(st);
  });
  const to = c.adults ? {s:1, top:'#c9ccd2', sleeve:'#c9ccd2', bottom:'#2a2a30', collar:'#ffffff', skin:SKIN[1], hair:HAIR[0], hs:1}
                      : {s:1.02, top:'#3b4c66', sleeve:'#3b4c66', bottom:'#2a2a30', collar:'#e9e9e9', skin:SKIN[2], hair:HAIR[0], hs:0, glasses:c.id==='tri'};
  const TP = makePerson(to, -1); TP.g.position.set(.9, .2, -2.75); TP.g.rotation.y = Math.PI; peopleGrp.add(TP.g);
  teacher = {P:TP, t:0, x:.9, tx:.9, gest:0, gestT:0, p:{stand:1}};
  poseStand(TP, 1);
  $('#st-total').textContent = c.adults ? c.size : c.size;
  $('#st-here').textContent = c.size; hands = 0; calls = 0; $('#st-hand').textContent = 0; $('#st-call').textContent = 0;
}
function poseStand(P, k){
  P.hips.position.y = .47 + k*.44;
  P.legs.forEach(l=>{ l.th.rotation.x = -k*Math.PI/2; l.kn.rotation.x = k*Math.PI/2; });
}
function animatePeople(dt, time){
  people.forEach(st=>{
    const p = st.p, t = st.t, P = st.P;
    for(const k in p) p[k] += (t[k] - p[k])*Math.min(1, dt*(k==='stand' ? 3.2 : 4.5));
    st.next -= dt;
    if(st.next < 0 && mode==='listen'){ st.next = 3 + Math.random()*7;
      t.write = Math.random() < .35 ? 1 : 0; t.look = Math.random() < .25 ? 1 : 0; }
    poseStand(P, p.stand);
    P.g.position.z = st.base.z + p.stand*.16;
    P.spine.rotation.x = -.08 - p.write*.16 + p.stand*.08 + Math.sin(time*1.3 + st.ph)*.01;
    P.spine.rotation.y = p.turn*.55*st.turnDir;
    const [L, Rr] = P.arms;
    const seatSh = .5, seatEl = 1.25;
    L.sh.rotation.x = seatSh*(1 - p.stand) + .1*p.stand; L.el.rotation.x = seatEl*(1 - p.stand) + .2*p.stand;
    Rr.sh.rotation.x = (seatSh*(1 - p.stand) + .1*p.stand)*(1 - p.raise) + 2.95*p.raise;
    Rr.sh.rotation.z = -p.raise*.1;
    Rr.el.rotation.x = (seatEl*(1 - p.stand) + .2*p.stand)*(1 - p.raise) + .12*p.raise + p.write*Math.sin(time*9 + st.ph)*.07;
    P.head.rotation.x = -p.write*.42 + Math.sin(time*.7 + st.ph)*.03 + p.stand*.05;
    P.head.rotation.y = p.look*st.lookDir*.55 + p.turn*.45*st.turnDir + Math.sin(time*.4 + st.ph)*.05;
    if(st.nameLb.show || st.picked){ st.nameLb.pos.set(0, 1.5, 0); P.head.localToWorld(st.nameLb.pos.set(0, .2, 0)); }
  });
  if(teacher){
    const tc = teacher; tc.t -= dt;
    if(tc.t < 0){ tc.t = 4 + Math.random()*5; tc.tx = -1.6 + Math.random()*3.2; tc.gestT = Math.random() < .6 ? 1 : 0; }
    tc.x += (tc.tx - tc.x)*dt*.5; tc.gest += (tc.gestT - tc.gest)*dt*2;
    const P = tc.P; P.g.position.x = tc.x;
    const walk = Math.min(1, Math.abs(tc.tx - tc.x)*2);
    P.legs.forEach((l, i)=>{ l.th.rotation.x = -Math.PI/2 + Math.sin(time*6 + i*Math.PI)*.3*walk; });
    P.arms[0].sh.rotation.x = .05 + Math.sin(time*6)*.15*walk; P.arms[0].el.rotation.x = .15;
    P.arms[1].sh.rotation.x = .05 + tc.gest*1.2 + Math.sin(time*2)*.1*tc.gest; P.arms[1].el.rotation.x = .2 + tc.gest*.6;
    P.head.rotation.y = Math.sin(time*.5)*.35;
  }
}

// ------------------------------------------------------------------ 课堂互动
let mode = 'listen', modeTimer = 0, hands = 0, calls = 0, roulette = null, namesOn = false;
const selRing = new T.Mesh(new T.RingGeometry(.28, .36, 40), new T.MeshBasicMaterial({color:0xffc861, transparent:true, opacity:.9, side:T.DoubleSide, depthWrite:false}));
selRing.rotation.x = -Math.PI/2; selRing.visible = false; roomGrp.add(selRing);
const selBeam = new T.Mesh(new T.CylinderGeometry(.3, .3, 3, 20, 1, true), beamMat); selBeam.visible = false; roomGrp.add(selBeam);
let pickedLb = null;
function setMode(m, dur){
  mode = m; modeTimer = dur || 0;
  people.forEach(st=>{ const t = st.t; t.raise = 0; t.turn = 0; t.write = 0; t.look = 0; if(!st.picked) t.stand = 0; });
  if(m==='ask'){ const n = Math.round(people.length*(.3 + Math.random()*.4)); [...people].sort(()=>Math.random()-.5).slice(0, n).forEach(st=>{ st.t.raise = 1; });
    hands += n; $('#st-hand').textContent = hands; feed(`${curCourse.cls} · ${curCourse.teacher}老师提问，${n} 人举手`); heat(n/people.length); chime(660, .18); if(teacher) teacher.gestT = 1; }
  if(m==='talk'){ people.forEach(st=>st.t.turn = 1); feed(`${curCourse.cls} 进入小组讨论（同桌两两交流）`); heat(.8); }
  if(m==='write'){ people.forEach(st=>st.t.write = 1); feed(`${curCourse.cls} 安静书写，完成学历案任务`); heat(.25); }
  $$('.room-btns button[data-act]').forEach(b=>b.classList.toggle('on', b.dataset.act===m));
}
function clearPick(){ people.forEach(st=>{ st.picked = false; st.t.stand = 0; if(!namesOn) st.nameLb.show = false; });
  if(pickedLb){ pickedLb.el.remove(); anchors.splice(anchors.indexOf(pickedLb), 1); pickedLb = null; } selRing.visible = selBeam.visible = false; }
function startRoulette(){
  if(!people.length || roulette) return;
  clearPick(); setMode('listen');
  const target = Math.floor(Math.random()*people.length);
  roulette = {t:0, i:Math.floor(Math.random()*people.length), step:.05, steps:0, target, total:22 + Math.floor(Math.random()*8)};
  selRing.visible = selBeam.visible = true;
}
function tickRoulette(dt){
  if(!roulette) return;
  roulette.t += dt;
  if(roulette.t >= roulette.step){
    roulette.t = 0; roulette.steps++;
    roulette.i = roulette.steps >= roulette.total ? roulette.target : Math.floor(Math.random()*people.length);
    placeSel(people[roulette.i]); chime(900 + Math.random()*200, .05, .05);
    roulette.step *= 1.11;
    if(roulette.steps >= roulette.total){
      const st = people[roulette.i]; roulette = null;
      st.picked = true; st.t.stand = 1; st.t.raise = 0;
      pickedLb = label(st.name, new T.Vector3(), 'lb-picked', 'room'); pickedLb.pos = st.nameLb.pos;
      st.nameLb.show = true; st.nameLb.el.style.opacity = 0;
      calls++; $('#st-call').textContent = calls;
      $('#picked').innerHTML = `本次点名：<b>${st.name}</b>（第 ${st.d.r+1} 排 第 ${st.d.c+1} 列）`;
      fly({target:new T.Vector3(st.base.x, 1.25, st.base.z), r:3.2, th:Math.PI*.9 + (st.base.x - ROOM_O.x)*.04, ph:1.32}, 1.4);
      feed(`${curCourse.cls} 随机点名：${st.name}`); chime(523, .2); setTimeout(()=>chime(784, .3), 160); heat(.6);
    }
  }
}
function placeSel(st){ const p = st.base; selRing.position.set(p.x, .02, p.z); selBeam.position.set(p.x, 1.5, p.z); }
function toggleNames(){ namesOn = !namesOn; people.forEach(st=>{ st.nameLb.show = namesOn || st.picked; st.nameLb.el.style.opacity = ''; });
  $('.room-btns [data-act=names]').classList.toggle('on', namesOn); }

// ------------------------------------------------------------------ 声音（Web Audio，不需要文件）
let AC = null;
function chime(f, d, v){ try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v||.12, AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d||.2) + .25);
  o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + (d||.2) + .3); }catch(e){} }

// ------------------------------------------------------------------ 相机控制（轨道 + 缓动）
const camS = {target:new T.Vector3(-5, 8, 8), r:240, th:-.55, ph:.95};
let tween = null;
const lim = {rMin:20, rMax:600, phMin:.15, phMax:1.45};
function applyCam(){
  const s = camS; const sp = Math.sin(s.ph);
  cam.position.set(s.target.x + s.r*sp*Math.sin(s.th), s.target.y + s.r*Math.cos(s.ph), s.target.z + s.r*sp*Math.cos(s.th));
  if(view.layer==='room'){ const o = ROOM_O; cam.position.x = T.MathUtils.clamp(cam.position.x, o.x - 4.3, o.x + 4.3); cam.position.y = T.MathUtils.clamp(cam.position.y, .6, 3.35); cam.position.z = T.MathUtils.clamp(cam.position.z, -3.6, 3.75); }
  cam.lookAt(s.target);
}
function fly(to, dur){ const from = {target:camS.target.clone(), r:camS.r, th:camS.th, ph:camS.ph};
  let dth = to.th - from.th; while(dth > Math.PI) dth -= Math.PI*2; while(dth < -Math.PI) dth += Math.PI*2;
  tween = {from, to:Object.assign({}, to, {th:from.th + dth}), t:0, dur:dur||1.6}; }
function tickTween(dt){ if(!tween) return; tween.t += dt/tween.dur; const k = tween.t >= 1 ? 1 : 1 - Math.pow(1 - tween.t, 3);
  const a = tween.from, b = tween.to; camS.target.lerpVectors(a.target, b.target, k); camS.r = a.r + (b.r - a.r)*k; camS.th = a.th + (b.th - a.th)*k; camS.ph = a.ph + (b.ph - a.ph)*k;
  if(tween.t >= 1) tween = null; }
let drag = null, moved = 0;
canvas.addEventListener('pointerdown', e=>{ drag = {x:e.clientX, y:e.clientY, b:e.button}; moved = 0; canvas.classList.add('drag'); canvas.setPointerCapture(e.pointerId); stopTour(); });
canvas.addEventListener('pointermove', e=>{
  if(drag){ const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); tween = null;
    if(drag.b===2 || e.shiftKey){ const k = camS.r*.0016; const right = new T.Vector3().setFromMatrixColumn(cam.matrix, 0); const fwd = new T.Vector3(-Math.sin(camS.th), 0, -Math.cos(camS.th));
      camS.target.addScaledVector(right, -dx*k).addScaledVector(fwd, dy*k); if(view.layer==='room') clampRoomTarget(); }
    else { camS.th -= dx*.005; camS.ph = T.MathUtils.clamp(camS.ph - dy*.004, lim.phMin, lim.phMax); }
  } else hover(e);
});
canvas.addEventListener('pointerup', e=>{ canvas.classList.remove('drag'); const d = drag; drag = null; if(d && moved < 6) click(e); });
canvas.addEventListener('contextmenu', e=>e.preventDefault());
canvas.addEventListener('wheel', e=>{ e.preventDefault(); tween = null; camS.r = T.MathUtils.clamp(camS.r*Math.exp(e.deltaY*.001), lim.rMin, lim.rMax); }, {passive:false});
function clampRoomTarget(){ const o = ROOM_O, t = camS.target; t.x = T.MathUtils.clamp(t.x, o.x - 3.5, o.x + 3.5); t.z = T.MathUtils.clamp(t.z, -3.4, 3); t.y = T.MathUtils.clamp(t.y, .6, 2.6); }

// ------------------------------------------------------------------ 拾取
const ray = new T.Raycaster(), mouse = new T.Vector2();
function cast(e, objs){ mouse.set(e.clientX/innerWidth*2 - 1, -e.clientY/innerHeight*2 + 1); ray.setFromCamera(mouse, cam); return ray.intersectObjects(objs, false)[0]; }
const tip = $('#tip');
let hoverT = 0;
function hover(e){
  const now = performance.now(); if(now - hoverT < 50) return; hoverT = now;
  let txt = '', hot = false;
  if(view.layer==='campus'){ const h = cast(e, campusMeshes.filter(m=>!m.isInstancedMesh)); if(h){ const b = whichBld(h.point); if(b){ txt = `${BLD[b].name}　点击查看楼层`; hot = true; } } }
  else if(view.layer==='building'){ const h = cast(e, slabs[view.b].map(s=>s.box)); if(h){ const f = h.object.userData.f; const cs = COURSES.filter(c=>c.b===view.b && c.floor===f);
      txt = `${BLD[view.b].short} ${f}F` + (cs.length ? '　示范课：' + cs.map(c=>c.cls + c.subject).join('、') : ''); hot = true; } }
  else if(view.layer==='floor'){ const h = cast(e, cellPick); if(h){ const c = h.object.userData.course; txt = `${c.cls} · ${c.subject} · ${c.title}　点击进入教室`; hot = true; } }
  else if(view.layer==='room'){ const h = cast(e, [...pickMeshes, screenMesh].filter(Boolean)); if(h){
      if(h.object===screenMesh){ txt = '点击进入课件（全屏上课）'; hot = true; }
      else { const sid = h.object.userData.sid; if(sid >= 0){ const st = people[sid]; txt = `${st.name}　第 ${st.d.r+1} 排 第 ${st.d.c+1} 列`; hot = true; } else if(sid===-1){ txt = `授课教师：${curCourse.teacher}`; } } } }
  tip.style.display = txt ? 'block' : 'none'; if(txt){ tip.textContent = txt; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; }
  canvas.classList.toggle('hot', hot);
}
function whichBld(p){ for(const [k, B] of Object.entries(BLD)){ const r = B.floors[0]; if(p.x > r.x0 - 1 && p.x < r.x1 + 1 && p.z > r.z0 - 1 && p.z < r.z1 + 1) return k; } return null; }
function click(e){
  if(view.layer==='campus'){ const h = cast(e, campusMeshes.filter(m=>!m.isInstancedMesh)); if(h){ const b = whichBld(h.point); if(b) goBuilding(b); } }
  else if(view.layer==='building'){ const h = cast(e, slabs[view.b].map(s=>s.box)); if(h) goFloor(view.b, h.object.userData.f); }
  else if(view.layer==='floor'){ const h = cast(e, cellPick); if(h) enterRoom(h.object.userData.course); }
  else if(view.layer==='room'){ const h = cast(e, [...pickMeshes, screenMesh].filter(Boolean)); if(h){
      if(h.object===screenMesh) openCourseware();
      else { const st = people[h.object.userData.sid]; if(st){ st.nameLb.show = !st.nameLb.show || st.picked; st.nameLb.el.style.opacity = ''; chime(700, .08, .06); } } } }
}

// ------------------------------------------------------------------ 视图切换
const view = {layer:'campus', b:null, f:null};
const VIEWS = {campus:{target:new T.Vector3(-20, 6, 6), r:250, th:-.5, ph:.98}};
function setLayer(l){ view.layer = l; markers.visible = (l==='campus'); document.body.classList.toggle('room', l==='room'); tip.style.display = 'none'; }
function goCampus(){
  leaveRoom(); setLayer('campus'); view.b = view.f = null;
  campusGhost.value = 0; explodeGrp.visible = false; campusRoot.visible = true; campusMeshes.forEach(m=>m.material.depthWrite = true);
  Object.assign(lim, {rMin:30, rMax:700, phMin:.15, phMax:1.42});
  fly(VIEWS.campus, 1.6); crumb(); navCampus();
}
function goBuilding(b){
  leaveRoom(); setLayer('building'); view.b = b; view.f = null;
  campusRoot.visible = true; campusGhost.value = 1; campusMeshes.forEach(m=>m.material.depthWrite = false);
  explodeGrp.visible = true; cellGrp.clear(); dropLayer('floor');
  Object.entries(slabs).forEach(([k, S])=>S.forEach((s, i)=>{ const me = k===b; s.g.visible = me; s.tgt = i*FH + i*6.5; s.opT = 1; s.fl.show = me; }));
  const r = BLD[b].floors[0], n = BLD[b].floors.length;
  Object.assign(lim, {rMin:30, rMax:400, phMin:.2, phMax:1.45});
  fly({target:new T.Vector3((r.x0+r.x1)/2, n*(FH+6.5)/2, (r.z0+r.z1)/2), r:b==='north' ? 150 : 115, th:-.55, ph:1.08}, 1.6);
  crumb(); navBuilding(b);
}
function goFloor(b, f){
  if(view.layer!=='building' || view.b!==b){ goBuilding(b); }
  setLayer('floor'); view.f = f;
  const S = slabs[b];
  S.forEach((s, i)=>{ s.tgt = i < f - 1 ? i*FH : i===f-1 ? (f-1)*FH : (f-1)*FH + 60 + i*6; s.opT = i===f-1 ? .25 : .06; s.fl.show = false; });
  buildCells(b, f, (f-1)*FH + FH - .45);
  const r = BLD[b].floors[f-1];
  Object.assign(lim, {rMin:20, rMax:300, phMin:.15, phMax:1.35});
  fly({target:new T.Vector3((r.x0+r.x1)/2, (f-1)*FH + 2, (r.z0+r.z1)/2), r:b==='north' ? 105 : 78, th:-.25, ph:.72}, 1.4);
  crumb(); navBuilding(b);
}
let inRoom = false;
function enterRoom(c){
  stopTourTimer();
  curCourse = c; view.b = c.b; view.f = c.floor;
  flash(()=>{
    setLayer('room'); inRoom = true;
    campusRoot.visible = false; explodeGrp.visible = false; roomGrp.visible = true; ground.visible = false;
    scene.background.copy(BG_ROOM); scene.fog.density = 0;
    populate(c); drawScreen(c); clearPick(); setMode('listen'); namesOn = false;
    $('.room-btns [data-act=names]').classList.remove('on');
    $('.room-btns [data-act=video]').hidden = !c.hasVideo;
    Object.assign(lim, {rMin:.6, rMax:6.5, phMin:.5, phMax:1.62});
    camS.target.set(ROOM_O.x, 1.2, -1.2); camS.r = 5.2; camS.th = .32; camS.ph = 1.28; tween = null;
    fly({target:new T.Vector3(ROOM_O.x, 1.35, -1.6), r:4.6, th:.18, ph:1.3}, 2.2);
    $('#pn-room').hidden = false; $('#pn-nav').hidden = true;
    $('#room-info').innerHTML = `<b>${c.cls}</b>　${BLD[c.b].short} ${c.floor}F<br><span class="rt">${c.subject} ·《${c.title}》</span><br>授课：${c.teacher}　·　${c.adults ? '听课教师' : '虚拟学生'} ${c.size} 人（姓名随机生成）`;
    $('#picked').textContent = '点击学生可查看姓名；点击白板或下方按钮进入课件。';
    $$('#clist li').forEach(li=>li.classList.toggle('on', li.dataset.id===c.id));
    feed(`进入 ${c.cls} · ${c.subject}《${c.title}》`); crumb();
  });
}
function leaveRoom(){
  if(!inRoom) return; inRoom = false; clearPick();
  roomGrp.visible = false; ground.visible = true; scene.background.copy(BG_CAMPUS); scene.fog.density = .0016;
  $('#pn-room').hidden = true; $('#pn-nav').hidden = false; $$('#clist li').forEach(li=>li.classList.remove('on'));
}
function back(){
  if(!$('#cw').hidden){ closeCourseware(); return; }
  if(view.layer==='room'){ const c = curCourse; flash(()=>{ goBuilding(c.b); goFloor(c.b, c.floor); }); }
  else if(view.layer==='floor') goBuilding(view.b);
  else if(view.layer==='building') goCampus();
}
function flash(fn){ const f = $('#flash'); f.classList.add('on'); setTimeout(()=>{ fn(); setTimeout(()=>f.classList.remove('on'), 120); }, 450); }

// ------------------------------------------------------------------ 课件全屏
function openCourseware(){
  if(!curCourse) return; stopTour();
  const c = curCourse, cw = $('#cw'), fr = cw.querySelector('iframe');
  fly({target:new T.Vector3(ROOM_O.x, 1.9, -3.7), r:2.2, th:0, ph:1.56}, 1.0);
  setTimeout(()=>{
    let rect = 'inset(35% 30% 35% 30%)';
    if(screenMesh){ screenMesh.geometry.computeBoundingBox(); const bb = screenMesh.geometry.boundingBox.clone().applyMatrix4(screenMesh.matrixWorld);
      const a = bb.min.clone().project(cam), b = bb.max.clone().project(cam);
      const L = (Math.min(a.x, b.x)*.5 + .5)*100, Rr = (Math.max(a.x, b.x)*.5 + .5)*100, Tp = (-Math.max(a.y, b.y)*.5 + .5)*100, Bt = (-Math.min(a.y, b.y)*.5 + .5)*100;
      rect = `inset(${Tp.toFixed(1)}% ${(100-Rr).toFixed(1)}% ${(100-Bt).toFixed(1)}% ${L.toFixed(1)}%)`; }
    cw.style.transition = 'none'; cw.style.clipPath = rect; cw.hidden = false;
    fr.src = c.url; $('#cw-title').textContent = `${c.cls} · ${c.subject} ·《${c.title}》 · 授课 ${c.teacher}`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ cw.style.transition = ''; cw.style.clipPath = 'inset(0% 0% 0% 0%)'; }));
    setTimeout(()=>{ try{ fr.focus(); }catch(e){} }, 900);
    feed(`${c.cls} 打开课件《${c.title}》`);
  }, 1000);
}
function closeCourseware(){
  const cw = $('#cw'), fr = cw.querySelector('iframe');
  fr.src = 'about:blank'; cw.hidden = true;
  fly({target:new T.Vector3(ROOM_O.x, 1.35, -1.6), r:4.6, th:.18, ph:1.3}, 1.4);
}
function playVideo(){ const v = $('#vid'), el = v.querySelector('video'); el.src = curCourse.video; el.muted = false; v.hidden = false; el.play().catch(()=>{}); }

// ------------------------------------------------------------------ 大屏面板
function navCampus(){ $('#nav-h').textContent = '楼宇导航';
  $('#nav').innerHTML = Object.entries(BLD).map(([k, B])=>{ const n = COURSES.filter(c=>c.b===k).length;
    return `<button class="has" data-b="${k}">${B.name}<small>${B.floors.length} 层 · 示范课 ${n} 间</small></button>`; }).join('')
    + `<button data-v="top">鸟瞰视角<small>俯视全校</small></button><button data-v="south">南向视角<small>校门方向</small></button>`; }
function navBuilding(b){ const B = BLD[b]; $('#nav-h').textContent = B.name + ' · 楼层';
  $('#nav').innerHTML = B.floors.map((_, i)=>i+1).reverse().map(f=>{ const cs = COURSES.filter(c=>c.b===b && c.floor===f);
    return `<button data-f="${f}" class="${cs.length ? 'has' : ''} ${view.f===f ? 'on' : ''}">${f}F<small>${cs.length ? cs.map(c=>c.cls + ' ' + c.subject).join(' / ') : B.gradeOf(f) + '年级教室'}</small></button>`; }).join(''); }
$('#nav').addEventListener('click', e=>{ const bt = e.target.closest('button'); if(!bt) return; stopTour();
  if(bt.dataset.b) goBuilding(bt.dataset.b);
  else if(bt.dataset.f) goFloor(view.b, +bt.dataset.f);
  else if(bt.dataset.v==='top') fly({target:new T.Vector3(-30, 0, 5), r:300, th:0, ph:.2}, 1.6);
  else if(bt.dataset.v==='south') fly({target:new T.Vector3(10, 8, 10), r:170, th:0, ph:1.2}, 1.6); });
function crumb(){
  const parts = ['<b data-c="home">渭滨一校</b>'];
  if(view.b) parts.push(BLD[view.b].short);
  if(view.f) parts.push(view.f + 'F');
  if(view.layer==='room' && curCourse) parts.push(`<b>${curCourse.cls}</b> · ${curCourse.subject}`);
  $('#crumb').innerHTML = parts.join('<span>›</span>');
}
function buildPanels(){
  const totalKids = COURSES.filter(c=>!c.adults).reduce((a, c)=>a + c.size, 0);
  const subjects = new Set(COURSES.map(c=>c.subject));
  const K = [['示范课堂', COURSES.length], ['学科 / 专题', subjects.size], ['授课教师', COURSES.length], ['教学楼', Object.keys(BLD).length], ['覆盖学段', 2], ['虚拟学生', totalKids]];
  $('#kpis').innerHTML = K.map(([n, v])=>`<div class="kpi"><b data-n="${v}">0</b><span>${n}</span></div>`).join('');
  $$('.kpi b').forEach(b=>{ const n = +b.dataset.n; let t = 0; const iv = setInterval(()=>{ t += .05; b.textContent = Math.round(n*Math.min(1, t)); if(t >= 1) clearInterval(iv); }, 30); });
  $('#clist').innerHTML = COURSES.map(c=>`<li data-id="${c.id}"><div class="cls">${c.cls}<small>${BLD[c.b].short} ${c.floor}F</small></div>
    <div class="ttl">${c.title}</div><div class="sub" style="color:${SUBJ_COLOR[c.subject]}">${c.subject}</div>
    <div class="tch">授课 ${c.teacher}　<span class="st">示范课</span></div></li>`).join('');
  $('#clist').addEventListener('click', e=>{ const li = e.target.closest('li'); if(!li) return; stopTour(); enterRoom(COURSES.find(c=>c.id===li.dataset.id)); });
  // 学科环形图
  const cv = $('#ring'), x = cv.getContext('2d'), cnt = {};
  COURSES.forEach(c=>cnt[c.subject] = (cnt[c.subject]||0) + 1);
  const ent = Object.entries(cnt), tot = COURSES.length; let a0 = -Math.PI/2;
  x.lineWidth = 22;
  ent.forEach(([s, n])=>{ const a1 = a0 + n/tot*Math.PI*2; x.strokeStyle = SUBJ_COLOR[s]; x.beginPath(); x.arc(90, 85, 58, a0 + .03, a1 - .03); x.stroke(); a0 = a1; });
  x.fillStyle = '#fff'; x.font = '600 30px Bahnschrift'; x.textAlign = 'center'; x.fillText(tot, 90, 92); x.font = '12px Microsoft YaHei'; x.fillStyle = '#8fbdd0'; x.fillText('节示范课', 90, 112);
  x.textAlign = 'left'; ent.forEach(([s, n], i)=>{ const y = 30 + i*28; x.fillStyle = SUBJ_COLOR[s]; x.fillRect(200, y - 10, 12, 12);
    x.fillStyle = '#d8f6ff'; x.font = '15px Microsoft YaHei'; x.fillText(s, 222, y + 1); x.fillStyle = '#8fbdd0'; x.font = '15px Bahnschrift'; x.fillText(`${n} 节 · ${Math.round(n/tot*100)}%`, 300, y + 1); });
}
const heatData = Array.from({length:40}, ()=>.2 + Math.random()*.3);
function heat(v){ heatData.push(Math.min(1, v + Math.random()*.1)); heatData.shift(); drawSpark(); }
function drawSpark(){
  const cv = $('#spark'), x = cv.getContext('2d'), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
  x.strokeStyle = 'rgba(63,230,255,.12)'; for(let j=1;j<4;j++){ x.beginPath(); x.moveTo(0, j*H/4); x.lineTo(W, j*H/4); x.stroke(); }
  const pts = heatData.map((v, i)=>[i/(heatData.length - 1)*W, H - 8 - v*(H - 20)]);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(63,230,255,.45)'); g.addColorStop(1, 'rgba(63,230,255,0)');
  x.beginPath(); x.moveTo(0, H); pts.forEach(p=>x.lineTo(...p)); x.lineTo(W, H); x.fillStyle = g; x.fill();
  x.beginPath(); pts.forEach((p, i)=>i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = '#3fe6ff'; x.lineWidth = 2; x.stroke();
  const l = pts[pts.length - 1]; x.fillStyle = '#ffc861'; x.beginPath(); x.arc(l[0] - 3, l[1], 4, 0, 7); x.fill();
}
function feed(txt){
  const ul = $('#feed'), li = document.createElement('li'), d = new Date();
  li.innerHTML = `<time>${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}</time>${txt}`;
  ul.prepend(li); while(ul.children.length > 14) ul.lastChild.remove();
}
function simFeed(){
  if(view.layer==='room') return;
  const c = COURSES[Math.floor(Math.random()*COURSES.length)], n = 6 + Math.floor(Math.random()*20), r = rng(Date.now());
  const T_ = [`${c.cls} · ${c.teacher}老师提问，${n} 人举手`, `${c.cls} 进入小组讨论`, `${c.cls} 随机点名：${randName(r)}`, `${c.cls} 课件翻到第 ${2 + Math.floor(Math.random()*12)} 页`, `${c.cls} 完成随堂练习，正确率 ${80 + Math.floor(Math.random()*19)}%`];
  feed(T_[Math.floor(Math.random()*T_.length)]); heat(Math.random()*.8);
}

// ------------------------------------------------------------------ 自动巡游
let tourOn = false, tourIdx = 0, tourT = null;
function startTour(){ tourOn = true; $('[data-tour]').classList.add('on'); tourStep(); }
function tourStep(){ if(!tourOn) return; const c = COURSES[tourIdx++ % COURSES.length];
  if(view.layer!=='campus') goCampus();
  setTimeout(()=>{ if(!tourOn) return; fly({target:c.pin.clone().setY(c.pos.y), r:90, th:-.4, ph:1.05}, 1.8);
    setTimeout(()=>{ if(!tourOn) return; enterRoom(c);
      setTimeout(()=>{ if(!tourOn) return; setMode('ask', 4); setTimeout(()=>{ if(tourOn) startRoulette(); }, 4200); }, 3200);
      tourT = setTimeout(tourStep, 15000); }, 2400); }, view.layer==='campus' ? 0 : 1700);
}
function stopTourTimer(){}
function stopTour(){ if(!tourOn) return; tourOn = false; clearTimeout(tourT); $('[data-tour]').classList.remove('on'); }

// ------------------------------------------------------------------ 按钮
document.addEventListener('click', e=>{
  const b = e.target.closest('button'); if(!b) return;
  if(b.matches('[data-back]')){ stopTour(); back(); }
  if(b.matches('[data-home]')){ stopTour(); goCampus(); }
  if(b.matches('[data-tour]')){ tourOn ? stopTour() : startTour(); }
  if(b.matches('[data-mode]')){ const real = U.uMode.value < .5; modeTween = real ? 1 : 0; b.textContent = real ? '写实' : '全息';
    trackMat.color.set(real ? 0x9a4535 : 0x3fe6ff); trackMat.opacity = real ? .9 : .22; grassMat.color.set(real ? 0x2f6a3a : 0x0f6a8a); grassMat.opacity = real ? .85 : .12; }
  if(b.matches('[data-full]')){ document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(()=>{}); }
  if(b.matches('[data-cwclose]')) closeCourseware();
  if(b.matches('[data-vidclose]')){ const v = $('#vid'); v.querySelector('video').pause(); v.hidden = true; }
  const act = b.dataset.act; if(!act) return; stopTour();
  if(act==='call') startRoulette();
  if(act==='ask') setMode(mode==='ask' ? 'listen' : 'ask', 6);
  if(act==='talk') setMode(mode==='talk' ? 'listen' : 'talk', 8);
  if(act==='write') setMode(mode==='write' ? 'listen' : 'write', 8);
  if(act==='names') toggleNames();
  if(act==='cw') openCourseware();
  if(act==='video') playVideo();
});
$('#crumb').addEventListener('click', e=>{ if(e.target.dataset.c==='home'){ stopTour(); goCampus(); } });
addEventListener('keydown', e=>{ if(e.key==='Escape' && $('#cw').hidden) back(); });
let modeTween = 0;

// ------------------------------------------------------------------ 布局与主循环
function resize(){
  const W = innerWidth, H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W/H;
  cam.fov = 40*Math.pow(Math.max(1, (16/9)/cam.aspect), .85); cam.updateProjectionMatrix();
  const s = W/1920; const ui = $('#ui'); ui.style.transform = `scale(${s})`; ui.style.height = (H/s) + 'px';
}
addEventListener('resize', resize); resize();
function clock(){ const d = new Date(); $('#clock').textContent = d.toLocaleTimeString('zh-CN', {hour12:false});
  $('#date').textContent = `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} 星期${'日一二三四五六'[d.getDay()]}`; }
setInterval(clock, 1000); clock();

let last = performance.now();
function loop(now){
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last)/1000); last = now; const time = now/1000;
  U.uTime.value = time;
  U.uMode.value += (modeTween - U.uMode.value)*Math.min(1, dt*3);
  outlineMat.opacity = .7*(1 - U.uMode.value*.6)*(1 - campusGhost.value*.85);
  tickTween(dt);
  if(view.layer!=='room' && !drag && !tween && !tourOn && view.layer==='campus') camS.th += dt*.02;
  applyCam();
  // 楼层分解动画
  if(explodeGrp.visible) Object.values(slabs).forEach(S=>S.forEach(s=>{ s.y += (s.tgt - s.y)*Math.min(1, dt*4); s.op += (s.opT - s.op)*Math.min(1, dt*4);
    s.g.position.y = s.y; s.mat.uniforms.uOp.value = s.op; s.lm.opacity = .25 + .7*s.op; s.fl.pos.y = s.y + FH/2; }));
  cellGrp.children.forEach(m=>{ if(m.userData.pulse) m.material.opacity = .25 + .2*Math.sin(time*4); });
  if(view.layer==='floor') cellGrp.position.y = 0;
  pulseRings.forEach((r, i)=>{ const k = (time*.8 + i*.3) % 1; r.scale.setScalar(1 + k*2.5); r.material.opacity = .9*(1 - k); });
  if(roomGrp.visible){ animatePeople(dt, time); tickRoulette(dt);
    if(modeTimer > 0){ modeTimer -= dt; if(modeTimer <= 0) setMode('listen'); }
    selRing.rotation.z += dt*2; }
  renderer.render(scene, cam);
  updateLabels();
}

// ------------------------------------------------------------------ 启动
buildPanels(); navCampus(); crumb(); drawSpark();
Object.assign(camS, {target:new T.Vector3(-20, 6, 6), r:520, th:-1.3, ph:.6});
loadGLB('assets/campus.glb').then(M=>{
  buildCampus(M); buildSlabs(); buildMarkers(); buildRoom(M);
  $('#loader').classList.add('done');
  fly(VIEWS.campus, 3.2);
  feed('数字孪生平台已就绪：6 间示范课堂在线');
  setInterval(simFeed, 3500);
}).catch(e=>{ console.error(e); $('#loader p').textContent = '模型加载失败：' + e.message; });
fetch('videos/index.json').then(r=>r.ok ? r.json() : []).then(list=>COURSES.forEach(c=>{ c.hasVideo = list.includes(c.slug + '.mp4'); })).catch(()=>{});
requestAnimationFrame(loop);
window.Twin = {COURSES, enterRoom, goCampus, goBuilding, goFloor, openCourseware, startRoulette, setMode, view, camS, people:()=>people};
})();
