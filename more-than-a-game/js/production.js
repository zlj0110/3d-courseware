/* Fresh sets for the four non-racing sequences. They use the same cast as the track. */
(function(){
'use strict';
const T=window.THREE,A=window.MeetPark,M=window.MeetTeam;if(!T||!A||!M)return;
const {group,put,mesh,lit,flat,tex,words,box,pipe,sign,batch,shade,rounded}=A,pi=Math.PI,tau=pi*2;
const ink=0x0e2555,denim=0x104eb9,fresh=0x117df7,ice=0x2dcfff,white=0xffffff,yellow=0xffcc16,red=0xff322e;
const V=(...a)=>new T.Vector3(...a);
function plate(g,w,h,d,x,y,z,color,r=.09){
 const sh=new T.Shape();
 const a=w/2,b=h/2;r=Math.min(a-.0001,b-.0001,r);
 sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,-b+r);sh.lineTo(a,b-r);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,b-r);sh.lineTo(-a,-b+r);sh.quadraticCurveTo(-a,-b,-a+r,-b);
 return mesh(g,new T.ExtrudeGeometry(sh,{steps:1,depth:d,curveSegments:4,bevelEnabled:true,bevelSize:Math.min(.015,r/2),bevelThickness:.013,bevelSegments:2}),color.isMaterial?color:lit(color),x,y,z-d*.5)
}
function nameTag(text,col,wd=1.52){
 const w=text.length>9?wd*1.07:wd*.86;
 const map=tex(512,128,(g,W,H)=>{
  rounded(g,2,2,W-4,H-6,32);g.fillStyle='#fff';g.fill();rounded(g,9,9,W-18,H-21,25);g.fillStyle=col;g.fill();
  g.fillStyle='white';g.font='bold 77px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,66,W*.9)
 });
 const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
 sprite.renderOrder=42;sprite.scale.set(w,wd*.24,1);return sprite
}
function withTag(model,label,color,y=1.98,width=1.24){
 return put(model,nameTag(label,color,width),0,y,0)
}
function deskMic(g,x,y,z,h=.34){
 pipe(g,[x,y,z],[x,y+.027,z],.091,ink);
 pipe(g,[x,y,z],[x,y+h,z-.12],.015,ink);
 const o=mesh(g,new T.SphereGeometry(.065,14,9),lit(0x191a30),x,y+h,z-.123);
 o.scale.z=1.39;pipe(g,[x,y+h,z-.05],[x,y+h,z-.062],.044,red);
}
function label(g,name,w,h,x,y,z,fg,bg,size=82){
 const ma=words(name,fg||'#fff',bg||'',size,'italic 900','Arial',Math.floor(128*w/h));
 const ob=sign(g,x,y,z,w,h,ma);ob.material.depthWrite=false;
 return ob;
}
function pedestal(g,x,y,z,r,h,col){
 const o=mesh(g,new T.CylinderGeometry(r,r,h,52),lit(col),x,y+h*.5,z);return o
}
function badge(g,txt,bg,x,y,z,w=1.3,h=.262){
 plate(g,w,h,.066,x,y,z,bg,.066);label(g,txt,w*.981,h*.97,x,y,z+.053)
}
function desk(g,style=1){
 const blue=style===1?denim:ink;
 plate(g,3.09,.756,1.02,0,.464,.24,blue,.17);
 plate(g,2.92,.599,.044,0,.474,.75,ink,.127);
 plate(g,3.24,.09,1.12,0,.865,.231,white,.038);
 plate(g,3.15,.072,1.086,0,.789,.256,ice,.023);
 for(let i=0;i<4;i++)for(const k of [-1,1]){
  const bar=plate(g,.047,.298,.02,k*(1.037+i*.086),.464,.782,i===3?yellow:fresh,.008);bar.rotation.z=-.312
 }
 label(g,style===1?'SPORTS  LIVE':'VIDEO  REVIEW',1.9,.35,0,.47,.811,'#ffffff','',84)
}
function boothKit(g,judge,show){
 const names=judge?['JUDGE 1','JUDGE 2']:['Meimei','Adam'],styles=judge?[2,6]:[4,1];
 const people=[],base=group(g);
 plate(base,5.92,.193,3.68,0,-.1,-.11,ink,.06);
 plate(base,5.81,.053,3.62,0,-.018,-.11,white,.025);
 for(let k of [-1,1]){
  plate(base,.102,3.14,.173,k*2.437,1.47,-1.54,ink);
  plate(base,.049,3.05,.106,k*2.36,1.47,-1.497,ice);
  plate(base,.105,2.974,.123,k*2.4,1.431,.92,ink);
  const glass=flat(0x77ccfa,{transparent:true,opacity:.156,depthWrite:false});
  plate(base,.038,2.656,2.4,k*2.4,1.423,-.29,glass,.017)
 }
 plate(base,4.98,.173,2.87,0,2.945,-.272,ink,.052);
 plate(base,4.98,.093,2.87,0,2.84,-.269,ice,.037);
 plate(base,4.84,.82,.138,0,.44,-1.48,denim);
 for(let i=-1;i<=1;i++){
  plate(base,1.48,.049,.169,i*1.575,2.799,.615,flat(0xd7fcff),.016)
 }
 badge(base,judge?'PHOTO FINISH':'LIVE  BROADCAST',judge?denim:red,0,2.471,-.974,2.86,.458);
 desk(base,judge?2:1);
 for(let i=0;i<2;i++){
  const s=i*2-1,x=s*.693;
  const a=M.runner({kit:judge?'official':i?'blue':'red',style:styles[i],bib:null,comms:true,name:names[i]});
  put(base,a,x,.049,-.247);a.rotation.y=-s*.125;
  a.userData.subject=names[i];people.push(a);
  shade(base,.87,.91).position.set(x,.036,-.247);
  badge(base,names[i],judge?ink:i?denim:red,x,1.011,.561,1.037,.228);
  if(!judge)deskMic(base,x-s*.272,.932,.131,.34);
  const board=group(base,x+s*.185,1.089,.095);
  plate(board,.592,.324,.057,0,0,0,ink,.042);
  if(!judge)label(board,'ON AIR',.405,.113,0,0,.05,'#5ae2ff','',95);
  else{
   const scr=sign(board,0,0,.056,.552,.303,show);
   scr.material.transparent=false;scr.material.depthWrite=true
  }
  board.rotation.x=-.212;
 }
 return {people,base}
}
function build(scene,teams,screenTex){
 const deskRoot=group(scene,6,.07,25),judgeRoot=group(scene,6,.07,25);
 const hosts=boothKit(deskRoot,false).people,refs=boothKit(judgeRoot,true,screenTex).people;
 const allViews={booth:deskRoot,judge:judgeRoot,mixed:group(scene,3,.069,26),podium:group(scene,1,0,24)};
 const {mixed,podium}=allViews;
 const kit=group(mixed),pm=tex(1440,784,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1147bf');gr.addColorStop(.45,'#083e9c');gr.addColorStop(1,'#1287ea');g.fillStyle=gr;g.fillRect(0,0,w,h);
  for(let i=-3;i<10;i++){g.fillStyle='#bcdfff10';g.beginPath();g.moveTo(i*199,0);g.lineTo(i*199+95,0);g.lineTo(i*199-212,h);g.lineTo(i*199-310,h);g.fill()}
  g.font='italic 900 78px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('MIXED  ZONE',720,116);
  g.fillStyle='#ffdc23';g.fillRect(78,81,291,12);g.fillRect(1072,81,291,12);
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
   g.fillStyle=(y+x)%2?'#c6e8ff66':'#fff4';rounded(g,29+x*279,167+y*119,263,101,19);g.fill();
   g.fillStyle='#fff';g.font='italic 900 38px Arial';g.fillText((x+y)%2?'SPORTS DAY':'TEAMWORK',162+x*279,232+y*119,227)
  }
 });
 plate(kit,5.73,3.02,.146,0,1.5,-.86,denim,.114);
 sign(kit,0,1.5,-.766,5.51,2.991,pm);
 plate(kit,5.85,.142,3,0,-.081,.285,ink,.052);
 plate(kit,5.81,.032,2.95,0,.0,.28,flat(0x84c7fc),.018);
 for(const s of [-1,1]){
  pipe(kit,[s*2.829,0,-.67],[s*2.829,2.995,-.67],.072,white);
  pipe(kit,[s*2.812,0,-.612],[s*2.812,2.995,-.612],.031,ice);
 }
 const reporter=M.runner({kit:'purple',style:4,bib:null});
 put(kit,reporter,-.874,.02,.438);reporter.rotation.y=1.04;
 shade(kit,1.12,.74).position.set(-.88,.027,.47);
 const microphone=group(reporter.userData.arms[0].handPt);microphone.rotation.x=1.7;
 pipe(microphone,[0,-.107,0],[0,.149,0],.025,ink);
 mesh(microphone,new T.SphereGeometry(.081,18,12),lit(0x1a2340),0,.195,0);
 plate(microphone,.116,.103,.129,0,.108,0,red,.012);
 const interviewees=[],winners=[],medals=[];
 const trophy=M.trophy(podium);
 const c1=teams.find(x=>x.id==='c1');
 for(let i=0;i<4;i++){
  const s=c1.styles[i],x=(i-1.5)*.974;
  const it=M.runner({kit:'red',style:s,bib:1,name:c1.names[i]});
  put(mixed,it,.587,.024,.184);it.rotation.y=-.494;interviewees.push(it);
  const winner=M.runner({kit:'red',style:s,bib:1,name:c1.names[i]});
  put(podium,winner,x,.794,.036+.157*Math.abs(i-1.5));winner.rotation.y=-x*.159;winners.push(winner);
  shade(podium).position.set(x,.8,winner.position.z);
  const medal=group(winner.userData.torso,0,.19,.16);medals.push(medal);
  for(const side of [-1,1])pipe(medal,[side*.113,.221,-.088],[0,0,0],.012,0x2365db);
  pipe(medal,[0,0,0],[0,0,.024],.062,0xffbf21);
  label(medal,'1',.074,.094,0,0,.031,'#7a460b','',91)
 }
 shade(mixed,1.2,.84).position.set(.56,.036,.19);
 const cameraRig=group(mixed,1.967,.01,1.14);
 for(let j=0;j<3;j++)pipe(cameraRig,[.264*Math.sin(j*tau/3),0,.264*Math.cos(j*tau/3)],[0,1.253,0],.021,ink);
 plate(cameraRig,.389,.254,.477,0,1.41,0,ink,.045);
 pipe(cameraRig,[0,1.41,-.233],[0,1.41,-.56],.105,0x1a2245,.146);
 pipe(cameraRig,[0,1.41,-.403],[0,1.41,-.45],.142,0x3462ff);
 plate(cameraRig,.138,.062,.103,0,1.57,-.11,red);
 label(cameraRig,'LIVE',.26,.097,0,1.412,.264);
 cameraRig.rotation.y=.988;
 const stages=[[-2.94,.46,1.39,'2',0xbedcff],[0,.79,4.43,'1',yellow],[2.94,.31,1.39,'3',0xff9544]];
 for(const [x,h,w,n,c] of stages){
  plate(podium,w,h,1.65,x,h/2,0,c,.086);plate(podium,w*.986,.088,1.707,x,h-.041,0,white,.034);
  if(n==='1'){
   plate(podium,3.86,.471,.039,0,.349,.868,ink);label(podium,'CLASS 1   •   CHAMPIONS',3.68,.37,0,.349,.946,'#ffe438','',89)
  }else label(podium,n,.62,h*.72,x,h*.43,.887,'#153777','',112)
 }
 for(let j=0;j<3;j++){
  mesh(podium,new T.TorusGeometry(2.556+j*.162,.058,10,92,pi),lit([yellow,white,fresh][j]),0,.665,-.714)
 }
 badge(podium,'SCHOOL SPORTS DAY',denim,0,3.366,-.423,3.57,.498);
 const pet=M.bunny(podium);pet.scale.setScalar(.849);pet.position.set(2.72,.336,.55);pet.rotation.y=-.408;
 trophy.position.set(-2.84,.497,.35);trophy.scale.setScalar(2.18);
 const sit=group(mixed);
 const labels=c1.names.map((name,i)=>badge(sit,name,red,.639,2.136,.19,1.62,.314));
 const byline=badge(sit,'Reporter',0x763ad2,-.923,2.136,.258,1.31,.315);

 function set(which){
  for(const k in allViews)allViews[k].visible=k===which;
 }
 function talk(i){
  interviewees.forEach((it,j)=>{
   it.visible=i<0||i===4||i===j;
   const all=i<0||i===4;
   it.position.set(all?-1.023+.933*j:.587,.024,all?.052-.113*Math.sin(j*.8):.187);it.rotation.y=all?-.21:-.48;

  });
  sit.visible=!(i<0||i===4);
  let active=i<0||i>3?0:i;
  sit.children.forEach((o,j)=>o.visible=j>=8||Math.floor(j/2)===active);
  reporter.position.x=sit.visible?-.874:-2.034;
  cameraRig.visible=sit.visible;
  cameraRig.position.x=2.435;
 }
 function step(t,i){
  if(deskRoot.visible)hosts.forEach((p,j)=>M.pose(p,j===Math.floor(t*.53)%2?'speak':'stand',0,t+j,{look:.122*Math.sin(t+j*2)}));
  if(judgeRoot.visible)refs.forEach((p,j)=>M.pose(p,'wait',0,t+j,{look:.17}));
  if(mixed.visible){
   M.pose(reporter,'mic',0,t,{look:.063});interviewees.forEach((o,j)=>{if(o.visible)M.pose(o,j===i?'wave':'stand',0,t+j*.312,{look:j===i?-.084:.04})})
  }
  if(podium.visible){winners.forEach((w,k)=>M.pose(w,'cheer',0,t+.097*k));pet.userData.wave(t);trophy.rotation.y=.47*Math.sin(t*1.94)}
 }
 set('');talk(0);
 return {set,talk,step,allViews,hosts,refs,interviewees,reporter,winners}
}
window.MeetSets={build,plate,withTag,label,nameTag};
})();