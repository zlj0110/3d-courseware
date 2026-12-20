/* Seaside Stadium • a continuous eight-lane oval, sail canopy, crowd, lighting towers and finish. */
(function(){
'use strict';
const T=window.THREE;if(!T)return;
const pi=Math.PI,tau=pi*2,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const {sin,cos,abs,sqrt,floor,min,max}=Math;
const A=42.195,R0=(400-4*A)/tau,LW=1.22,NL=8,R1=R0-.3,RO=R1+LW*NL;
const laneR=i=>R0+i*LW,loopLen=R=>4*A+tau*R;
function loopPoint(R,u){
 const L=loopLen(R);u=((u%L)+L)%L;
 if(u<2*A)return [-A+u,R,1,0];
 u-=2*A;if(u<pi*R){const a=u/R;return[A+R*sin(a),R*cos(a),cos(a),-sin(a)]}
 u-=pi*R;if(u<2*A)return [A-u,-R,-1,0];
 const a=(u-2*A)/R;return [-A-R*sin(a),-R*cos(a),-cos(a),sin(a)];
}
function lanePos(lane,s,off=0){
 const [x,z,tx,tz]=loopPoint(laneR(lane),2*A-400+s);
 return {x:x-tz*off,z:z+tx*off,tx,tz}
}
function put(g,o,x=0,y=0,z=0){if(g)g.add(o);o.position.set(x,y,z);return o}
const group=(...a)=>put(a[0],new T.Group(),...a.slice(1));
const flat=(color,x)=>new T.MeshBasicMaterial(Object.assign({color,toneMapped:false},x));
const lit=(color,x)=>new T.MeshLambertMaterial(Object.assign({color},x));
const mesh=(g,geo,mat,x,y,z)=>put(g,new T.Mesh(geo,mat),x,y,z);
function tex(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');draw(g,w,h);const m=new T.CanvasTexture(c);m._g=g;m.encoding=T.sRGBEncoding;m.anisotropy=4;return m;
}
function rounded(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.closePath()}
function box(g,x,y,z,w,h,d,color){return mesh(g,new T.BoxGeometry(w,h,d),color.isMaterial?color:lit(color),x,y,z)}
function pipe(g,p,q,r,c,r2=r){
 const a=V(...p),b=V(...q),d=b.clone().sub(a),s=a.clone().add(b).multiplyScalar(.5);
 const o=mesh(g,new T.CylinderGeometry(r2,r,d.length(),10),c.isMaterial?c:lit(c),s.x,s.y,s.z);
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
function sign(g,x,y,z,w,h,map,yaw=0){
 const o=mesh(g,new T.PlaneGeometry(w,h),flat(0xffffff,{map,transparent:true,depthWrite:false}),x,y,z);
 o.rotation.y=yaw;return o;
}
function words(text,fg='#fff',bg='',size=72,style='italic 800',family='"Breeze","Arial Narrow",Arial',width=960,height=128){
 return tex(width,height,(g,w,h)=>{
 if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
 g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';g.font=style+' '+size+'px '+family;
 g.fillText(text,w*.5,h*.525,w*.93)});
}
function seeded(s){return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function batch(parent,title){
 // One buffer per batch. All profiles are shared between broadcast, lobby and replay.
 const ps=[],cs=[],cc=new T.Color(),tmp=V(),up=V(0,1,0);
 const cube=new T.BoxGeometry(1,1,1),rod=new T.CylinderGeometry(1,1,1,6),ball=new T.IcosahedronGeometry(1,0);
 const tr=new T.Object3D();
 function color(c){if(Array.isArray(c)){cc.setHex(c[0]).multiplyScalar(c[1])}else cc.set(c)}
 function point(a){ps.push(...a);cs.push(cc.r,cc.g,cc.b)}
 function quad(a,b,c,d,col){color(col);point(a);point(b);point(c);point(a);point(c);point(d)}
 function tri(a,b,c,col){color(col);point(a);point(b);point(c)}
 function insert(geo,p,s,c,q){
  tr.position.set(...p);tr.scale.set(...s);tr.rotation.set(0,0,0);
  if(q&&q.isQuaternion)tr.quaternion.copy(q);else if(q)tr.rotation.set(...q);
  tr.updateMatrix();color(c);
  const a=geo.attributes.position,idx=geo.index;
  for(let j=0;j<(idx?idx.count:a.count);j++){
   tmp.fromBufferAttribute(a,idx?idx.getX(j):j).applyMatrix4(tr.matrix);
   ps.push(tmp.x,tmp.y,tmp.z);cs.push(cc.r,cc.g,cc.b)
  }
 }
 const block=(p,s,c,q)=>insert(cube,p,s,c,q),orb=(p,s,c,q)=>insert(ball,p,s,c,q);
 function beam(p,q,r,c){
  const a=V(...p),b=V(...q),d=b.clone().sub(a);
  insert(rod,a.add(b).multiplyScalar(.5).toArray(),[r,d.length(),r],c,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
 }
 function finish(unlit=false){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));
  if(!unlit)geo.computeVertexNormals();
  const obj=mesh(parent,geo,(unlit?flat:lit)(0xffffff,{vertexColors:true,side:T.DoubleSide}));obj.name=title;
  ps.length=cs.length=0;return obj;
 }
 return {block,orb,beam,quad,tri,insert,finish};
}
function placeSky(scene){
 scene.background=new T.Color(0x1467d6);scene.fog=new T.FogExp2(0xbbe8ff,.00355);
 const root=group(scene);root.name='Atmosphere';
 const img=new T.TextureLoader().load(window.MeetData.sky);
 img.encoding=T.sRGBEncoding;img.wrapS=T.RepeatWrapping;
 const cylinder=mesh(root,new T.CylinderGeometry(450,450,500,192,1,true),flat(0xffffff,{map:img,side:T.BackSide,depthWrite:false,fog:false}),0,188,0);
 cylinder.rotation.y=-.95;cylinder.renderOrder=-10;
 const key=put(scene,new T.DirectionalLight(0xfff4dc,.99),27,54,11);
 const fill=put(scene,new T.HemisphereLight(0xfffcff,0xacc8fc,.89));
 put(scene,new T.DirectionalLight(0xfff2de,.34),-8,9,-15);
 return {root,cylinder,key,fill};
}
function textureTrack(){
 const rnd=seeded(987);
 return tex(4096,2048,(g,w,h)=>{
  const X=x=>w/2+x*20,Z=z=>h/2+z*20;
  const path=r=>{
   g.beginPath();g.moveTo(X(-A),Z(r));g.lineTo(X(A),Z(r));
   g.arc(X(A),Z(0),20*r,pi/2,-pi/2,true);
   g.lineTo(X(-A),Z(-r));g.arc(X(-A),Z(0),20*r,-pi/2,pi/2,true);g.closePath()
  };
  g.fillStyle='#139c97';g.fillRect(0,0,w,h);
  path(RO+2.8);g.fillStyle='#dd5b47';g.fill();
  path(RO+.9);g.fillStyle='#b43535';g.fill();
  for(let k=7;k>=0;k--){path(R1+LW*(k+1));g.fillStyle=k%2?'#ec5337':'#e34432';g.fill()}
  path(R1);g.fillStyle='#1fbaa1';g.fill();
  g.save();path(R1-2.4);g.clip();
  for(let j=0;j<29;j++){g.fillStyle=j%2?'#74c948':'#62bf41';g.fillRect(X(-90+j*6.5),0,131,h)}
  g.strokeStyle='rgba(255,255,219,.93)';g.lineWidth=2.8;
  g.strokeRect(X(-51),Z(-29.5),2040,1180);
  g.beginPath();g.moveTo(X(0),Z(-29.5));g.lineTo(X(0),Z(29.5));g.stroke();
  g.beginPath();g.arc(X(0),Z(0),177,0,tau);g.stroke();
  for(const sign of [-1,1]){
   g.strokeRect(X(-51*sign),Z(-18.5),16*sign*20,740);g.strokeRect(X(-51*sign),Z(-9.3),sign*107,372);
   g.beginPath();g.arc(X(-40*sign),Z(0),5,0,tau);g.fillStyle='#fff';g.fill();
   g.beginPath();g.arc(X(-40*sign),Z(0),167,sign===1?-.928:pi-.928,sign===1?.928:pi+.928);g.stroke()
  }
  g.restore();
  for(let i=0;i<=NL;i++){
   g.strokeStyle='#fff6ec';g.lineWidth=(!i||i===8)?1.87:1.26;path(R1+LW*i);g.stroke()
  }
  // rubber granules and turf variation
  const id=g.getImageData(0,0,w,h),px=id.data;
  for(let i=0;i<px.length;i+=4){
   const n=(rnd()-.5)*(px[i]>180?28:32);
   px[i]+=n;px[i+1]+=n;px[i+2]+=n*.88
  }
  g.putImageData(id,0,0);
  for(let j=0;j<8;j++){
   const mark=(s,c,sw=2.4,span=1)=>{
    const p=lanePos(j,s);
    g.save();g.translate(X(p.x),Z(p.z));g.rotate(Math.atan2(p.tz,p.tx));g.fillStyle=c;g.fillRect(-sw/2,-6,sw,LW*20*span);g.restore();
   };
   mark(0,'#fff');mark(400,'#fff',3.4);
   for(let k of [100,200,300]){
    mark(k-8,'#ffed47',2);mark(k+8,'#ffed47',2);
    for(let m=k-7;m<=k+7;m+=2)mark(m,'#fff288',2.6,.16)
   }
   for(let i=-3;i<5;i++){
    const p=lanePos(j,401.2);g.fillStyle=(i+j)%2===0?'#fffaf4':'#162b55';g.fillRect(X(p.x),Z(p.z)+3.05*i+3,3.05,3.05);
   }
   for(let d of [-1.86,397.3]){
    const p=lanePos(j,d,.26);g.save();g.translate(X(p.x),Z(p.z));g.rotate(Math.atan2(p.tz,p.tx)+pi*.5);g.fillStyle='#fff';g.font='italic 900 22px Arial';g.textAlign='center';g.fillText(String(j+1),0,7);g.restore()
   }
  }
  });
}
function field(scene){
 const layer=group(scene);layer.name='Sports park';
 const map=textureTrack();
 const pitch=mesh(layer,new T.PlaneGeometry(204.8,102.4),flat(0xffffff,{map}));
 pitch.rotation.x=-pi/2;pitch.receiveShadow=true;
 const floor=mesh(layer,new T.CircleGeometry(330,96),flat(0x35a57c),0,-.038,0);floor.rotation.x=-pi/2;
 const curb=batch(layer,'Rail and turf borders');
 const edge=(d,a,y)=>[Math.sign(sin(a))*A+d*sin(a),y,d*cos(a)];
 for(let i=0;i<160;i++){
  const a=tau*(i+.5)/160,b=tau*(i+1.5)/160;
  curb.quad(edge(R1,a,0),edge(R1,a,.054),edge(R1,b,.054),edge(R1,b,0),0xceccc3);
  curb.quad(edge(R1,a,.054),edge(R1-.061,a,.054),edge(R1-.061,b,.054),edge(R1,b,.054),0xffffff);
 }
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   curb.beam([s*51,.01,k*3.66],[s*51,2.44,k*3.66],.061,0xffffff);
   curb.beam([s*51,2.44,k*3.66],[s*52.84,.04,k*3.66],.036,0xe6f0fa)
  }
  curb.beam([s*51,2.44,-3.66],[s*51,2.44,3.66],.061,0xffffff);
  const net=mesh(layer,new T.PlaneGeometry(7.3,3.1,23,9),flat(0xf2fbff,{wireframe:true,opacity:.49,transparent:true}),s*51.98,1.22,0);
  net.rotation.set(0,pi/2,-s*.64,'YXZ');net.rotation.x=s*.64;net.rotation.z=0;
  for(let i=0;i<4;i++){
   const x=s*(14+i*6);
   curb.block([x,.054,-31],[3.1,.108,3.8],i%2?0x207bcb:0x298be8)
  }
 }
 curb.finish();
 return layer;
}
function stadium(scene){
 const rnd=seeded(202612),roof=group(scene),stad=batch(roof,'Sails • laminated rim and trusses'),seats=batch(roof,'Granite terraces'),flags=[],spectators=[],pc=[];
 const fur=0xf8fbff,ivory=0xfff5d7,ink=0x133969,iron=0x4881b0,teal=0x13bbca,yellow=0xffdd38;
 roof.name='Arena • Twin sails';
 const end=loopLen(52),segs=64,palette=[0xff5448,0xffae24,0xffde39,0x1bc996,0x1785f7,0x544feb,0xb556f0];
 const led=tex(1024,128,(g,w,h)=>{
  g.fillStyle='#102b64';g.fillRect(0,0,w,h);g.fillStyle='#167fea';g.beginPath();g.moveTo(0,0);g.lineTo(256,0);g.lineTo(172,128);g.lineTo(0,128);g.fill();
  g.fillStyle='#ffdb2b';for(let i=0;i<3;i++){g.save();g.translate(51+i*52,0);g.beginPath();g.moveTo(0,30);g.lineTo(33,30);g.lineTo(59,64);g.lineTo(17,98);g.lineTo(-15,98);g.lineTo(30,64);g.fill();g.restore()}
  g.font='italic 900 75px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('SCHOOL SPORTS DAY',610,92,751)
 });
 const logo=tex(1024,128,(g,w,h)=>{g.fillStyle='#1663d9';g.fillRect(0,0,w,h);g.font='italic 900 79px Arial';g.textAlign='center';g.fillStyle='#fff';g.fillText('MORE THAN A GAME',510,92,925);g.fillStyle='#fff02a';g.fillRect(0,0,21,128);g.fillRect(w-21,0,21,128)});
 const hero=tex(1024,128,(g,w,h)=>{g.fillStyle='#ff5636';g.fillRect(0,0,w,h);g.font='italic 900 73px Arial';g.textAlign='center';g.fillStyle='white';g.fillText('GO  TEAM  GO !',512,92,868);g.fillStyle='#ffdb2b';g.fillRect(0,0,25,128)});
 const center=(u,d,y)=>{
  const [x,z,tx,tz]=loopPoint(52,u);
  return [x-tz*d,y,z+tx*d];
 };
 const tagGeo=[[],[],[]],uv=[[],[],[]];
 function poster(u,v,d,h,dy,id){
  const a=center(u,d,dy),b=center(v,d,dy),c=center(v,d,dy+h),e=center(u,d,dy+h);
  tagGeo[id].push(...b,...a,...e,...b,...e,...c);uv[id].push(0,0,1,0,1,1,0,0,1,1,0,1);
 }
 function cloth(p,col,idx,w=1.92,h=1.34){
  const obj=mesh(roof,new T.PlaneGeometry(w,h,11,4),lit(col,{side:T.DoubleSide}),...p);
  obj.geometry.translate(.5*w,0,0);obj.rotation.y=-.3;
  flags.push({obj,w,base:obj.geometry.attributes.position.array.slice(),phase:idx})
 }
 const visLevels=new Set([2,6,11]);
 for(let j=0;j<segs;j++){
  const u=j/segs*end,v=(j+1)/segs*end,mid=(v+u)/2;
  const shade=(j%9+3)%9;
  const dist=Math.min(abs(mid-A),abs(mid-A-end/2),abs(mid-A-end));
  const rt=dist<76;
  let rows=14,arm=rows*.87,top=rows*.56;
  const p=(d,y)=>center(u,d,y),q=(d,y)=>center(v,d,y);
  seats.quad(p(-.44,0),q(-.44,0),q(-.44,1.4),p(-.44,1.4),ink);
  seats.quad(p(-.44,1.4),q(-.44,1.4),q(.8,1.4),p(.8,1.4),fur);
  if(j%2===0)poster(u,(j+2)/segs*end,-.6,1.33,.03,[0,1,0,2,1,0][j/2%6]);
  for(let r=0;r<rows;r++){
   const y=r*.56+1.6,d=r*.87;
   seats.quad(p(d,y-.57),q(d,y-.57),q(d,y),p(d,y),r%7===6?0xebf1fa:(r<7?0x1860ab:0x10568b));
   seats.quad(p(d,y),q(d,y),q(d+.87,y),p(d+.87,y),r%2?0x4593d1:0x82b7e0);
   if(j%3===0){
    const z=k=>center(u+.82,k,y+.03);
    seats.quad(p(d,y+.02),z(d),z(d+.87),p(d+.87,y+.02),0xd4e3f1)
   }
   const num=floor((v-u)/.62);
   for(let k=0;k<num;k++){
    if((j%3===0&&k<2)||rnd()<.075)continue;
    const x=center(u+(k+.47+.15*rnd())*(v-u)/num,d+.38,y+.52+.17*rnd());
    spectators.push(...x);pc.push(floor(rnd()*8),rnd()*6.28,rt?.81:1)
   }
  }
  seats.quad(p(arm,0),p(arm,top+2.56),q(arm,top+2.56),q(arm,0),0x0c4986);
  stad.beam(p(arm,top+2.56),q(arm,top+2.56),.123,fur);
  // Sail roofs on the straights, with striped soffits, round trusses and radial cables.
  if(rt){
   const lift=6.6+2.66*cos((mid-A)*tau*2/end);
   const sol=(k,s,y=0)=>{
    const d=arm*(1-s)-4*s;
    return center(k,d,top+4.76+2.46*cos((k-A)*tau*2/end)+s*2.16-.91*sin(pi*s)+y);
   };
   for(let k=0;k<6;k++){
    const lo=k/6,hi=(k+1)/6;
    const c=sol(v,lo),e=sol(u,hi);
    stad.quad(sol(u,lo),c,sol(v,hi),e,k%3===0?0xbce6ff:0xf7fbff);
    stad.beam(sol(u,lo,-.14),sol(u,hi,-.14),.127,fur)
   }
   stad.beam(p(arm,top+1.86),sol(u,0),.19,fur);
   stad.beam(p(arm-3.6,top+.02),sol(u,.4),.124,ivory);
   stad.beam(sol(u,0),sol(u,0,3.43),.119,fur);
   stad.beam(sol(u,0,3.43),sol(u,.89),.044,iron);
   stad.beam(sol(u,0,3.43),sol(v,.9),.032,iron);
   stad.quad(sol(u,1,-.86),sol(v,1,-.86),sol(v,1,.14),sol(u,1,.14),0x105fc1);
   stad.beam(sol(u,1,.18),sol(v,1,.18),.156,fur);
   stad.beam(sol(u,1,-.86),sol(v,1,-.86),.109,teal);
   for(let l=0;l<3;l++){
    const t=u+(l+.2)/3*(v-u);
    stad.beam(sol(t,.981,-.78),sol(t+(v-u)/5,.981,-.78),.062,ivory);
   }
  }else{
   const x=top+2.6;stad.beam(p(arm,x),p(arm,x+5.36),.065,fur);
   cloth(p(arm,x+4.45),palette[j%7],j+.66,2.9,1.76);
   stad.quad(p(arm-.24,x-.86),q(arm-.24,x-.86),q(arm-.24,x+.05),p(arm-.24,x+.05),palette[j%7])
  }
  if(j%2===0 && (abs(u-2*A)>8)){
    stad.beam(p(-1.6,0),p(-1.6,6.54),.046,fur);stad.orb(p(-1.6,6.54),[.12,.12,.12],yellow);
    cloth(p(-1.6,5.74),palette[(j/2)%7],j);
  }
 }
 for(let i=0;i<3;i++){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(tagGeo[i],3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv[i],2));
  mesh(roof,geo,flat(0xffffff,{map:[led,logo,hero][i],side:T.DoubleSide}))
 }
 const crowdTex=tex(1024,128,(g,w,h)=>{
  for(let i=0;i<8;i++){
   g.save();g.translate(i*128,0);
   const skin=['#f9b280','#ffd2ae','#e79d67','#f8c397'][i%4],coat=['#ff5656','#fff0bf','#efefef','#1266da','#fcc530','#25d890','#149cff','#fa7658'][i];
   const hair=['#35283f','#59373b','#292e43','#4b3641'][i%4];
   g.strokeStyle=coat;g.lineWidth=15;g.lineCap='round';
   g.beginPath();g.moveTo(45,83);g.lineTo(24,i%3===0?51:93);g.moveTo(82,81);g.lineTo(106,i%2===0?42:95);g.stroke();
   g.fillStyle=coat;rounded(g,34,68,60,52,15);g.fill();
   g.fillStyle=skin;g.beginPath();g.arc(64,53,23,0,tau);g.fill();
   g.fillStyle=hair;g.beginPath();g.arc(64,48,25,pi*.028,pi*.991,true);g.fill();
   if(i%4===1||i===6){g.fillStyle=i===1?'#f93e41':'#fff';rounded(g,36,32,53,13,6);g.fill()}
   g.fillStyle='#221b2e';g.fillRect(53,53,5,6);g.fillRect(72,53,5,6);g.fillStyle='#ffeecd';g.fillRect(49,79,29,7);g.restore();
  }
 });
 const people=new T.BufferGeometry();people.setAttribute('position',new T.Float32BufferAttribute(spectators,3));people.setAttribute('type',new T.Float32BufferAttribute(pc,3));
 const pm=new T.ShaderMaterial({uniforms:{pic:{value:crowdTex},scale:{value:950},wave:{value:0},jump:{value:.1}},transparent:false,vertexShader:[
 'attribute vec3 type;uniform float scale,wave,jump;varying vec2 var;',
 'void main(){vec3 p=position;p.y+=max(0.,sin(wave*5.+type.y+position.x*.3))*jump;',
 'vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(scale*1.194/(-v.z),1.8,90.);var=type.xz;}'
 ].join('\n'),fragmentShader:[
 'uniform sampler2D pic;varying vec2 var;',
 'void main(){vec4 p=texture2D(pic,vec2((var.x+.02+gl_PointCoord.x*.96)/8.,1.-gl_PointCoord.y));if(p.a<.43)discard;',
 'gl_FragColor=vec4(mix(pow(p.rgb,vec3(.45455))*var.y,vec3(.60,.78,.98),.12),1.);}'
 ].join('\n')});
 // Use a linear data texture. Atlas colours are already in display space.
 crowdTex.encoding=T.LinearEncoding;pm.fragmentShader=pm.fragmentShader.replace('pow(p.rgb,vec3(.45455))','p.rgb');
 const peopleObj=new T.Points(people,pm);peopleObj.name='Student supporters';roof.add(peopleObj);
 seats.finish(true);stad.finish();
 function animate(t,h,excitement=0){
  pm.uniforms.wave.value=t;pm.uniforms.scale.value=h;pm.uniforms.jump.value=.064+.33*excitement;
  for(const {obj,base,phase,w} of flags){
   const p=obj.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=base[i*3],m=x/w;
    p.setY(i,base[i*3+1]+m*.144*sin(t*2.78+phase+x*1.74));p.setZ(i,.22*sin(phase+t*3.44-x*3.5)*m)
   }
   p.needsUpdate=true
  }
 }
 return {roof,animate};
}
function beyond(scene){
 const rnd=seeded(387),skyline=batch(scene,'Lookout • lamp towers and campus'),leds=batch(scene,'Floodlights');
 const N=0x104478,W=0xe9f7ff,B=0x5297ca,tree=0x269c6c;
 const lamps=[[61,-59],[95,-21],[-61,-59],[-92,-21],[61,59],[95,21],[-61,59],[-92,21]];
 for(const [x,z] of lamps){
  const q=Math.atan2(-x,-z),k=36+5*rnd(),p=(i,j,d=0)=>[x+i*cos(q)+d*sin(q),k+j,z-i*sin(q)+d*cos(q)];
  skyline.beam([x,0,z],[x,k-1,z],.363,W);
  skyline.beam(p(.01,-10),p(-3,-2),.117,B);skyline.beam(p(-.01,-10),p(3,-2),.117,B);
  skyline.block(p(0,0),[8.9,4.25,.56],N,[.07,q,0,'YXZ']);
  for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
   const u=i*.931,h=j*1.18;
   leds.quad(p(u-.391,h-.48,.62),p(u+.391,h-.48,.62),p(u+.391,h+.48,.62),p(u-.391,h+.48,.62),0xfff9d9)
  }
  skyline.beam(p(-4.5,2.09),p(4.5,2.09),.146,W);
 }
 const forest=[0x2aab78,0x169571,0x77cf57,0x36b674,0x219774,0x75c13b];
 for(let i=0;i<97;i++){
  const a=i/97*tau,s=17+rnd()*38,r=165+rnd()*27;
  skyline.block([r*sin(a),s*.5-2,r*cos(a)],[5+rnd()*15,s,7+rnd()*14],[0x75bde8,0x91cbf2,0xc6e9fb,0x58a4dc][i%4],[0,a,0]);
  if(i%3===2)skyline.block([r*sin(a),s-1,r*cos(a)],[6,4.6,7],0x87b6df,[0,a,0])
 }
 for(let i=0;i<132;i++){
  const a=i*tau/132,r=111+rnd()*18,h=8+11*rnd();
  const x=1.1*r*sin(a),z=.829*r*cos(a);skyline.beam([x,0,z],[x,h,z],.59,0xa96232);
  for(let j=0;j<3;j++)skyline.orb([x+3*sin(j*2.1),h-3+rnd()*3,z+2*cos(j*2.1)],[3+rnd()*3,4+rnd()*3,3.41],forest[(i+j)%6])
 }
 skyline.finish();leds.finish(true)
}
function finish(scene){
 const root=group(scene,A,0,laneR(3.5)),b=batch(root,'Finish line • timing gantry');
 const w=6.51,blue=0x144dc0,white=0xffffff,ink=0x142759,light=0x16addf;
 for(let s of [-1,1]){
  b.block([0,.31,w*s],[1.08,.62,1.15],ink);b.block([0,3,w*s],[.79,5.52,.8],blue);
  b.block([0,4.36,w*s],[.816,.24,.824],white);b.block([0,.62,w*s],[.85,.15,.85],light);
  for(let j=0;j<5;j++)b.block([0,.99+j*.59,w*s],[.815,.191,.817],j%2?light:white,[0,0,.31]);
  b.beam([0,3.88,w*s],[0,5.58,(w-1.1)*s],.156,ink)
 }
 b.block([0,5.38,0],[.82,1.29,2*w+.8],ink);b.block([0,6.05,0],[.85,.107,2*w+1],0xffdb30);
 b.block([0,4.699,0],[.85,.107,2*w+1],0x09cdff);b.block([0,6.63,0],[.73,1.1,4.08],ink);
 b.finish();
 const winner=tex(1536,150,(g,w,h)=>{
  const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#113fba');gr.addColorStop(.6,'#107de6');gr.addColorStop(1,'#1645ba');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.font='italic 900 113px Arial';g.textAlign='center';g.fillStyle='#fff';g.fillText('FINISH',w/2,117);
  for(let s of [-1,1])for(let j=0;j<15;j++)for(let i=0;i<5;i++){
   g.fillStyle=(j+i)%2===0?'white':'#10264a';g.fillRect(s===1?j*30:w-30*(j+1),i*30,30,30)
  }
 });
 const clock=tex(640,160,()=>{}),drawClock=(n)=>{
  const g=clock._g;g.fillStyle='#0c1c3b';g.fillRect(0,0,640,160);g.fillStyle='#ffee6b';g.font='bold 148px Consolas,monospace';g.textAlign='center';g.fillText(n,320,128);clock.needsUpdate=true
 };drawClock('00.00');
 for(let k of [-1,1]){sign(root,k*.418,5.38,0,13.65,1.23,winner,k*pi/2);sign(root,k*.38,6.65,0,3.94,1,clock,k*pi/2)}
 const tape=box(root,0,1.016,0,.018,.072,LW*8,0xfbf4ec);
 return {root,drawClock,tape}
}
const ao=tex(96,96,(g,w,h)=>{
 const q=g.createRadialGradient(48,48,3,48,48,47);q.addColorStop(0,'rgba(31,15,37,.65)');q.addColorStop(.49,'rgba(49,18,43,.45)');q.addColorStop(1,'rgba(40,11,37,0)');g.fillStyle=q;g.fillRect(0,0,w,h)
});
function shade(g,w=.91,d=.6){
 const m=mesh(g,new T.PlaneGeometry(w,d),flat(0xffffff,{map:ao,transparent:true,depthWrite:false}),0,.019,0);
 m.rotation.x=-pi*.5;return m
}
function park(scene){
 const sky=placeSky(scene);
 field(scene);beyond(scene);const stands=stadium(scene),end=finish(scene);
 return {sky,stands,end,update(t,cam,h,jump){
  sky.root.position.copy(cam.position);sky.cylinder.rotation.y=-.95+.008*sin(t*.056);
  stands.animate(t,h,jump)
 }};
}
window.MeetPark={A,R0,R1,RO,LW,NL,laneR,lanePos,loopPoint,loopLen,park,group,put,mesh,lit,flat,tex,words,box,pipe,sign,batch,shade,rounded,seeded};
})();