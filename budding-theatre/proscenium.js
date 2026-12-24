window.makeArch=function(T){
'use strict';
const group=new T.Group(),{sin,cos,PI,exp,pow,sqrt,abs,min,max}=Math,tau=PI*2;
let seed=245887;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const color=c=>new T.Color(c).convertSRGBToLinear(),smooth=x=>(x=min(1,max(0,x)),x*x*(3-2*x)),blend=(a,b,t)=>a+(b-a)*t;
function texture(w,h,fn){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const c=el.getContext('2d',{willReadFrequently:true});
 function grad(x,y,x1,y1,...colors){const g=c.createLinearGradient(x,y,x1,y1);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
 function path(d,f,s,l=1){let p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}}
 function oval(x,y,w,h,k){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=k;c.fill()}
 function noise(a){let px=c.getImageData(0,0,w,h),d=px.data;for(let i=0;i<d.length;i+=4){let v=(rnd()+rnd()-1)*a;for(let j=0;j<3;j++)d[i+j]+=v}c.putImageData(px,0,0)}
 fn(c,grad,rect,path,oval,noise);
 const map=new T.CanvasTexture(el);map.encoding=T.sRGBEncoding;map.anisotropy=4;return map
}
function basic(k,opts={}){return new T.MeshBasicMaterial({...k.isTexture?{map:k}:{color:color(k)},side:T.DoubleSide,...opts})}
function mesh(geometry,material,x=0,y=0,z=0){const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);group.add(obj);return obj}
function box(k,x,y,z,w,h,d){return mesh(new T.BoxGeometry(w,h,d),k.isMaterial?k:basic(k),x,y,z)}
function plane(k,x,y,z,w,h){return mesh(new T.PlaneGeometry(w,h),k.isMaterial?k:basic(k),x,y,z)}
function grid(w,h,tex,fn){
 const geo=new T.PlaneGeometry(1,1,w,h),m=basic(tex,{vertexColors:true}),col=new Float32Array((w+1)*(h+1)*3);
 geo.setAttribute('color',new T.BufferAttribute(col,3));
 const o=mesh(geo,m);o.frustumCulled=false;
 function paint(f=fn){
   const {position:p,color:k}=geo.attributes;
   let i=0;
   for(let a=0;a<=h;a++)for(let b=0;b<=w;b++){
    const [x,y,z,l=1,u=l,v=l]=f(b/w,a/h);
    p.setXYZ(i,x,y,z);k.setXYZ(i++,l,u,v);
   }
   p.needsUpdate=k.needsUpdate=true;
 }
 paint();return {o,paint}
}
const gold=['#451909','#c27e3e','#fff5b7','#e6a958','#915327','#ffdd7d','#753517','#46200d'];
const trim=texture(1024,128,(c,g,r,path,oval,noise)=>{
 r(0,0,1024,128,g(0,0,0,128,'#40130a','#812812','#320c09'));
 for(let y of [0,99])r(0,y,1024,29,g(0,y,0,y+29,...gold));
 for(let i=0;i<32;i++){
  let x=32*i;oval(x+16,37,5,5,'#f3bc69');oval(x+16,90,5,5,'#f3bc69');
  path('M'+x+' 63l16 -19 16 19 -16 19z','#b3642c','#f5c478',2);oval(x+16,63,6,8,'#5b2214')
 }
 noise(19)
});
const gild=texture(128,512,(c,g,r)=>r(0,0,128,512,g(0,0,128,0,...gold)));
const column=texture(300,1536,(c,g,r,path,oval,noise)=>{
 r(0,0,300,1536,g(0,0,300,0,'#230e0e','#cf743e','#753715','#35150c','#a45e2a','#2c0f09'));
 for(let i=0;i<9;i++){let x=15+30*i;r(x,0,30,1536,g(x,0,x+30,0,'#6d2d13','#cd8642','#ffdb8e','#965726','#381007','#4e2017'))}
 for(let y of [0,1290]){
   r(0,y,300,246,g(0,y,0,y+246,'#532310','#bc7434','#4c190c'));
   for(let i=0;i<5;i++)r(0,y+i*50,300,46,g(0,y+i*50,0,y+i*50+46,...gold))
 }
 r(0,0,300,1536,g(0,0,0,1536,'#2603009f','#ffd39123','#31050745','#3b0000aa'));noise(27)
});
const floor=texture(2048,768,(c,g,r,path,oval,noise)=>{
 r(0,0,2048,768,'#7c3920');
 for(let i=0;i<64;i++){
   let x=i*32;
   r(x,0,31,768,g(x,0,x+32,0,'#3c1410','#754029','#975033','#75361d','#43170b'));
   r(x,0,32,768,'rgba(39,6,3,'+rnd()*.24+')');
   for(let j=0;j<37;j++){r(x+rnd()*32,rnd()*768,.35+rnd()*.75,180+310*rnd(),rnd()<.5?'#fff28a22':'#1f040425')}
   r(x,rnd()*768,32,2,'#21040888')
 }
 for(let x of [400,1024,1648]){let L=c.createRadialGradient(x,553,5,x,553,453);L.addColorStop(0,'#ffc57898');L.addColorStop(1,'#ef581200');r(0,0,2048,768,L)}
 r(0,0,2048,768,g(0,320,0,768,'#160406f7','#2d050840','#ffbd770a','#3513077d'));noise(14)
});
let stage=plane(floor,0,0,-1.36,17.5,6.7);stage.rotation.x=-PI/2;
box(0x350e0f,0,-.7,.89,16.8,1.39,2.2);
plane(trim,0,-.16,2,16.9,.285);box(0x562313,0,-.33,2,16.94,.052,.08);
box(0x170912,0,5,-6,40,19,.2);box(0x150609,0,12,4,33,.2,28);
const face=texture(2048,256,(c,g,r,path,oval,noise)=>{
 r(0,0,2048,256,g(0,0,0,256,'#2f0b0a','#70341d','#331106','#51200a','#1e0607'));
 for(let y of [12,200,237])r(0,y,2048,y==12?42:19,g(0,y,0,y+(y===12?42:19),...gold));
 for(let x=0;x<=2050;x+=128){
   c.save();c.translate(x,123);c.scale(.88,.88);
   const k=g(-59,-52,36,41,...gold);
   for(let j=0;j<2;j++){c.scale(-1,1);path('M0 0C48 86 73 20 46 20C35 21 36 35 46 33C40 50 66 45 64 25C62 5 31 3 0 0M0 2C60 -12 27 -40 64 -47C14 -53 29 -18 0 2',k,'#bd803a',1.8)}
   path('M0 -52Q25 -24 0 9Q-25 -24 0 -52',k,'#ebad58',2);
   oval(0,0,6,7,'#ffe1a1');c.restore()
 }
 noise(17)
});
box(0x280e0a,0,9.9,.18,18.5,4.2,.6);
plane(face,0,8.61,.52,16.4,1.62);
for(let s of [-1,1]){
 box(0x391211,s*8,4,-.19,2,8.3,.85);
 plane(column,7.54*s,4,.32,.89,8.21);
 for(let i=0;i<3;i++)plane(gild,s*(6.995+i*.086),4,.35,.078,8.07);
 for(let y of [.15,.47,7.26,7.56,7.79])box(trim,s*7.57,y,.46,1.39,.25,.51);
}
const beamGlow=texture(128,128,(c,g,r)=>{
 let h=c.createRadialGradient(64,64,0,64,64,64);[[0,'#fff7d1ff'],[.055,'#ffdc8fe0'],[.13,'#ffbc6666'],[.38,'#ff892429'],[1,'#ff640000']].forEach(([k,v])=>h.addColorStop(k,v));r(0,0,128,128,h)
});
const shine=basic(beamGlow,{blending:T.AdditiveBlending,transparent:true,depthWrite:false});
const lamps=[];
for(let i=-17;i<=17;i++){
 let x=i*.441;
 const o=mesh(new T.SphereGeometry(.048,8,5),basic(0xffebaf),x,.007,1.84);o.scale.set(1.5,.94,1);
 lamps.push(o);plane(shine,x,.035,1.87,.84,.84);
}
for(let i=-22;i<=22;i++){let x=i*.335;plane(shine,x,7.99,.68,.74,.74)}
const fringe=texture(2048,512,(c,g,r,path,oval,noise)=>{
 r(0,0,2048,512,'#a6102e');
 for(let y of [421,441,472])r(0,y,2048,y===441?27:7,g(0,y,0,y+(y===441?27:7),...gold));
 for(let x=0;x<2048;x+=16){
  path('M'+x+' 451l8 -6 8 6 -8 8z','#562000');
  r(x,478,16,34,g(x,0,x+16,0,...gold))
 }
 noise(12)
});
const velvet=texture(1024,1536,(c,g,r,path,oval,noise)=>{
 r(0,0,1024,1536,'#a40e29');
 for(let i=0;i<2000;i++)r(rnd()*1024,rnd()*1536,.75,290,rnd()<.5?'#ffbdb808':'#33000d0a');
 for(let y of [1440,1454,1498,1510])r(0,y,1024,y===1454?33:5,g(0,y,0,y+(y===1454?33:5),...gold));
 for(let x=0;x<1024;x+=16){r(x,1518,16,18,g(x,0,x+16,0,...gold));oval(x+8,1469,4,9,'#793017')}
 noise(13)
});
const lightCloth=(a,v,s)=>.061+1.32*pow(.51+.49*cos(a),1.38)+.098*Math.max(0,sin(a*2))+.058*cos(a*.577+v*4);
const halves=[];
for(let s of [-1,1]){
 const panel=grid(240,31,velvet,(u,v)=>[u,v,0]);
 halves.push({s,panel});
 // The side legs are tied back separately from the traveling curtain.
 grid(105,75,velvet,(u,v)=>{
  const tie=exp(-((v-.64)**2)/.065),width=blend(1.83,.35,tie)-.51*v;
  const x=(6.93-(1-u)*width-.05-.35*tie-.21*v);
  const p=(u*5.45+.27*sin(u*6+v*2)-.16*v)*tau;
  const l=(.13+1.57*pow(.5+.5*sin(p),1.4))*(.37+.53*sin(PI*v))*(.88+.15*cos(u*11))*min(1,v*8+.3);
  return [s*x,7.98-v*7.952+cos(p)*.04,.435+.117*cos(p)+.1*u,l,l*1.28,l*.97]
 });
 const sash=plane(trim,s*6.38,2.92,.755,1.03,.22);sash.rotation.z=s*.29;
 for(let j=0;j<2;j++){
  let points=[];for(let i=0;i<=25;i++){let t=i/25;points.push(new T.Vector3(s*(6.11+.73*t),2.8+.265*t-(.29+j*.23)*sin(t*PI),.775))}
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),26,.027,6,false),basic(0xe3a149));
  let x=s*(6.08+j*.17),y=2.45-j*.31;
  box(0xffcf74,x,y+.27,.86,.022,.67,.021);
  mesh(new T.SphereGeometry(.086,10,8),basic(0xffcb74),x,y,.856);
  mesh(new T.CylinderGeometry(.062,.116,.345,14),basic(gild),x,y-.207,.856)
 }
}
function valance(cx,r,drop,z,slant){
 grid(145,45,fringe,(u,v)=>{
   let curve=pow(max(0,sin(PI*u)),.68),depth=.32+curve*drop+slant*(u-.5);
   let phase=27*v+4*cos(2*PI*u)*(.45+v)+1.3*sin(u*PI*4+.6)*(.95-v);
   let l=(.12+1.2*pow(.5+.5*sin(phase),1.46))*(.4+.6*curve)*(.8+.16*cos(PI*3*u));
   if(v>.82)l=.47+.55*curve+.25*sin(u*32);
   return [cx+r*(2*u-1),8.07-v*depth,z+.056*cos(phase)+.05*curve,l,l*1.14,l]
 })
}
valance(0,3.19,1.03,.71,0);
for(let s of [-1,1]){
 valance(s*4.67,2.37,1.24,.88,s*.63);
 valance(s*6.65,1.11,1.65,1.07,s*.63)
}
const jewel=texture(512,512,(c,g,r,path,oval,noise)=>{
 const k=g(0,30,410,412,...gold);
 oval(256,256,246,246,k);oval(256,256,220,220,'#3e120f');oval(256,256,199,199,k);oval(256,256,191,191,'#530f18');
 for(let i=0;i<48;i++)oval(256+211*cos(tau*i/48),256+211*sin(tau*i/48),6,6,'#ffe99f');
 path('M257 399Q276 262 215 239C113 244 120 185 88 168Q203 141 247 235Q236 145 368 107Q387 220 270 252Q292 328 257 399',k,'#ffe1a5',6);
 for(let s of [0,1]){if(s){c.translate(512,0);c.scale(-1,1)}path('M244 385Q188 326 105 330L104 260Q177 255 244 356L244 385M240 403Q170 347 105 348L105 358Q166 355 240 403',k)}
 noise(16)
});
plane(basic(jewel,{transparent:true,alphaTest:.35}),0,7.98,1.24,1.28,1.28);
let last=-2;
function update(t,opened,light){
 if(abs(last-opened)>.0001){
  last=opened;
  for(let {s,panel} of halves){
   panel.o.visible=opened<.999;
   if(!panel.o.visible)continue;
   panel.paint((u,v)=>{
    let q=opened+sin(PI*opened)*(.127-.23*v+.033*sin(v*PI*2)),w=7.42*(1-q)+.48*q;
    let a=(u*10.5+.125*sin(u*21+v*1.44)+.041*sin(u*44-v*2.1)+.039*v*sin(u*30+1)+.11*sin(q*7+v*5)*sin(q*PI))*tau;
    let x=(7.31-w+u*w), y=8.018-7.96*v+.024*cos(a)+.017*sin(u*39)+sin(q*PI)*.28*(1-u)*v;
    let spot=exp(-((x/5.8)**2+((y-3.77)/3.67)**2)),b=.22+.81*spot;
    let l=max(.024,lightCloth(a,v,s))*b*(.76+.24*cos(u*PI*7+.9*v))*(.86+.12*sin(2.24*v+u*17));
    if(v>.93)l=.22+.54*(1+cos(a))*.5;
    return [s*x,y,-.305+.169*sin(a)+.047*cos(u*14)+.04*s,l,l*(1+spot),l*(1.18-spot*.28)]
   })
  }
 }
 shine.opacity=.66+.23*light+.021*sin(t);
}
update(0,0,1);
return {group,update}
};

