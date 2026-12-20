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
  {id:'sound',slug:'sound-lab',src:'声音的产生与传播-3D课件',title:'声音的产生与传播',subject:'物理',grade:8,cls:'物理实验室',teacher:'物理备课组',b:'north',floor:2,cell:3,size:40,color:'#61e4cd'},
  {id:'star',  slug:'classroom-galaxy',  src:'微光星河-3D课件',     title:'让教室成为微光汇聚的星河', subject:'班主任', grade:0, cls:'八（6）班', teacher:'王晓薇', b:'north', floor:2, cell:8, size:30, color:'#ffc861', adults:true},
];
COURSES.forEach(c=>{ c.url = DEV ? `../${c.src}/index.html` : `../${c.slug}/index.html`; c.video = `videos/${c.slug}.mp4`; c.hasVideo = false; });
// ------------------------------------------------------------------ 楼栋（平面图像素 → 场景坐标：x=(px-480)*.2, z=(py-280)*.2）
const R = (x0,y0,x1,y1)=>({x0:(x0-480)*.2, z0:(y0-280)*.2, x1:(x1-480)*.2, z1:(y1-280)*.2});
const BLD = {
  north:{name:'北楼 · 中学部', short:'北楼', floors:[R(340,40,790,215), R(345,44,790,208), R(355,40,800,172), R(372,34,818,150), R(372,34,818,150)],
         gradeOf:f=>['七','七','八','八','九'][f-1]},
  south:{name:'南楼 · 小学部', short:'南楼', floors:[R(440,345,745,470), R(445,350,742,465), R(450,352,742,465), R(450,352,742,465)],
         gradeOf:f=>['一','二','四','五'][f-1]},
};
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

const scene=new T.Scene();scene.background=new T.Color(0xbdd9ec);scene.fog=new T.FogExp2(0xd9e8f1,.0011);
const cam=new T.PerspectiveCamera(42,1,.4,2100);
async function campusBuffer(url){
  if(location.protocol !== 'file:'){
    try{
      const response = await fetch(url,{cache:'no-cache'});
      if(response.ok){
        const bytes = await response.arrayBuffer();
        if(bytes.byteLength >= 20 && new DataView(bytes).getUint32(0,true) === 0x46546c67
            && new DataView(bytes).getUint32(8,true) === bytes.byteLength) return bytes;
      }
    }catch{ /* A local mirror can also recover from an unreachable GLB. */ }
  }
  await new Promise((resolve,reject)=>{
    const script = document.createElement('script');
    script.src = 'js/campus-data.js';
    script.onload = resolve;
    script.onerror = ()=>reject(new Error('请保留整个校园文件夹，缺少 js/campus-data.js。'));
    document.head.appendChild(script);
  });
  if(location.protocol === 'file:') setVideoList(window.campusVideos || []);
  if(!window.DecompressionStream) throw new Error('请使用新版 Chrome、Edge 或 Firefox 打开校园。');
  const packed = atob(window.campusGzip);
  delete window.campusGzip;
  const bytes = new Uint8Array(packed.length);
  for(let k=0;k<packed.length;k++) bytes[k] = packed.charCodeAt(k);
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function loadGLB(url){
  const buf = await campusBuffer(url);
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

const THREEV=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp;
const view={layer:'campus',b:null,f:null},ROOM_O=THREEV(5000,0,0),roomGrp=new T.Group(),campusRoot=new T.Group(),court=new T.Group();
roomGrp.position.copy(ROOM_O);roomGrp.visible=false;scene.add(campusRoot,roomGrp);campusRoot.add(court);
const day=new T.HemisphereLight(0xddefff,0xc2b9b1,.77),key=new T.DirectionalLight(0xffebcf,1.04);
key.position.set(-135,154,120);key.target.position.set(-52,0,2);campusRoot.add(day,key,key.target);
const ambient=new T.HemisphereLight(0xfffbf7,0xc6b7ad,.895),soft=new T.DirectionalLight(0xfff3e0,.76),fill=new T.DirectionalLight(0xe7f6ff,.14);
soft.position.set(-6,7,-4);fill.position.set(2,4,3);roomGrp.add(ambient,soft,soft.target,fill,fill.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
function shadow(l,w,h,size){l.castShadow=true;Object.assign(l.shadow.camera,{left:-w,right:w,top:h,bottom:-h,near:.4,far:w*4+20});l.shadow.camera.updateProjectionMatrix();l.shadow.mapSize.setScalar(Math.min(size,renderer.capabilities.maxTextureSize));l.shadow.normalBias=w*.00094;l.shadow.bias=-.00014}
shadow(key,190,151,3072);shadow(soft,6.9,6.8,1024);
const sky=new T.Mesh(new T.SphereGeometry(1170,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{evening:{value:0}},
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix * modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform float evening;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,77.233)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 n=normalize(d);float h=max(n.y,0.);vec2 p=n.xz/(h+.06)*1.4;
float clouds=noise(p)*.55+noise(2.2*p)*.28+.12*noise(p*5.)+.05*noise(p*11.);
vec3 c=mix(vec3(.87,.918,.94),vec3(.245,.595,.868),smoothstep(-.06,.55,h));c=mix(c,vec3(1.),smoothstep(.53,.78,clouds)*smoothstep(.02,.18,h)*.84);
vec3 s=mix(vec3(1.,.686,.49),vec3(.118,.21,.38),smoothstep(.0,.43,h));gl_FragColor=vec4(mix(c,s,evening),1.);}`}));
campusRoot.add(sky);
const mats={},glassList=[],floors={north:[],south:[]},pickCampus=[],trees=[[-221.245, -96, 1.16], [-221.104, -89, 1.111], [-221.182, -82, 1.174], [-221.145, -75, 1.122], [-221.089, -68, 1.044], [-221.086, -61, 1.23], [-221.015, -54, 1.33], [-221.042, -47, 1.282], [97.22, -47, 0.84], [-221.037, -40, 1.146], [97.22, -40, 0.828], [-221.21, -33, 1.251], [97.22, -33, 0.825], [-221.07, -26, 1.343], [97.22, -26, 0.975], [-221.127, -19, 1.141], [97.22, -19, 0.83], [-221.186, -12, 1.142], [97.22, -12, 0.888], [-220.975, -5, 1.086], [97.22, -5, 0.798], [-221.202, 2, 1.062], [97.22, 2, 0.984], [-221.218, 9, 1.111], [97.22, 9, 0.912], [-221.159, 16, 1.34], [97.22, 16, 0.816], [-221.126, 23, 0.983], [97.22, 23, 0.761], [-221.143, 30, 1.274], [97.22, 30, 1.023], [-221.241, 37, 1.016], [97.22, 37, 0.764], [-221.05, 44, 1.109], [97.22, 44, 0.98], [-221.196, 51, 1.152], [97.22, 51, 0.88], [-221.199, 58, 1.299], [97.22, 58, 1.048], [-221.091, 65, 1.259], [97.22, 65, 1.044], [-221.118, 72, 0.969], [97.22, 72, 0.867], [-221.132, 79, 1.257], [97.22, 79, 0.833], [-237.8, -145, 1.126], [118.1, -145, 0.883], [-237.8, -137, 1.08], [118.1, -137, 1.02], [-237.8, -129, 1.12], [118.1, -129, 1.003], [-237.8, -121, 1.032], [118.1, -121, 1.204], [-237.8, -113, 1.072], [118.1, -113, 0.927], [-237.8, -105, 1.017], [118.1, -105, 1.207], [-237.8, -97, 1.308], [118.1, -97, 1.0], [-237.8, -89, 0.986], [118.1, -89, 1.206], [-237.8, -81, 1.269], [118.1, -81, 1.2], [-237.8, -73, 1.033], [-237.8, -65, 0.993], [-237.8, -57, 1.118], [118.1, -57, 0.937], [-237.8, -49, 1.134], [118.1, -49, 1.174], [-237.8, -41, 0.917], [118.1, -41, 1.043], [-237.8, -33, 1.189], [118.1, -33, 1.138], [-237.8, -25, 0.927], [118.1, -25, 0.978], [-237.8, -17, 1.145], [118.1, -17, 1.135], [-237.8, -9, 1.211], [118.1, -9, 1.14], [-237.8, -1, 1.101], [118.1, -1, 0.883], [-237.8, 7, 0.934], [118.1, 7, 1.136], [-237.8, 15, 1.128], [118.1, 15, 1.078], [-237.8, 23, 1.429], [118.1, 23, 1.129], [-237.8, 31, 0.919], [118.1, 31, 1.147], [-237.8, 39, 1.048], [118.1, 39, 1.036], [-237.8, 47, 1.324], [118.1, 47, 0.98], [-237.8, 55, 0.931], [118.1, 55, 0.957], [-237.8, 63, 1.317], [118.1, 63, 1.077], [-237.8, 71, 1.406], [118.1, 71, 0.988], [-237.8, 79, 1.301], [118.1, 79, 1.144], [-237.8, 87, 1.022], [118.1, 87, 1.267], [-237.8, 95, 1.032], [118.1, 95, 1.147], [-237.8, 103, 1.039], [118.1, 103, 1.264], [-237.8, 111, 1.293], [118.1, 111, 1.25], [-237.8, 119, 0.967], [118.1, 119, 1.129], [-237.8, 127, 1.305], [118.1, 127, 0.911], [-237.8, 135, 1.092], [118.1, 135, 1.0], [-216, 80.22, 1.195], [-214.45, 95.85, 1.02], [-216, -101.5, 0.84], [-209, 80.22, 0.884], [-207.45, 95.85, 0.992], [-209, -101.5, 1.168], [-202, 80.22, 1.114], [-200.45, 95.85, 1.387], [-202, -101.5, 0.845], [-195, 80.22, 1.083], [-193.45, 95.85, 1.223], [-195, -101.5, 0.959], [-188, 80.22, 1.136], [-186.45, 95.85, 1.257], [-188, -101.5, 1.157], [-181, 80.22, 0.942], [-179.45, 95.85, 1.357], [-181, -101.5, 0.926], [-174, 80.22, 1.165], [-172.45, 95.85, 1.086], [-174, -101.5, 0.951], [-167, 80.22, 1.161], [-165.45, 95.85, 1.055], [-167, -101.5, 0.946], [-160, 80.22, 1.065], [-158.45, 95.85, 1.094], [-160, -101.5, 0.925], [-153, 80.22, 1.01], [-151.45, 95.85, 1.276], [-153, -101.5, 0.83], [-146, 80.22, 1.109], [-144.45, 95.85, 1.296], [-146, -101.5, 0.818], [-139, 80.22, 1.105], [-137.45, 95.85, 1.338], [-139, -101.5, 1.06], [-132, 80.22, 1.087], [-130.45, 95.85, 1.223], [-132, -101.5, 0.86], [-125, 80.22, 1.169], [-123.45, 95.85, 1.029], [-125, -101.5, 0.822], [-118, 80.22, 1.089], [-116.45, 95.85, 1.242], [-118, -101.5, 0.904], [-111, 80.22, 1.177], [-109.45, 95.85, 1.094], [-111, -101.5, 1.165], [-104, 80.22, 1.012], [-102.45, 95.85, 1.228], [-104, -101.5, 0.829], [-97, 80.22, 1.043], [-95.45, 95.85, 1.046], [-97, -101.5, 1.039], [-90, 80.22, 1.083], [-88.45, 95.85, 1.214], [-83, 80.22, 0.994], [-81.45, 95.85, 1.328], [-83, -58.17, 0.839], [-76, 80.22, 0.916], [-74.45, 95.85, 1.097], [-76, -58.17, 1.059], [-69, 80.22, 0.934], [-67.45, 95.85, 1.021], [-69, -58.17, 0.866], [-62, 80.22, 0.976], [-60.45, 95.85, 1.316], [-62, -58.17, 1.033], [-55, 80.22, 1.196], [-53.45, 95.85, 1.15], [-55, -58.17, 1.045], [-48, 80.22, 1.112], [-46.45, 95.85, 1.357], [-48, -58.17, 0.979], [-41, 80.22, 1.168], [-39.45, 95.85, 1.184], [-41, -58.17, 0.925], [-34, 80.22, 0.981], [-32.45, 95.85, 1.371], [-27, 80.22, 1.219], [-25.45, 95.85, 1.308], [-20, 80.22, 1.153], [-18.45, 95.85, 1.282], [-13, 80.22, 1.011], [-11.45, 95.85, 0.993], [-6, 80.22, 0.946], [-4.45, 95.85, 1.044], [1, 80.22, 0.945], [2.55, 95.85, 1.096], [8, 80.22, 1.022], [9.55, 95.85, 1.307], [15, 80.22, 0.928], [16.55, 95.85, 1.21], [22, 80.22, 1.206], [23.55, 95.85, 1.097], [29, 80.22, 1.13], [30.55, 95.85, 1.023], [29, -58.17, 0.866], [36, 80.22, 1.104], [37.55, 95.85, 1.294], [36, -58.17, 0.865], [43, 80.22, 1.026], [44.55, 95.85, 1.16], [43, -58.17, 0.931], [50, 80.22, 1.105], [51.55, 95.85, 1.222], [50, -58.17, 1.015], [57, 80.22, 0.951], [58.55, 95.85, 1.39], [57, -58.17, 0.867], [64, 80.22, 0.913], [65.55, 95.85, 1.263], [64, -58.17, 0.946], [71, 80.22, 1.193], [72.55, 95.85, 1.352], [71, -58.17, 0.954], [78, 80.22, 1.054], [79.55, 95.85, 1.239], [78, -58.17, 0.97], [85, 80.22, 0.942], [86.55, 95.85, 1.287], [85, -58.17, 0.917], [92, 80.22, 1.071], [93.55, 95.85, 1.043], [92, -58.17, 0.906], [-210, -118.38, 1.048], [-203, -118.38, 1.192], [-196, -118.38, 1.194], [-189, -118.38, 1.139], [-182, -118.38, 1.355], [-175, -118.38, 1.205], [-168, -118.38, 1.284], [-161, -118.38, 1.202], [-154, -118.38, 1.383], [-147, -118.38, 1.109], [-140, -118.38, 1.27], [-133, -118.38, 1.368], [-126, -118.38, 0.978], [-119, -118.38, 1.078], [-112, -118.38, 1.114], [-105, -118.38, 1.324], [-98, -118.38, 1.307], [-76, -78.35, 0.99], [-69, -78.35, 1.31], [-62, -78.35, 1.272], [-55, -78.35, 1.109], [-48, -78.35, 1.079], [-41, -78.35, 1.302], [8, -78.35, 1.045], [15, -78.35, 0.893], [22, -78.35, 0.938], [29, -78.35, 1.03], [36, -78.35, 0.984], [43, -78.35, 1.103], [50, -78.35, 1.302], [57, -78.35, 0.994], [64, -78.35, 1.176], [71, -78.35, 0.923], [78, -78.35, 1.007], [85, -78.35, 0.969], [92, -78.35, 1.277], [-87.41, -99, 0.923], [-87.41, -93, 0.952], [-87.41, -87, 1.109], [-87.41, -81, 0.78], [-87.41, -75, 0.894], [-87.41, -69, 1.013], [-87.41, -63, 0.795], [-70.6, -88, 1.164], [-70.6, -74, 1.387], [-70.6, -67, 1.192], [-209, -61, 0.923], [-212, -63, 0.827], [-179, -55, 0.816], [-183, -60, 0.96], [-178, -63, 0.83], [-170, -63, 0.762], [-120, -63, 0.786], [-116, -59, 0.867], [-113, -63, 0.748], [-110, -55, 0.869], [-108, -47, 0.865], [-181, 54, 0.844], [-178, 60, 0.752], [-176, 65, 0.894], [-166, 69, 0.872], [-166, 73, 0.767], [-133, 73, 0.998], [-128, 70, 0.783], [-119, 66, 0.836], [-112, 63, 0.793], [-217, 66, 0.949], [-212, 68, 0.858], [-209, 63, 0.884], [-204, 65, 0.729], [-199, 69, 1.001], [-243.25, -93.235, 1.119], [-244.414, -85.418, 1.415], [-244.546, -78.985, 1.182], [-242.802, -69.171, 1.097], [-244.404, -61.649, 1.73], [-244.19, -53.348, 1.335], [-245.074, -45.761, 1.548], [-245.099, -38.571, 1.324], [-244.928, -29.56, 1.234], [-243.525, -22.107, 1.408], [-242.854, -13.926, 1.54], [-243.593, -5.377, 1.771], [-243.747, 2.775, 1.257], [-242.835, 9.804, 1.077], [-242.814, 17.887, 1.516], [-243.806, 25.792, 1.612], [-242.979, 33.224, 1.202], [-244.256, 42.365, 1.772], [-244.112, 49.102, 1.255], [-245.084, 57.483, 1.725], [-243.123, 65.692, 1.538], [-183, 105.403, 1.195], [-172, 102.852, 1.134], [-161, 102.353, 1.189], [-150, 105.332, 1.335], [-139, 105.022, 0.966], [-128, 104.268, 1.08], [-117, 105.378, 1.28], [-106, 104.609, 1.158], [-95, 103.76, 1.295], [-84, 102.386, 1.419], [-73, 103.07, 1.435], [-73, -113.251, 1.246], [-62, 103.637, 1.405], [-62, -111.178, 1.315], [-51, 102.612, 1.1], [-51, -111.512, 1.295], [-40, 103.669, 1.395], [-40, -111.037, 1.393], [-29, 105.515, 1.034], [-18, 105.491, 1.252], [-7, 104.592, 1.011], [4, 103.581, 1.106], [15, 102.813, 1.261], [15, -114.351, 1.319], [26, 104.22, 0.995], [26, -112.376, 0.95], [37, 102.876, 1.364], [37, -114.181, 1.371], [48, 104.21, 1.382], [48, -113.376, 1.044], [59, 105.044, 1.44], [59, -114.907, 1.087], [70, 103.08, 1.049], [70, -111.938, 0.955], [81, 104.48, 1.365], [81, -112.096, 1.004], [-86, -14, 1.04], [-78, -16, 1.04], [-71, -14, 1.04], [-63, -12, 0.76], [-55, -13, 0.9], [-47, -12, 0.9], [-36, -9, 0.76], [-23, -9, 0.9], [-78, 7, 0.9], [-58, 7, 0.76], [-43, 7, 0.76], [4, -7, 0.76], [17, -7, 0.9], [33, 4, 0.9], [40, 1, 1.04], [4, -46, 0.76], [16, -46, 0.76], [27, -46, 1.04], [37, -46, 0.76], [45, -46, 1.04], [57, -45, 0.76], [69, -45, 0.76]],buildings=new T.Group();campusRoot.add(buildings);
function exterior(p){
  const n=p.mat;if(mats[n])return mats[n];
  let gl=/window|glazing|glass/i.test(n), m=new T.MeshPhongMaterial({color:p.color,specular:gl?0x667081:0x080808,shininess:gl?38:8,side:T.DoubleSide});
  if(gl){glassList.push(m);m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvPos=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vPos;\n'+sh.fragmentShader.replace('#include <output_fragment>', '#include <output_fragment>').replace('#include <tonemapping_fragment>',`
    vec3 w=normalize(cameraPosition-vPos);
    float fac=.09+.15*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    gl_FragColor.rgb+=fac*vec3(.42,.69,.9)*(.5+smoothstep(0.,.35,-w.y)+.17*sin(vPos.x*1.28+vPos.z*.59));
    #include <tonemapping_fragment>`);};
  }
  if(!gl&&/^(WB_|Site_|Hall_|Track_)/.test(n)){
    const stone=/granite|tile|stone|ground|pav|concrete|brick|asphalt|road|turf|grass|lawn/i.test(n);
    const mottled=/turf|grass|lawn|sod/i.test(n),leaves=/bloom|crown|canopy|petal/i.test(n);
    m.customProgramCacheKey=()=>leaves?'foliage':mottled?'green':stone?'stone':'fine';
    m.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 coord;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoord=position;');
      sh.fragmentShader='varying vec3 coord;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=coord*72.;float grain=fract(52.982*fract(dot(floor(q),vec3(0.06711,0.00584,0.07137))));
      float tone=(grain-.52)*${stone?'.155':'.054'};
      tone+=.014*sin(coord.x*23.7+sin(coord.z*5.2)+coord.y*4.3);
      ${mottled?'tone+=.075*sin(coord.x*3.8+sin(coord.z*2.61)+sin(coord.x*7.31))+.107*sin(coord.z*.62+sin(coord.x*1.8)*.73);':''}
      ${leaves?'tone+=(.18*sin(q.y*.68+sin(q.z+sin(q.x)*1.5))+.15*sin(q.x*.7+sin(q.z*.5)))+.32*(grain-.52);':''}
      diffuseColor.rgb*=1.+tone;
      `);
    }
  }
  if(n==='WB_rail'){m.transparent=true;m.depthWrite=false;m.opacity=.44}
  return mats[n]=m;
}
const staticObj=new T.Object3D();
function buildCampus(M){
  planting(M);
  for(let [name,prims] of Object.entries(M)){
    if(/^(Room|Desk|Chair|Books|Screen|Body_|Head_|Staff_|Flora_|Pupil_)/.test(name))continue;
    const fl=name.match(/^(North|South)_(\d)$/),g=new T.Group();g.name=name;
    if(fl){floors[fl[1].toLowerCase()][+fl[2]-1]=g;buildings.add(g)}else court.add(g);
    for(const p of prims){
      let m;
      if(name==='Blossom'){
        const grove=[[-28,-48,1.47],[-2,-46,1.27],[7,-51,1.32],[23,-50,1.24],[17,-49,1.36],[32,-50,1.4],[-78,-8,1.12],[-72,-8,1.12],[-60,-8,1.1],[-51,-8,1.1],[-30,-9,1.14],[9,-7,1.1],[36,-6,1.1],[-86,7,1.23],[-97,57,1.41],[-100,-52,1.25],[-186,55,1.3]];
        m=new T.InstancedMesh(p.geo,exterior(p),grove.length);grove.forEach(([x,y,s],i)=>{staticObj.position.set(x,.09,-y);staticObj.rotation.y=i*1.4;staticObj.scale.setScalar(s);staticObj.updateMatrix();m.setMatrixAt(i,staticObj.matrix)});
      }else if(name.startsWith('Site_Tree')){
        const loc=trees.filter((a,i)=>i%3===+name.slice(-1));m=new T.InstancedMesh(p.geo,exterior(p),loc.length);
        loc.forEach(([x,y,s],i)=>{staticObj.position.set(x,.05,-y);staticObj.rotation.y=(x*34+y*17)%6.28;staticObj.scale.setScalar(s);staticObj.updateMatrix();m.setMatrixAt(i,staticObj.matrix)});
      }else m=new T.Mesh(p.geo,exterior(p));
      m.castShadow=true;m.receiveShadow=true;g.add(m);
      if(fl){m.userData={b:fl[1].toLowerCase(),f:+fl[2]};pickCampus.push(m)}
      else if(name.startsWith('Athletics_')||name.startsWith('Hall_')||name==='Library'){m.userData.poi=name.startsWith('Athletics_')?'field':name==='Library'?'court':'west';pickCampus.push(m)}
    }
  }
}
let dusk=false;
function toggleLight(){
 dusk=!dusk;$('#mode-icon')?.remove();
 $('[data-mode]').innerHTML=ico(dusk?'moon':'sun');
 day.intensity=dusk?.46:.77;day.color.set(dusk?0x9ab7ff:0xddefff);key.color.set(dusk?0xff9f67:0xffebcf);
 key.intensity=dusk?.98:1.04;sky.material.uniforms.evening.value=dusk?1:0;
 key.position.set(-135,dusk?65:154,120);
 glassList.forEach((m,i)=>m.emissive.set(dusk&&i%3?0xc38039:0));
 ambient.intensity=dusk?.72:.895;soft.color.set(dusk?0xffd1a2:0xfff3e0);
 scene.fog.color.set(dusk?0xe4b9a2:0xd9e8f1);renderer.shadowMap.needsUpdate=true;dirty=true;
}
const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x080708,shininess:11});
function combined(prims){
 let count=0,size=0;
 for(let {geo:g} of prims){count+=g.attributes.position.count;size+=g.index?.count||g.attributes.position.count}
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),col=new Float32Array(count*3),idx=new Uint32Array(size);
 let off=0,io=0;
 for(let {geo:g,color:c} of prims){
  let n=g.attributes.position.count,co=g.attributes.acol;pos.set(g.attributes.position.array,off*3);
  if(!g.attributes.normal)g.computeVertexNormals();norm.set(g.attributes.normal.array,off*3);
  for(let i=0;i<n;i++){let k=(off+i)*3;col[k]=c.r*(co?co.getX(i):1);col[k+1]=c.g*(co?co.getY(i):1);col[k+2]=c.b*(co?co.getZ(i):1)}
  for(let i=0;i<(g.index?.count||n);i++)idx[io++]=off+(g.index?g.index.array[i]:i);
  off+=n;
 }
 const out=new T.BufferGeometry();
 for(const [s,a] of Object.entries({position:pos,normal:norm,color:col}))out.setAttribute(s,new T.BufferAttribute(a,3));
 out.setIndex(new T.BufferAttribute(idx,1));return out;
}
const contact=(()=>{let c=document.createElement('canvas');c.width=c.height=96;let x=c.getContext('2d'),g=x.createRadialGradient(48,48,3,48,48,48);g.addColorStop(0,'#281e19a0');g.addColorStop(.62,'#30292043');g.addColorStop(1,'#20170700');x.fillStyle=g;x.fillRect(0,0,96,96);return new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(c)})})();
function addContact(parent,x,y,z,w,d){let o=new T.Mesh(shadowSheet,contact);o.position.set(x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);parent.add(o);return o}
const shadowSheet=new T.PlaneGeometry(1,1);

function planting(M){
 const loc=Array.from({length:5},()=>[]),r=rng(18278);
 function sprig(i,x,y,z,s){loc[i].push([x,y,z,s])}
 for(let x=-28;x<6;x+=2)sprig((x/2+15)%4,x,-56.94,.523,1.06);
 for(let x=-18;x<=-6;x+=2)sprig(3,x,-55.54,.455,.51);
 for(let i=0;i<26;i++)sprig(i%4<2?1:0,-17.94+i*.47,-55.16,.356,.71);
 for(let x=-86;x<-20;x+=9)for(let y of [-4,4])sprig((x+86)%4,x,y,.502,1.08);
 for(let [x,y,n] of [[-85,6.98,23],[-66,-7.5,14],[-40,-6.78,14],[2,-5,10],[30,-7,7],[3,-49.8,20],[53,-48,12]]){
  for(let i=0;i<n;i++)sprig(i%7<=2?i%3:4,x+i*1.34,y+r()*.8,.264,1.63+r()*.7)
 }
 for(let i=0;i<5;i++){
  const mesh=new T.InstancedMesh(combined(M['Flora_'+i]),metal,loc[i].length);
  loc[i].forEach(([x,y,z,s],j)=>{staticObj.position.set(x,z,-y);staticObj.rotation.y=r()*6.28;staticObj.scale.set(s,s*(.84+.38*r()),s);staticObj.updateMatrix();mesh.setMatrixAt(j,staticObj.matrix)});
  mesh.castShadow=mesh.receiveShadow=true;court.add(mesh)
 }
}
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
  const add = n=>(M[n]||[]).map(pr=>{ const m = new T.Mesh(pr.geo, stdMat(pr.mat, pr.color)); m.receiveShadow=true;roomGrp.add(m);return m; });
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
    im.castShadow=true;im.receiveShadow=true;roomGrp.add(im); }));
  (M.Books||[]).forEach(pr=>{ const im = new T.InstancedMesh(pr.geo, stdMat(pr.mat, pr.color), DESKS.length); const o = new T.Object3D();
    DESKS.forEach((d,i)=>{ o.position.set(d.x, .768, d.z - .02); o.rotation.y = (rng(346+i*824)()-.5)*.4; o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.castShadow=true;im.receiveShadow=true;roomGrp.add(im); });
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
  x.font = `700 ${c.title.length > 10 ? 54 : 72}px "Microsoft YaHei"`; x.fillStyle = '#fff'; x.fillText(c.title, 100, 230,845);
  x.font = '28px "Microsoft YaHei"'; x.fillStyle = '#cfe9ff'; x.fillText(`授课：${c.teacher}　　3D 互动课件`, 100, 300);
  x.fillStyle = 'rgba(255,200,97,.95)'; x.fillRect(100, 400, 360, 72);
  x.fillStyle = '#2a1600'; x.font = '700 32px "Microsoft YaHei"'; x.fillText('▶  点击屏幕进入课件', 128, 448);
  screenTex.needsUpdate = true;
}

const SUR = '王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛段雷侯龙史陶黎贺顾毛郝龚邵万严武戴孔汤';
const GIV = '子涵浩然欣怡梓轩宇航一诺雨桐思远若曦嘉怡博文俊熙诗涵皓轩语桐晨曦明轩可欣天佑佳琪亦辰沐阳书瑶睿泽安然奕霖知夏承宇芊芊锦程星辰思彤嘉禾乐言清越昊天紫萱一鸣家乐雨泽子墨悦宁梓萌浩宇心怡';
function rng(seed){ let s = seed >>> 0 || 1; return ()=>((s = (s*1664525 + 1013904223) >>> 0) / 4294967296); }
function randName(r){ const s = SUR[Math.floor(r()*SUR.length)]; const n = Math.floor(r()*GIV.length/2)*2;
  return s + (r() < .25 ? GIV[n] : GIV.substr(n, 2)); }
// Desk poses are solved in the local seating frame. The wrist remains on the exercise book.
const down=THREEV(0,-1,0),pA=THREEV(0,0,0),pB=pA.clone(),pC=pA.clone(),rot=new T.Quaternion(),qEl=rot.clone(),qSh=rot.clone(),qHand=rot.clone();
const pencil=new T.CylinderGeometry(.004,.004,.161,7),lead=new T.ConeGeometry(.004,.018,7),penMat=new T.MeshPhongMaterial({color:0x19415d});
function tablePose(p,arm,amount,w,t){
 let {s,sh,el,hand}=arm;
 el.position.y=-.282;hand.position.y=-.239;sh.userData.stretch=el.userData.stretch=1;
 if(amount<=.0001){arm.pen.visible=false;return}
 let pen=s===-1?w:0,sw=t*4.1+p.phase;
 const onBook=(s===-1?.134:.155)/p.s;
 pA.copy(sh.position).applyQuaternion(p.spine.quaternion);pA.y+=p.hips.position.y+p.spine.position.y;
 pC.set(s*onBook+pen*(.062+.019*Math.sin(sw)+.006*Math.sin(sw*4)),(.812+.015*pen)/p.s,-(.367+.018*w+.017*Math.sin(p.phase)+.022*pen*Math.sin(t*1.3+p.phase))/p.s);
 pB.set(s*(.225+.016*w),.841/p.s,-.145/p.s-.035*w);
 pB.z=pC.z+Math.sqrt(Math.max(.015,.239**2-(pB.x-pC.x)**2-(pB.y-pC.y)**2));
 const u=Math.sqrt(Math.max(.009,.282**2-(pB.y-pA.y)**2-(pB.z-pA.z)**2));
 if(u>.081)pB.x=clamp(pA.x+s*u,-.281,.281);
 pB.z=pC.z+Math.sqrt(Math.max(.01,.239**2-(pB.x-pC.x)**2-(pB.y-pC.y)**2));
 sh.userData.stretch=approach(1,pA.distanceTo(pB)/.282,amount);el.position.y=-.282*sh.userData.stretch;
 el.userData.stretch=approach(1,pB.distanceTo(pC)/.239,amount);hand.position.y=-.239*el.userData.stretch;
 let v=staticObj.position;
 qSh.setFromUnitVectors(down,v.subVectors(pB,pA).normalize());
 qEl.setFromUnitVectors(down,v.subVectors(pC,pB).normalize());
 qHand.setFromUnitVectors(down,v.set(-s*(.18+.19*pen),-.088-.11*pen,-1).normalize());
 rot.setFromAxisAngle(down,-s*(1.44-.76*pen));qHand.multiply(rot);
 rot.copy(p.spine.quaternion).invert().multiply(qSh);sh.quaternion.slerp(rot,amount);
 rot.copy(qSh).invert().multiply(qEl);el.quaternion.slerp(rot,amount);
 rot.copy(qEl).invert().multiply(qHand);hand.quaternion.slerp(rot,amount);
 arm.pen.visible=pen>.18;
 if(arm.pen.visible){
  arm.pen.position.copy(pC);arm.pen.position.x+=.026;arm.pen.position.y=.861/p.s;arm.pen.position.z-=.079;
  arm.pen.rotation.set(.401,.02,.37+Math.sin(sw*4)*.052);
 }
}

let people=[],teacher,curCourse,called=new Set(),calls=0,mode='listen',namesOn=false,selected=null,roulette=null;
const bodyParts={},batches={},pickPeople=[],peopleGrp=new T.Group(),walkers=[],outdoor=new T.Group();
roomGrp.add(peopleGrp);court.add(outdoor);
const proxy=new T.BoxGeometry(.39,.74,.32),noMat=new T.MeshBasicMaterial({visible:false});
function bodyModels(M){
 for(const [key,p] of Object.entries(M))if(/^(Head|Pupil|Staff|Body)_/.test(key))bodyParts[key]=combined(p);
 if(!bodyParts.Head_M0)throw Error('未找到人物模型');
 DESKS.forEach(d=>addContact(roomGrp,d.x,.011,d.z+.17,1.03,1.12));
 addContact(roomGrp,1.12,.211,-2.88,.78,.56);
 for(let i=0;i<21;i++){
   const P=person(i,i%2===1,i===5||i===13,true);walkers.push(P);
   addContact(P.g,0,.013,.007,.75,.58); P.g.position.set(-23+i%3*1.4,.065,47-i%5*1.4);
 }
}
function person(i,female,staff,out=false,adult=staff){
 let g=new T.Group(),joints=[],root=out?outdoor:peopleGrp;
 const neck=staff?'Staff':'Pupil',kind=female?'F':'M',variant=adult?'1':'0';
 let hk='Head_'+kind+variant;
 if(!adult&&(i%4===0||i%7===0)&&bodyParts['Head_'+kind+'2'])hk='Head_'+kind+'2';
 if(!adult&&(i%4===1||i%5===1)&&bodyParts['Head_'+kind+'3'])hk='Head_'+kind+'3';
 function joint(parent,x,y,z,k){
   let o=new T.Object3D();parent.add(o);o.position.set(x,y,z);
   if(k){
     const id=(out?'out':'in')+k;
     if(!batches[id]){
       const im=new T.InstancedMesh(bodyParts[k],metal,out?48:98);
       im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.castShadow=!out;im.receiveShadow=true;im.frustumCulled=false;
       (out?court:roomGrp).add(im);im.instanceColor=new T.InstancedBufferAttribute(new Float32Array((out?48:98)*3).fill(1),3);im.count=0;batches[id]=im;
     }
     let im=batches[id],idx=im.count++;
     joints.push([o,im,idx]);
     const u=(i*17+89)%13;
     im.setColorAt(idx,new T.Color().setRGB(.89+u*.009,.84+u*.013,.83+u*.014));im.instanceColor.needsUpdate=true;
   }return o;
 }
 root.add(g);
 const hips=joint(g,0,.53,0,'Body_Hip'),spine=joint(hips,0,.025,0,neck+'_Jacket'),head=joint(spine,0,.657,-.018,hk);
 head.scale.set(.96+.03*(i%4),.96+.022*(i%5),1);
 const legs=[],arms=[];
 for(let s of [-1,1]){
   let thigh=joint(hips,s*.079,0,0,'Body_Thigh'),shin=joint(thigh,0,-.382,0,'Body_Shin'),foot=joint(shin,0,-.36,0,'Body_Trainer');
   let sh=joint(spine,s*.161,.423,0,neck+'_Sleeve'),el=joint(sh,0,-.282,0,neck+'_Cuff'),hand=joint(el,0,-.239,0,'Body_Palm'+(s===1?'L':'R'));
   let pen=new T.Group();if(!out&&s===-1){
     pen.add(new T.Mesh(pencil,penMat));const tip=new T.Mesh(lead,penMat);tip.rotation.z=Math.PI;tip.position.y=-.087;pen.add(tip);g.add(pen);pen.visible=false
   }
   legs.push({thigh,shin,foot,s});arms.push({sh,el,hand,s,pen});
 }
 if(!out){const p=new T.Mesh(proxy,noMat);p.position.y=.39;spine.add(p);p.userData.sid=i;pickPeople.push(p)}
 return {i,g,hips,spine,head,legs,arms,joints,phase:1.871*i+.5};
}
function syncPeople(root){
 root.updateMatrixWorld(true);
 for(const P of (root===peopleGrp?people.concat(teacher):walkers)){
   for(const [obj,im,i] of P.joints){
    let m=staticObj.matrix.copy(obj.matrixWorld);
    let factor=obj===P.spine?.868:obj===P.hips?.934:obj===P.head?1:obj.parent===P.spine?.865:1;
    if(factor!==1){const a=m.elements;for(let l=0;l<3;l++){a[l]*=factor;a[8+l]*=(1+factor)*.5}}
    if(root===peopleGrp)m.elements[12]-=5000;
    if(obj.userData.stretch)for(let j=4;j<7;j++)m.elements[j]*=obj.userData.stretch;
    if(P===teacher&&(activeView==='teacher'||activeView==='speaker'))m.makeTranslation(0,-9,0);
    im.setMatrixAt(i,m);im.instanceMatrix.needsUpdate=true;
   }
 }
}
function walk(time){
 for(let [i,p] of walkers.entries()){
   let j=i%3,theta=time*4.85+p.phase,a=Math.sin(theta),d=(time*1.12+i*6.7)%68;
   if(i<7){p.g.position.set(-23.2+j*1.35,.07,52-((time*.97+i*3.1)%22));p.g.rotation.y=.02}
   else if(i<16){p.g.position.set(-88+d,.07,-2.8+j*1.6);p.g.rotation.y=-Math.PI/2}
   else{
      let radius=31.8+(i%3)*1.23,arc=PI*radius;
      let l=(time*1.37+i*12)%(120+2*arc),x,z,q;
      if(l<60){x=radius;z=l-30;q=PI}
      else if(l<60+arc){let a=(l-60)/radius;x=radius*Math.cos(a);z=30+radius*Math.sin(a);q=PI-a}
      else if(l<120+arc){x=-radius;z=30-(l-60-arc);q=0}
      else{let a=(l-120-arc)/radius;x=-radius*Math.cos(a);z=-30-radius*Math.sin(a);q=-a}
      p.g.position.set(-145+x,.115,z);p.g.rotation.y=q
   }
   p.g.scale.setScalar(.93+i%4*.025);p.hips.position.y=.81+.025*a*a;p.spine.rotation.y=a*.08;
   p.head.rotation.y=.12*Math.sin(time+i);
   for(let {s,thigh,shin,foot} of p.legs){thigh.rotation.x=.11+s*.38*a;shin.rotation.x=-.15-.6*Math.max(0,s*Math.cos(theta));foot.rotation.x=-(thigh.rotation.x+shin.rotation.x)*.6}
   for(let {s,sh,el} of p.arms){sh.rotation.set(-.12-s*.32*a,0,s*.08);el.rotation.x=.36}
 }
 syncPeople(outdoor);
}
function populate(c){
 for(let [k,m] of Object.entries(batches))if(k.startsWith('in'))m.count=0;
 pickPeople.length=0;peopleGrp.clear();people=[];namesOn=false;called.clear();calls=0;selected=roulette=null;
 let r=rng([...c.id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)),used=new Set();
 for(let i=0;i<c.size;i++){
    const st=person(i,r()<.5,!!c.adults,false,!!c.adults),d=DESKS[i];
    do{st.name=randName(r)}while(used.has(st.name));used.add(st.name);
    st.d=d;st.s=(c.adults?1.044:c.grade===2?.835:c.grade<7?.923:1)*(.963+r()*.074);
    st.side=i%2?1:-1;st.raised=st.picked=false;st.up=st.stand=st.write=st.talk=0;
    st.g.position.set(d.x,0,d.z+.452);st.g.scale.setScalar(st.s);st.head.scale.multiplyScalar(c.grade<=2?1.12:1.035);
    people.push(st);
 }
 teacher=person(-1,c.id!=='tri',true,false,true);teacher.g.scale.setScalar(1.062);
 teacher.g.position.set(1.35,.2,-2.88);teacher.g.rotation.y=Math.PI;
 namesUI();setMode('listen');animatePeople(1,performance.now()*.001);
}
const PI=Math.PI,approach=(a,b,k)=>a+(b-a)*k;
function animatePeople(dt,t){
 const k=1-Math.exp(-dt*7.4);
 let hands=0;
 for(let p of people){
   const time=t+p.phase,sw=Math.sin(time*1.51),nod=.021*Math.sin(time*2.36);
   let h=p.up=approach(p.up,p.raised?1:0,k),u=p.stand=approach(p.stand,p.picked?1:0,k),
    w=p.write=approach(p.write,mode==='write'?1:0,k),v=p.talk=approach(p.talk,mode==='talk'?1:0,k);
   if(p.raised)hands++;
   p.hips.position.y=approach(.45/p.s+.083,.827,u);
   p.g.position.z=p.d.z+.464-.051*u;
   let tilt=.026+nod+.26*w+.13*Math.sin(u*PI);
   p.spine.rotation.set(-tilt,v*p.side*.51+sw*.027+u*.08*Math.sin(time*2),sw*.009);
   p.head.rotation.set(nod+.048-.34*w+v*.05*sw+u*.049*Math.sin(t*6),.063*sw+.15*p.d.x/3.5+v*p.side*.57-u*.09,sw*.014);
   for(let {s,thigh,shin,foot} of p.legs){
     let ang=(1-u)*1.55;
     thigh.rotation.set(ang,0,s*.047);shin.rotation.x=-ang-(1-u)*.12;
     shin.scale.y=approach((.45/p.s-.025+(p.s-1)*.091)/.36,1,u);foot.rotation.x=(1-u)*.12;
   }
   for(let arm of p.arms){
     const {s,sh,el,hand}=arm;
     let raise=s===-1?h:0,writing=s===-1?w:0;
     let a=.615+tilt+.11*v+.018*sw+.17*writing;
     let angle=approach(a,2.28+.08*sw,raise),bend=approach(.997+(.973-p.s)*2.6-.12*writing,.66,raise);
     sh.rotation.set(approach(angle,-.12+.19*sw*s,u),s*(.12+.17*w),s*(.11+.13*raise+.09*v));
     el.rotation.set(approach(bend,.29+.38*(1+sw)*(s===-1?1:0),u),0,-s*(.22+.14*w)*(1-raise)*(1-u));
     hand.rotation.set(-.095+.12*raise*sw+.035*writing*Math.sin(t*15+p.phase),-.84*s*(1-raise)*(1-u),.05*sw);
     tablePose(p,arm,(1-u)*(1-raise),w,t);
   }
   if(p.tag)p.tag.pos.set(5000+p.d.x,p.hips.position.y*p.s+.83*p.s,p.g.position.z);
 }
 let p=teacher;p.hips.position.y=.828;p.head.rotation.set(-.12+.027*Math.sin(t*2.4),selected?clamp((selected.d.x-1.18)*.19,-.57,.57):.36*Math.sin(t*.68),0);
 p.spine.rotation.y=.12*Math.sin(t*.73);p.legs.forEach(l=>l.thigh.rotation.z=l.s*.092);
 for(let {s,sh,el,hand} of p.arms){
   let q=(mode==='ask'||selected)&&s===1;
   sh.rotation.set(approach(sh.rotation.x,q?1.17:.08+.13*Math.sin(t*1.34+s),k),0,s*(q?.35:.12));
   el.rotation.x=approach(el.rotation.x,q?.82:.76+.43*Math.sin(t*1.72+s*2),k);
   hand.rotation.y=s*.58;
 }
 syncPeople(peopleGrp);
}
function namesUI(){
 dropPins();
 for(let p of people){
   let active=p.picked||roulette?.focus===p;
   if(namesOn||active||p.raised)p.tag=pin(active?p.name+(p.picked?' · 发言':''):p.raised&&!namesOn?'举手':p.name,[5000+p.d.x,1.4,p.d.z+.46],()=>respond(p),'student'+(active?' hot':''),active?10:0);
   else p.tag=null;
 }
 $('[data-act=names]').classList.toggle('on',namesOn);$('[data-act=names]').textContent=namesOn?'隐藏姓名':'显示姓名';
 $('#st-hand').textContent=people.filter(p=>p.raised).length;$('#st-call').textContent=calls;$('#st-total').textContent=people.length;
}
function setMode(m){
 selected=null;roulette=null;mode=m;
 for(let p of people){p.raised=m==='ask'&&Math.random()<.36;p.picked=false}
 if(m==='ask'&&!people.some(p=>p.raised))people[0].raised=true;
 $('#picked').textContent={listen:'点选同学请其发言，点击白板打开课件。',ask:'点选举手的同学，或随机抽取一人作答。',write:'同学们正在低头书写。',talk:'同桌转身交流，再点选一位代表发言。'}[m]||'';
 $$('[data-act]').forEach(b=>{if(b.dataset.act!=='names')b.classList.toggle('on',b.dataset.act===m)});
 namesUI();if(m!=='listen'||activeView==='speaker')cameraTo(m==='write'?'side':'teacher',.85);
}
function respond(p){
 roulette=null;mode='answer';selected=p;calls++;called.add(p.i);
 for(let q of people){q.raised=false;q.picked=q===p}
 namesUI();$$('.room-btns button:not([data-act=names])').forEach(b=>b.classList.remove('on'));
 $('#picked').innerHTML='<b>'+p.name+'</b>　正在发言<br>第 '+(p.d.r+1)+' 排 · 第 '+(p.d.c+1)+' 座　可点击「请坐听讲」';
 activeView='speaker';dockState();
 let x=p.d.x,z=p.d.z+.42;cam.fov=52;cam.updateProjectionMatrix();
 fly({target:THREEV(5000+x,1.37*p.s,z),r:1.35*p.s,th:PI+(x>0?.13:-.13),ph:1.39},.86);chime(660,.15,.033);
}
function startRoulette(){
 if(view.layer!=='room'||!people.length||roulette)return;
 let pool=people.filter(p=>p.raised);if(!pool.length)pool=people;
 let fresh=pool.filter(p=>!called.has(p.i));if(!fresh.length){if(called.size>=people.length)called.clear();fresh=pool}
 selected=null;people.forEach(p=>p.picked=false);cameraTo('teacher',.55);
 roulette={pool:fresh,t:0,n:0,last:0,target:fresh[Math.floor(Math.random()*fresh.length)]};
}
function tickRoulette(dt){
 if(!roulette)return;
 const q=roulette;q.t+=dt;
 if(q.t>=1.55){respond(q.target);return}
 if(q.t>=q.last){q.last=q.t+.07+.075*q.t;q.focus=q.pool[q.n++%q.pool.length];namesUI();$('#picked').textContent='正在抽取　'+q.focus.name;chime(390+q.n*12,.05,.01)}
}

let AC = null;
function chime(f, d, v){ try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(v||.12, AC.currentTime); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + (d||.2) + .25);
  o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + (d||.2) + .3); }catch(e){} }

// ------------------------------------------------------------------ 相机控制（轨道 + 缓动）
const camS = {target:new T.Vector3(-5, 8, 8), r:330, th:-.55, ph:.95};
let tween = null;
const lim = {rMin:20, rMax:600, phMin:.15, phMax:1.45};
function applyCam(){
  const s = camS; const sp = Math.sin(s.ph);
  cam.position.set(s.target.x + s.r*sp*Math.sin(s.th), s.target.y + s.r*Math.cos(s.ph), s.target.z + s.r*sp*Math.cos(s.th));
  if(view.layer==='room'){ const o = ROOM_O; cam.position.x = T.MathUtils.clamp(cam.position.x, o.x - 4.3, o.x + 4.3); cam.position.y = T.MathUtils.clamp(cam.position.y, .6, 3.35); cam.position.z = T.MathUtils.clamp(cam.position.z, -3.58, 3.72); }
  if(view.layer!=='room')cam.position.y=Math.max(1.35,cam.position.y);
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
canvas.addEventListener('wheel', e=>{ e.preventDefault();stopTour(); tween = null; camS.r = T.MathUtils.clamp(camS.r*Math.exp(e.deltaY*.001), lim.rMin, lim.rMax); }, {passive:false});
function clampRoomTarget(){ const o = ROOM_O, t = camS.target; t.x = T.MathUtils.clamp(t.x, o.x - 3.5, o.x + 3.5); t.z = T.MathUtils.clamp(t.z, -3.4, 3); t.y = T.MathUtils.clamp(t.y, .6, 2.6); }

// ------------------------------------------------------------------ 拾取
const ray = new T.Raycaster(), mouse = new T.Vector2();
function cast(e, objs){ mouse.set(e.clientX/innerWidth*2 - 1, -e.clientY/innerHeight*2 + 1); ray.setFromCamera(mouse, cam); return ray.intersectObjects(objs, false)[0]; }
const tip = $('#tip');
let hoverT = 0;
const planGroup=new T.Group(),classHits=[];campusRoot.add(planGroup);
const block=new T.BoxGeometry(1,1,1), planMats={};
function plan(b,f){
 planGroup.clear();classHits.length=0;
 if(!f)return;
 const base=FH*f+.17,areas=[],courses=COURSES.filter(c=>c.b===b&&c.floor===f);
 let spec=b==='north'?[[ -25,58,-39,-30],[-23,57,-29,-20]]:[[-5,47,19,27],[-5,47,28,37]];
 if(b==='north'){
  if(f===1)spec=[[-27,59,-40,-31],[-24,56,-29,-20]];
  if(f===2)spec=[[-25,60,-40,-31],[-15,57,-24,-15]];
  if(f>2)spec=[[-22,61,-46,-37],[-22,61,-33,-24]];
 }else{
  if(f===2)spec=[[-6,48,17,26],[-5,48,29,38]];
  if(f===3||f===4)spec=[[-41,47,26,36]];
 }
 let items={};
 function box(color,x,y,z,w,h,d){
   const arr=items[color]||(items[color]=[]);arr.push([x,y,z,w,h,d])
 }
 for(const [a,end,near,far] of spec){
   let n=Math.round((end-a)/9.5),w=(end-a)/n,d=far-near,z=(near+far)/2;
   for(let j=0;j<n;j++)areas.push({x:a+(j+.5)*w,z,w,d,j,n})
 }
 courses.forEach(c=>{
  let a=areas.filter(q=>!q.c).sort((a,b)=>(Math.abs(a.x-c.pos.x)+Math.abs(a.z-c.pos.z))-(Math.abs(b.x-c.pos.x)+Math.abs(b.z-c.pos.z)))[0];a.c=c
 });
 for(let a of areas){
  const {x,w,z,d,c}=a;
  box(c?'#88c7b5':'#dad4c9',x,base,z,w,.19,d);
  for(let s of [-1,1]){
   box('#f5f2e9',x,base+.42,z+s*(d*.5-.08),w,.82,.14);
   box('#f5f2e9',x+s*(w*.5-.08),base+.57,z,.18,1.12,d);
  }
  box('#314f50',x,base+.54,z-d*.5+.13,w*.56,.5,.08);
  box('#b3936e',x,base+.35,z-d*.32,1.8,.5,.66);
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
     let dx=x+(i-2.5)*(w-1.8)/6,dz=z+(j-1.6)*(d-2.2)/5;
     box(c?'#206956':'#9d8067',dx,base+.33,dz,.91,.46,.59);
     box('#e6e3d3',dx,base+.59,dz,.95,.07,.61);
     box(c?'#378378':'#839195',dx,base+.33,dz+.51,.48,.4,.31)
  }
  if(c){
    const hit=new T.Mesh(block,noMat);hit.position.set(x,base+.48,z);hit.scale.set(w,.96,d);hit.userData.c=c;classHits.push(hit);planGroup.add(hit);
    pin(c.cls+' · '+c.subject+'  ›',[x,base+1.38,z],()=>enterRoom(c),'',3)
  }
 }
 for(let [color,list] of Object.entries(items)){
  const m=new T.InstancedMesh(block,planMats[color]||(planMats[color]=new T.MeshLambertMaterial({color:new T.Color(color).convertSRGBToLinear()})),list.length);
  list.forEach(([x,y,z,w,h,d],i)=>{staticObj.rotation.set(0,0,0);staticObj.position.set(x,y,z);staticObj.scale.set(w,h,d);staticObj.updateMatrix();m.setMatrixAt(i,staticObj.matrix)});
  m.receiveShadow=true;m.castShadow=true;planGroup.add(m)
 }
}

const paths={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',play:'M6 3l14 9-14 9Z',
 book:'M3 4c4-1 6 0 9 2 3-2 5-3 9-2v15q-4-2-9 1-5-3-9-1zM12 6v14',
 leaf:'M18 4C9 3 4 8 4 14a6 6 0 0 0 6 6c8 0 10-9 8-16ZM3 21l11-11',square:'M4 5h9v5h7v9H4zM13 10v9M4 10h9',tri:'M3 20 10 4 21 20ZM6 14q3 2 3 6m7-6q-3 2-3 6',
 eng:'M2 19 8 5l6 14M4 14h8m4-7h6m-5 4h3m-3 4h5',
 art:'M12 3C6 3 2 7 2 12s5 9 10 9c4 0 0-6 4-6 8 0 7-12-4-12ZM7 10h.5M11 7h.5M16 8h.5M6 14h.5',
 star:'M12 2l2.8 6.8L22 12l-7.2 3.2L12 22l-3.1-6.8L2 12l6.9-3.2zM19 2v4m-2-2h4',
 sound:'M3 10v4m4-8v12m5-16v20m5-15v10m4-7v4',
 overview:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 gate:'M3 20V6h18v14M2 20h20M6 20V9h12v11M12 9v11M5 3h14',
 court:'M3 20V5l7-2v17M10 8h11v12M2 20h20M6 8v2m0 3v2m8-3h3m-3 4h3',
 field:'M7 5h10a5 7 0 1 1 0 14H7A5 7 0 1 1 7 5Zm1 4h8a2 3 0 1 1 0 6H8a2 3 0 1 1 0-6Z',
 west:'M2 10 12 4l10 6M4 10h16v10H4ZM8 20v-6h8v6',
 pause:'M8 5v14m8-14v14', teacher:'M3 17v-2q5-4 10 0v2M11 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M14 4h7v12h-5M14 11l4-3',
 side:'M4 6h12v12H4zM16 10l5-3v10l-5-3'
};
function ico(k){return '<i data-icon="'+k+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg></i>'}
$$('i[data-icon]').forEach(i=>i.outerHTML=ico(i.dataset.icon));
const subjectStyle={paper:['book','#e37a39','#fff0e1'],area:['square','#266ab2','#e6f0fe'],tri:['tri','#256aad','#e6f0fe'],eng:['eng','#348057','#e3f5e9'],art:['art','#7653b2','#eeeafe'],sound:['sound','#147f90','#dff5f5'],star:['star','#c17a0d','#fff3d5']};
$('#clist').innerHTML=COURSES.map(c=>{
  const [k,color,bg]=subjectStyle[c.id];
  return '<li data-id="'+c.id+'"><button title="'+c.title+' · '+c.teacher+'" style="--ink:'+color+';--wash:'+bg+'">'+ico(k)+'<div><strong>'+(c.id==='eng'?'More Than a Game':c.id==='star'?'微光星河':c.title)+'</strong><small>'+c.subject+'　·　'+c.cls+'</small></div></button></li>'
}).join('');
$('#count').textContent=String(COURSES.length).padStart(2,'0');
let pins=[],dirty=true,activeView='overview',tour=null,tourStep=0;
function pin(txt,xyz,fn,cls='',priority=0){
 const el=document.createElement('button');el.className='pin '+cls;el.textContent=txt;el.onclick=()=>{stopTour();fn()};$('#labels').appendChild(el);
 const a={el,pos:THREEV(...xyz),priority,w:el.offsetWidth,h:el.offsetHeight};pins.push(a);pins.sort((a,b)=>b.priority-a.priority);return a
}
function dropPins(){pins=[];$('#labels').replaceChildren()}
const tempV=THREEV(0,0,0);
function paintPins(){
 let rects=['#catalog','#pn-room','#crumb','#dock','#floorNav'].flatMap(k=>{const r=$(k).getBoundingClientRect();return r.width?[r]:[]});
 let W=innerWidth,H=innerHeight;
 for(let a of pins){
    let v=tempV.copy(a.pos).project(cam),x=(v.x+1)*W*.5,y=(1-v.y)*H*.5;
    const b={left:x-a.w/2-3,right:x+a.w/2+3,top:y-19-a.h,bottom:y+3};
    const show=v.z>-1&&v.z<1&&b.left>6&&b.right<W-6&&b.top>$('header').offsetHeight+3&&b.bottom<H-6&&!rects.some(r=>r.left<b.right&&r.right>b.left&&r.bottom>b.top&&r.top<b.bottom);
    a.el.hidden=!show;
    if(show){rects.push(b);a.el.style.left=x.toFixed(1)+'px';a.el.style.top=y.toFixed(1)+'px'}
 }
 $('#compass').style.transform='rotate('+(-camS.th)+'rad)';
}
const presets={
 overview:[-64,3,18,369,-.40,.938,42],garden:[-54,2.04,4.05,14,-1.75,1.47,54],gate:[-11.8,6.15,43,32,.04,1.665,50],court:[-2,8,-15,41,-.9,1.45,57],
 field:[-147,2,0,117,-1.49,1.04,54],west:[-51,5,-4,93,-1.23,1.16,52],roof:[-61,0,6,326,0,.008,43],
 back:[5000,1.54,-1.8,6.35,.16,1.43,54],teacher:[5000,1.09,.18,3.98,Math.PI,1.32,62],side:[5000,1.12,.08,4.14,-2.04,1.33,57]
};
function cameraTo(k,dur){
 const [x,y,z,r,th,ph,fov]=presets[k];activeView=k;
 cam.fov=fov;resize();const target=THREEV(x,y,z);
 if(!dur){Object.assign(camS,{target,r,th,ph});tween=null}
 else fly({target,r,th,ph},dur);
 if(view.layer==='campus'){dropPins();
   if(k==='overview'||k==='roof'){
    pin('中学部  ›',[15,20,-32],()=>goBuilding('north'),'',3);
    pin('小学部  ›',[2,16.4,32],()=>goBuilding('south'),'',3);
    pin('运动场',[-150,2,4],()=>cameraTo('field',1.1),'dim');
    pin('体育馆',[-57,12,-36],()=>cameraTo('west',1.1),'dim');
    pin('学校正门',[-12,3.3,55],()=>cameraTo('gate',1.15),'dim');
   }
 }
 dockState();dirty=true;
}
function stopTour(){if(tour!==null)clearInterval(tour);tour=null;dockState()}
function startTour(){
 if(tour!==null){stopTour();return}
 tourStep=0;let step=()=>cameraTo(['gate','garden','court','west','field','roof','overview'][tourStep++%6],1.6);
 step();tour=setInterval(step,6900);dockState()
}
function dockState(){
 $$('#dock button[data-look]').forEach(b=>b.classList.toggle('on',b.dataset.look===activeView));
 if($('[data-tour]')){$('[data-tour]').classList.toggle('on',!!tour);$('[data-tour]').innerHTML=ico(tour?'pause':'play')+(tour?'暂停':'巡游')}
}
function layer(l,b=null,f=null){
 planGroup.children.forEach(o=>o.dispose?.());planGroup.clear();classHits.length=0;stopTour();Object.assign(view,{layer:l,b,f});dropPins();dirty=true;tip.style.display='none';
 const room=l==='room',campus=l==='campus';document.body.classList.toggle('room',room);document.body.classList.remove('collapsed');
 if(!room){roulette=null;selected=null;curCourse=null}if(room&&innerWidth<820)document.body.classList.add('collapsed');
 $('[data-home]').classList.toggle('on',campus);
 $$('nav [data-b]').forEach(el=>el.classList.toggle('on',el.dataset.b===b));
 $('#pn-room').hidden=!room;$('#floorNav').hidden=room||campus;$('#crumb').hidden=campus;
 $('#crumb strong').textContent=b?BLD[b].short+' · '+(b==='south'?'小学部':'中学部')+(f?'　'+f+'F':''):'';
 campusRoot.visible=!room;roomGrp.visible=room;court.visible=campus;scene.fog.density=room?0:campus?.00112:.0016;
 Object.assign(lim,room?{rMin:.48,rMax:7,phMin:.55,phMax:1.77}:{rMin:6,rMax:570,phMin:.008,phMax:1.69});
 cam.near=room?.035:.46;cam.far=room?30:2100;cam.fov=room?54:42;cam.updateProjectionMatrix();
 renderer.shadowMap.needsUpdate=true;
 let items=room?[['back','教室全景','book'],['teacher','教师视角'],['side','侧面观察']]:campus?[['overview','鸟瞰'],['gate','校门'],['court','中庭'],['field','操场'],['garden','花园','leaf'],['roof','俯视','overview']]:[['all','分层','overview'],['previous','下一层','left'],['next','上一层','right']];
 $('#dock').innerHTML=items.map(([k,v,a])=>'<button data-look="'+k+'">'+ico(a||k)+v+'</button>').join('')+(campus?'<button data-tour></button>':'');
 $('#help').textContent=room?'选同学发言　·　点白板进入课件':campus?'拖动旋转　·　滚轮缩放　·　点击楼栋进入':'点击楼层查看示范课堂';
 $('#floorNav').innerHTML=b?BLD[b].floors.map((_,i)=>'<button data-f="'+(i+1)+'" class="'+(i+1===f?'on':'')+'">'+(i+1)+'F</button>').reverse().join(''):'';
 for(const [k,arr] of Object.entries(floors))arr.forEach((g,i)=>{
    g.visible=campus||(k===b&&!room&&(!f||i===f-1));g.userData.to=l==='building'?i*7.15:0;
    if(campus||l==='floor')g.position.y=0;
 });
 if(!room)$$('#clist li').forEach(li=>li.classList.remove('on'));
 resize();
}
function goCampus(){layer('campus');cameraTo('overview',0)}
function goBuilding(b){
 const prev=view.layer;layer('building',b);
 const n=floors[b].length;
 let target=THREEV(b==='north'?16:9,n*5.4-3,b==='north'?-29:28);
 let to={target,r:Math.max(117,147/Math.max(.33,cam.aspect)),ph:1.32,th:-.36};
 if(prev==='room'){Object.assign(camS,to);tween=null}else fly(to,.78);
 floors[b].forEach((g,i)=>pin((i+1)+'F'+(COURSES.some(c=>c.b===b&&c.floor===i+1)?' · 有课':''),[b==='north'?51:26,i*11.05+2,b==='north'?-13:40],()=>goFloor(b,i+1),'',1));
 activeView='all';dockState();
}
function goFloor(b,f){
 const prev=view.layer;f=clamp(f,1,floors[b].length);layer('floor',b,f);
 const target=THREEV(b==='north'?16:8,3.9*(f-.6),b==='north'?-28:29);
 const to={target,r:Math.max(98,146/Math.max(.33,cam.aspect)),th:-.27,ph:.78};
 if(prev==='room'){Object.assign(camS,to);tween=null}else fly(to,.72);
 const courses=COURSES.filter(c=>c.b===b&&c.floor===f);
 plan(b,f);
 $('#help').textContent=courses.length?'教室示意分区　·　点击班级进入课堂　·　本层 '+courses.length+' 节示范课':'本层尚未配置示范课，可切换楼层或从左侧选课';
 activeView='';dockState()
}
function enterRoom(c){
 if(typeof c==='string')c=COURSES.find(a=>a.id===c);if(!c)return;
 if(innerWidth<880)document.body.classList.add('fold');layer('room',c.b,c.floor);curCourse=c;cameraTo('back',0);populate(c);drawScreen(c);
 $('#room-name').textContent=c.cls;$('#room-info').innerHTML=c.title+'　<br>'+c.teacher+' · 虚拟'+(c.adults?'教师':'学生')+'，姓名随机生成';
 $('[data-act=video]').hidden=!c.hasVideo;
 $$('#clist li').forEach(li=>li.classList.toggle('on',li.dataset.id===c.id));
}
function back(){
 if(!$('#cw').hidden){closeCourseware();return}
 if(!$('#vid').hidden){closeVideo();return}
 if(view.layer==='room')goFloor(view.b,view.f);else if(view.layer==='floor')goBuilding(view.b);else goCampus()
}
function openCourseware(){
 if(!curCourse||!$('#cw').hidden)return;
 $('#cw iframe').src=curCourse.url;$('#cw').hidden=false;
}
function closeCourseware(){$('#cw iframe').src='about:blank';$('#cw').hidden=true;dirty=true}
function playVideo(){if(!curCourse.hasVideo)return;let el=$('#vid video');el.src=curCourse.video;$('#vid').hidden=false;el.play().catch(()=>{})}
function closeVideo(){let el=$('#vid video');el.pause();el.removeAttribute('src');el.load();$('#vid').hidden=true;dirty=true}
function pick(e){
 if(view.layer==='floor'){const c=cast(e,classHits)?.object.userData.c;if(c)return [c.title,()=>enterRoom(c)]}
 let room=view.layer==='room',hit=cast(e,room?pickPeople.filter(p=>p.userData.sid!==-1||!['speaker','teacher'].includes(activeView)).concat(screenMesh):pickCampus.filter(o=>o.parent.visible&&(view.layer==='campus'||o.userData.b)));
 if(!hit)return;
 const {sid,b,f,poi}=hit.object.userData;
 if(room){if(hit.object===screenMesh)return ['打开互动课件',openCourseware];if(sid===-1)return ['教师视角',()=>cameraTo('teacher',.82)];
   let p=people[sid];if(p)return [p.name+' · 请发言',()=>respond(p)];}
 else if(b)return view.layer==='campus'?[BLD[b].name,()=>goBuilding(b)]:[f+' 层',()=>goFloor(b,f)];
 else if(poi)return ['查看近景',()=>cameraTo(poi,1.1)]
}
function hover(e){if(performance.now()-hoverT<85)return;hoverT=performance.now();const act=pick(e);
 tip.style.display=act?'block':'none';canvas.style.cursor=act?'pointer':'grab';
 if(act){tip.textContent=act[0];tip.style.left=Math.min(innerWidth-160,e.clientX+14)+'px';tip.style.top=Math.max(12,e.clientY-40)+'px'}
}
function click(e){tip.style.display='none';const a=pick(e);if(a)a[1]()}
canvas.addEventListener('pointerleave',()=>tip.style.display='none');
canvas.addEventListener('pointercancel',()=>drag=null);
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;let d=b.dataset,k=d.look;
 if(b.closest('li[data-id]'))return enterRoom(b.closest('li').dataset.id);
 if('tour' in d)return startTour();stopTour();
 if('back' in d)return back();
 if('home' in d)return goCampus();
 if(d.b)return goBuilding(d.b);
 if(d.f)return goFloor(view.b,+d.f);
 if('cwclose' in d)return closeCourseware();
 if('vidclose' in d)return closeVideo();
 if('mode'in d)return toggleLight();
 if('hide'in d||'show'in d){document.body.classList.toggle('fold');return resize()}
 if('collapse'in d||'expand'in d){document.body.classList.toggle('collapsed');return resize()}
 if('full'in d){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{});return}
 if(d.zoom){tween=null;camS.r=clamp(camS.r*(d.zoom==='in'?.8:1.25),lim.rMin,lim.rMax);return}
 if(b.id==='compass'){fly({...camS,th:0},.6);return}
 if(k==='all')return goBuilding(view.b);
 if(k==='previous'||k==='next')return goFloor(view.b,(view.f||(k==='next'?0:floors[view.b].length+1))+(k==='next'?1:-1));
 if(k)return cameraTo(k,.98);
 if(d.act){const a=d.act;if(a==='cw')openCourseware();else if(a==='video')playVideo();else if(a==='call')startRoulette();else if(a==='names'){namesOn=!namesOn;namesUI()}else setMode(a)}
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)back();if(view.layer==='room'&&$('#cw').hidden&&e.key.toLowerCase()==='r')startRoulette()});

function resize(){
 const W=innerWidth,H=innerHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,W>1900?1:1.42));renderer.setSize(W,H,false);
 let side=view.layer==='room'?$('#pn-room'):$('#catalog');
 cam.aspect=W/H;
 const shift=W<830?(view.layer==='floor'||view.layer==='building'?20:0):Math.round(side.offsetWidth*(view.layer==='room'?.5:-.49));
 cam.setViewOffset(W,H,shift,Math.round(H*(W<820&&view.layer==='room'&&side.offsetWidth?.111:-.026)),W,H);
 if(view.layer==='campus'&&activeView==='overview')cam.fov=W/H<1.3?Math.min(92,46*1.33/(W/H)):42;
 cam.updateProjectionMatrix();dirty=true
}
window.addEventListener('resize',resize);
function clock(){$('#clock').textContent=new Date().toLocaleTimeString('zh-CN',{hour12:false})}clock();setInterval(clock,1000);
let last=performance.now(),prevShadow=0;
function loop(now){
 requestAnimationFrame(loop);
 if(document.hidden||!$('#cw').hidden||!$('#vid').hidden){last=now;return}
 const dt=Math.min(.25,(now-last)/1000);if(dt<1/63)return;last=now;
 tickTween(dt);
 let t=now*.001;
 if(view.layer==='room'){
  tickRoulette(dt);animatePeople(dt,t);
  if(now-prevShadow>135){renderer.shadowMap.needsUpdate=true;prevShadow=now}
 }else if(view.layer==='campus'){
   walk(t)
 }else if(view.layer==='building'){
   for(let g of floors[view.b])if(Math.abs(g.position.y-g.userData.to)>.002){g.position.y=approach(g.position.y,g.userData.to,1-Math.exp(-7*dt));renderer.shadowMap.needsUpdate=true}
 }
 applyCam();sky.position.copy(cam.position);renderer.render(scene,cam);paintPins();dirty=false;
}
loadGLB('assets/campus.glb').then(M=>{
 buildCampus(M);buildRoom(M);bodyModels(M);
 if(innerWidth<880||innerHeight<480)document.body.classList.add('fold');
 goCampus();resize();loop(performance.now());$('#loader').classList.add('done');
}).catch(e=>{console.error(e);$('#loader p').textContent='模型加载失败 · '+e.message});
function setVideoList(list){COURSES.forEach(c=>c.hasVideo=list.includes(c.slug+'.mp4'))}
if(location.protocol!=='file:')fetch('videos/index.json').then(r=>r.ok?r.json():[]).then(setVideoList).catch(()=>{});
window.Twin={COURSES,enterRoom,goCampus,goBuilding,goFloor,openCourseware,startRoulette,setMode,view,camS,people:()=>people,cameraTo,respond,info:()=>renderer.info.render};
})();
