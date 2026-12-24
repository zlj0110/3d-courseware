/* 青绿江面、飞鹤与玉兰。三维画布坐标按视口高度归一。 */
(()=>{
const $=s=>document.querySelector(s), root=document.documentElement,wrap=$('#painting');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches, canvas=$('#river'),c=canvas.getContext('2d');
let seed=1415;
const rng=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const glints=Array.from({length:740},()=>[rng(),rng(),rng()*Math.PI*2,.2+rng()*.8]);
let scene,renderer,cam,tree,birds=[],sail,petals,showcase,artId,glok=false,W=0,H=0,aspect=1,phone=false;
let page=1,look=false,hold=null,spin=0,pitch=0,zoom=1,px=0,py=0,gx=0,gy=0,scroll=0,distance=0,flowerSize=.001,flowerX=.80,flowerY=.56;
let target=1,bloom=reduced?1:.4,auto=false,t=0,start=0,prev=0,ts=0,paused=false,dirty=true,dx=0,dy=0;
function lake(){
 let w=canvas.width,h=canvas.height;
 const m=c.createLinearGradient(0,0,0,h);
 m.addColorStop(0,'#e9e6cb00');m.addColorStop(.16,'#e7e6cf');m.addColorStop(.5,'#c6d9c5');m.addColorStop(.84,'#77ada5');m.addColorStop(1,'#679b97');
 c.clearRect(0,0,w,h);c.fillStyle=m;c.fillRect(0,0,w,h);
 let glow=c.createRadialGradient(w*.54,h*.46,2,w*.54,h*.46,w*.32);
 glow.addColorStop(0,'#ffefbdad');glow.addColorStop(1,'#ffefbd00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let i=0;i<glints.length;i++){
  let [x,y,f,p]=glints[i],u=y*y*.87+.13;
  let sx=x+Math.sin(t*.36+f)*.006,sy=u+Math.sin(f+t*.55)*.006;
  let hot=Math.abs(sx-.57)<.072*(.42+u*1.15)*p;
  c.fillStyle=hot?'#fff9ce':(i%2?'#578e85':'#fffbe8');c.globalAlpha=(hot?.95:.22)*(Math.sin(t*(.38+p*.46)+f)*.42+.58);
  c.fillRect(sx*w,sy*h,(.0021+.018*p*u)*w,Math.max(.7,h*.0044*u));
 }
 c.globalAlpha=1;c.globalCompositeOperation='destination-in';let fade=c.createLinearGradient(0,0,0,h*.19);fade.addColorStop(0,'#fff0');fade.addColorStop(1,'#fff');c.fillStyle=fade;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';
}
function boat(T){
 const v=new T.Group();
 function shape(list,col,z){
  const geo=new T.Shape(list.map(([a,b])=>new T.Vector2(a,b)));
  const mesh=new T.Mesh(new T.ExtrudeGeometry(geo,{depth:.028,bevelEnabled:false}),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
  mesh.position.z=z;v.add(mesh)
 }
 const line=(x,y,u,v,d,color,z)=>{const L=Math.hypot(u-x,v-y);shape([[x,y],[x+(v-y)*d/L,y-(u-x)*d/L],[u+(v-y)*d/L,v-(u-x)*d/L],[u,v]],color,z)};
 shape([[-.8,.14],[-.5,.094],[.5,.085],[.83,.19],[.62,.012],[-.62,0]],0x3b473e,.01);
 shape([[-.5,.095],[-.39,.245],[.14,.245],[.29,.092]],0x5c4532,.03);
 line(-.55,.23,.22,.23,.035,0xc78c41,.06);line(.06,.105,.01,1.34,.022,0x443c2b,.08);
 for(let dir=0;dir<2;dir++){
 let X=dir?.06:.013,Y=dir?.28:.33,B=dir?.82:.91,co=dir?1:-1,ws=dir?.41:.55;
 function p(j){let k=j/7;return [X+co*ws*(1-.58*k*k+.046*Math.sin(k*5)),Y+k*B+.18*k-.07]}
 for(let j=0;j<7;j++){
   let a=p(j),b=p(j+1);
   shape([[X,Y+B*j/7],a,b,[X,Y+B*(j+1)/7]],dir?(j%2?0xe9c38b:0xf6d396):(j%2?0xb25c36:0xc3723a),.05);
   line(X,Y+B*j/7,...a,.011,0x824324,.09)
 }}
 line(.013,1.325,-.32,1.364,.047,0xa03a24,.11);
 return v
}
function init(){
 const T=window.THREE,gl=$('#gl');
 if(!T||!(gl.getContext('webgl2',{alpha:true,antialias:true})||gl.getContext('webgl',{alpha:true,antialias:true})))return;
 renderer=new T.WebGLRenderer({canvas:gl,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;
 scene=new T.Scene();cam=new T.PerspectiveCamera(31,1,.15,70);cam.position.z=12.65;
 scene.add(new T.HemisphereLight(0xffffff,0xffd6be,.9));let sun=new T.DirectionalLight(0xfff1de,1.23);sun.position.set(-5,8,8);scene.add(sun);
 tree=makeMagnolia(T);scene.add(tree.group);
 for(let i=0;i<3;i++){let o=makeCrane(T);scene.add(o.group);birds.push(o)}
 sail=boat(T);scene.add(sail);
 const pg=new T.SphereGeometry(1,10,7);
 const arr=pg.attributes.position;for(let i=0;i<arr.count;i++){let x=arr.getX(i),z=arr.getZ(i);arr.setXYZ(i,x*.58,z*.075+x*x*.24,arr.getY(i))}pg.computeVertexNormals();
 petals=new T.InstancedMesh(pg,new T.MeshStandardMaterial({color:0xffccc0,roughness:.9,side:T.DoubleSide}),26);
 scene.add(petals);glok=true;
 showcase=makeExhibit(T,scene,cam,()=>{dirty=true});
 gl.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 gl.addEventListener('webglcontextrestored',()=>{glok=true;document.body.classList.remove('flat');dirty=true});
}
function fallback(){glok=false;document.body.classList.add('flat');$('#viewHelp').textContent='当前设备使用静态花枝';$('#auto').hidden=true;$('.viewBar input').hidden=true;document.querySelectorAll('.viewBar label').forEach(a=>a.hidden=true)}
function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H;phone=aspect<1.09;
 let ratio=Math.min(1.8,devicePixelRatio,2100/Math.max(W,H));
 canvas.width=Math.floor(W*ratio);canvas.height=Math.round(H*.324*ratio);
 if(glok){cam.aspect=aspect;cam.updateProjectionMatrix();renderer.setPixelRatio(ratio);renderer.setSize(W,H,false)}
 dirty=true;lake()
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function draw(now){
 requestAnimationFrame(draw);
 if(document.hidden||paused)return;
 let ms=now-prev;
 if(!dirty&&(ms<30||(reduced&&!auto&&!showcase?.moving)))return;
 let dt=Math.min(ms/1000,.085);t+=dt;prev=now;
 let a=dirty&&reduced?1:1-Math.exp(-dt*4.9);
 const smooth=(x,y)=>x+(y-x)*a;
 gx=smooth(gx,px);gy=smooth(gy,py);scroll=smooth(scroll,distance);
 const chapter=[7,11,15].includes(page),hero=page===1,ending=page===19;
 let s=look?(phone?Math.min(.96*aspect,.83):.89)*zoom:hero?(phone?Math.min(.92*aspect,.63):Math.min(.89,aspect*.49)):chapter?(phone?.32:.60):ending?(phone?.26:.53):.31;
 let cx=look?.5:hero?(phone?.657:.814):chapter?(phone?.92:.983):ending?.953:1.078;
 let cy=look?.492:hero?(phone?.615:.58):chapter?.777:ending?.798:.89;
 if(dirty){flowerX=cx;flowerY=cy;flowerSize=s}
 flowerSize=smooth(flowerSize,s);flowerX=smooth(flowerX,cx);flowerY=smooth(flowerY,cy);
 if(auto){
  let q=Math.min(1,(now-start)/4100);target=.5-.5*Math.cos(Math.PI*q);
  $('#bloom').value=Math.round(target*100);if(q>=1)auto=false
 }
 bloom=smooth(bloom,target);
 if(dirty||now-ts>65){
  lake();ts=now;
  root.style.setProperty('--drift',((gx*.6+scroll*2.25).toFixed(2))+'vw');
 }
 if(glok){
  const plant=tree.group;
  plant.scale.setScalar(flowerSize);plant.position.set(((flowerX-.5)*aspect+gx*.024)*7.02,(.5-flowerY+gy*.018)*7.02,0);
  plant.rotation.y=(look?spin:-.08)+gx*.15+Math.sin(t*.29)*.027;
  plant.rotation.x=(look?pitch:0)+gy*.11;plant.rotation.z=hero?-.09:-.25;
  tree.update(t,bloom,.54);plant.visible=look||hero||chapter||ending||flowerSize>.36;
  let w=aspect*8.66;
  for(let i=0;i<3;i++){
   let {group,update}=birds[i];
   group.visible=look||hero||(!phone&&chapter);
   if(!group.visible)continue;
   let pos=1.18-((.72+t*.008)%1.47);
   let bx=pos+[0,.068,.118][i],by=.12+[.024,0,.015][i]+Math.sin(t*.61+2*i)*.007;
   if(phone){by+=look?.065:.237;bx=pos+[0,.135,.237][i]}
   group.position.set((bx-.5)*w,(.5-by)*8.66,-3);group.scale.setScalar((phone?.175:.385)*(1-i*.17));group.rotation.set(.51+i*.13,-.32,Math.sin(t*.8+i)*.11);update(t+i*.61+.45);
  }
  sail.visible=look||hero||(!phone&&chapter);sail.position.set(((phone?-.3:.038)+Math.sin(t*.078)*.08+scroll*.025)*w,(-.344+Math.sin(t*1.23)*.0014)*8.66,-3);sail.scale.setScalar(phone?.217:.337);sail.rotation.z=.02*Math.sin(t*1.1);sail.rotation.y=Math.cos(t*.41)*.15;
  const d=new THREE.Object3D();
  for(let i=0;i<26;i++){
   let p=glints[i],progress=(p[1]+t*(.012+.017*p[3]))%1;
   let z=p[0]*4-1;
   d.position.set((p[0]-.405-progress*.25+Math.sin(p[2]+t*.7)*.029)*aspect*7,(.55-progress*1.16)*7,z);
   d.rotation.set(p[0]*9+t*.95,p[2]+t*.56,t*.77+i);d.scale.setScalar(.014+.039*p[3]*p[3]);d.updateMatrix();petals.setMatrixAt(i,d.matrix);
  }
  petals.instanceMatrix.needsUpdate=true;
  petals.visible=!showcase.active;
  if(showcase.active){plant.visible=sail.visible=false;for(const b of birds)b.group.visible=false;showcase.draw(dt,reduced)}
  renderer.render(scene,cam)
 }
 dirty=false
}
function flowering(value){target=value;$('#bloom').value=Math.round(target*100);if(reduced)dirty=true}
function reset(){spin=pitch=px=py=0;zoom=1;auto=false;flowering(1)}
function choose(value){page=value;distance=Math.sin((value-1)*.71);auto=false;flowering(({7:.35,11:.78,15:1})[value]||1);if(reduced)dirty=true}
function mode(art){
 if(art&&!glok)return;
 auto=false;
 if(art)showcase.select(page,artId);else showcase?.leave();
 document.body.classList.toggle('artMode',art);
 $('#artBar').hidden=!art;$('.viewBar').hidden=art||!look;
 $('#flora').setAttribute('aria-pressed',!art);$('#exhibit').setAttribute('aria-pressed',art);
 dirty=true;
}
$('#flora').onclick=()=>mode(false);$('#exhibit').onclick=()=>mode(true);
function into(value,id){
 artId=id;look=value;reset();document.body.classList.toggle('looking',value);$('#explore').hidden=!value;mode(false);
 if(!value)choose(page);else $('#return').focus();
}
addEventListener('pointermove',e=>{
 if(hold){let x=e.clientX-hold.x,y=e.clientY-hold.y;spin+=x*.009;pitch=clamp(pitch+y*.006,-1.15,1.15);hold={x:e.clientX,y:e.clientY};if(reduced)dirty=true}
 else if(!reduced){px=e.clientX/W-.5;py=e.clientY/H-.5}
});
wrap.addEventListener('pointerdown',e=>{if(look&&e.isPrimary&&!showcase?.active){wrap.setPointerCapture(e.pointerId);hold={x:e.clientX,y:e.clientY}}});
wrap.addEventListener('lostpointercapture',()=>hold=null);
wrap.addEventListener('wheel',e=>{if(look&&!showcase?.active){e.preventDefault();zoom=clamp(zoom-e.deltaY*.00084,.60,1.51);dirty=true}},{passive:false});
$('#bloom').oninput=e=>{auto=false;flowering(+e.target.value/100)};
$('#auto').onclick=()=>{start=performance.now();target=bloom=0;auto=true};
$('#reset').onclick=reset;$('#return').onclick=()=>into(false);
window.valley={into,choose,get active(){return look},get ready(){return glok},pause(v){paused=v;dirty=true}};
try{init()}catch(err){console.warn(err);glok=false}
if(!glok)fallback();
resize();addEventListener('resize',resize);requestAnimationFrame(draw)
})();
