/* Stage director. Elapsed simulation time controls every exchange, camera & review.
   Lesson dialogue is preserved. Runners and set geometry are generated from the new shared library. */
(function(){
'use strict';
const T=window.THREE,P=window.MeetPark,M=window.MeetTeam,F=window.MeetSets,D=window.MeetData;
const {min,max,sin,cos,abs,floor,PI}=Math,tau=PI*2,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
const teams=[
 {id:'c3',cls:'Class 3',lane:2,bib:3,kit:'mint',hex:'#068471',styles:[2,5,3,1],names:['','','',''],speed:[8.76,8.8,8.8,8.86]},
 {id:'c1',cls:'Class 1',lane:3,bib:1,kit:'red',hex:'#e12423',styles:[0,1,2,3],names:['Wang Yaming','Peter','Han Lin','Teng Fei'],speed:[9.5,9.4,9.95,9.91]},
 {id:'c5',cls:'Class 5',lane:4,bib:5,kit:'blue',hex:'#125bdb',styles:[1,3,5,0],names:['','','Li Lei','Xie Tao'],speed:[9.2,9.22,9.15,8.8]},
 {id:'c2',cls:'Class 2',lane:5,bib:2,kit:'gold',hex:'#da6707',styles:[6,0,1,2],names:['','','',''],speed:[8.69,8.76,8.58,8.72]}
];
const SIM={},dropDuration=2.4;
for(const tm of [teams[1],teams[2],teams[0],teams[3]]){
 const [u,v,w]=tm.speed,c=tm.id==='c1',loss=c?dropDuration:0;
 const h100=.78+100/u,h200=h100+100/v,h300=h200+loss+(c?.574:0)+100/w;
 if(tm.id==='c5')tm.speed[3]=100/(SIM.c1.ts.fin+.02-h300);
 const ts={h100,h200,h300,fin:h300+100/tm.speed[3],drop:c?h200:null};
 const run=t=>{
  if(t<=0)return 0;
  if(t<h100)return (t-.78*(1-Math.exp(-t/.78)))*u;
  if(t<h200)return 100+(t-h100)*v;
  if(t<h200+loss)return 200;
  if(t<h300){const r=t-h200-loss;return 200+w*(r-(c?.574*(1-Math.exp(-r/.574)):0))}
  if(t<ts.fin)return 300+(t-h300)*tm.speed[3];
  const a=clamp(t-ts.fin,0,2.2);return 400+tm.speed[3]*a*(1-a/4.4)
 };
 SIM[tm.id]={ts,run}
}
const TF=SIM.c1.ts.fin,TDROP=SIM.c1.ts.drop,sAt=(id,t)=>SIM[id].run(t);
const SCRIPT=[
 [-11.5,'Meimei','Hello, everyone! Finally, here comes the exciting 4 × 100 m relay! I’m Song Meimei.'],
 [-7.5,'Adam','This is Adam. Welcome to the 4 × 100 m relay.'],
 [-4.5,'Meimei','Look! The runners are at the starting line. The race is about to start.'],
 [.3,'Adam','They’re off! Wang Yaming for Class 1 takes the lead.'],
 [SIM.c1.ts.h100-1.25,'Meimei','He passes the baton to Peter. Peter keeps the lead.'],
 [TDROP-3.2,'Meimei','Now for the handoff to Han Lin.'],
 [TDROP+.08,'Adam','Oh, no! Peter drops the baton!'],
 [TDROP+1.35,'Adam','Han Lin picks it up! But the other runners run past him.'],
 [TDROP+4.54,'Meimei','Li Lei for Class 5 takes the lead now.'],
 [TDROP+7.25,'Meimei','Wait a minute! Han Lin is making up ground on Li Lei.'],
 [SIM.c5.ts.h300-1.12,'Adam','Here comes the final handoff. Li Lei passes the baton to Xie Tao.'],
 [SIM.c1.ts.h300-.335,'Adam','Han Lin passes the baton to Teng Fei.'],
 [TF-4.2,'Meimei','And here are Teng Fei and Xie Tao side by side!'],
 [TF-.68,'Meimei','They cross the line together!'],
 [TF+1.84,'Adam','But who won?']
];
const MOMENT={
 start:{t:-1.05,cam:'start'},lead:{t:5.4,cam:'side'},pass:{t:SIM.c1.ts.h100-.022,cam:'close'},
 handoff:{t:SIM.c1.ts.h100-.022,cam:'close'},keep:{t:SIM.c1.ts.h100+3.3,cam:'side'},
 drop:{t:TDROP+.266,cam:'drop'},pick:{t:TDROP+1.548,cam:'drop'},runpast:{t:TDROP+2.12,cam:'drop'},
 ground:{t:TDROP+9.4,cam:'duo'},final:{t:SIM.c1.ts.h300-.055,cam:'close'},
 side:{t:TF-.82,cam:'duo'},cross:{t:TF+.018,cam:'finish'},review:{t:TF+.016,cam:'judge'},
 champion:{t:TF+5,cam:'podium'}
};
const API=window.Stadium={SIM,TF,TEAMS:teams,MOMENT,SCRIPT,ready:false,onCaption:null,onRaceEnd:null};
const root=document.getElementById('gl'),splash=document.getElementById('splash');
let renderer=null,scene=null,park,cam,sets,goal,balls=[],packs=[],screens,videoView;
let played=0,paused=false;function broadcastStatus(on){paused=false;window.dispatchEvent(new CustomEvent('meet-play',{detail:on}))}
let prevTime=0,anim=-12.5,mode='idle',rate=1,until=0,review=false,speak=true,captionIndex=0,callback=null;
let view='cover',subject=-1,labels=false,stage=0,legIndex=0,cut=true,shown=true,reviewT=0,baseView='aerial',fullView=false;
let stageRect=[.5,.5],lastHud=-100,burstTime=0,hurrah=0,look=0,pitch=0,zoom=1,drag=null,requested=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const isWide=()=>innerWidth/innerHeight>=1.15;
const SFX=(()=>{
 let ctx,bus;
 function sample(len,tone,vol){
  if(!window.soundOn)return;
  try{
   if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=.48;bus.connect(ctx.destination)}
   if(ctx.state==='suspended')ctx.resume();
   const count=Math.floor(ctx.sampleRate*len),buf=ctx.createBuffer(1,count,ctx.sampleRate),x=buf.getChannelData(0),f=ctx.createBiquadFilter();
   for(let i=0;i<count;i++)x[i]=Math.random()*2-1;
   const src=ctx.createBufferSource();src.buffer=buf;f.type='bandpass';f.frequency.value=tone;
   const g=ctx.createGain(),t=ctx.currentTime;src.connect(f).connect(g).connect(bus);g.gain.setValueAtTime(.001,t);
   g.gain.exponentialRampToValueAtTime(vol,t+(len>.99?.23:.007));g.gain.exponentialRampToValueAtTime(.0001,t+len);src.start(t)
  }catch{}
 }
 return {gun(){sample(.45,680,.85)},roar(n=2){sample(n,490,.34);sample(n,1430,.19)},mute(){if(bus)bus.gain.value=window.soundOn?.48:0}}
})();
API.sfx=SFX;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function shot(p,l,focus=.5,y=.5,fov=36){return {p,l,focus,y,fov}}
function offsets(){
 const f=fullView?.5:({4:.774,5:.788,6:.75,8:.792,9:.826,10:.774,11:.819,13:.752,14:.714,15:.796,16:.743})[stage]||.5;
 const cw=min(innerWidth,innerHeight*16/9),hh=min(innerHeight,innerWidth*9/16);
 return [.5+(f-.5)*cw/innerWidth,hh/innerHeight]
}
function card(text,small,col){
 const m=P.tex(960,240,(g,w,h)=>{
  g.fillStyle='#0c265a';P.rounded(g,3,3,w-6,h-6,44);g.fill();
  g.fillStyle=col;g.fillRect(25,35,15,165);
  g.fillStyle='#fff';g.font='italic 900 78px Arial';g.fillText(text,78,113,840);g.fillStyle='#a6ddff';g.font='bold 49px Arial';g.fillText(small,78,186,815)
 });
 return m
}
function setStage(){
 const {group,box,mesh,flat,sign,put,lit,pipe}=P;
 const titleLayer=group(scene,0,0,-42),plate=F.plate;
 titleLayer.name='School Sports Day • variable LED';
 plate(titleLayer,16,7.94,.72,0,10.31,0,0x091d4b,.31);
 plate(titleLayer,15.73,7.74,.24,0,10.31,.362,0x2379ee,.29);
 for(const s of [-1,1]){
  pipe(titleLayer,[5.4*s,.015,0],[5.4*s,6.53,0],.27,0x1d4277);
  pipe(titleLayer,[6.4*s,.015,-1.3],[5.4*s,6.53,0],.117,0x1d4277);
  plate(titleLayer,.24,6.87,.08,7.509*s,10.31,.556,0x2ee8ff,.078)
 }
 const screen=P.tex(1216,584,()=>{});sign(titleLayer,0,10.31,.5,14.59,7.20,screen);
 const how=(style='title',data={})=>{
  const g=screen._g;g.save();
  const gr=g.createLinearGradient(0,0,1216,584);gr.addColorStop(0,'#0d58db');gr.addColorStop(1,'#0a2154');
  g.fillStyle=gr;g.fillRect(0,0,1216,584);
  g.fillStyle='#ffffff09';for(let i=0;i<19;i++){g.beginPath();g.moveTo(i*92,0);g.lineTo(i*92+64,0);g.lineTo(i*92-189,584);g.lineTo(i*92-267,584);g.fill()}
  const put=(s,y,size,c='#fff')=>{g.fillStyle=c;g.textAlign='center';g.font='italic 900 '+size+'px Arial';g.fillText(s,608,y,1130)};
  if(style==='race'){
   put('4 × 100 m    /    FINAL',100,77,'#ffe12c');
   teams.slice().sort((a,b)=>sAt(b.id,anim)-sAt(a.id,anim)).forEach((a,i)=>{
    const y=181+i*109;g.fillStyle='#ffffff20';g.fillRect(66,y-51,1084,88);g.fillStyle=a.hex;g.fillRect(66,y-51,34,88);
    g.fillStyle='#fff';g.font='bold 64px Arial';g.textAlign='left';g.fillText(a.cls,157,y+11);
    g.textAlign='right';g.fillText(sAt(a.id,anim)>=400?'FINISH':Math.min(400,Math.floor(sAt(a.id,anim)))+' m',1087,y+11)
   })
  }else{
   const title=style==='winner'?'CHAMPIONS':style==='review'?'VIDEO REVIEW':style==='text'?data.k:'SCHOOL SPORTS DAY';
   const body=style==='winner'?['CLASS 1','TENG FEI']:style==='review'?['PHOTO','FINISH']:style==='text'?data.lines:['MORE THAN','A GAME'];
   put(title,104,66,'#ffe234');
   body?.forEach((t,i)=>put(t,body.length===1?362:296+i*153,body.length===1?168:145));
   put('UNIT 8     /     4 × 100 m RELAY',545,48,'#8ae8ff')
  }
  g.restore();screen.needsUpdate=true;
 };
 how();screens={titleLayer,how};
 const target=new T.WebGLRenderTarget(544,306,{encoding:T.sRGBEncoding});
 const camera=new T.PerspectiveCamera(31,16/9,.09,680);
 videoView={target,camera,t:-999};
 sets=F.build(scene,teams,target.texture);
 goal=park.end;
 // A start/finish official and a two-character handoff for the cover.
 const rabbit=M.bunny(scene);rabbit.position.set(38.343,.015,35.51);
 rabbit.rotation.y=-.87;rabbit.scale.setScalar(.93);API.mascot=rabbit;
 P.shade(rabbit,.96,.57);
 for(const team of teams){
  const g=group(scene),stick=M.baton(scene,team.kit);
  const lineup=team.styles.map((style,k)=>{
   const actor=M.runner({kit:team.kit,style,bib:team.bib,name:team.names[k]||team.cls});
   g.add(actor);const tag=team.names[k]?F.withTag(actor,team.names[k],team.hex,2.071,1.27):null;
   const sh=P.shade(actor,1.08,1.15);
   return {actor,tag,sh,k,track:0,style}
  });
  packs.push({team,g,stick,lineup})
 }
 const rand=P.seeded(16);
 const confetti=new T.InstancedMesh(new T.PlaneGeometry(.042,.086),flat(0xffffff,{side:T.DoubleSide}),136);
 confetti.frustumCulled=false;scene.add(confetti);
 for(let i=0;i<136;i++){
  const c=new T.Color([0xff5351,0xffdf27,0x29ffbb,0xffffff,0x1baafb][i%5]);
  confetti.setColorAt(i,c);balls.push([rand()*7.1-3.55,rand()*3.5,rand()*2.1,rand()*8,rand()*2+1.4]);
 }
 API.confetti=confetti;confetti.visible=false;
}
function openGL(){
 if(!T||!P||!F||!M)return false;
 try{
  renderer=new T.WebGLRenderer({canvas:root,antialias:true,powerPreference:'high-performance'});
  renderer.outputEncoding=T.sRGBEncoding;
  scene=new T.Scene();cam=new T.PerspectiveCamera(36,innerWidth/innerHeight,.056,820);
  resize();park=P.park(scene);setStage();
  API._d={scene,camera:cam,sets,park,packs,renderer};
  root.addEventListener('webglcontextlost',e=>{e.preventDefault();API.ready=false;fallback()});
  root.addEventListener('webglcontextrestored',()=>{API.ready=true;root.style.visibility='';const still=document.getElementById('still');if(still)still.hidden=true;invalidate()});
  return true
 }catch(e){console.warn('Using pre-rendered studio view',e);return false}
}
function resize(){
 if(!renderer)return;
 const dpr=min(1.76,devicePixelRatio||1,2150/innerWidth,1420/innerHeight);
 renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight);
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();cut=true;invalidate()
}
function fallback(){
 root.style.visibility='hidden';if(!root.parentNode.style.backgroundImage)root.parentNode.style.backgroundImage='url('+(D.bgcover||D.arena)+')';
 root.parentNode.style.backgroundSize='cover';root.parentNode.style.backgroundPosition='center';
 const box=document.getElementById('still');
 if(box&&API.fallbacks){
  const name=API.momentKey||view;
  const source=API.fallbacks[name]||API.fallbacks[view]||API.fallbacks.aerial;
  if(source){
   box.style.setProperty('--pos',offsets()[0]*100+'%');
   box.hidden=false;if(box.dataset.key!==name){box.dataset.key=name;box.src=source}}
 }
}

// Runners travel in metres. Offsets follow the lane normal and do not change the stagger.
function at(obj,lane,s,off=0){
 const p=P.lanePos(lane,s,off);obj.position.set(p.x,.012,p.z);obj.rotation.y=Math.atan2(p.tx,p.tz);return p
}
function handPoint(actor,i){
 const pt=V();actor.userData.arms[i].handPt.getWorldPosition(pt);return pt
}
function freeBaton(stick,p,a=0){
 if(stick.parent!==scene)scene.add(stick);
 stick.position.copy(p);stick.rotation.set(PI/2,a,0,'YXZ');stick.visible=true;
}
function castRace(t,worldT,style){
 const near=['close','drop'].includes(style);
 const singles=['side','close','drop','start','duo','leg','finish','photo','all','follow'];
 const forced=style==='leg';
 const focus=style==='duo'||style==='finish'||style==='photo';
 const featured=style==='cover';
 const cheering=style==='podium';
 const offcam=['booth','judge','mixed','screen','podium','field','stand','aerial'].includes(style);
 for(const {team,lineup,stick,g} of packs){
  const L=team.lane,key=team.id,one=key==='c1',five=key==='c5',dist=sAt(key,t),data=SIM[key].ts;
  const topPair=one||five;
  const activeLeg=Math.min(3,Math.floor(clamp(dist,0,400)/100));
  const stalled=one&&t>=TDROP&&t<TDROP+dropDuration;
  const td=t-TDROP;
  g.visible=featured?topPair:!offcam&&(topPair||(!singles.includes(style)||style==='all'||style==='follow'));
  // In close shots leave only the athletes described in this line of the commentary.
  if(near||style==='side'||style==='start')g.visible=one;
  stick.visible=g.visible;
  if(!g.visible)continue;
  for(const rec of lineup){
   const {actor:o,tag,k,sh}=rec,st=k*100,delta=dist-st,end=delta-100,hasMore=k<3;
   let pose='stand',s=st,phase=0,side=0,options={};
   o.visible=false;
   if(featured){
    if(k!==(one?0:3))continue;
    o.visible=true;s=one?365.74:365.036;
    at(o,L,s,one?-.048:.06);
    const f=one?1:-1;
    const wave=reduced.matches?0:sin(worldT*1.428)*.045;
    M.pose(o,'poster',f*PI/2+wave,worldT,{look:-.196});
    o.userData.torso.rotation.z+=wave*.55;o.userData.neck.rotation.y-=wave;
    o.userData.hips.position.y=.788+.338*abs(wave);o.rotation.y-=.16;
    if(tag)tag.visible=false;sh.material.opacity=.8;M.hold(o,stick,one?0:1,'poster');
    continue;
   }
   if(forced){
    if(k!==legIndex)continue;
    o.visible=true;s=st;at(o,3.5,s,one?-.84:.84);
    M.pose(o,'wave',0,worldT+.17*k);
    if(tag)tag.visible=true;
    M.hold(o,stick,0);continue
   }
   if((delta<-16&&k!==0)||(end>20&&hasMore))continue;
   if(one&&k===1&&td>=2.4){s=199.54;side=-.139;pose=td>3.25?'stand':'shock';}
   else if(stalled&&k===1){
    s=199.605-.064*ease(td);side=-.105;pose='shock';
   }else if(stalled&&k===2){
    s=200.62+.107*ease(td*2);side=.084;pose=td<.56?'stumble':td<1.888?'pick':'ready';options.look=-.44;
   }else if(k===0&&t<0){
    pose=t<-2.4?'ready':'set';s=0;
   }else if(delta<0){
    // The outgoing runner begins inside the 20 m exchange zone.
    const a=clamp((delta+12)/12);
    s=st-4.986+5.597*a*a;side=.134;
    if(delta< -11.5){pose='ready';options.look=-.573}
    else{pose=delta< -5?'jog':'run';phase=(s-st)*1.973-.95;
     options={reach:ease((delta+3.81)/3.47),back:true,arm:1}}
   }else if(end>=0&&hasMore){
    s=st+100-.57+min(end,16)*(.95-.021*min(end,16));side=-.128-.19*ease(end/7);
    pose=end<4?'run':end<13?'jog':'stand';phase=1.918*(s-st)+.22;
    options={reach:1-ease(end/2.02),back:false,arm:0};
   }else{
    const enter=k?1-ease(delta/6):0,out=hasMore?ease((delta-96.4)/3.32):0;
    s=dist+.61*enter-.57*out;
    side=.134*enter-.128*out;
    pose=dist>411?'stand':'run';if(dist>=400&&t-data.fin>1.6)pose=one&&t-data.fin>3.62?'cheer':'stand';
    phase=(s-st)*1.958+1.18*k;options={reach:Math.max(enter,out),arm:enter>out?1:0,back:enter>out};
    if(t<.075&&k===0)pose='ready';
   }
   o.visible=true;rec.track=s;rec.pose=pose;
   at(o,L,s,side);M.pose(o,pose,phase,worldT,options);
   sh.material.opacity=pose==='run'?.67:.9;
   if(tag)tag.visible=!!labels&&abs(s-dist)<4.36;
  }
  if(featured||forced)continue;
  const holder=lineup[activeLeg].actor;
  stick.visible=true;
  if(stalled){
   const q=P.lanePos(L,201.554,.456);
   const base=V(q.x,.066,q.z);
   if(td<.59){
    const f=clamp(td/.548),drift=V(q.tx,0,q.tz);
    base.addScaledVector(drift,-1.51*(1-f*f));base.y=.068+(1-f*f)*.936+.029*Math.sin(PI*f);
    freeBaton(stick,base,Math.atan2(q.tx,q.tz)+1.35*f*f);stick.rotateZ(.423*sin(f*PI*2));
   }else if(td<1.875){
    const f=ease((td-1.129)/.69),hand=handPoint(lineup[2].actor,0);
    base.lerp(hand,f);base.y+=.067*Math.sin(PI*f);
    freeBaton(stick,base,Math.atan2(q.tx,q.tz)+1.35-1.16*f);
   }else M.hold(holder,stick,0);
  }else{
   const mark=Math.round(dist/100);
   if(mark>0&&mark<4&&abs(dist-100*mark)<2.2&&!(one&&mark===2&&td>=dropDuration)){
    const before=lineup[mark-1].actor,after=lineup[mark].actor;
    const a=handPoint(before,0),b=handPoint(after,1),u=ease((dist-mark*100+.88)/1.76);
    const dir=b.clone().sub(a);const axis=P.lanePos(L,mark*100);
    if(dir.lengthSq()<.002)dir.set(axis.tx,0,axis.tz);
    freeBaton(stick,a.clone().lerp(b,u));
    stick.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize())
   }else M.hold(holder,stick,(dist>=100&&dist%100<3.5&&!(one&&activeLeg===2))?1:0);
  }
 }
 goal.tape.visible=!featured&&t<TF;API.mascot.visible=!featured&&style!=='mixed'&&style!=='podium';
}
function broadcastShot(style,t,elapsed){
 const [fx,rel]=offsets(),fy=fullView?.5:stage===14?.429:stage===10?.464:.514;
 const s1=sAt('c1',t),s5=sAt('c5',t),lane=P.lanePos;
 function course(l,s,dx,h,dz,ty=1,d=0,fov=35,focus=fx,y=fy){
  const p=lane(l,s),to=V(p.x,ty,p.z);
  return shot(V(p.x+dx*p.tx-dz*p.tz,h,p.z+dx*p.tz+dz*p.tx),to.add(V(p.tx*d,0,p.tz*d)),focus,y,fov)
 }
 const activeX=stage===8||stage===9||stage===11,focusWidth=fullView?1:Math.min(1,(1-fx)*4.38);
 const distScale=max(1,1.015/focusWidth);
 if(style==='cover'){
  const a=lane(3.5,365.42);
  const p=V(a.x+3.981,1.398,a.z+3.65),target=V(a.x,.945,a.z);
  return shot(p,target,.723,.536,33.9);
 }
 if(style==='aerial'){
  const a=reduced.matches?0:sin(elapsed*.11)*.114;
  return shot(V(72+80*a,83,117-40*a),V(0,-4,0),.5,.524,48)
 }
 if(style==='leg'){
  const q=lane(3.5,100*legIndex,-.84),b=lane(3.5,100*legIndex,.84);
  const center=V((q.x+b.x)*.5,1.07,(q.z+b.z)*.5);
  const span=6.33;
  const offset=center.clone().add(V((q.tx*.916-q.tz*.4)*span,.931,(q.tz*.916+q.tx*.4)*span));
  return shot(offset,center,.264,.54,34.5)
 }
 if(style==='field')return course(3,396.82,6,2.523,6.78,1.196,.32,39);
 if(style==='stand')return course(3.6,381,-12.6,7.412,7.89,1.642,2.225,44);
 if(style==='start')return course(3,0,3.76,1.018,3.41,.85,.15,32);
 if(style==='screen')return shot(V(-2.93,9.4,-14.72),V(0,10.3,-41.95),.529,.49,36);
 if(style==='mixed'){
  const all=subject<0||subject>3;
  const scale=fullView||stage!==13?1:1.253;
  return shot(V(3+(all?.46:.215),1.465,26+(all?9.3:5.616)*scale),V(3-(all?.32:.098),fullView?1.2:1.28,26.17),fx,.514,all?34:30.8)
 }
 if(style==='podium'){
  const m=fullView?1:max(1,1.22/(4*(1-fx)+.001));
  return shot(V(.924,1.915,24+10.5*m),V(1,1.716,24),fx,.525,fullView?33:34)
 }
 if(style==='booth'||style==='judge'){
  const narrow=activeX&&!fullView;
  return shot(V(6.03,1.742,25+(narrow?8.96:!fullView&&stage===6?7.8:6.98)),V(6,1.35,25),fx,fy,33.4)
 }
 if(style==='drop'){
  const mark=t<TDROP?s1+.475:t>TDROP+dropDuration?s1+.475:200.475;
  return course(3,mark,2.372*distScale,1.675,4.73*distScale,.899,.076,32.88)
 }
 if(style==='close')return course(3,s1,1.344*distScale,1.44,5.7*distScale,1.047,.18,33.66);
 if(style==='photo')return course(3.5,min(400.29,s1+.15),.018,1.862,5.434,.938,0,31);
 if(style==='finish'||style==='duo'){
  const x=(s1+s5)*.5,delta=abs(s1-s5);
  if(delta>=3.05){
   const p=lane(3,s1),q=lane(4,s5);
   const a=V(p.x,1.0,p.z),b=V(q.x,1.12,q.z),unit=b.clone().sub(a).normalize();
   const right=V(-unit.z,0,unit.x),span=a.distanceTo(b);
   const eye=a.clone().addScaledVector(unit,-5.64*distScale).addScaledVector(right,(1.42+6.6/span)*distScale);
   eye.y=2.04;
   const aim=a.clone().sub(eye).normalize().multiplyScalar(.61).addScaledVector(b.clone().sub(eye).normalize(),.39);
   return shot(eye,eye.clone().addScaledVector(aim,6.75),fx,fy,35)
  }
  const post=t>TF-.325;
  const dist=Math.min(5.42,distScale*4.63);
  const ahead=post?.96:-.95;
  return course(3.5,x,dist*ahead,1.913+delta*.42,dist,1.055,.071,32.9+max(0,delta-.675)*6.4)
 }
 return course(3,s1,2.793,1.451,4.252*distScale,1.004,.36,33.26)
}
function direct(){
 if(view!=='race')return view;
 if(mode==='review')return 'judge';
 if(mode==='replay')return 'photo';
 if(mode==='award')return 'podium';
 if(anim< -7.21&&speak)return 'booth';
 if(anim<.239)return 'start';
 if(anim>TDROP-.96&&anim<TDROP+3.13)return 'drop';
 if(abs(anim-SIM.c1.ts.h100)<1.77||abs(anim-SIM.c1.ts.h300)<1.44)return 'close';
 if(abs(anim-TF)<.377)return 'finish';
 if(anim>TDROP+3.13)return 'duo';
 return 'side'
}
function viewpoint(style,t,dt){
 const next=broadcastShot(style,anim,t);
 const dx=next.p.clone().sub(next.l),dist=dx.length();
 if(look||pitch||zoom!==1){
  const spherical=new T.Spherical().setFromVector3(dx);
  spherical.theta+=look;spherical.phi=clamp(spherical.phi+pitch,.124,PI*.494);
  spherical.radius*=zoom;
  next.p=next.l.clone().add(V().setFromSpherical(spherical));
 }
 const s=(mode==='play'||mode==='replay'||cut||reduced.matches)?1:1-Math.pow(.001,max(.001,dt));
 if(!API._target)API._target=next.l.clone();
 cam.position.lerp(next.p,s);API._target.lerp(next.l,s);cam.lookAt(API._target);
 const fraction=clamp(innerWidth*9/(innerHeight*16),.338,1);
 cam.fov=mix(cam.fov,360/PI*Math.atan(Math.tan(next.fov*PI/360)/fraction),s);
 stageRect[0]=mix(stageRect[0],next.focus,s);stageRect[1]=mix(stageRect[1],next.y,s);
 const w=innerWidth,h=innerHeight,px=(.5-stageRect[0])*w,py=(.5-stageRect[1])*h;
 cam.setViewOffset(w,h,px,py,w,h);cam.updateProjectionMatrix();cut=false
}

let lastStyle='',lastRender=0,clockDrawn='',visibleChange=false;
function place(dt,t){
 if(!renderer||!API.ready)return;
 const style=direct(),changed=lastStyle!==style;
 if(changed){lastStyle=style;cut=true;sets.set(style)}
 screens.titleLayer.visible=style==='screen'||style==='aerial'||style==='stand';
 goal.root.visible=style!=='mixed';
 castRace(anim,t,style);
 sets.step(t,subject);
 if(API.mascot.visible)API.mascot.userData.wave(t);
 const chrono=clamp(anim,0,TF).toFixed(2).padStart(5,'0');
 if(clockDrawn!==chrono){goal.drawClock(chrono);clockDrawn=chrono}
 if(style==='judge'&&videoView.t!==anim){
  // Capture a genuine side-on photo of the line on the judges' desk.
  sets.set('');castRace(TF+.012,t,'photo');
  const preset=broadcastShot('photo',TF+.012,t),c=videoView.camera;c.position.copy(preset.p);c.lookAt(preset.l);
  renderer.setRenderTarget(videoView.target);renderer.render(scene,c);renderer.setRenderTarget(null);videoView.t=anim;sets.set('judge');
  castRace(anim,t,style)
 }
 viewpoint(style,t,dt);
 if(API.confetti.visible){
  const c=API.confetti,m=new T.Object3D(),u=clamp(t-burstTime,0,6);
  if(u>4.5)c.visible=false;
  else{
   c.position.copy(style==='podium'?V(1,0,25):V(P.A,0,P.laneR(3.5)));
   balls.forEach(([x,y,z,r,v],i)=>{
    m.position.set(x+.358*sin(u*v+r),y+3.87-u*v*.966,z);m.rotation.set(r+u*7,u*4+r,u*3+r);m.updateMatrix();c.setMatrixAt(i,m.matrix)
   });c.instanceMatrix.needsUpdate=true
  }
 }
 const height=renderer.domElement.height/(2*Math.tan(cam.fov*PI/360));
 park.update(t,cam,height,mode==='play'||performance.now()-hurrah<2100?1:.1);
 renderer.render(scene,cam)
}
function invalidate(){
 if(!requested&&shown&&!document.hidden)requested=requestAnimationFrame(loop)
}
function tell(who,line,n){if(speak&&API.onCaption)API.onCaption(who,line,n)}
function end(){
 mode='idle';if(view==='race')view=direct();
 broadcastStatus(false);const fn=callback;callback=null;if(fn)fn();API.onRaceEnd?.()
}
function advance(dt){
 played+=dt;
 if(mode==='play'){
  const old=anim;
  anim+=dt*rate;
  if(old<0&&anim>=0)SFX.gun();
  if(old<TF&&anim>=TF){API.burst();SFX.roar(2.4)}
  while(captionIndex<SCRIPT.length&&anim>=SCRIPT[captionIndex][0]){
   const k=captionIndex++;tell(SCRIPT[k][1],SCRIPT[k][2],k);
  }
  if(review&&anim>=TF+3.25){
   mode='review';reviewT=0;API.screen('review');tell('Meimei','The judges are reviewing the video to decide who the winner is.',15)
  }else if(anim>=until){anim=until;end()}
 }else if(mode==='review'){
  reviewT+=dt;
  if(reviewT>3.4){mode='replay';anim=TF-.72;tell('Meimei','Let’s wait for their final decision!',16)}
 }else if(mode==='replay'){
  anim+=dt*.112;
  if(anim>=TF+.214){anim=TF+.22;mode='award';reviewT=0;API.screen('winner');API.burst();API.cheer();
   tell('Meimei','Oh! The winner is Teng Fei!',17)
  }
 }else if(mode==='award'){
  const old=reviewT;reviewT+=dt;
  if(old<2.7&&reviewT>=2.7)tell('Adam','Congratulations to Class 1!',18);
  if(reviewT>=5.7){view='podium';end()}
 }
 if(!API.ready&&API.fallbacks){
  const snap=direct(),a=anim;
  API.momentKey=snap==='drop'?(a>TDROP+1?'pick':'drop'):snap==='duo'?(a>TF-2?'side':'ground'):snap==='close'?(a>TDROP?'final':'pass'):snap==='side'?(a>SIM.c1.ts.h100?'keep':'lead'):snap;
  fallback()
 }
}
function loop(ms){
 requested=0;if(!shown||document.hidden)return;
 const dynamic=mode!=='idle',minStep=dynamic?0:reduced.matches?150:34;
 if(ms-lastRender>=minStep||cut||visibleChange){
  visibleChange=false;const dt=prevTime?clamp((ms-prevTime)/1000,0,.494):0;
  prevTime=ms;lastRender=ms;
  if(dynamic&&!paused)advance(dt);
  place(dt,reduced.matches&&mode==='idle'?1:ms/1000)
 }
 if((API.ready&&!reduced.matches)||mode!=='idle')invalidate()
}
API.resetLook=()=>{look=pitch=0;zoom=1;cut=true;invalidate()};
API.snap=()=>{cut=true;invalidate()};
API.view=name=>{
 view=baseView=name;API.momentKey='';shown=name!=='pk';
 if(!API.ready)fallback();
 if(name!=='mixed')subject=-1;
 cut=true;prevTime=0;invalidate()
};
API.setStage=k=>{stage=k;fullView=false;document.body.classList.remove('cinema');document.body.dataset.slide=String(k+1);cut=true};
API.full=v=>{fullView=v;document.body.classList.toggle('cinema',v);API.resetLook();invalidate()};
API.screen=(style,data)=>{screens?.how(style,data);invalidate()};
API.labels=on=>{labels=on;invalidate()};
API.mixed=on=>{if(on)API.view('mixed')};
API.podium=on=>{if(on)API.view('podium')};
API.talk=k=>{subject=k;sets?.talk(k);invalidate()};
API.interview=k=>{API.view('mixed');API.talk(k);API.momentKey=k<4?'ask'+k:'mixed';if(!API.ready)fallback()};
API.lookLeg=k=>{legIndex=k;API.view('leg');API.momentKey='leg'+k;if(!API.ready)fallback()};
API.burst=()=>{if(!API.confetti||reduced.matches)return;burstTime=performance.now()/1000;API.confetti.visible=true;invalidate()};
API.cheer=()=>{hurrah=performance.now();SFX.roar(2.55);invalidate()};
API.race={
 get elapsed(){return played},get t(){return anim},get playing(){return mode!=='idle'},get mode(){return mode},
 reset(){
  mode='idle';subject=-1;anim=-12.5;captionIndex=0;review=false;callback=null;
  if(API.confetti)API.confetti.visible=false;
  API.momentKey='';API.screen('title');broadcastStatus(false);cut=true;invalidate()
 },
 play(o={}){
  callback=o.onEnd||null;rate=o.speed||1;anim=o.from??-12.5;until=o.to??TF+3.32;review=!!o.review;speak=o.captions!==false;
  captionIndex=SCRIPT.findIndex(x=>x[0]>=anim);if(captionIndex<0)captionIndex=SCRIPT.length;
  played=0;mode='play';broadcastStatus(true);API.resetLook();API.view('race');API.screen('race');cut=true;prevTime=0;invalidate();
 },
 moment(k){
  const m=MOMENT[k];if(!m)return;
  mode='idle';anim=m.t;callback=null;API.resetLook();API.view(m.cam);API.momentKey=k;
  if(!API.ready)fallback();cut=true;invalidate()
 },
 pause(){if(mode!=='idle'){view=direct();mode='idle';callback=null;broadcastStatus(false);cut=true;invalidate()}},
 togglePause(){paused=!paused;prevTime=0;invalidate();return paused},
 get remaining(){return until-anim}
};
API.reset=()=>{API.race.reset();labels=false;API.resetLook();sets?.talk(0);speak=true};
root.addEventListener('pointerdown',e=>{
 if(!API.ready||!shown||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};root.setPointerCapture?.(e.pointerId)
});
root.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 look=clamp(look-dx*.004,-1.121,1.121);pitch=clamp(pitch-dy*.003,-.631,.481);drag.x=e.clientX;drag.y=e.clientY;cut=true;invalidate()
});
root.addEventListener('pointerup',()=>drag=null);
root.addEventListener('pointercancel',()=>drag=null);
root.addEventListener('dblclick',()=>API.resetLook());
root.addEventListener('wheel',e=>{zoom=clamp(zoom*Math.exp(e.deltaY*.001),.61,1.41);cut=true;invalidate()},{passive:true});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{prevTime=0;if(!document.hidden)invalidate()});
API.ready=openGL();API.fallbacks=window.MeetFrames;if(!API.ready)fallback();API.view('cover');
})();