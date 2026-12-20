/* School Sports Day • shared Blender characters and choreography.
   All coordinates in metres, up +Y, athlete looks along +Z. */
(function(){
'use strict';
const T=window.THREE,D=window.MeetData;
const audio=new Audio(),normalize=s=>s.toLowerCase().replace(/[’]/g,"'").trim().replace(/[.,!?]+$/g,'');
const bits=D.words.map(w=>w[0]).concat(D.words.map(w=>w[2]),D.phrases).map(normalize);
let serial=0;
const speech=window.MeetSpeech={
  stop(){serial++;audio.pause();if(window.speechSynthesis)window.speechSynthesis.cancel()},
  say(index,then){
    this.stop();if(window.soundOn===false)return false;
    const k=typeof index==='number'?index:bits.indexOf(normalize(index));
    if(k<0||!D.voice[k])return false;
    const ticket=serial;
    function done(){if(serial===ticket){serial++;if(then)then()}}
    audio.src=D.voice[k];audio.volume=.92;audio.onended=done;audio.onerror=done;
    audio.play().catch(done);return true;
  }
};
if(!T)return;
const table=D.team,colors=Object.keys(table.colors),cache={},buffers={};
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(a,min=0,max=1)=>Math.max(min,Math.min(max,a));
const mix=(a,b,n)=>a+(b-a)*n;
function decode(){
 const a=atob(D.binary),bytes=new Uint8Array(a.length);
 for(let i=0;i<a.length;i++)bytes[i]=a.charCodeAt(i);
 const all=window.unpackMeet(bytes),buffer=all.buffer;let offset=all.byteOffset;
 for(const k in table.meshes){
  const [n,t]=table.meshes[k],p=new Int16Array(buffer,offset,3*n),nr=new Int8Array(buffer,offset+n*6,4*n),ind=new Uint16Array(buffer,offset+n*10,t*3);
  offset+=10*n+6*t;
  const data=new T.BufferGeometry(),ids=[],norms=new Int8Array(n*3),shine=new Uint8Array(n);
  for(let i=0;i<n;i++){
    const id=nr[i*4+3],name=colors[id];ids.push(id);
    for(let j=0;j<3;j++)norms[i*3+j]=nr[4*i+j];
    shine[i]=({hair:86,lock:84,shadow:88,dark:112,pupil:118,iris:105,shiny:154,gold:242,metal:250,kit:35,deep:40,light:36,skin:12,skinwarm:13})[name]||19;
  }
  data.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,x=>x/26600),3));
  data.setAttribute('normal',new T.BufferAttribute(norms,3,true));
  data.setAttribute('shine',new T.BufferAttribute(shine,1,true));
  data.setIndex(new T.BufferAttribute(ind,1));data.computeBoundingSphere();
  buffers[k]={data,ids};
 }
}
const vs=[
'attribute vec3 hue;attribute float shine; varying vec3 C,N,E; varying float S;',
'void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p;',
' E=-p.xyz;C=hue;S=shine;N=normalize(normalMatrix*normal);}'].join('\n');
const fs=[
'varying vec3 C,N,E; varying float S;',
'void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;vec3 v=normalize(E);',
'vec3 key=normalize(vec3(-.58,.8,.65)),rim=normalize(vec3(.58,.69,-.46));',
'float l=dot(n,key),u=dot(n,rim),d=dot(n,v);',
'float wrap=smoothstep(-.7,1.,l),edge=pow(1.-clamp(d,0.,1.),3.);',
'vec3 diff=vec3(.63,.63,.73)+vec3(.46,.422,.33)*wrap+vec3(.06,.04,.055)*(1.-n.y);',
'vec3 c=C*diff+vec3(.04,.071,.10)*pow(1.-wrap,2.);',
'float h=max(0.,dot(n,normalize(key+v))),j=max(0.,dot(n,normalize(vec3(.9,.86,.23))));',
'float sp=.56*pow(h,24.)+.46*pow(j,36.)+.32*pow(max(dot(n,normalize(vec3(-.7,.05,.6))),0.),52.);',
'float f=pow(max(u,0.),2.8);',
'c+=mix(vec3(1.,.87,.77),C,.27)*(.93*f+.24*edge*max(n.y,0.)+sp*S*1.6);',
'c+=vec3(.43,.64,1.)*.60*pow(max(dot(n,normalize(vec3(-.89,.13,-.44))),0.),4.);',
'c+=vec3(1.,.93,.48)*step(.8,S)*(.145+.17*sin(n.x*12.+n.y*7.));',
'c=1.02*(c-.45)+.45;gl_FragColor=vec4(c,1.);}'].join('\n');
const material=new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,toneMapped:false});
const palettes={
 blue:{},red:table.flame,
 gold:{kit:'ffa914',deep:'ed5728',light:'fff076',trim:'1970ec'},
 mint:{kit:'00aa87',deep:'075870',light:'53efb3',trim:'ffe147'},
 purple:{kit:'8453ea',deep:'4824af',light:'bca8ff',trim:'fff567'},
 official:{kit:'192c55',deep:'0e2048',light:'318fff',navy:'141c38',trim:'fff062'},
};
const variants=[
 ['DashHair',{}],
 ['Parting',{hair:'e98b2e',lock:'ffb343',shadow:'924d23',brow:'7a3c25',skin:'ffbf9c',iris:'5283ad'}],
 ['Crest',{hair:'172239',lock:'283650',shadow:'161c2c',skin:'f7a371'}],
 ['Curls',{hair:'30202d',lock:'59303a',shadow:'241728',skin:'ffb983'}],
 ['FlashHair',{hair:'672d36',lock:'843944',shadow:'442133',skin:'ffbf98'}],
 ['Parting',{hair:'23172d',lock:'3e2944',shadow:'231424',skin:'ed9967'}],
 ['Curls',{hair:'57332e',lock:'70453d',skin:'dd8653',skinwarm:'df6e43'}]
];
function add(par,o,x=0,y=0,z=0){if(par)par.add(o);o.position.set(x,y,z);return o}
function group(par,x,y,z){return add(par,new T.Group(),x,y,z)}
function part(key,par,pal,x=0,y=0,z=0){
 if(!buffers.Face)decode();
 const {data,ids}=buffers[key];
 const sig=key+'|'+[...new Set(ids)].map(i=>pal[colors[i]]||table.colors[colors[i]]).join('');
 if(!cache[sig]){
  const geo=new T.BufferGeometry();
  for(const attr of ['position','normal','shine'])geo.setAttribute(attr,data.attributes[attr]);
  geo.setIndex(data.index);geo.boundingSphere=data.boundingSphere;
  const cs=colors.map(k=>new T.Color('#'+(pal[k]||table.colors[k]))),arr=new Float32Array(ids.length*3);
  ids.forEach((id,i)=>cs[id].toArray(arr,i*3));
  geo.setAttribute('hue',new T.BufferAttribute(arr,3));cache[sig]=geo;
 }
 const ob=add(par,new T.Mesh(cache[sig],material),x,y,z);ob.name=key;ob.rotation.order='YXZ';return ob;
}
function runner(opts={}){
 const {kit='blue',style=0,bib=1,comms=false}=opts;
 const pal=Object.assign({},table.colors,palettes[kit],variants[style][1],opts.tint||{});
 const make=(k,p,...xyz)=>part(k,p,pal,...xyz);
 const root=group();root.name=opts.name||'Sprinter';
 const hips=make('Backbone',root,0,.763,0);
 const torso=make('Shirt',hips),neck=group(torso,0,.474,.014);neck.rotation.order='YXZ';
 if(bib){make('Number'+bib,torso);make('Number'+bib,torso).rotation.y=Math.PI}
 const face=make('Face',neck),wow=make('Wow',neck),focus=make('Focus',neck);
 make('Cap',neck);make(variants[style][0],neck);make('Band',neck);
 const pony=style===4?make('Ponytail',neck,0,.585,-.331):null;
 if(comms)make('Headphones',neck);
 const eyes=[],arms=[],legs=[];
 for(const s of [-1,1]){
  const pt=table.eyes;const eye=make('Eye'+s,neck,s*pt[0],pt[1],pt[2]);
  eye.rotation.set(.036,s*.323,-s*.032,'YXZ');eyes.push(eye);
  const sh=make('UpperArm',torso,s*.216,.342,0),el=make('Forearm',sh,0,-.25,0),handPt=make('Fist'+s,el,0,-.254,0);
  const hp=make('Thigh',hips,s*.097,-.024,0),kn=make('Shin',hp,0,-.324,0),foot=make('Spike',kn,0,-.32,0);
  arms.push({sh,el,handPt});legs.push({hp,kn,foot});
 }
 root.userData={hips,torso,neck,eyes,arms,legs,pony,face,wow,focus,ph:opts.phase??(.34+style*.66),pal,style,kit};
 pose(root,'stand',0,0);
 return root;
}
function baton(parent,kit='blue'){
 const obj=part('Baton',parent,palettes[kit]||{});obj.scale.set(1.17,1.08,1.17);return obj
}
function hold(person,stick,n=0,kind='carry'){
 const fist=person.userData.arms[n].handPt;
 if(stick.parent!==fist)fist.add(stick);
 stick.visible=true;
 stick.position.set(0,.006,0);
 const s=n?1:-1;
 if(kind==='pass'){stick.rotation.set(1.72,0,0,'YXZ');stick.position.z=.09}
 else if(kind==='poster'){stick.rotation.set(2.94,0,n?.39:-.68,'YXZ')}
 else stick.rotation.set(1.82,0,s*.33,'YXZ');
}
function pose(obj,kind='stand',phase=0,time=0,opt={}){
 const {hips,torso,neck,arms,legs,eyes,ph,pony}=obj.userData;
 const {face,wow,focus}=obj.userData;
 wow.visible=kind==='shock'||kind==='stumble';focus.visible=['pick','set','ready','wait'].includes(kind);face.visible=!wow.visible&&!focus.visible;
 const breath=Math.sin(time*2.56+ph),breathe=.016*breath;
 const sprint=kind==='run'||kind==='poster'||kind==='jog';
 const cheer=kind==='cheer',animated=kind==='poster'?1:0;
 const amp=kind==='jog'?.66:1;
 const ss=Math.sin(phase),cc=Math.cos(phase),twist=ss*amp;
 const drive=opt.drive??1;
 let height=.766,lean=.025+breathe,yaw=0,tilt=0,turn=opt.look||0,roll=0,nod=-.04+breathe;
 if(sprint){
  height=.737+.072*ss*ss*amp;lean=.31*amp+breathe;
  yaw=-.289*twist;tilt=twist*.039;roll=-.07*twist;
  nod=-lean*.78+.033*Math.sin(phase*2+.9);turn+=.147*twist;
  if(animated){lean=.333+.023*breath;nod=-.255-.009*breath;turn+=-.18;roll=-.081*ss;height=.81}
 }else if(kind==='set'){height=.524;lean=1.161;nod=-.86}
 else if(kind==='ready'){lean=.247;nod=-.212;height=.719}
 else if(kind==='pick'){height=.409;lean=1.19;nod=-.687;tilt=.22;turn=-.364}
 else if(kind==='shock'){nod=.298;turn=opt.look??-.28;roll=.07*breath;lean=.034}
 else if(cheer){height+=Math.abs(Math.sin(time*5.88))*.135;lean=-.062;roll=.032*breath}
 else if(kind==='wave'||kind==='speak'){yaw=.044*breath;nod+=.056*Math.sin(time*4.6+ph);roll=.036*breath}
 else if(kind==='wait'){lean=.08;nod=.027;turn=-.33;roll=.031}
 else if(kind==='stumble'){lean=.246;nod=.163;tilt=.072*Math.sin(time*18);height=.695}
 const f=opt.reach||0;
 if(f>0){lean=mix(lean,opt.back?.27:.42,f);yaw=mix(yaw,opt.back?.39:-.39,f);turn=mix(turn,opt.back?-.85:0,f)}
 hips.position.y=height;
 hips.rotation.set(0,sprint?.135*twist:0,0,'YXZ');
 torso.rotation.set(lean,yaw,tilt,'YXZ');
 neck.rotation.set(nod,turn,roll,'YXZ');
 const bl=(time+ph*1.31)%3.28,op=.06+.94*clamp(Math.abs(bl-2.985)*14);
 for(const e of eyes)e.scale.y=op;
 if(pony)pony.rotation.set(.04+breath*.031+(sprint?.186*Math.sin(phase*2+.38):0),.04+ss*.084,.046,'YXZ');
 for(let i=0;i<2;i++){
  const side=i*2-1,u=ss*side,v=cc*side;
  let sh=-.04+side*breathe,el=-.177,open=.164,shY=0,elY=0,elZ=-.02,hand=.04;
  let thigh=-.028,splay=.053,knee=.053,foot=-.025;
  if(sprint){
   sh=amp*(1.026*u-.005);open=.237;shY=-.098;el=-1.377+.368*amp*u;elY=-.114;elZ=-.05;hand=.10+.1*u;
   thigh=(-.249-1.129*u)*amp;
   knee=(1.09-.371*u+.728*v)*amp;
   foot=-.36-.28*u+.20*v;
   splay=.092+.029*Math.abs(u);
   if(animated){thigh=-.234-1.137*u;knee=1.102-.32*u;foot=-.353-.323*u;splay=.16}
  }else if(kind==='set'){
   thigh=i?.132:-1.323;knee=i?1.104:1.572;foot=i?-.575:-.36;
   sh=-1.14;el=-.067;open=.21;
  }else if(kind==='ready'){
   thigh=i?.242:-.627;knee=i?.363:.548;foot=i?-.31:.08;
   sh=i?.548:-.63;el=-.748;open=.15;
  }else if(kind==='pick'){
   thigh=i?-.477:-1.57;knee=i?1.917:1.897;foot=i?-.84:-.34;
   sh=i?.245:-1.30;el=i?-.35:-.286;open=i?.389:.082;
  }else if(kind==='shock'){
   sh=-1.8;el=-1.911;open=.888;elZ=.471;
  }else if(cheer){
   sh=-2.84+.11*breath;el=-.14;open=.74+.133*breath;elZ=-.085;
  }else if(kind==='wave'&&i){
   sh=-2.251;el=-.927;open=.94;elZ=-.447+.326*Math.sin(time*7);
  }else if((kind==='mic'||kind==='speak')&&!i){
   sh=-.642;el=-1.359-.152*breath;open=.346;elY=-.324;
  }else if(kind==='stumble'){
   sh=-.67+side*.854;el=-.77;open=.86;thigh=-.25;knee=.85;foot=-.4;
  }else if(kind==='wait'){sh=i?.35:-.37;el=-.77;thigh=i?.148:-.266;knee=.134;foot=-.031}
  if((opt.arm??0)===i && f>0){
   sh=mix(sh,opt.back?1.015:-1.797,f);el=mix(el,-.103,f);open=mix(open,.136,f);shY=mix(shY,0,f);elY=mix(elY,0,f)
  }
  const a=arms[i],g=legs[i];
  a.sh.rotation.set(sh,shY*side,open*side,'YXZ');a.el.rotation.set(el,elY*side,elZ*side,'YXZ');a.handPt.rotation.set(hand,0,-.076*side,'YXZ');
  g.hp.rotation.set(thigh,0,side*splay,'YXZ');g.kn.rotation.set(knee,0,0,'YXZ');g.foot.rotation.set(foot,.095*side,0,'YXZ');
 }
 // Plant the lower foot in a stance. During flight the sole clears the ground.
 if(!animated && (sprint||['set','pick','ready','stumble'].includes(kind))){
  let low=10;
  for(const g of legs){
   const a=g.hp.rotation.x,b=a+g.kn.rotation.x,c=b+g.foot.rotation.x;
   const sy=Math.sin(c),sole=Math.min(.068*sy,-.167*sy);
   low=Math.min(low,-.024-.324*Math.cos(a)-.32*Math.cos(b)-.091*Math.cos(c)+sole);
  }
  hips.position.y=clamp(-low+(sprint?.09*clamp(2.2*Math.abs(ss)-1)*amp:0),kind==='pick'?.34:.471,.814);
 }
}
function bunny(parent){
 const pet=group(parent),body=part('Bunny',pet,{}),flag=part('BunnyFlag',body,{},.15,.287,0);
 pet.userData.wave=(t,fast=1)=>{body.position.y=Math.max(0,.08*Math.sin(t*4.57*fast));body.rotation.z=.061*Math.sin(t*4.57*fast);flag.rotation.z=.41+.61*Math.sin(t*5.64*fast)};
 return pet;
}
function trophy(parent){return part('Trophy',parent,{})}
window.MeetTeam={runner,pose,baton,hold,bunny,trophy,part};
})();