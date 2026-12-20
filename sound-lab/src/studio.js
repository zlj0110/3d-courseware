import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {makeGuide} from './guides.js'
import {makeVibration} from './vibration.js'
import {makePropagation} from './propagation.js'
import {makeRace} from './race.js'
import radioBytes from '../blender/radio.glb'

const TAU = 2*Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const color=(c,m=.06,r=.32)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r})
const mesh=(parent,g,m,x=0,y=0,z=0)=>{
 const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.castShadow=o.receiveShadow=true;return o
}
function stand(){
 const g=new T.Group()
 function band(y,r,h,b,c,metal=0){
  const pts=[new T.Vector2(.0001,y-h)]
  for(let k=0;k<=9;k++){
   const a=(-1+(k<5?k:k-5)/4+(k>4?1:0))*Math.PI/2
   pts.push(new T.Vector2(r-b+b*Math.cos(a),y-(k<5?h-b:b)+b*Math.sin(a)))

  }
  pts.push(new T.Vector2(.0001,y))
  const obj=mesh(g,new T.LatheGeometry(pts,112),color(c,metal,.29))
  obj.castShadow=false
 }
 band(-.365,3.1,.14,.069,0x147a9c)
 band(-.17,3.29,.26,.085,0x14b6c2)
 band(-.273,3.307,.051,.023,0xffca58,.46)
 band(.0,3.39,.225,.104,0xfff5e3)
 const edge=mesh(g,new T.TorusGeometry(3.175,.015,8,128),color(0xf8b735,.25),0,.002)
 edge.rotation.x=-Math.PI/2;edge.castShadow=false
 const pin=color(0xb1faff)
 for(let i=-4;i<=4;i++){
  const a=i*.037, k=mesh(g,new RoundedBoxGeometry(.055,.048,.016,2,.006),pin,3.286*Math.sin(a),-.345,3.286*Math.cos(a))
  k.rotation.y=a;k.castShadow=false
 }
 return g
}
function contact(){
 const cvs=document.createElement('canvas');cvs.width=cvs.height=96
 const c=cvs.getContext('2d'),g=c.createRadialGradient(48,48,1,48,48,48)
 for(const [p,a] of [[0,.59],[.44,.36],[.7,.13],[1,0]])g.addColorStop(p,'rgba(31,52,70,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(cvs),depthWrite:false,transparent:true})
 return (parent,x,z,w,d,alpha=1)=>{
   const material=m.clone();material.opacity=alpha
   const a=mesh(parent,new T.PlaneGeometry(w,d),material,x,.008,z)
   a.rotation.x=-Math.PI/2;a.castShadow=a.receiveShadow=false;return a
 }
}
function melody(parent,x,y,z,size,tilt,pair,c){
 const g=new T.Group();parent.add(g)
 const m=color(c,.14,.235),s=pair?.48:0
 for(const a of pair?[-s,s]:[0]){
  const head=mesh(g,new T.SphereGeometry(.34,24,14),m,a-.25,-.32,0)
  head.scale.set(1.12,.8,.83);head.rotation.z=.33
  mesh(g,new RoundedBoxGeometry(.176,1.12,.18,3,.082),m,a,.26+a*.22)
 }
 if(pair){
   mesh(g,new RoundedBoxGeometry(1.15,.36,.23,4,.11),m,0,.71).rotation.z=.21
 } else {
   const pts=[[.0,.75,0],[.145,.59,0],[.397,.39,0],[.46,.18,0]]
   const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
   mesh(g,new T.TubeGeometry(line,16,.115,12,false),m)
   for(const p of [pts[0],pts[3]])mesh(g,new T.SphereGeometry(.116,16,10),m,...p)
 }
 g.scale.setScalar(size);g.position.set(x,y,z);g.rotation.z=tilt;g.userData={y,tilt};return g
}
function stars(parent){
 const s=new T.Shape();s.moveTo(0,1);s.bezierCurveTo(.2,.28,.28,.2,.88,0);s.bezierCurveTo(.28,-.2,.2,-.28,0,-1);s.bezierCurveTo(-.2,-.28,-.28,-.2,-.88,0);s.bezierCurveTo(-.28,.2,-.2,.28,0,1)
 const g=new T.ExtrudeGeometry(s,{depth:.19,bevelSegments:4,bevelSize:.12,bevelThickness:.13,curveSegments:6})
 return [[-3.47,2.86,0,.155],[1.46,4.07,0,.16],[3.14,2.68,1.16,.132],[-1.94,3.76,.71,.094],[-3.89,1.84,.96,.084],[3.62,1.15,-.56,.09]].map(([x,y,z,r],i)=>{
  const o=mesh(parent,g,color(i%3===0?0xffbd16:0xfffced),x,y,z);o.scale.setScalar(r);o.userData.r=r;return o
 })
}
function coverScene(girl,cat,glb,shadow){
 const root=new T.Group(),radio=glb.scene
 radio.scale.setScalar(.966);radio.position.set(-.54,0,-.65);radio.rotation.y=-.262
 const leds=[],cap=[]
 radio.traverse(o=>{
   if(!o.isMesh)return
   o.castShadow=o.receiveShadow=true
   if(o.name.startsWith('LED_')){
    o.geometry.computeBoundingBox()
    let center=o.geometry.boundingBox.getCenter(new T.Vector3());o.geometry.translate(0,-center.y,0);o.position.y+=center.y
    leds.push(o)
   }
   if(o.name.startsWith('DustCap')||o.name.startsWith('Mark'))cap.push(o)
 })
 root.add(radio);shadow(root,-.62,-.28,5,2.92)
 const notes=[melody(root,-3.23,2.05,.4,.57,.22,false,0xffab12),melody(root,.52,3.95,.22,.58,-.23,true,0xff7148),melody(root,3.13,3.54,-.46,.58,-.45,false,0xffb216)]
 const gems=stars(root)
 const circles=[]
 for(let j=0;j<3;j++){
  const o=mesh(radio,new T.TorusGeometry(1,.025,8,78),new T.MeshBasicMaterial({color:0xfafefb,transparent:true,depthWrite:false}),-.765,1.46,1.3)
  o.castShadow=o.receiveShadow=false;circles.push(o)
 }
 const sg=shadow(root,1.68,.98,2.48,1.86),sc=shadow(root,-2.02,1.29,2.22,1.29)
   for(const k of [-1,1])shadow(root,1.65+.305*k,.996+.08*k,.98,1.28,1)
   shadow(root,-2.03,1.55,1.53,1.16)
 return {root,show(){
   root.add(cat.root,girl.root)
   cat.root.scale.setScalar(.925);cat.root.position.set(-2.05,0,1.32);cat.root.rotation.y=.19
   girl.root.scale.setScalar(1.762);girl.root.position.set(1.69,-.015,.87);girl.root.rotation.y=-.253
 },update(t,s){
   const e=s.energy, beat=.5+.5*Math.cos(t*13)
   cat.update(t,e*(.45+.55*beat));girl.update(t,e*beat)
   sg.material.opacity=.87-.21*e*beat;sc.material.opacity=.92-.2*e*beat
   for(const [i,o] of notes.entries()){
     o.position.y=o.userData.y+Math.sin(t*1.85+i*2)*.091+beat*e*.22
     o.rotation.z=o.userData.tilt+.095*Math.sin(t*1.2+2*i)
     o.rotation.y=.36*Math.sin(t*1.68+i)
   }
   gems.forEach((o,i)=>{o.rotation.z=.4*Math.cos(t*1.46+i);o.scale.setScalar(o.userData.r*(1+.2*Math.sin(t*2.76+i*1.3)))})
   leds.forEach((o,i)=>o.scale.y=.87+(.17+e*.45)*Math.sin(t*(e?14:3)+i*2.53))
   cap.forEach(o=>o.position.z=e*(.06+.056*Math.sin(t*30)))
   circles.forEach((o,i)=>{const p=(s.age*.94+i/3)%1;o.visible=e>0;o.scale.setScalar(.52+p*.78);o.position.z=1.08+p*1.4;o.material.opacity=e*(1-p)*.88})
 }}
}
export async function createStudio(canvas,handlers){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.95
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(27,1,.1,65),group=new T.Group(),rig=new T.Group()
 scene.add(group);group.add(rig)
 const env=new T.PMREMGenerator(r),room=new RoomEnvironment()
 scene.environment=env.fromScene(room,.035).texture;scene.environmentIntensity=.55;room.dispose();env.dispose()
 const sun=new T.DirectionalLight(0xfff1dc,2.24);sun.position.set(-4.3,7,4.3);scene.add(sun)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{near:.6,far:21,left:-5,right:5,bottom:-5,top:5})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.017;sun.shadow.radius=3
 const rim=new T.DirectionalLight(0xe9ffff,2.47);rim.position.set(2,5,-4);scene.add(rim)
 scene.add(new T.HemisphereLight(0xfffbfa,0xffe2cd,.9))
 const shadow=contact(),girl=makeGuide('girl'),cat=makeGuide('cat')
 const glb=await new GLTFLoader().parseAsync(radioBytes.buffer.slice(radioBytes.byteOffset,radioBytes.byteOffset+radioBytes.byteLength),'')
 const home=coverScene(girl,cat,glb,shadow),cache=new Map([['cover',home]])
 const plinth=stand();group.add(plinth)
 let stage=null,id='',mx=0,my=0,rot=0,tilt=0,zoom=1,dx=0,dy=0,other=false,start=0,dirty=true,sw=0,sh=0,last=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let pointer=null
 const size=()=>{sw=canvas.clientWidth;sh=canvas.clientHeight;if(sw&&sh){r.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1800000/(sw*sh))));r.setSize(sw,sh,false);cam.aspect=sw/sh;dirty=true}}
 new ResizeObserver(size).observe(canvas)
 function point(e){
   if(!pointer)return
   const x=e.clientX-pointer.x,y=e.clientY-pointer.y
   if(Math.hypot(x,y)>4)pointer.move=true
   if(pointer.move){
    if(id==='pluck'&&!pointer.axis)pointer.axis=Math.abs(y)>Math.abs(x)?'pluck':'turn'
    if(pointer.axis==='pluck'){
      handlers.bend(clamp(-y/(sh*.15),-1,1))
      return
    }
    mx=pointer.rot+x*.008
    my=clamp(pointer.tilt+y*.005,-.13,.76);dirty=true
   }
 }
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,rot:mx,tilt:my,move:false}})
 canvas.addEventListener('pointermove',point)
 canvas.addEventListener('pointerup',e=>{if(pointer?.axis==='pluck')handlers.release();else if(pointer&&!pointer.move)handlers.action();pointer=null})
 canvas.addEventListener('pointercancel',()=>{if(pointer?.axis==='pluck')handlers.release(true);pointer=null})
 canvas.addEventListener('wheel',e=>{if(!other)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.001,.77,1.65);dirty=true},{passive:false})
 function center(){pointer=null;mx=my=0;zoom=1;dx=dy=0;dirty=true}
 const make=(key)=>{
   if(['pluck','drum','fork','bell'].includes(key))return makeVibration(key)
   if(key==='race')return makeRace()
   if(['summary','quiz'].includes(key)){
     const root=new T.Group();const stars1=stars(root)
     return {root,show(){
      root.add(girl.root,cat.root)
      girl.root.scale.setScalar(1.98);girl.root.position.set(.97,0,.12);girl.root.rotation.y=-.27
      cat.root.scale.setScalar(1.23);cat.root.position.set(-1.37,0,.48);cat.root.rotation.y=.19
      if(root.children.length===8){shadow(root,.97,.12,3.4,1.8);shadow(root,-1.37,.48,2.86,1.75)}
     },update(t,s){girl.update(t,s.energy);cat.update(t,s.energy);stars1.forEach((o,i)=>o.rotation.z=.4*Math.sin(t*2+i))}}
   }
   return makePropagation(key)
 }
 function show(key){
   id=key;other=key!=='cover';center();rot=0;tilt=0;start=performance.now()
   rig.clear()
   if(!cache.has(key)){
    const obj=make(key)
    if(!['quiz','summary'].includes(key))shadow(obj.root,0,0,5.8,2.68,.6)
    cache.set(key,obj)
   }
   stage=cache.get(key);stage.show?.();rig.add(stage.root)
   plinth.scale.setScalar(!other?1.04:['quiz','summary'].includes(key)?.92:1)
   plinth.scale.y=other?.86:.83
   size()
 }
 function draw(now){
   requestAnimationFrame(draw)
   if(!stage||sw<1||sh<1||document.hidden)return
   const s=handlers.tick(now)
   const hero=!other
   const dt=now-last
   if(!dirty&&dt<(s.energy||pointer||Math.abs(mx-rot)>.01||now-start<700?15:reduced?200:32))return
   last=now;dirty=false
   let t=reduced&&!s.energy?1:now/1000
   const ease=1-Math.exp(-Math.min(.12,dt/1e3)*15)
   rot+=(mx-rot)*ease;tilt+=(my-tilt)*ease
   const idle=reduced?0:Math.sin(.55*t)*.035
   const entering=reduced?0:Math.exp(-Math.max(0,(now-start)*.008))
   group.rotation.y=rot+idle+({drum:-.16,pluck:-.14,fork:-.1,medium:-.14,flame:-.18,race:-.11,bell:-.145,speed:-.12}[id]||0)-.28*entering
   group.position.y=hero?(reduced?0:.035*Math.sin(t*1.6)):0
   const factor=hero?1.028:1
   group.scale.setScalar(factor*(1-entering*.2))
   const width=hero?8.48:7.67,height=hero?6.81:['quiz','summary'].includes(id)?6.32:['speed','wall','drum','medium'].includes(id)?6.75:6.29
   const elevation=clamp((hero?.125:id==='race'?.208:['speed','wall','drum','medium'].includes(id)?.34:.26)+tilt,.062,1.03)
   const target=hero?1.61:['summary','quiz'].includes(id)?1.53:id==='race'?1.37:id==='pluck'?1.03:id==='flame'||id==='medium'&&s.mode!==4?1.04:1.32
   const dist=Math.max(height,width/cam.aspect)*.5/Math.tan(cam.fov*Math.PI/360)/zoom
   cam.position.set(0,target+dist*Math.sin(elevation),dist*Math.cos(elevation));cam.lookAt(0,target,0);cam.updateProjectionMatrix()
   stage.update(t,s);r.render(scene,cam)
   canvas.classList.add('loaded')
 }
 requestAnimationFrame(draw)
 return {show,center,zoom(f){zoom=clamp(zoom*f,.77,1.65);dirty=true},rotate(a){mx+=a;dirty=true},redraw(){dirty=true}}
}
