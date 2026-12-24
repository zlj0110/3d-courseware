// The scenery is built from layered, independently lit painted flats and miniature set pieces.
window.makeScenery=function(T){
'use strict';
const group=new T.Group(), PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a));
let seed=857273;
const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296), range=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)];
const vec=(x,y,z)=>new T.Vector3(x,y,z), mix=(a,b,k)=>a+(b-a)*k;
const canvas=(w,h)=>{let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})};
function gradient(c,y0,y1,stops){
 let g=c.createLinearGradient(0,y0,0,y1);for(const [q,v] of stops)g.addColorStop(q,v);return g
}
function glow(c,x,y,r,col,aspect=1){
 c.save();c.translate(x,y);c.scale(1,aspect);
 let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(.32,col.slice(0,7)+Math.round(parseInt(col.slice(7),16)*.48).toString(16).padStart(2,'0'));g.addColorStop(1,col.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function grain(c,v){
 const {width:w,height:h}=c.canvas,p=c.getImageData(0,0,w,h),d=p.data;
 for(let i=0;i<d.length;i+=4)if(d[i+3]){const m=(R()+R()-1)*v;d[i]+=m;d[i+1]+=m;d[i+2]+=m}
 c.putImageData(p,0,0)
}
function shape(c,pts,col){
 c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=col;c.fill()
}
function line(c,x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function circle(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function tex(c){
 let m=new T.CanvasTexture(c.canvas);
 m.encoding=T.sRGBEncoding;m.anisotropy=2;
 return m
}
const mat=p=>new T.MeshBasicMaterial({toneMapped:false,fog:false,side:T.DoubleSide,...p});
function surface(c,x,y,z,w,h,alpha=true,misc={}){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat({map:tex(c),transparent:alpha,depthWrite:!alpha,...misc}));
 m.position.set(x,y,z);m.renderOrder=Math.round(40+z*10);
 group.add(m);return m
}
// Continuous value noise for the twilight sky and broken, illuminated ridges.
const table=new Float32Array(65536);
for(let i=0;i<table.length;i++)table[i]=R()-.5;
function n(x,y){
 const a=Math.floor(x),b=Math.floor(y),j=(a+b*256)&65535;
 x-=a;y-=b;x=x*x*(3-2*x);y=y*y*(3-2*y);
 return mix(mix(table[j],table[(j+1)&65535],x),mix(table[(j+256)&65535],table[(j+257)&65535],x),y)
}
function fb(x,y){
 return n(x,y)*.51+n(x*2.1,y*1.9)*.24+n(x*3.89+32,y*4.19)*.14+n(x*7.9,y*8.28+11)*.075+n(x*17,y*16.3)*.04
}
function sky(){
 const W=2560,H=1360,c=canvas(W,H);
 const mx=2178,my=334,mr=80;
 c.fillStyle=gradient(c,0,H,[[0,'#040e1d'],[.26,'#092038'],[.47,'#11364a'],[.66,'#34646a'],[.79,'#8c9381'],[.88,'#cf995d'],[1,'#1d3940']]);c.fillRect(0,0,W,H);
 glow(c,mx,my,810,'#7bb6af66',.89);glow(c,2030,992,880,'#ecc79088',.44);
 glow(c,W*.40,483,1110,'#031224a8',.63);
 const cloud=canvas(960,510),im=cloud.createImageData(960,510);
 for(let y=0,p=0;y<510;y++)for(let x=0;x<960;x++,p+=4){
   const xx=x/175,yy=y/47,level=clamp((y-48)/250),t=fb(xx,yy*.73),b=fb(xx*1.6+t*2,yy+t*1.65),r=fb(xx*1.3+b*2.4,yy*3.17+b*3.3);
   const nw=b+.38*r+.1*n(xx*20,yy*12);
   const a=clamp((nw-.046)*3,0,1),e=clamp((nw+.01)*8);
   const light=(1-.63*a)*(1.05+.3*r);
   im.data[p]=115*light+level*45;im.data[p+1]=155*light+level*38;im.data[p+2]=181*light;
   im.data[p+3]=(45+60*level)*e*(.4+.65*level)*(.37+Math.pow(abs(x/480-1),.75));
 }
 cloud.putImageData(im,0,0);c.drawImage(cloud.canvas,0,0,W,H);
 for(let i=0;i<1670;i++){
  let x=R()*W,y=R()*H*.76,r=.4+Math.pow(R(),4)*1.48;
  c.globalAlpha=range(.22,.8)*clamp((H*.76-y)/360)*(.25+abs(x/W-.5)*1.26);
  if(r>1.75){glow(c,x,y,r*7,'#e9d7a58c');line(c,x-r*2.8,y,x+r*2.8,y,1,'#faf2d5aa');line(c,x,y-r*3,x,y+r*3,1,'#faf2d5aa')}
  circle(c,x,y,r,'#fff7da')
 }
 c.globalAlpha=1;
 glow(c,mx,my,480,'#f7bd532c');glow(c,mx,my,225,'#ffda8799');glow(c,mx,my,114,'#fff7b9ba');
 c.save();circle(c,mx,my,mr,'#ffeec4');c.clip();
 c.fillStyle=gradient(c,my-mr,my+mr,[[0,'#fffcdf'],[1,'#f4c680']]);c.fillRect(mx-mr,my-mr,mr*2,mr*2);
 for(let i=0;i<720;i++){
  let x=range(-mr,mr),y=range(-mr,mr),v=fb(x/27,y/28);
  if(v>-.05)circle(c,mx+x,my+y,range(.8,8),'#b7965a10');
 }
 c.restore();
 // Streaks of high cirrus passing through the moonlight.
 for(let j=0;j<8;j++){
  const x=range(1650,2450),y=range(270,590),l=range(120,570);
  c.save();c.translate(x,y);c.rotate(range(-.1,.02));
  shape(c,[[-l*.55,0],[-l*.31,-5],[-l*.25,-8],[-l*.14,-6],[2,-20],[78,-16],[115,-8],[l*.52,2],[l*.20,6],[-l*.14,5]],'#e8d8ad22');c.restore()
 }
 grain(c,8);
 surface(c,0,4.25,-4,16,8.5,false);
 // Shallow overhead return to close a potential sightline between the valance and the sky.
 const edge=canvas(128,8);edge.drawImage(c.canvas,0,0,W,8,0,0,128,8);
 const b=surface(edge,0,8.48,-2.49,16,3.01,false);b.rotation.x=PI*.5;
}
sky();
function evergreen(c,x,y,h,tone,width=.19,lit){
 const w=h*width;
 const count=clamp(Math.floor(h*.107),9,40),shift=range(-.035,.035)*h;
 shape(c,[[x+shift,y-h],[x+h*.014,y],[x-h*.014,y]],tone);
 for(let i=0;i<count;i++){
  let v=(i+.38)/count,l=h*(1-v*.94),x0=x+l*shift/h,y0=y-l,breadth=(.035+v*.96)*w*range(.7,1.22);
  for(let s of [-1,1]){
   const L=breadth*range(.66,1.14)*s,fall=(.006+v*.018)*h+abs(L)*range(.37,.73),z=[[x0-s*.004*h,y0],[x0+L*.35,y0+fall*.38],[x0+L,y0+fall*.85]];
   const n=h>340?9:3;
   const q=range(.076,.21);
   for(let j=n-1;j>=0;j--){
     let f=j/n;z.push([x0+L*f,y0+fall*(.91*f+.23)+range(0,h*(.005+.04*v))],[x0+L*(f-.25/n),y0+fall*(.76*f+.32)])
   }
   z.push([x0,y0+.016*h]);shape(c,z,tone);
   if(lit&&s===1&&R()<.79){
    const fill=[[x0+L*q,y0+fall*q],[x0+L*.47,y0+fall*.37],[x0+L,y0+fall*.85]];
    for(let j=8;j>3;j--)fill.push([x0+L*j/10,y0+fall*(j/11+range(.015,.33))],[x0+L*(j-.21)/10,y0+fall*(j/11+.06)]);
    shape(c,fill,lit)
   }
  }
 }
}
function ridge(phase,z,base,rise,palette,wood){
 const W=2048,H=790,c=canvas(W,H),profiles=[];
 for(let x=0;x<=W;x++){
  const a=x/128-8,y=H-128*(base+rise*Math.pow(abs(a)/7.1,2.06)+rise*(.29+.59*abs(a)/8)*fb(a*.64,phase)+.19*n(a*4,103+phase)+.06*n(a*17,phase+14));
  profiles.push([x,y]);
 }
 shape(c,[[0,H],...profiles,[W,H]],gradient(c,H-128*(base+rise),H,[[0,palette[0]],[.57,palette[1]],[1,palette[2]]]));
 c.save();c.clip();
 for(let i=0;i<320;i++){
  let x=Math.floor(R()*W),y=profiles[x][1]+R()*10;
  shape(c,[[x,y],[x-range(40,200),y+range(85,160)],[x-range(20,50),y+60]],x>1350?'#f2c79308':'#9dccc505');
 }
 c.restore();
 if(wood)for(let i=0;i<750;i++){
  let x=Math.floor(R()*W),y=profiles[x][1]+9,h=range(.22,1.15)*wood*(.32+abs(x/W-.5)*1.49);
  evergreen(c,x,y,h,palette[0],.14)
 }
 grain(c,5);surface(c,0,H/256,z,16,H/128,true,{transparent:false,alphaTest:.49,depthWrite:true})
}
ridge(7,-3.85,1.74,2.08,['#243f52','#607779','#617c78'],0);
ridge(22,-3.67,1.38,1.39,['#1c3944','#37595b','#456166'],58);
ridge(79,-3.44,.98,1.14,['#112e39','#284946','#304b48'],133);
ridge(138,-3.12,.65,1.05,['#0a222a','#1b3336','#253f3a'],209);

// Baked directional tints keep all the pieces in one night-time palette.
function geometry(parent){
 let p=[],colors=[],idx=[],color=new T.Color();
 function face(vertices,col,shade=1){
  const start=p.length/3;
  color.set(col).convertSRGBToLinear().multiplyScalar(shade);
  for(let i=0;i<vertices.length;i++){p.push(...vertices[i]);colors.push(color.r,color.g,color.b);if(i>1)idx.push(start,start+i-1,start+i)}
 }
 function beam(A,B,w,d,col){
  let a=vec(...A),b=vec(...B),v=b.clone().sub(a).normalize(),x=v.clone().cross(abs(v.z)<.97?vec(0,0,1):vec(1,0,0)).normalize(),z=x.clone().cross(v);
  const corners=[];
  for(let q of [a,b])for(let [i,j] of [[1,1],[-1,1],[-1,-1],[1,-1]])corners.push(q.clone().addScaledVector(x,i*w/2).addScaledVector(z,j*d/2).toArray());
  for(let [v,k] of [[[0,1,5,4],.86],[[1,2,6,5],.63],[[2,3,7,6],.54],[[3,0,4,7],1.1],[[4,5,6,7],1.22],[[0,1,2,3],.68]])face(v.map(i=>corners[i]),col,k)
 }
 function done(){
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);
  const m=new T.Mesh(geo,mat({vertexColors:true}));parent.add(m);return m
 }
 return {face,beam,done}
}
function barn(){
 const house=new T.Group();house.position.set(-4.83,.32,-2.13);house.rotation.y=-.38;group.add(house);
 const {face,beam,done}=geometry(house);
 const width=1.84,d=.732,cream='#ebd09f',warm='#bd915c',rust='#58231e',shade='#172331',steel='#3e5059';
 const roof=[[-1.03,1.39],[-.71,2.02],[0,2.31],[.71,2.02],[1.03,1.39]];
 const height=x=>abs(x)<.71?2.31-abs(x)*.29/.71:2.02-(abs(x)-.71)*.63/.32;
 for(let i=0;i<23;i++){
  const a=-width/2+i*.08,b=a+.08;
  face([[a,0,d],[b,0,d],[b,height(b),d],[a,height(a),d]],pick(['#8f3529','#7a3025','#863328','#8d3928','#a5442c']));
  face([[a,0,d+.002],[a+.005,0,d+.002],[a+.005,height(a),d+.002],[a,height(a),d+.002]],'#491b18');
  for(let j=0;j<6;j++){
   let u=a+range(.01,.07),y=range(0,height(b)-.3);face([[u,y,d+.004],[u+.006,y,d+.004],[u,y+range(.06,.35),d+.004]],pick(['#54261c','#bc573c']))
  }
 }
 for(let i=0;i<20;i++){
  const a=-d+i*2*d/20,b=a+2*d/20;
  face([[.92,0,a],[.92,0,b],[.92,1.49,b],[.92,1.49,a]],pick(['#602423','#742823','#802c26','#722622']));
 }
 for(let i=0;i<4;i++){
  const [x0,y0]=roof[i],[x1,y1]=roof[i+1];
  face([[x0,y0,-d-.13],[x1,y1,-d-.13],[x1,y1,d+.13],[x0,y0,d+.13]],i===2?'#586373':steel);
  for(let j=0;j<=11;j++){
   let z=(d+.13)*(j/5.5-1);beam([x0,y0+.01,z],[x1,y1+.01,z],.023,.021,i===2?'#9b8776':'#616c78')
  }
  beam([x0,y0,d+.14],[x1,y1,d+.14],.073,.058,cream);
  beam([x0,y0-.084,d+.09],[x1,y1-.084,d+.09],.03,.05,warm)
 }
 beam([0,2.31,-d-.17],[0,2.31,d+.17],.08,.075,'#a3633e');
 for(let x of [-.919,.919]){
  for(let z of [d,-d])beam([x,0,z],[x,1.495,z],.081,.085,cream);
  beam([x,.08,d],[x,.08,-d],.1,.085,warm)
 }
 beam([-.94,1.386,d+.026],[.94,1.386,d+.026],.087,.05,cream);
 beam([-.94,.085,d+.03],[.94,.085,d+.03],.087,.04,warm);
 for(let s of [-1,1]){
  const a=0,b=.523*s,z=d+.044;
  face([[a,0,z],[b,0,z],[b,1.10,z],[a,1.10,z]],rust);
  for(let i=0;i<6;i++){
    const u=i*b/6;face([[u,.02,z+.01],[u+s*.078,.02,z+.01],[u+s*.078,1.08,z+.01],[u,1.08,z+.01]],pick(['#752821','#892c20','#6d241c','#9d3c28']))
  }
  for(let x of [s*.038,b])beam([x,.014,z+.04],[x,1.095,z+.04],.059,.06,cream);
  for(let y of [.06,1.04])beam([s*.032,y,z+.04],[b,y,z+.04],.059,.06,cream);
  for(let [u,v] of [[1.04,.06],[.06,1.04]])beam([s*.043,u,z+.03],[b,v,z+.03],.049,.04,warm);
  beam([.11*s,1.128,z+.02],[b+.06*s,1.128,z+.02],.031,.058,shade);
  beam([s*.056,.438,z+.074],[s*.056,.58,z+.074],.029,.031,shade);
  for(let y of [.18,.91])beam([s*.494,y,z+.077],[s*.386,y,z+.077],.026,.02,shade)
 }
 beam([-.65,1.185,d+.088],[.65,1.185,d+.088],.075,.081,cream);
 function pane(x,y,w,h,side=false){
  const point=(u,v,e=.06)=>side?[.92+e,y+v,x+u]:[x+u,y+v,d+e];
  face([point(-w,-h),point(w,-h),point(w,h),point(-w,h)],'#ffd069');
  face([point(-w,-h,.061),point(0,-h,.061),point(0,h,.061),point(-w,h,.061)],'#ffedac');
  for(let s of [-1,0,1]){
   let c=s?cream:rust,a=s?.037:.021;
   beam(point(s*w,-h,.088),point(s*w,h,.088),a,a,c);
   beam(point(-w,s*h,.088),point(w,s*h,.088),a,a,c)
  }
  beam(point(-w-.037,-h-.008,.085),point(w+.037,-h-.008,.085),.055,.058,warm)
 }
 pane(0,1.74,.182,.192);
 for(let s of [-1,1])pane(.373*s,.87,.163,.191,true);
 for(let s of [-1,1])beam([s*.589,1.432,d+.049],[s*.218,1.95,d+.049],.03,.035,warm);
 for(let a of [-1,1])for(let b of [-1,1])beam([a*.161,2.205,b*.16],[a*.161,2.595,b*.16],.041,.042,cream);
 for(let a of [-1,1]){
  face([[-.16,2.247,a*.16],[.16,2.247,a*.16],[.16,2.581,a*.16],[-.16,2.581,a*.16]],'#ffc668');
  face([[a*.16,2.247,-.16],[a*.16,2.247,.16],[a*.16,2.581,.16],[a*.16,2.581,-.16]],'#db8e3e');
  for(let i=0;i<5;i++){
   let y=2.31+.06*i;
   beam([-.16,y,.161],[.16,y,.161],.026,.038,rust);
   beam([.161,y,-.16],[.161,y,.16],.026,.038,rust)
  }
  face([[-.26,2.598,.26*a],[.26,2.598,.26*a],[0,2.824,0]],steel);
  face([[.26*a,2.598,-.26],[.26*a,2.598,.26],[0,2.824,0]],'#6b6c69');
  beam([.26*a,2.598,-.26],[.26*a,2.598,.26],.032,.033,cream);
  beam([-.26,2.598,.26*a],[.26,2.598,.26*a],.032,.033,cream);
  beam([0,2.824,0],[.26*a,2.598,.26],.023,.016,warm);
 }
 beam([0,2.76,0],[0,3.115,0],.022,.02,warm);
 beam([-.247,3,0],[.218,3,0],.021,.023,cream);
 face([[.17,2.938,0],[.3,3,0],[.17,3.062,0]],cream);
 face([[-.14,2.956,0],[-.25,2.916,0],[-.25,3.084,0],[-.14,3.044,0]],warm);
 done();
 const g=canvas(128,128);glow(g,64,64,64,'#ff922880');
 for(let [x,y,z,r] of [[0,1.73,.866,1.28],[0,2.45,.23,.78],[.918,.86,.372,.91],[.918,.86,-.372,.86]]){
  let m=surface(g,x,y,z,r,r,true,{blending:T.AdditiveBlending});house.add(m);m.renderOrder=38;
  if(x>.5){m.rotation.y=PI*.5;m.position.x+=.115}
 }
}
barn();
function windmill(){
 const tower=new T.Group(),wheel=new T.Group();
 group.add(tower);tower.position.set(4.97,.35,-2.37);tower.rotation.y=-.23;
 let {face,beam,done}=geometry(tower),wood='#694f3d',amber='#bc9055',edge='#d4af76';
 for(let x of [-1,1])for(let z of [-1,1]){
  let pt=(v,a=x,b=z)=>[a*(.443-v*.333),v*2.928,b*(.443-v*.333)];
  beam(pt(0),pt(1),.09,.086,wood);
  for(let i=0;i<4;i++){
   let u=i/4,v=(i+1)/4;
   beam(pt(u),pt(v,-x),.028,.035,amber);beam(pt(u),pt(v,x,-z),.028,.035,amber);
   if(x===1)beam(pt(u),pt(u,-1),.055,.059,wood);
   if(z===1)beam(pt(u),pt(u,x,-1),.055,.059,wood)
  }
  beam(pt(0,x+.1,z),pt(1,x+.1,z),.016,.015,amber)
 }
 beam([0,2.93,0],[0,3.31,0],.157,.19,wood);
 beam([0,3.14,-.54],[0,3.14,.42],.144,.15,amber);
 for(let i=0;i<8;i++)beam([-.28,1.21+i*.14,.30-i*.016],[.28,1.21+i*.14,.30-i*.016],.025,.032,wood);
 beam([-.34,2.79,.14],[.34,2.79,.14],.06,.49,edge);done();
 tower.add(wheel);wheel.position.set(0,3.14,.484);
 ({face,beam,done}=geometry(wheel));
 const at=(a,r,z=0)=>[cos(a)*r,sin(a)*r,z];
 for(let i=0;i<16;i++){
  const a=i*PI/8,ang=PI/8;
  beam(at(a,.117),at(a,1.066),.025,.03,amber);
  for(let r of [.52,.958])for(let j=0;j<3;j++)beam(at(a+ang*j/3,r,-.02),at(a+ang*(j+1)/3,r,-.02),.021,.029,edge);
  face([at(a,.413),at(a,1.112),at(a+.285,1.19,.173),at(a+.213,.46,.074)],i%2?'#926636':'#b68545');
  face([at(a,.413),at(a,1.112),at(a+.05,1.127,.03),at(a+.04,.42,.014)],'#634537');
  for(let j=0;j<3;j++){
    const b=.104+j*.047;
    face([at(a+b*.78,.465,b*.37),at(a+b,.993,b*.621),at(a+b+.012,.993,b*.65),at(a+b*.78+.007,.463,b*.379)],j%2?'#cc9656':'#9b6935')
  }
  face([at(a,1.013,.005),at(a,1.112,.005),at(a+.285,1.19,.18),at(a+.28,1.08,.18)],'#873d29');
  beam(at(a+.285,1.19,.173),at(a+.213,.46,.074),.022,.019,'#f5de9c');
 }
 for(let [r,z,col] of [[.217,.076,'#55382c'],[.16,.091,'#d69244'],[.089,.11,'#64352a']])face(Array.from({length:24},(_,i)=>at(TAU*i/24,r,z)),col);
 done();return wheel
}
const spinner=windmill();
// Painted tree wings and foliage.
function forest(side){
 const c=canvas(1080,1666),W=1080,H=1666;
 if(side>0){c.translate(W,0);c.scale(-1,1)}
 for(let i=0;i<19;i++){
  const x=range(0,1050),h=range(405,680)-x*.22+350*(1-x/1050)**2;
  evergreen(c,x,H,h,pick(['#18363a','#142f32','#122f33']),.18,'#455447')
 }
 for(let [x,h] of [[93,1560],[294,1360],[433,1020],[649,595],[866,561],[950,417]]){
   evergreen(c,x,H,h*(side===1?.86:.85),pick(['#0b252b','#0b2023','#11282d']),.16,'#32493d')
 }
 grain(c,8);
 surface(c,5.255*side,4.165,-2.93,5.4,8.33,true,{transparent:false,alphaTest:.44,depthWrite:true})
}
forest(-1);forest(1);
function branch(){
 const c=canvas(1200,1140);
 function leaf(x,y,a,len,col){
   const w=len*range(.16,.31);
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.47,-w,len,-w*.2);c.quadraticCurveTo(len*.53,w,0,0);
   c.fillStyle=col;c.fill();line(c,0,0,len*.74,-w*.15,1.1,'#dadd9b4e');c.restore()
 }
 function twig(x,y,a,len,w,k){
  let dx=cos(a)*len,dy=sin(a)*len;
  line(c,x,y,x+dx,y+dy,w,'#0c181b');line(c,x,y-w*.38,x+dx,y+dy-w*.38,w*.20,'#775d38');
  if(k){
   twig(x+dx,y+dy,a+range(-.34,.17),len*.72,w*.71,k-1);
   twig(x+dx*.8,y+dy*.8,a+range(.42,.85)*(R()>.5?1:-1),len*.55,w*.58,k-1)
  }else{
   for(let i=0;i<5;i++)leaf(x+dx*i/4,y+dy*i/4,a+range(.63,1.26)*(i%2?1:-1),range(17,45),pick(['#3e5436','#627340','#23483d','#39654c','#a39656']))
  }
 }
 c.lineCap='round';
 shape(c,[[12,1140],[90,1140],[231,933],[271,617],[303,476],[365,344],[671,207],[760,218],[946,142],[744,195],[651,170],[374,279],[315,222],[355,0],[209,0],[214,245],[64,610]],'#101a1c');
 shape(c,[[90,1140],[167,1031],[248,670],[254,506],[334,330],[651,185],[757,214],[656,202],[368,344],[307,479],[276,625]],'#464029');
 for(let [x,y,a,l,w,k] of [[215,918,-.04,94,24,3],[248,657,-1.99,137,36,4],[274,470,.96,118,28,3],[319,364,-1.97,170,30,4],[334,280,-1.42,202,22,5],[447,272,-.58,135,16,4],[511,261,-.32,176,24,4],[654,197,-1,200,19,4],[742,212,-.14,112,15,4],[843,166,-.58,124,12,4],[752,190,-.05,135,9,3],[510,222,1.05,46,11,3],[213,728,.28,106,19,3]])twig(x,y,a,l,w,k)
 grain(c,9);surface(c,-5.66,6.125,-2.65,5,4.75,true,{transparent:false,alphaTest:.46,depthWrite:true})
}
branch();
// An irregular orb web. Each section dips toward the centre; tiny beads pick up moonlight.
function silk(){
 const c=canvas(1080,1440),O=[548,542];
 c.translate(0,180);
 const A=24,ang=Array.from({length:A},(_,i)=>i*TAU/A+range(-.058,.058)+.014);
 const ring=Array.from({length:A},(_,j)=>range(.89,1.06)*(j===0?.87:1));
 const polar=(j,r)=>[O[0]+cos(ang[j%A])*r*ring[j%A],O[1]+sin(ang[j%A])*r*ring[j%A]];
 function thread(a,b,d,weight,col){
   let mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
   c.beginPath();c.moveTo(...a);c.quadraticCurveTo(mix(mx,O[0],d),mix(my,O[1],d)+1.6,...b);c.strokeStyle=col;c.lineWidth=weight;c.stroke()
 }
 let ends=[[804,541],[807,612],[790,706],[751,757],[733,850],[657,897],[563,941],[474,905],[409,832],[333,738],[275,683],[207,627],[252,542],[249,473],[257,369],[302,278],[378,256],[461,219],[554,180],[651,143],[737,152],[793,224],[814,322],[823,423]];
 for(let j=0;j<A;j++){
   let p=polar(j,255);
   thread(O,p,.001,2.68,'#fff3bde9');
   thread(p,ends[j],.05,2.6,'#e5c27cd0');
   thread(ends[j],ends[(j+1)%A],.08,2.95,'#f5d9a5de')
 }
 for(let [j,q] of [[5,[566,1250]],[6,[526,1027]],[8,[340,1136]],[10,[22,764]],[11,[69,599]],[14,[15,226]],[16,[30,17]],[17,[296,-52]],[19,[678,-73]],[21,[978,-179]]])thread(ends[j],q,.023,2.7,'#fce6aebf');
 for(let j=0;j<A;j++)for(let k=0;k<10;k++){
   let r=23+13*k+1.28*k*k+range(-1,1)+j*.41;
   let a=polar(j,r),b=polar(j+1,r);
   thread(a,b,.026+range(-.008,.009),k<3?1.89:2.92,k===9?'#ffedc0dd':'#eacc90c5');
   if(k>2&&R()>.64){
     let d=range(1.59,5.3);circle(c,...a,d,'#fff4bd');
     if(R()>.79)glow(c,...a,d*7,'#ffe99d88')
   }
 }
 glow(c,...O,47,'#fff7c1a4');circle(c,...O,4.8,'#fffada');
 for(let j of [3,8,11,16,21]){
  let p=polar(j,range(143,234));
  glow(c,...p,29,'#ffca5688');circle(c,...p,4,'#fff9cf');
  line(c,p[0],p[1]-16,p[0],p[1]+16,2.2,'#fff4b5ce');
  line(c,p[0]-14,p[1],p[0]+14,p[1],1.9,'#fff4b5b9')
 }
 return surface(c,-4.62,5.26,-2.36,4.35,4.35*1440/1080)
}
const web=silk();
function field(){
 const c=canvas(2816,340),W=2816,H=340;
 const y=x=>H-85-70*Math.pow(abs(x/W-.5)*2,1.3)+26*n(x/310,.1)-28*n(x/510,.3);
 let p=[[0,H]];for(let x=0;x<=W;x+=4)p.push([x,y(x)]);p.push([W,H]);
 shape(c,p,gradient(c,100,340,[[0,'#9d8956'],[.49,'#625a33'],[1,'#123133']]));
 for(let i=0;i<6800;i++){
   const x=R()*W,u=y(x),v=range(u,H),h=range(3,29),col=pick(v-u<27?['#d29449','#8d853d','#b7a158','#cbad65']:['#908745','#435130','#525e39','#647338','#5e7543']);
   shape(c,[[x-1,v],[x+R()*6,v-h],[x+1.4,v]],col)
 }
 grain(c,8);surface(c,0,.966,-2.853,16,1.932,true,{transparent:false,alphaTest:.46,depthWrite:true});
 const turf=canvas(1024,192);turf.fillStyle=gradient(turf,0,192,[[0,'#264035'],[.5,'#35422a'],[1,'#233622']]);turf.fillRect(0,0,1024,192);
 grain(turf,16);const a=surface(turf,0,.054,-2.35,16,2.733,false);a.rotation.x=-PI*.5;
 const weeds=canvas(1792,92);weeds.fillStyle='#283825';weeds.fillRect(0,62,1792,30);
 for(let i=0;i<5000;i++){
  let x=R()*1792,y=61+R()*31,k=R()*31+11;
  shape(weeds,[[x-1,y],[x+range(-7,12),y-k],[x+2.1,y]],pick(['#5b582e','#5b612f','#404927','#404024','#192d27']))
 }
 grain(weeds,10);surface(weeds,0,.27,-1.711,16,.54,true,{transparent:false,depthWrite:true,alphaTest:.43});
}
field();
function fence(){
 const {beam,face,done}=geometry(group);
 for(let s of [-1,1]){
  let last;
  for(let i=0;i<8;i++){
   let x=s*(2.22+i*.86+range(-.02,.02)),h=range(.54,.73)+.12*i/5,z=-1.06-i*.024;
   let t=range(-.04,.04);
   beam([x,.035,z],[x+t,h,z],.112,.11,'#704432');
   beam([x+.032,.016,z+.051],[x+t+.032,h-.001,z+.055],.017,.014,'#d79b50');
   beam([x+t-.009,h-.017,z],[x+t-.009,h+.014,z],.125,.139,'#ba915c');
   if(last){
    for(let d of [.2,.425]){const z0=z-.074;beam([last.x,last.h*d/.65,z0+.027],[x,h*d/.65,z0],.078,.077,'#805535');beam([last.x,last.h*d/.65+.032,z0+.061],[x,h*d/.65+.032,z0+.034],.016,.012,'#edb964')}
    if(i%3===1)beam([last.x,last.h*.74,z-.125],[x,h*.32,z-.125],.048,.041,'#775137')
   }
   last={x,h,z}
  }
 }
 done()
}
fence();
function foreground(){
 const c=canvas(3072,320),W=3072,H=320;
 c.lineCap='round';
 function stem(x,y,h,a,light){
  c.save();c.translate(x,y);c.rotate(a);
  const col=pick(['#b5843c','#caa453','#ba9353','#ac7a35','#a66424']);
  line(c,0,0,0,-h,1.5,'#bc9345');
  for(let s of [-1,1]){
   let k=R()*.41+.2;shape(c,[[0,-h*k],[s*6,-h*(k+.12)],[s*13,-h*(k+.28)],[s*2.5,-h*(k+.07)]],light?'#92863c':'#5a6a3d');
   for(let i=0;i<6;i++){
    let u=s*range(3.7,6),v=-h*.67-i*5.4;
    shape(c,[[0,v],[u*.92,v-3],[u,v-10],[0,v-3]],i%3?col:'#d3af5c');
    line(c,u,v-9,u*1.1,v-15,.76,'#e4c461')
   }
  }
  c.restore()
 }
 function petals(x,y,r){
  line(c,x+5,H,x,y,1.86,'#5e713a');
  for(let k=0;k<9;k++){let t=k*TAU/9,s=cos(t)*r,d=sin(t)*r*.84;shape(c,[[x,y],[x+s*.64+d*.27,y+d*.64-s*.27],[x+s,y+d],[x+s*.67-d*.29,y+d*.67+s*.29]],k%3?'#edda9b':'#fff4d0')}
  circle(c,x,y,r*.26,'#ce7c23')
 }
 for(let layer=0;layer<3;layer++){
   for(let i=0;i<1800;i++){
    let x=R()*W,height=1-.64*clamp(1-abs(x/W-.5)*3.7),h=(66-14*layer+52*R())*height,y=H+R()*15,w=range(5,16),v=range(-35,44);
    let col=pick(layer===0?['#627032','#526331','#40522c','#989142']:layer===1?['#243f31','#2d533b','#274136','#3c5739']:['#132d29','#122225','#16352a','#1c3e30']);
    shape(c,[[x,y],[x+v*.48,y-h*.62],[x+v,y-h],[x+v*.53+w*.35,y-h*.61],[x+w,y]],col)
   }
   for(let i=0;i<136;i++){
    let x=R()*W,height=1-.81*clamp(1-abs(x/W-.5)*4.3);
    if(R()<.62&&height>.52)stem(x,H,range(60,174)*height,range(-.61,.45),layer===0);
    else if(height>.42&&R()<.5)petals(x,H-range(39,104)*height,range(3.2,9.3));
   }
 }
 grain(c,9);surface(c,0,.833,-.984,16,1.666,true,{transparent:false,alphaTest:.41,depthWrite:true})
}
foreground();
function fireflies(){
 const count=67,coords=new Float32Array(count*3),base=[],texC=canvas(64,64);
 glow(texC,32,32,32,'#ffe07792');circle(texC,32,32,5,'#fff5c6');
 const g=new T.BufferGeometry(),attr=new T.BufferAttribute(coords,3);
 g.setAttribute('position',attr);
 let m=new T.PointsMaterial({size:.19,map:tex(texC),depthWrite:false,transparent:true,toneMapped:false,blending:T.AdditiveBlending,fog:false});
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=41;group.add(obj);
 for(let i=0;i<count;i++)base.push([(R()>.5?1:-1)*range(2.15,6.62),range(.27,1.83)+(R()>.79?range(0,2.31):0),range(-2.4,-1.03),range(0,TAU),range(.45,1.12)]);
 return t=>{
   for(let i=0;i<count;i++){
    const [x,y,z,p,v]=base[i],q=t*v+p;
    coords[i*3]=x+sin(q*.63)*.23;coords[i*3+1]=y+.19*cos(q*.77);coords[i*3+2]=z;
   }
   attr.needsUpdate=true;m.opacity=.78+.18*cos(t*1.8)
 }
}
const fire=fireflies();
function update(t){spinner.rotation.z=.2-.105*t;web.material.opacity=.91+.078*sin(t*.97);fire(t)}
update(0);
return {group,update}
};
