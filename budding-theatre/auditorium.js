/* Opera house. Baked directional shading, cut velvet upholstery and layered gilt loges. */
window.makeHall=function(T){
'use strict';
const group=new T.Group();group.name='Auditorium';
const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin,sq=x=>x*x,exp=Math.exp,pow=Math.pow;
const col=new Map(),rgb=n=>{if(!col.has(n))col.set(n,new T.Color(n).convertSRGBToLinear());return col.get(n)};
let seed=385;function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return(seed>>>0)/4294967296}
function map(w,h,paint){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const c=cv.getContext('2d');
 function linear(x,y,x1,y1,...a){let g=c.createLinearGradient(x,y,x1,y1);a.forEach((k,i)=>g.addColorStop(i/(a.length-1),k));return g}
 const gX=(x,w,...a)=>linear(x,0,x+w,0,...a),gY=(y,h,...a)=>linear(0,y,0,y+h,...a);
 function path(d,fill,stroke,w=1){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}}
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,f,s,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke()}}
 function grain(k){let a=c.getImageData(0,0,w,h);for(let i=0;i<a.data.length;i+=4){let q=(rand()-.5)*k;for(let j=0;j<3;j++)a.data[i+j]+=q}c.putImageData(a,0,0)}
 paint(c,gX,gY,path,rect,oval,grain);
 let m=new T.CanvasTexture(cv);m.encoding=T.sRGBEncoding;m.anisotropy=4;return m
}
const batches=[],mat=(tex=null,dim=.07,bright=1,add=false)=>{
 let b={p:[],i:[],c:[],uv:[],dim,bright,tex,add};batches.push(b);return b
};
const wood=mat(),gold=mat(null,.1,1.05),bulb=mat(null,.13,1.1),cloth=mat(null,.042,1);
const halo=mat(map(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [at,k] of [[0,1],[.07,.66],[.23,.25],[.5,.064],[1,0]])g.addColorStop(at,'rgba(255,146,57,'+k+')');c.fillStyle=g;c.fillRect(0,0,128,128)}),.015,.83,true);
function grid(b,n,m,fn,c=0xffffff,v=1){
 let start=b.p.length/3;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  let x=i/n,y=j/m,[X,Y,Z,L=1,U=x,V=y,K=c]=fn(x,y),a=rgb(K);
  b.p.push(X,Y,Z);b.c.push(a.r*L*v,a.g*L*v,a.b*L*v);
  if(b.tex)b.uv.push(U,V);
  if(i&&j){let r=start+j*(n+1)+i;b.i.push(r-n-2,r-n-1,r,r-n-2,r,r-1)}
 }
}
function panel(b,c,x,y,z,w,h,dx=0,dz=0,light=1){
 grid(b,1,1,(u,v)=>[x+(u-.5)*w,y+(v-.5)*h+(u-.5)*dx,z+(u-.5)*dz],c,light)
}
function glow(x,y,z,size,l=1){panel(halo,0xffffff,x,y,z,size,size,0,0,l)}
function sphere(b,c,x,y,z,w,h=w,d=w,l=1,n=9){
 grid(b,n,n<=6?3:5,(u,v)=>{let a=u*tau,q=(v-.5)*pi,s=sin(q),k=cos(q),f=cos(a)*k,r=sin(a)*k;
 let br=Math.max(0,s*.54+f*.79-r*.31);return [x+w*r,y+h*s,z+d*f,b===bulb?.65+.55*br:.17+.56*br+2.2*pow(br,10)]},c,l);
}
function post(b,c,x,y,z,r,h,light=1,n=12){
 grid(b,n,1,(u,v)=>[x+r*cos(u*tau),y+v*h,z+r*sin(u*tau),(.25+.6*sq(sin(u*tau))+1.4*pow(Math.max(0,sin(u*tau-.6)),10))*(v?.86:.6)],c,light)
}
const apron=mat(map(1024,320,(c,X,Y,p,r,o,grain)=>{
 let gild=Y(15,250,'#936335','#ffe198','#bc7741','#fff1b7','#92572b','#ce9c5d','#5d2f1b','#f0bf75');
 let face=Y(0,320,'#13090a','#67391a','#2e0f0c','#5d2418','#2c110d','#67362a','#15090a');
 r(0,0,1024,320,face);
 for(let y of [10,49,55,239,247,272,300])r(0,y,1024,y===10?29:5,Y(y,y===10?29:5,'#754126','#dbad66','#885234','#3a1810'));
 for(let x=0;x<1024;x+=16){o(x,224,6,5,'#361412');o(x,222,5,5,Y(217,10,'#ffdf96','#995c27','#4c2918'))}
 for(let x=0;x<1024;x+=32){r(x,257,21,12,X(x,21,'#5d311d','#ffc06c','#85401a'));o(x,282,11,6,'#a26337','#2c1012',2)}
 for(let x=0;x<=1024;x+=512){
   c.save();c.translate(x,0);
   o(0,136,85,94,'#230b0c','#c28246',4);o(0,134,71,84,'#bb7130','#3a1409',3);
   o(0,134,64,81,gild);o(0,137,52,66,'#340c0b');o(0,135,46,59,'#671f18','#ca8349',3);
   for(let side of [-1,1]){c.save();c.scale(side,1);
    p('M0 181 Q8 120 0 88 Q-25 123 0 180 M0 160 C8 107 62 123 29 148 Q14 132 0 160 M0 178 L26 151 Q35 167 0 178',gild,'#482210',2);
    for(let k=0;k<16;k++)o(59*cos(k*pi/15),133+74*sin(k*pi/15),3.5,3.5,'#ffe8a6');
    p('M57 160 C103 243 247 191 235 108 C226 59 140 68 161 112 Q179 148 203 113 Q190 97 183 109 C158 86 232 84 216 136 C179 211 100 209 57 160Z',gild,'#33120f',2);
    p('M61 185 C136 245 208 198 253 159 M68 91 C103 48 180 70 160 103',null,gild,4);
    p('M74 158 C136 160 171 122 129 102 C96 86 81 117 104 133 Q107 113 124 121 Q129 138 74 158 M76 91 Q116 62 145 102 Q103 78 76 110Z',gild,'#552215',2);
    p('M86 171 C130 184 161 135 197 133 Q185 152 174 164 L170 152 Q144 186 109 185Z',gild);
    p('M220 205 Q253 169 256 83 Q248 100 240 105 Q256 144 220 205',gild);o(237,196,7,12,gild);
    c.restore()
   }c.restore()
 }
 grain(9);
}),.074,.84);
const arches=mat(map(1024,900,(c,X,Y,p,r,o,grain)=>{
 r(0,0,1024,900,Y(0,900,'#190a0b','#5c2016','#38100c','#140c0c'));
 let gilt=Y(0,810,'#9d5d35','#cf9e65','#844820','#633720','#ffda8f','#875024','#a76e3b','#5b3522');
 let outer='M144 908V402C144 16 880 16 880 402V908Z';
 p(outer,'#10070a',gilt,40);p(outer,null,'#321507',26);p(outer,null,gilt,15);p(outer,null,'#5e3623',6);
 c.save();c.clip(new Path2D(outer));
 for(let i=0;i<34;i++){
  let x=i*30,k=.11+rand()*.48;
  c.globalAlpha=k;p('M'+x+' 64l30 0 0 840 -37 0Z',X(x,30,'#18090c','#791318','#34090d'))
 }c.globalAlpha=1;
 r(0,0,1024,900,Y(0,900,'#000000','#12050adb','#150204d1','#00000066'));
 for(let s of [-1,1]){
  c.save();c.translate(512,0);c.scale(s,1);
  for(let j=8;j>=0;j--){
   let end=-333+6*j,mid=-300+j*10,y=35+j*21;
   let d='M'+(34*j-246)+' 15 Q'+mid+' 380 '+end+' 609 L-312 920 L-444 930 L-412 39Z';
   p(d,Y(75,680,'#1f0508','#671120','#40040b','#23070c','#7b1721','#32060b'),'#26070e',5)
  }
  p('M-388 650 Q-215 884 -162 912 L-391 912Z','#4d090c','#88462e',7);
  p('M-370 603 Q-334 618 -310 585',null,'#c79250',20);
  c.restore()
 }
 for(let y of [66,46,20,-16])p('M94 17L914 17 Q623 '+(y+390)+' 94 60',Y(0,250,'#120608','#2c0507','#53101a','#7d1a19','#290407'),'#270305',8);
 p('M94 60 Q623 456 914 17',null,'#a7723f',7);
 c.restore();
 for(let s of [1,-1]){
 c.save();c.translate(512,0);c.scale(s,1);c.translate(-512,0);
 r(4,0,116,900,X(0,126,'#321309','#612117','#b17d47','#541e19','#2f1410','#190909'));
 for(let x=10;x<130;x+=18)r(x,167,15,620,X(x,15,'#3c110a','#ac7140','#3f1c13','#28120a'));
 for(let y of [0,68,90,108,124,159,768,789,803,823])r(0,y,143,16,Y(y,16,'#4f250e','#e7b169','#915124','#39160e'));
 p('M143 240 Q137 80 360 52 Q223 53 174 137 Q212 55 158 65Z',gilt);
 for(let i=0;i<18;i++)o(510-391*cos(i*.09),406-315*sin(i*.09),5,5,'#d4ab73');
 c.restore()
 }
 grain(7);
}),.06,.83);
const velvet=mat(map(192,192,(c,X,Y,p,r,o,grain)=>{
 r(0,0,192,192,Y(0,192,'#ed5242','#ab1821','#840e1d','#500815','#2f0713','#210712'));
 for(let x=0;x<192;x++)r(x,0,1,192,'rgba(54,5,8,'+rand()*.18+')');
 grain(9)
}),.055,.83);
const walk=mat(map(256,176,(c,X,Y,p,r,o,grain)=>{
 r(0,0,256,176,X(0,256,'#28080e','#92121b','#6c1017','#840e1b','#260711'));
 for(let x of [14,21,234,241])r(x,0,1.8,176,'#bc8342');
 for(let i=0;i<8;i++)for(let j=0;j<5;j++)o(40+i*25+(j%2?7:0),12+j*36,1,2,'#bd6d34');
 r(0,0,256,176,Y(0,176,'#00000070','#24000000','#00000000','#ffae650c'));grain(18);
}),.05,.91);

const oak=0x411d19,brass=0xcf884a,bright=0xffd693;
function sconce(x,y,z,s,k=1){
 let g=(a,b,c)=>[x+s*a*k,y+b*k,z+c*k];
 sphere(gold,brass,...g(0,0,0),.125*k,.32*k,.16*k);
 sphere(gold,brass,...g(-.11,-.2,0),.085*k,.17*k,.11*k);
 for(let j of [-1,0,1]){
 let m=j===0;
 grid(gold,6,10,(u,v)=>[...g(-.12-.45*v+.025*cos(tau*u),-.1-.19*sin(v*pi)+v*(m?.46:.14),.39*j*v+.025*sin(tau*u)),.5+.45*sin(u*tau)],0xd49248);
 let [a,b,d]=g(-.57,m?.36:.04,.39*j);
 sphere(gold,brass,a,b,d,.115*k,.066*k,.115*k,1.3);
 post(gold,bright,a,b,d,.047*k,.21*k,1.2);
 sphere(bulb,0xffe8ac,a,b+.288*k,d,.066*k,.14*k,.068*k,1.5);
 glow(a,b+.285*k,d+.078*k,.95*k,1.22)
 }
 glow(x-.51*s*k,y+.42*k,z+.58*k,3.6*k,.34)
}
for(let s of [-1,1]){
 const arc=(u,o=0)=>[s*(7.68+.25*Math.min(6,u)-.55*sin(pi*u/3.55)+o),.12+u];
 for(let level=0;level<4;level++){
 let base=-1.66+3.24*level;
 for(let idx=0;idx<5;idx++){
  let z0=3.55*idx;
  let pos=(u,h,o)=>{let [a,d]=arc(z0+3.55*u,o);return [a,base+h,d]};
  let L=(idx===0?.91:.55)*([.49,1,.86,.61][level]);
  let rail=(b,c,y,h,o,r,l=1)=>{
   grid(b,idx<2?10:5,idx<2?4:2,(u,v)=>[...pos(u,y+h*v,o-r*sin(pi*v)),(.33+.67*sq(sin(pi*v))+.76*pow(Math.max(0,sin(pi*v-.83)),14))*(.65+.4*sq(cos(pi*u)))],c,l*L)
  };
  grid(arches,12,1,(u,v)=>[...pos(u,.02+v*3.29,.29),.72+.32*sq(cos(2*pi*u))],0xffffff,L);
  grid(wood,12,1,(u,v)=>pos(u,.05,.32-v*.69),oak,L*.8);
  grid(apron,14,1,(u,v)=>[...pos(u,.07+.79*v,-.27),.71+.5*sq(cos(2*pi*u+.3))],0xffffff,L);
  rail(wood,oak,.78,.185,-.29,.11);
  rail(gold,0xefbb67,.769,.062,-.325,.064);
  rail(gold,bright,.941,.026,-.322,.025,1.08);
  rail(gold,brass,.009,.1,-.31,.063);
  rail(gold,0xc79253,-.097,.08,-.14,.072);
  rail(wood,0x552421,-.188,.08,.014,.075);
  if(level>0){
   
   if(idx<2)for(let j=0;j<12;j++){
    let [a,b,d]=pos((j+.5)/12,.1,-.359);
    sphere(bulb,bright,a,b,d,.024,.025,.024,1,6);glow(a-s*.04,b,d+.01,.19,.9)
   }
  }
  if(idx<2&&level<3&&(idx||level===1)){
   let [a,b,d]=pos(idx?.035:.17,level===2?1.4:1.75,.15);
   sconce(a,b,d,s,level===2?.66:.815)
  }
 }
 }
}
for(let s of [-1,1])panel(wood,0x170d12,s*12.5,4,-.06,10,19,0,0,.73);
grid(wood,1,1,(u,v)=>[(u-.5)*34,10.85,-.2+v*21],0x301014);
grid(wood,1,1,(u,v)=>[(u-.5)*25,-1.68,-.15+v*21],0x1a090a);
function chair(x,y,z,a,L){
 let C=cos(a),S=sin(a),p=(w,h,d)=>[x+C*w+S*d,y+h,z+C*d-S*w],seat=(u,v)=>{
  let b=2*u-1,d=.074*v-.092*sq(b)+.047*(1-sq(b))*sin(pi*v);
  return [.312*b*(.924+.076*v),.81*(v-1)-(.077*pow(b,4)+.023*sq(b))*(.73+.27*v),d]
 };
 let f=(u,v)=>.34+.53*(1-sq(2*u-1))+.35*pow(v,4);
 grid(velvet,8,3,(u,v)=>[...p(...seat(u,v)),f(u,v)],0xffffff,L);
 grid(cloth,8,2,(u,v)=>{let [w,h,d]=seat(u,1);return [...p(w,h+.04*sin(pi*v),d-.149*v),.36+.7*sin(pi*v)]},0xb52628,L);
 grid(gold,8,1,(u,v)=>{let [w,h,d]=seat(u,1);return [...p(w,h+.009*v-.005,d+.004),v?.84:.45]},0xd89049,L*.75);
 for(let j of [0,1]){
  grid(cloth,1,1,(u,v)=>{let [w,h,d]=seat(j,v);return p(w,h,d-.154*u)},0x4c0513,L);
  grid(wood,1,1,(u,v)=>p((j-.5)*.63+.05*(u-.5),-.42,-.24+.32*v),0x4c2017,L*.72)
 }
}
for(let j=0;j<12;j++){
 let z=3.83+j*1.012,h=-.18+j*.246;
 let L=.75-j*.048;
 for(let s of [-1,1]){
  for(let i=0;i<10;i++){
   let u=.98+i*.693,bend=.023*sq(u);
   chair(s*u,h+.097*bend,z-bend,s*Math.atan(.046*u),L*(.7+.29*rand())*(.96-.22*u/7))
  }
  grid(wood,12,1,(u,v)=>[s*(.62+u*7.42),h-.92,z-.98+v*1.014-.023*sq(.62+u*7.42)],0x260e11);
  grid(wood,12,1,(u,v)=>[s*(.62+u*7.42),h-.92-.25*v,z-.98-.023*sq(.62+u*7.42)],0x140809);
  for(let step=0;step<2;step++){
   let Z=z-.98+step*.507,Y=h-.92+step*.123;
   grid(walk,1,1,(u,v)=>[s*u*.656,Y,Z+v*.508,.65+v*.35,.5+s*u*.5,v],0xffffff,L);
   panel(wood,0x3c0c13,s*.328,Y-.064,Z,.66,.129);
   panel(gold,0xbd773c,s*.328,Y-.009,Z+.001,.66,.019,0,0,L);
   let X=s*.61;
   sphere(bulb,bright,X,Y+.012,Z+.19,.019,.017,.03,1.5,6);glow(X,Y+.023,Z+.196,.24,1.32)
  }
 }
}
for(let k=0;k<5;k++){
 const Z=2.06+k*.174,Y=-.23-k*.18;
 grid(walk,1,1,(u,v)=>[(u-.5)*1.26,Y,Z+v*.176,.67+.27*v],0xffffff,.72);
 panel(wood,0x34090d,0,Y-.091,Z+.176,1.26,.182);
 panel(gold,0xb8773c,0,Y-.013,Z+.179,1.28,.025,0,0,.47)
}
for(let b of batches){
 if(!b.p.length)continue;
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
 if(b.tex)geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
 geo.setIndex(b.i);
 let m=new T.MeshBasicMaterial({map:b.tex,side:T.DoubleSide,vertexColors:true,transparent:b.add,depthWrite:!b.add,blending:b.add?T.AdditiveBlending:T.NormalBlending,toneMapped:false});
 let obj=new T.Mesh(geo,m);if(b.add)obj.renderOrder=2;
 group.add(obj);b.mat=m;b.p=b.i=b.c=b.uv=null
}
function update(t,light=1){
 for(let b of batches)if(b.mat)b.mat.color.setScalar(b.dim+(b.bright-b.dim)*Math.max(0,Math.min(1,light)))
}
update(0,1);return {group,update}
};




