window.createTheatre=function(canvas,backup){
'use strict';
const T=window.THREE,{sin,cos,PI,min,max,abs}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=x=>(x=clamp(x),x*x*(3-2*x));
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let r,scene,cam,arch,hall,set,garden,curtainScene=0,focusTime=-9999,beamTarget=0,spot=[],dust,failed=false,busy=false,last=0,start=0,time=0;
let target={},source={},state={op:0,move:0,x:0,y:0,lamp:.83,cue:0},length=0,current=1,tourSet=null,slow=false,skips=0;
const box=canvas.parentNode;
function setup(){
 const settings={antialias:true,powerPreference:'high-performance',alpha:false};
 const context=canvas.getContext('webgl2',settings)||canvas.getContext('webgl',settings);
 if(!context){fallback();return}
 r=new T.WebGLRenderer({canvas,context,...settings});
 r.outputEncoding=T.sRGBEncoding;r.setClearColor(0x0d070d,1);
 cam=new T.PerspectiveCamera(43,1,.085,60);scene=new T.Scene();
 scene.add(new T.HemisphereLight(0xffefd5,0x8c6477,.72));
 const key=new T.DirectionalLight(0xffecd0,.85);key.position.set(1,6,7);scene.add(key);
 hall=makeHall(T);arch=makeArch(T);set=makeScenery(T);scene.add(hall.group,arch.group,set.group);
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{tint:{value:new T.Color(1,.76,.44)},power:{value:1}},
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float power;uniform vec3 tint;varying vec2 v;void main(){float f=1.-v.y;float x=abs(v.x-.5)/(.022+f*.473);float k=pow(max(0.,1.-x*x),1.75)*(.08+.15*pow(1.-f,2.))*smoothstep(0.,.07,v.y);gl_FragColor=vec4(tint,power*k);}'});
 for(let i of [-1,1]){
  let g=new T.Group();g.position.set(i*4.45,7.66,.88);
  let mesh=new T.Mesh(new T.PlaneGeometry(4.44,9.82),mat.clone());mesh.position.y=-4.91;g.add(mesh);
  scene.add(g);spot.push({g,i,mesh})
 }
 const pts=new Float32Array(3*560);
 for(let i=0;i<pts.length;i+=3){pts[i]=Math.random()*13-6.5;pts[i+1]=Math.random()*7;pts[i+2]=Math.random()*1.47+.18}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));
 dust=new T.Points(geo,new T.ShaderMaterial({uniforms:{dt:{value:0},light:{value:1}},vertexShader:'uniform float dt;varying float a; void main(){vec3 p=position;p.x+=sin(dt*.45+position.y)*.142;p.y+=.26*cos(dt*.27+position.z*9.);a=pow(.5+.5*sin(dt*.85+p.y*11.3+position.x*6.1),4.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=1.+2.4*a;}',fragmentShader:'uniform float light;varying float a;void main(){gl_FragColor=vec4(1.,.76,.44,light*a*.67*(1.-smoothstep(0.,.48,length(gl_PointCoord-.5))));}',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 scene.add(dust);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 size()
}
function outdoors(){return tourSet===null?current>=12&&current<=15:tourSet}
function createGarden(){
 if(!garden&&window.makeGarden){
   garden=makeGarden(T);garden.group.visible=false;scene.add(garden.group)
 }
}
function fallback(){
 failed=true;canvas.hidden=true;backup.hidden=false;document.body.classList.add('flat');
 const v=target.op===0?'closed':target.move>.5?'near':target.x<-.25?'left':target.x>.25?'right':'far';
 backup.src=asset((outdoors()&&v!=='closed'?'garden-':'')+v+'.webp');backup.style.filter='brightness('+(.85+.22*(target.lamp||0))+')'
}
function size(){
 if(failed)return;
 const w=box.clientWidth||1,h=box.clientHeight||1;
 r.setPixelRatio(min(devicePixelRatio,slow?.84:1.5,Math.sqrt((slow?970000:2280000)/(w*h))));
 r.setSize(w,h,false);cam.aspect=w/h;request()
}
function draw(s,t){
 const p=s.move,l=s.lamp,o=s.op;
 const vert=cam.aspect<1.1;
 const distance=mix(16.4,11.8,p)+(vert?1.7:0);
 cam.position.set(s.x*3.15,mix(4.45,3.83,p)+s.y*1.45,distance);
 cam.lookAt(.36*s.x,mix(3.16,3.48,p)+s.y*.47,0);
 cam.fov=mix(43,42,p)+(vert?3:cam.aspect>1.93?0:cam.aspect<1.5?min(9,(1.51-cam.aspect)*19):0);
 cam.updateProjectionMatrix();
 hall.update(t,l*.8);arch.update(t,o,l);
 if(!s.cue||!length||performance.now()-start>=length*.49)curtainScene=outdoors()?1:0;
 if(curtainScene)createGarden();
 set.group.visible=o>.001&&(!curtainScene||!garden);if(set.group.visible)set.update(t);
 if(garden){garden.group.visible=o>.001&&!!curtainScene;if(garden.group.visible)garden.update(t)}
 const phase=clamp((performance.now()-focusTime)/1400),flash=reduced.matches?0:sin(PI*phase)**2;
 for(let {g,i,mesh} of spot){
   g.rotation.z=-i*(.474+sin(t*.44+i*.46)*.084+.15*sin(PI*o))-beamTarget*flash*.25;
   mesh.material.uniforms.power.value=(.56+.67*l+flash*.74)*(.6+.4*o);
   mesh.material.uniforms.tint.value.setRGB(1,.72+.08*sin(t*.5),.48+o*.16)
 }
 dust.material.uniforms.dt.value=t;dust.material.uniforms.light.value=.53+.61*l;
 r.render(scene,cam);if(!document.body.classList.contains('ready'))document.body.classList.add('ready')
}
function tick(now){
 busy=false;
 if(failed||document.hidden)return;
 const d=now-last,fade=now-start;
 const inMotion=length>0&&fade<=length+32;
 if(last&&d<(inMotion?16:slow?122:37)){request();return}
 if(last&&d>90&&d<460&&!slow){if(++skips>8){slow=true;size()}}else if(d<60)skips=max(0,skips-1);
 last=now;time=reduced.matches?1.4:now*.001;
 let a=length?clamp(fade/length):1;
 for(let k in target){
  const u=source[k],v=target[k];
  state[k]=mix(u,v,ease(a))
 }
 if(target.cue&&a<1){state.op=1-clamp(1.09*powSin(a));state.lamp*=1-.62*powSin(a)}
 else if(source.op!==target.op&&length>=1300){state.op=mix(source.op,target.op,ease((a-.05)/.79));state.move=mix(source.move,target.move,ease((a-.2)/.8))}
 if(a===1)length=0;
 try{draw(state,time)}catch(e){console.warn('3D',e);fallback();return}
 if(length||(!reduced.matches&&!document.querySelector('dialog[open]')))request()
}
function powSin(t){return sin(t*PI)**2}
function focus(x){beamTarget=x;focusTime=performance.now();request()}
function request(){if(!failed&&!busy){busy=true;requestAnimationFrame(tick)}}
function frame(s,ms,cue=false){
 source={...state};target={...s,cue:cue?1:0};
 if(failed)return fallback();
 length=reduced.matches?0:ms;start=performance.now();request()
}
function go(n,cue=false,instant=false){
 const old=current;current=n;tourSet=null;
 if(!failed&&outdoors())createGarden();
 if(!failed&&(n===10||n===11)&&!garden&&'requestIdleCallback' in window)requestIdleCallback(()=>{if(!failed&&!garden)createGarden()},{timeout:1600});
 const cover=n===1||n===16,pose=n===2||n===15;
 let ms=instant?0:cover||old===1||old===16?1950:cue?1070:760;
 const drift=[0,0,0,0,-.15,.15,-.18,.21,-.08,.13,-.18,.19,-.12,.09,-.13,0,0];
 frame({op:cover?0:1,move:cover?0:pose?.45:1,x:drift[n],y:0,lamp:cover?.89:pose?.5:.29},ms,cue&&!cover&&old!==1&&old!==16);
 return reduced.matches||failed||instant?0:old===1||old===16?1190:cover?1080:cue?575:155
}
try{setup()}catch(e){console.warn('使用剧场预渲染图',e);fallback()}
addEventListener('resize',size);document.addEventListener('visibilitychange',request);
function swapSet(x,y,move,lamp){
 tourSet=!outdoors();
 if(!failed&&outdoors())createGarden();
 frame({x,y,move,op:1,lamp},1450,state.op>.5)
}
return {go,request,focus,swapSet,pan:(x,y,m,o,l,ms=620)=>frame({x,y,move:m,op:o,lamp:l},ms),get flat(){return failed}}
};