/* Built for Three r128. A single canvas is shared across all nine chapters. */
window.createStudio=function(host,clockValue){
'use strict';
const T=window.THREE,canvas=host.querySelector('canvas'),still=host.querySelector('img'),pi=Math.PI,rm=matchMedia('(prefers-reduced-motion:reduce)');
let renderer,camera,scene,rig,focus,entry,light,amb,fill,model,kind='',screen=-1,option=0,step=0,showAnswer=false;
let yaw=0,tilt=0,toY=0,toX=0,startY=0,startX=0,last=0,dirty=true,live=false,ringAt=-1,from=0,drag=null,entryTime=0;
let width=0,height=0,frame=0,slow=false,renderCost=0,runTo=0;
const roomState=()=>screen===3?option+1:screen===2?5+option:8+option;
const shapes={},q=t=>Math.max(0,Math.min(1,t)),now=()=>performance.now()/1000;
const invalidate=()=>{dirty=true;runTo=now()+1.3;if(!frame&&live)frame=requestAnimationFrame(draw)};
function fallbackName(){return kind==='cycle'?'cycle'+option:kind==='room'?'room'+(roomState()):kind==='math'?'math'+(showAnswer?5:step):kind==='volumes'?'volumes'+option:'watch'}
function fallback(){
 live=false;host.classList.add('flat');canvas.hidden=true;still.hidden=false;host.tabIndex=-1;
 if(kind&&kind!=='none'){still.src='assets/'+fallbackName()+'.webp';still.alt={cycle:'历惑、历思、历悟、历创',room:'微缩教室',watch:'书页上的机械秒表',math:'25 × 104 的拆分',volumes:'定、备、展、问、接'}[kind]}
}
function init(){
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.setClearColor(0,0);renderer.outputEncoding=T.sRGBEncoding;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;
 scene=new T.Scene();camera=new T.OrthographicCamera(-2,2,2,-2,.1,60);camera.position.z=10;
 light=new T.DirectionalLight(0xfff2dd,1.03);light.position.set(-3,7,4);
 light.castShadow=true;Object.assign(light.shadow.camera,{left:-3.7,right:3.7,bottom:-3.7,top:3.7,near:.1,far:22});
 light.shadow.mapSize.set(1536,1536);light.shadow.bias=-.00022;light.shadow.normalBias=.006;
 amb=new T.HemisphereLight(0xfffaff,0xffe5ce,.79);fill=new T.DirectionalLight(0xc9defe,.34);fill.position.set(3,5,2);
 scene.add(amb,light,fill);entry=new T.Group();scene.add(entry);rig=new T.Group();entry.add(rig);live=true;
}
function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function tone(c){return new T.Color(c).convertSRGBToLinear()}
function material(c,shine=15,spec=0x222222){return new T.MeshPhongMaterial({color:tone(c),specular:tone(spec),shininess:shine,side:T.DoubleSide})}
function box(parent,w,h,d,m,x,y,z){return mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z)}
function maps(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t
}
function shadow(base,x,y,z,w,d,opacity=.28,ink='#162f46'){
 const tex=maps(192,192,(c)=>{const g=c.createRadialGradient(96,96,0,96,96,95);g.addColorStop(0,ink);g.addColorStop(.52,ink+'9e');g.addColorStop(1,ink+'00');c.fillStyle=g;c.fillRect(0,0,192,192)});
 const obj=mesh(base,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),x,y,z);
 obj.rotation.x=-pi/2;obj.castShadow=obj.receiveShadow=false;return obj
}
function book(){
 const root=group(),pages=group(root,0,-1.08,0),paper=material(0xfffaee),linen=material(0x162f4b,32),lip=material(0xb6864b,48,0x7e6142);
 let seed=29;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const ls=1.76,depth=2.23;
 function paperPrint(side){return maps(768,1024,(c,w,h)=>{
    c.fillStyle='#e8ddc6';c.fillRect(0,0,w,h);
    for(let i=0;i<21000;i++){c.fillStyle='rgba(84,56,14,'+(random()*.09)+')';c.fillRect(random()*w,random()*h,random()*3,1)}
    c.strokeStyle='#b3a58c';c.lineWidth=1.5;c.strokeRect(84,90,600,858);
    c.fillStyle='#5f6468';c.font='600 19px WSerif,serif';c.fillText(side===1?'课前三分钟':'学力课堂',110,78);
    c.fillStyle='#38475a';c.font='bold 34px WSerif,serif';c.fillText(side>0?'学生的经历':'三把尺子',115,166);
    for(let j=0;j<28;j++){
      let x=113,y=219+25*j,lim=j%6===5?442:654;
      while(x<lim){
        const len=4+random()*11;c.fillStyle='rgba(40,55,80,'+(.29+random()*.23)+')';c.fillRect(x,y,len,4+random()*4);x+=len+3;
      }
    }
    const gr=c.createLinearGradient(side>0?0:w,0,side>0?w:0,0);gr.addColorStop(0,'#523822a8');gr.addColorStop(.045,'#674c2c47');gr.addColorStop(.19,'#63493100');gr.addColorStop(.8,'#86593800');gr.addColorStop(1,'#8c79621f');c.fillStyle=gr;c.fillRect(0,0,w,h);
  })}
 function surface(u,v,side,level,extra=0){
    const x=side*(u*(ls+extra)+.006), z=(v-.5)*(depth+extra),y=.197*Math.sin(pi*Math.pow(u,.68))+.035*u-.194*(1-level)*(.34+.66*u)+.017*Math.cos(v*pi*2)*u;
    return [x,y,z]
 }
 function sheet(parent,fn,m,cols=42,rows=6){
    let vs=[],uv=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,k=i+j*(cols+1);vs.push(...fn(u,v));uv.push(u,1-v);
      if(i<cols&&j<rows)indices.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return mesh(parent,g,m)
 }
 const edge=material(0xf4e4cc);
 edge.map=maps(16,256,(c)=>{for(let i=0;i<256;i++){c.fillStyle='hsl(38,48%,'+(i%8===1?66:80+random()*20)+'%)';c.fillRect(0,i,16,1)}});
 for(const s of [-1,1]){
   for(const k of [-.4,-.17]){
     const under=sheet(pages,(u,v)=>surface(u,v,s,k,.051),linen);under.castShadow=false;
   }
   for(const v of [0,1]){
     const end=sheet(pages,(u,t)=>surface(u,v,s,t),edge,42,2);
     sheet(pages,(u,t)=>surface(u,v,s,-.4+t*.23,.051),linen,42,1)
   }
   sheet(pages,(v,t)=>surface(1,v,s,t),edge,9,1);
   sheet(pages,(v,t)=>surface(1,v,s,-.4+t*.23,.051),linen,12,1);
   for(let layer=0;layer<4;layer++){
     let layerM=layer===3?material(0xffffff):paper;
     if(layer===3)layerM.map=paperPrint(s);
     sheet(pages,(u,v)=>{const p=surface((s>0?u:1-u),v,s,1+(layer+1)*.044,-.006*layer);p[1]+=.018*layer*Math.sin(pi*u);return p},layerM)
   }
 }
 const ribbon=material(0x963e22,34);
 sheet(pages,(u,v)=>[-.52+u*.137-.09*v,.15-.04*Math.sin(v*pi)-.36*v,1.12+v*.36+.05*Math.abs(u-.5)*2],ribbon,12,10);
 const spine=mesh(pages,new T.CylinderGeometry(.094,.094,depth+.05,24),linen,0,-.069,0);spine.rotation.x=pi/2;
 const pen=group(pages,1.22,.248,.28);pen.rotation.set(1.55,.09,-.26,'ZXY');pen.rotation.z=-.16;
 const enamel=material(0x142637,66,0x9fabb7),bright=material(0xc5934e,65,0xf2e4c9);
 for(const [y,b,a,h,m] of [[-.04,.037,.064,1.08,enamel],[.48,.066,.066,.036,bright],[.52,.066,.064,.016,lip],[.56,.066,.068,.03,bright],[.67,.068,.054,.2,enamel],[.787,.054,.028,.037,bright],[-.584,.039,.04,.036,bright],[-.629,.025,.037,.066,enamel],[-.755,.001,.026,.19,bright]]){
   mesh(pen,new T.CylinderGeometry(a,b,h,24),m,0,y,0)
 }
 box(pen,.016,.39,.022,bright,.065,.555,0);
 shadow(pages,.01,.054,-.04,1.66,1.16,.54);
 shadow(pages,.14,-.292,.04,4.45,3.7,.55);
 pages.rotation.y=-.17;
 const watch=makeClock(T);root.add(watch.group);watch.group.position.set(-.15,.012,-.065);watch.group.rotation.set(-.132,-.19,-.15,'YXZ');
 return {group:root,watch,tick(t,ring){
   const {ms}=clockValue(),s=ms/1000;
   watch.setTime(Math.floor(s/60),s%60);watch.tick(t,ring)
 }};
}
function books(){
 const root=group(),shelves=[],titles=['定任务','备经历','展过程','问思维','接正课'],colors=[0x21394f,0x355467,0x506a78,0x80553c,0x1e4057];
 const gold=material(0xe5bc7b,38,0xffe6ba),paper=material(0xb2a790),gap=.735;
 const spread=group(root,0,-.17,0);
 for(let i=0;i<5;i++){
   let g=group(spread,(i-2)*gap,0,0),cloth=material(colors[i],18),h=2.6;
   g.userData.book=i;shelves.push(g);
   for(const x of [-.321,.321])box(g,.055,h,1.78,cloth,x,0,0);
   box(g,.614,h-.11,1.64,paper,0,0,0);
   const geo=new T.CylinderGeometry(.346,.346,h,48,1,false,-pi/2,pi);
   let spine=mesh(g,geo,cloth,0,0,.82);spine.scale.z=.42;
   cloth.map=maps(128,128,(c,w,h)=>{
     c.fillStyle='#ece8df';c.fillRect(0,0,w,h);
     for(let v=0;v<h;v+=2){c.fillStyle=v%6?'#100f1220':'#ffffff2e';c.fillRect(0,v,w,1);c.fillRect(v,0,1,h)}
   });
   const label=maps(420,1680,(c,w,h)=>{
     c.textAlign='center';c.fillStyle='#e4c38d';c.font='65px Georgia';c.fillText('0'+(i+1),210,235);
     c.fillRect(115,306,190,3);
     c.font='700 136px WSerif,serif';[...titles[i]].forEach((ch,k)=>c.fillText(ch,210,575+215*k));
     c.font='48px WSerif,serif';c.fillText('学力课堂',210,1390)
   });
   const ink=new T.MeshBasicMaterial({map:label,transparent:true,depthWrite:false});
   const face=mesh(g,new T.CylinderGeometry(.348,.348,h,48,1,true,-1.2,2.4),ink,0,0,.821);face.scale.z=.42;face.castShadow=false;
   for(const y of [-1.16,-1.11,1.11,1.16]){
      const line=mesh(g,new T.CylinderGeometry(.348,.348,.014,40,1,true,-pi/2,pi),gold,0,y,.82);line.scale.z=.42
   }
 }
 shadow(spread,0,-1.324,.23,5.6,3.9,.42);
 let current=0;
 return {group:root,setStep(n){current=n},tick(t){shelves.forEach((g,i)=>{g.position.y+=((i===current?.48:0)-g.position.y)*(rm.matches?1:.17);g.position.z+=((i===current?.42:0)-g.position.z)*(rm.matches?1:.18)})}};
}
function setup(){
 if(!live)return;
 let obj=shapes[kind];
 if(!obj){
   obj=shapes[kind]=({cycle:()=>makeCycle(T),watch:book,room:()=>makeRoom(T),math:()=>makeMath(T),volumes:books})[kind]();
   obj.pivot=group(rig);obj.pivot.add(obj.group);
   if(kind==='room')obj.group.position.y=-1.18;
   if(kind==='watch')obj.group.position.y=.024;
   if(kind==='room')shadow(obj.pivot,.05,-1.27,0,6.8,5,.45)
 }
 for(let t of Object.values(shapes))t.pivot.visible=t===obj;
 model=obj;
 light.intensity=kind==='math'?1.1:kind==='watch'?.61:.92;amb.intensity=kind==='math'?1.05:kind==='watch'?.52:.66;fill.intensity=kind==='watch'?.16:.25;
 if(kind==='room')obj.setMode(roomState());
 if(kind==='math')obj.setStep(showAnswer?5:step);
 if(kind==='volumes'||kind==='cycle')obj.setStep(option);
}
function size(){
 if(!live||kind==='none')return;
 const a=host.clientWidth,b=host.clientHeight;
 if(!a||!b)return;
 if(a!==width||b!==height){
   width=a;height=b;
   renderer.setPixelRatio(Math.min(2.25,Math.max(1,devicePixelRatio*1.23),1650/Math.max(width,height)));
   renderer.setSize(a,b,false)
 }
 const dim={cycle:[4.46,4.46],watch:[4.25,3.90],room:[5.75,4.85],math:[5.12,3.55],volumes:[5.26,4.26]}[kind],
 h=Math.max(dim[0]*b/a,dim[1]),w=h*a/b;
 Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
 camera.updateProjectionMatrix();invalidate()
}
function change(p,opt,calc,answer){
 const k=['watch','cycle','room','room','math','volumes','none','room','watch'][p],
 fresh=screen!==p,old=kind;
 screen=p;kind=k;option=opt;step=calc;showAnswer=answer;
 if(k==='none'){if(live)cancelAnimationFrame(frame);frame=0;return}
 if(!live){fallback();return}
 try{setup()}catch(err){console.error(err);fallback();return}
 const [x,y]=[[.37,-.2],[.15,-.18],[[.28,-.33],[.44,-.48],[.25,-.15]][opt]||[.31,-.33],[.33,-.34],[.155,-.095],[.24,-.33],[0,0],[[.18,-.14],[.24,-.24],[.32,-.35]][opt]||[.2,-.21],[.31,.26]][p];
 startX=x;startY=y;
 if(fresh||p===2||p===3||p===7){toX=x;toY=y+(p===3?(.02-opt*.038):0)}
 if(fresh){
  if(old!==k){yaw=toY+(rm.matches?0:.36);tilt=toX+(rm.matches?0:.055)}
  entryTime=now();from=old===k?0:1
 }
 size();invalidate()
}
function draw(at){
 frame=0;if(!live||kind==='none'||document.hidden||!model)return;
 const t=at/1000,animate=!rm.matches,elapsed=t-entryTime,sp=q(elapsed/1.02),remain=Math.pow(1-sp,3)*from;
 const near=Math.abs(yaw-toY)+Math.abs(tilt-toX)>.0002;
 const fps=slow?24:40;
 const hot=drag||near||t<runTo||t-ringAt<.6;
 if(!dirty&&t-last<(hot?1/fps:kind==='watch'?.065:1/6)){frame=requestAnimationFrame(draw);return}
 const a=animate?1-Math.exp(-Math.max(.013,Math.min(.1,t-last))*(drag?26:7)):1;last=t;
 yaw+=(toY-yaw)*a;tilt+=(toX-tilt)*a;
 rig.rotation.set(tilt,yaw,0,'XYZ');
 const rise=animate?remain:0;
 entry.position.y=-.18*rise;entry.scale.setScalar(1-rise*.075);
 if(kind==='watch')model.tick(t,Math.sin(pi*q((t-ringAt)/.42)));else model.tick(t);
 if(dirty||near||kind==='volumes'||rise>.001)renderer.shadowMap.needsUpdate=true;
 const start=performance.now();renderer.render(scene,camera);
 renderCost=.9*renderCost+.1*(performance.now()-start);if(renderCost>28)slow=true;
 dirty=false;
 if(hot||kind==='watch'&&(animate||clockValue().active)||kind==='room'&&animate)frame=requestAnimationFrame(draw)
}
function reset(){toX=startX;toY=startY;invalidate()}
function ring(){ringAt=now();invalidate()}
function turn(){if(!live)return;toY=Math.abs(toY-startY)>.1?startY:startY+.66;invalidate()}
function move(x,y){const max=kind==="cycle"?.6:kind==='math'?.47:kind==='room'?1.25:pi;
 toY=Math.max(-max,Math.min(max,x));toX=Math.max(-.16,Math.min(kind==='math'?.52:1.05,y));invalidate()}
host.addEventListener('pointerdown',e=>{if(!live||drag||e.button!==0)return;drag=[e.clientX,e.clientY,toY,toX,e.pointerId];host.setPointerCapture(e.pointerId);host.classList.add('moving')});
host.addEventListener('pointermove',e=>{if(!drag||drag[4]!==e.pointerId)return;move(drag[2]+(e.clientX-drag[0])*5.1/width,drag[3]+(e.clientY-drag[1])*2.1/height)});
host.addEventListener('pointerup',e=>{
 if(!['volumes','cycle'].includes(kind)||!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>7)return;
 const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
 ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/r.width-1,1-2*(e.clientY-r.top)/r.height),camera);
 let node=ray.intersectObject(model.group,true)[0]?.object;
 if(kind==='cycle'){
    if(node?.userData.part!==undefined)host.dispatchEvent(new CustomEvent('cycle-select',{detail:node.userData.part}));
    return
 }
 while(node&&node.userData.book===undefined)node=node.parent;
 if(node)host.dispatchEvent(new CustomEvent('book-select',{detail:node.userData.book}))
});
host.addEventListener('lostpointercapture',e=>{if(!drag||e.pointerId!==drag[4])return;
 if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){if(Math.abs(toY-startY)>.05||Math.abs(toX-startX)>.05)reset();else ring()}
 drag=null;host.classList.remove('moving');invalidate()
});
host.addEventListener('dblclick',reset);
host.addEventListener('keydown',e=>{
 const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(k))return;
 e.preventDefault();if(k===' '||k==='Enter')reset();else move(toY+(k==='ArrowLeft'?-.16:k==='ArrowRight'?.16:0),toX+(k==='ArrowUp'?-.1:k==='ArrowDown'?.1:0))
});
host.addEventListener('blur',()=>{if(!drag)reset()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
canvas.addEventListener('webglcontextrestored',()=>{live=true;host.classList.remove('flat');canvas.hidden=false;still.hidden=true;host.tabIndex=0;frame=0;change(screen,option,step,showAnswer)});
try{if(T&&(canvas.getContext('webgl2',{alpha:true,antialias:true})||canvas.getContext('webgl',{alpha:true,antialias:true})))init();else fallback()}catch{fallback()}
if(window.ResizeObserver)new ResizeObserver(size).observe(host);addEventListener('resize',size);
document.fonts.ready.then(invalidate);
return {change,turn,ring,invalidate};
};
