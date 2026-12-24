// The scenery is built from layered, independently lit painted flats and miniature set pieces.
window.makeGarden=function(T){
'use strict';
const group=new T.Group(), PI=Math.PI, TAU=PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(x,a));
let seed=45319;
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
// The garden at sunset.
function sunset(){
 const W=1920,H=1020,c=canvas(W,H),sx=706,sy=510;
 c.fillStyle=gradient(c,0,H,[[0,'#090e23'],[.28,'#1b2043'],[.48,'#444267'],[.59,'#69516d'],[.7,'#df9075'],[.87,'#f1c486'],[1,'#473457']]);c.fillRect(0,0,W,H);
 glow(c,565,599,699,'#e8875fc9',.61);glow(c,996,265,905,'#090d26ba',.72);
 const m=canvas(800,440),data=m.createImageData(800,440);
 for(let y=0,k=0;y<440;y++)for(let x=0;x<800;x++,k+=4){
  const f=x/142,g=y/36+.18*sin(x*.01);
  let q=fb(f,g),d=fb(f*1.88,q*2.36+g*1.71),v=fb(f*1.22+.51*q,d*3+g*3.9);
  const l=clamp((y-90)/222),a=clamp((q*.68+v*.27+d*.68-.024)*5);
  data.data[k]=(1-a)*103+51+95*l;data.data[k+1]=(1-a)*78+42+57*l;data.data[k+2]=(1-a)*70+87+29*l;data.data[k+3]=clamp(a*2.4)*l*122
 }
 m.putImageData(data,0,0);c.drawImage(m.canvas,0,0,W,H);
 for(let i=0;i<380;i++){let x=R()*W,y=R()*502;c.globalAlpha=.53*(1-y/502);circle(c,x,y,range(.35,1.37),'#ffefca')}
 c.globalAlpha=1;glow(c,sx,sy,337,'#ffb366bb');glow(c,sx,sy,170,'#ffb95acf');glow(c,sx,sy,63,'#ffdda5da');
 circle(c,sx,sy,46,gradient(c,sy-46,sy+46,[[0,'#fffbdd'],[.65,'#ffebac'],[1,'#ffd990']]));
 for(let i=0;i<70;i++){
  const x=range(50,W),y=range(463,727),w=range(78,580),h=range(3,15);
  shape(c,[[x-w*.53,y+h],[x-w*.33,y+.1*h],[x-w*.18,y+h*.06],[x,y-h*.36],[x+w*.44,y],[x+w*.52,y+h*.19],[x+w*.12,y+h*.28],[x-w*.31,y+h*.64]],pick(['#ffc7871c','#ffd89424','#d191661f','#ffbe6e2e']))
 }
 for(let i=0;i<8;i++){
   const x=range(609,856),y=300+(x-613)*.42+range(-54,51),r=range(5,15);
   c.beginPath();c.moveTo(x-r,y-6);c.quadraticCurveTo(x-3,y-4,x,y);c.quadraticCurveTo(x+2,y-5,x+r,y-8);c.quadraticCurveTo(x+2,y-7,x,y+3);c.fillStyle='#282037b3';c.fill()
 }
 for(let i=0;i<4;i++){
  let p=[[0,H]];
  for(let x=0;x<=W;x+=2){
   const u=abs(x/W-.5)*2,k=fb(x/164,42+i*13)*68;
   p.push([x,640+37*i-u*u*(144-i*17)+k*1.21+n(x/26,i*7)*10+sin(x*.012+i*3.75)*26+sin(x*.005+i*.63)*31])
  }
  p.push([W,H]);shape(c,p,gradient(c,525,814,[[0,['#694864','#524466','#493c59','#232946'][i]],[1,['#dd9986','#bc8182','#886889','#5b526d'][i]]]))
 }
 c.fillStyle=gradient(c,838,H,[[0,'#8d6568'],[.44,'#363248'],[1,'#181e31']]);c.fillRect(0,839,W,182);
 glow(c,sx,872,217,'#ffb56b9c',.49);
 for(let i=0;i<1738;i++){
  let x=R()*W,y=range(834,H),w=range(7,69);
  line(c,x-w*.5,y,x+w*.5,y,range(.4,2.6),Math.abs(x-sx)<range(15,184)?'#ffd88b8a':pick(['#df94ac2d','#2a244644','#63496855']))
 }
 grain(c,7);surface(c,0,4.25,-4,16,8.5,false);
 const e=canvas(32,8);e.drawImage(c.canvas,0,0,W,8,0,0,32,8);
 surface(e,0,8.48,-2.49,16,3.01,false).rotation.x=PI*.5
}
sunset();
function shore(){
 let c=canvas(1760,394);
 for(let i=0;i<4;i++){
  let y=363+i*11;
  for(let j=0;j<133;j++){
   const x=R()*1760,w=range(11,84),h=range(29,81)+94*(abs(x-880)/880)**3,trunk=pick([['#584358','#59445c'],['#332d47','#3e344a'],['#28283e','#2f2c3e'],['#1c2536','#262440']][i]);
   for(let k=0;k<14;k++){
    let xx=x+range(-.56,.56)*w,yy=y-h*R()*.49,r=w*range(.081,.294);
    circle(c,xx,yy,r,trunk);
    for(let q=0;q<8;q++)circle(c,xx+cos(q*.871)*r,yy+sin(q*.871)*r,r*(.15+.14*cos(q*.618)),trunk)
   }
  }
 }
 c.fillStyle='#252331';c.fillRect(0,361,1760,33);grain(c,6);
 surface(c,0,3.185,-3.8,16,3.58,true,{transparent:false,alphaTest:.41,depthWrite:true})
}
shore();
// Classic lakeside timber pavilion with tiled, upturned eaves and hanging lanterns.
function pavilion(){
 const anchor=new T.Group();anchor.position.set(4.61,1.15,-2.79);anchor.rotation.y=-.29;group.add(anchor);
 let {beam,face,done}=geometry(anchor);
 const copper='#cf9658',dark='#2b202f',wood='#672e24',gold='#eec482',lacquer='#8d3626';
 function roof(y,s){
  let pt=(a,b,side)=>{
   let x=a*(.82*b+.16),h=.55+.72*(1-b)**2+a*a*.253*b*b+.04*abs(a)*(b+.5),z=.82*b+.16;
   return [(x*cos(side)-z*sin(side))*s,y+h*s,(z*cos(side)+x*sin(side))*s]
  };
  for(let k=0;k<4;k++){
   let p=(a,b)=>pt(a,b,k*PI/2);
   for(let i=-12;i<12;i++){
    let x=i/12,l=(i+1)/12;
    for(let j=0;j<7;j++){
     let a=j/7,b=(j+1)/7;
     face([p(x,a),p(l,a),p(l,b),p(x,b)],pick(['#253448','#293749','#263546']),(.92-.41*b)*(k===0?1.28:.69));
     if(k<2&&i%2===0){
      const start=p(x,a),end=p(x,b);start[1]+=.007;end[1]+=.007;
      beam(start,end,.015*s,.023*s,'#4a505a')
     }
    }
    let e=p(x,1),f=p(l,1);
    beam(e,f,s*.114,s*.105,'#492434');e[1]+=.064*s;f[1]+=.064*s;
    beam(e,f,s*.025,s*.091,copper);e[1]-=.183*s;f[1]-=.183*s;
    beam(e,f,.067*s,.06*s,wood);e[1]-=.05*s;f[1]-=.05*s;beam(e,f,.023*s,.067*s,copper);
    let v=p(x,.65);beam(e,v,.033*s,.033*s,'#9b5440')
   }
   for(let i=0;i<12;i++){
    let x=i/12,l=(i+1)/12;
    let e=p(-1,x),f=p(-1,l);e[1]+=.037*s;f[1]+=.037*s;
    beam(e,f,.067*s,.05*s,'#5a5262');e[1]+=.025*s;f[1]+=.025*s;beam(e,f,.025*s,.032*s,copper)
   }
   let e=p(-1,1),f=p(-1,1.14);f[1]+=.129*s;
   beam(e,f,.055*s,.051*s,copper);
   let post=(u,v,w)=>[(u*cos(k*PI/2)-w*sin(k*PI/2))*s,y+v*s,(w*cos(k*PI/2)+u*sin(k*PI/2))*s];
   for(let x of [-.68,0,.68]){
    beam(post(x,0,.65),post(x,.46,.65),.065*s,.072*s,lacquer);
    beam(post(x,.33,.65),post(x*.77,.57,.65),.058*s,.069*s,wood);
    beam(post(x-.084,.36,.65),post(x+.084,.36,.65),.063*s,.16*s,'#895440')
   }
   beam(post(-.78,.196,.65),post(.78,.196,.65),s*.29,s*.04,dark);
   beam(post(-.85,.33,.686),post(.85,.33,.686),s*.028,s*.053,gold);
   for(let x of [-.31,.31]){
    beam(post(x,.174,.68),post(x,.31,.68),.54*s,.023*s,'#ffc877');
    for(let j=-3;j<4;j++)beam(post(x+j*.088,.082,.716),post(x+j*.088,.3,.716),.022*s,.018*s,wood)
   }
  }
 }
 roof(1.13,1.58);
 for(let x of [-.944,.944])for(let z of [-.95,.95]){
  beam([x,.1,z],[x,1.35,z],.12,.12,wood);
  beam([x,.1,z+.059],[x,1.35,z+.059],.067,.031,lacquer);
  beam([x,.091,z],[x,.234,z],.194,.17,'#9b867d');
  beam([x,.88,z],[x,1.05,z],.14,.145,'#ad603c');
  beam([x*.65,1.14,z],[x,.84,z],.07,.056,copper)
 }
 for(let k=0;k<3;k++)beam([-1.42+.066*k,.045+k*.086,0],[1.42-.066*k,.045+k*.086,0],.097,2.34-k*.13,k===1?'#775552':'#473b44');
 for(let x of [-.57,0,.57]){
  beam([x,.27,-.19],[x,1.47,-.19],.513,.027,'#f3ab6a');
  for(let k=-3;k<=3;k++)beam([x+k*.077,.27,-.15],[x+k*.077,1.47,-.15],.026,.041,wood);
  for(let y of [.54,.92,1.11,1.35])beam([x-.286,y,-.148],[x+.286,y,-.148],.024,.036,wood)
 }
 for(let z of [1.063,-1.063]){
  for(let i=-9;i<=9;i++)beam([i*.134,.253,z],[i*.134,.492,z],.041,.052,wood);
  beam([-1.31,.495,z],[1.31,.495,z],.068,.064,wood);
  beam([-1.31,.528,z],[1.31,.528,z],.025,.058,copper)
 }
 for(let k=0;k<16;k++){
  let a=k*TAU/16,b=(k+1)*TAU/16;
  face([[0,3.502,0],[.42*cos(a),3.168,.42*sin(a)],[.42*cos(b),3.168,.42*sin(b)]],'#4b444d');
  face([[0,3.773,0],[.143*cos(a),3.527,.143*sin(a)],[.143*cos(b),3.527,.143*sin(b)]],copper)
 }
 beam([0,3.33,0],[0,3.95,0],.053,.053,gold);
 let halo=canvas(96,96);glow(halo,48,48,47,'#ff8f399d');
 for(let x of [-1.382,1.382]){
  let z=1.28;
  beam([x,1.41,z],[x,2.18,z],.017,.014,copper);
  for(let k=0;k<12;k++){
   const a=k*PI/6,b=(k+1)*PI/6,p=(a,y,r)=>[x+cos(a)*r,y,z+sin(a)*r];
   for(let j=0;j<6;j++){
    const y=1.36+j*.062,h=1.36+(j+1)*.062,r=.069+sin(j*PI/6)*.056,r1=.069+sin((j+1)*PI/6)*.056;
    face([p(a,y,r),p(a,h,r1),p(b,h,r1),p(b,y,r)],k%2?'#ffc35f':'#ff8a3c')
   }
  }
  beam([x,1.36,z],[x,1.145,z],.032,.029,copper);
  for(let y of [1.34,1.74])beam([x-.077,y,z],[x+.077,y,z],.046,.15,'#a65c39');
  let l=surface(halo,x,1.54,z+.181,1.48,1.45,true,{blending:T.AdditiveBlending});anchor.add(l)
 }
 done()
}
pavilion();
function footbridge(){
 const {beam,face,done}=geometry(group);
 const p=(u,v,z)=>[-3.7+u*6.9,.98+sin(PI*u)*.78+v,z];
 for(let i=0;i<28;i++){
  let x=i/28,y=(i+1)/28;
  face([p(x,-.32,-2.56),p(y,-.32,-2.56),p(y,0,-2.56),p(x,0,-2.56)],i%2?'#67515c':'#514552');
  beam(p(x,0,-2.52),p(y,0,-2.52),.077,.096,'#b79780');
  beam(p(x,-.31,-2.56),p(y,-.31,-2.56),.052,.12,'#806470');
  for(let h of [.14,.34])beam(p(x,h,-2.51),p(y,h,-2.51),.047,.047,'#876578');
  beam(p(x,0,-2.51),p(x,.38,-2.51),.063,.061,'#a4867c');
  if(i%4===0){beam(p(x,0,-2.51),p(x,.457,-2.51),.119,.112,'#a88778');beam(p(x,.434,-2.51),p(x,.483,-2.51),.153,.128,'#edc49a')}
 }
 done()
}
footbridge();
// Overhanging maples and pine boughs printed on deep wings.
function grove(side){
 const c=canvas(976,1100);if(side===1){c.translate(976,0);c.scale(-1,1)}
 function branch(x,y,a,len,w,q){
   c.lineCap='round';const u=x+cos(a)*len,v=y+sin(a)*len;
   line(c,x,y,u,v,w,'#1b1927');line(c,x-w*.32,y,u-w*.39,v,w*.1,'#885737');
   if(q){
    branch(u,v,a+range(-.28,.27),len*.681,w*.73,q-1);
    branch(mix(x,u,.79),mix(y,v,.79),a+range(.39,.81)*(R()>.48?1:-1),len*.621,w*.59,q-1)
   }else{
    const b=range(29,85),autumn=side===1||y<511;
    for(let i=0;i<84;i++){
     const r=b*Math.sqrt(R()),t=R()*TAU;
     let xx=u+cos(t)*r,yy=v+sin(t)*r*.44,r0=range(3,13);
     const z=yy<v-r*.25&&R()>.42;
     let tone=autumn?pick(z?['#b26239','#d28f41','#943e2e']:['#652637','#822c2f','#812b2f','#542536','#6d2830']):pick(z?['#525239','#976638','#6c5f3a']:['#242a34','#171c29','#25282c','#32323b']);
     shape(c,[[xx,yy-r0*.53],[xx+r0,yy],[xx,yy+r0*.59],[xx-r0,yy]],tone)
    }
   }
 }
 branch(117,1132,-1.64,405,76,6);
 branch(117,812,-.939,201,35,5);branch(184,990,-.716,243,38,6);
 if(side===-1)branch(93,331,-.348,203,33,5);
 grain(c,7);surface(c,side*4.326,4.139,-3.462,7.338,8.278,true,{transparent:false,alphaTest:.42,depthWrite:true})
}
grove(-1);grove(1);
const tones=[['#8e410a','#da8619','#fbb62a','#ffe380','#ffdc80'],['#825437','#bd987b','#e7ccaf','#fff7e7','#fffdf3'],['#771f0c','#b03410','#e96714','#ffad53','#ffc889'],['#a26500','#f3ae08','#ffdd34','#fff783','#ffffbc']];
function chrysanthemum(k){
 let c=canvas(184,184);c.translate(92,92);c.rotate(R()*TAU);
 const palette=tones[k];
 for(let layer=0;layer<7;layer++){
  const count=30-layer*3.55,base=82-layer*10.2;
  circle(c,0,0,base*.75,palette[0]);
  for(let i=0;i<count;i++){
   const l=base*range(.89,1.076),w=(11-layer*.95)*range(.74,1.27),start=l*.27,sweep=range(-.19,.25)*l;
   c.save();c.rotate(i*TAU/count+layer*1.3);
   c.beginPath();c.moveTo(0,start);c.bezierCurveTo(-w*.77,l*.73,sweep-w*1.18,l,sweep,l);c.bezierCurveTo(sweep+w*1.04,l,w*.61,l*.62,0,start);
   c.fillStyle=gradient(c,start,l,[[0,palette[0]],[.42,palette[1]],[.86,palette[2]],[1,palette[3]]]);c.fill();
   c.beginPath();c.moveTo(0,start);c.bezierCurveTo(-w*.4,l*.78,sweep-w*.67,l,sweep,l);
   c.strokeStyle=palette[3]+'ac';c.lineWidth=1.35;c.stroke();c.restore()
  }
 }
 circle(c,0,0,11,palette[1]);for(let i=0;i<51;i++){
  let a=R()*TAU,r=R()*9;circle(c,r*sin(a),r*cos(a),range(.6,1.96),pick([palette[2],palette[3],palette[1]]))
 }
 grain(c,8);return c.canvas
}
let chrys=tones.map((_,i)=>chrysanthemum(i));
function bed(layer){
 let W=2048,H=339,c=canvas(W,H);
 const h=x=>H-38-29*(2-layer)-(layer<2?145:49)*clamp((abs(x/W-.5)-.063)*3.4)-23*n(x/187,layer*42)-12*sin(x*.008);
 let pts=[[0,H]];for(let x=0;x<=W;x+=8)pts.push([x,h(x)+17]);pts.push([W,H]);shape(c,pts,'#172723');
 for(let i=0;i<3353;i++){
  let x=R()*W,y=range(h(x),H),w=range(5,18),l=range(11,56),a=range(-1.26,1.26),dx=sin(a)*l,dy=-cos(a)*l;
  shape(c,[[x,y],[x+dx*.56-w*.51,y+dy*.58],[x+dx,y+dy],[x+dx*.5+w*.61,y+dy*.72]],pick(['#23372d','#3a4431','#646234','#122722','#304333','#2e3b28','#1e382d']));
  line(c,x,y,x+dx,y+dy,.93,'#cabc5970')
 }
 for(let i=0;i<(layer===0?1200:layer===1?440:130);i++){
  let x=range(10,W-10),e=h(x),r=range(4,12)+layer*2.3;
  if(abs(x/W-.5)<.16&&R()>.43)continue;
  let y=e+range(-9,(H-e)*.72),k=Math.floor(2+sin(x*.025)*.86+sin(x*.013)*.54+range(-.83,.83))&3;
  c.drawImage(chrys[k],x-r,y-r,r*2,r*range(1.36,2));
 }
 if(layer===0){
  c.globalCompositeOperation='source-atop';c.fillStyle='#2517394d';c.fillRect(0,0,W,H)
 }
 grain(c,6);
 let z=[-3.18,-2.02,-1.02][layer];
 const pad=layer===0?.45:layer===1?.21:0;
 surface(c,0,1.324-pad,z,16,2.648,true,{transparent:false,depthWrite:true,alphaTest:.438})
}
bed(0);bed(1);bed(2);
const blooms=[];
function bouquet(side){
 const base=new T.Group();base.position.set(side*4.37,0,-1.278);group.add(base);
 let {face,beam,done}=geometry(base);
 function flower(x,y,z,r,k){
  const stem=[[x+side*.177,0,z-.11],[x+side*.12,y*.58,z-.028],[x,y,z]];
  beam(stem[0],stem[1],.023,.022,'#617132');beam(stem[1],stem[2],.018,.018,'#637133');
  const anchor=new T.Group();
  anchor.position.set(x,y,z);anchor.rotation.x=range(-.56,.09);anchor.rotation.z=R()*TAU;anchor.rotation.y=range(-.35,.27)-side*.076;base.add(anchor);
  const pet=geometry(anchor),pal=tones[k];
  const polar=(a,u,d)=>[cos(a)*r*u,sin(a)*r*u,r*d];
  for(let m=0;m<6;m++){
   const q=27-m*3,u=1-m*.131;
   for(let j=0;j<q;j++){
    let a=TAU*j/q+m*1.44+range(-.034,.034),l=u*range(.89,1.042),w=PI/q*1.37,b=range(-.23,.19),e=.55-m*.102;
    const f=(t,s)=>{
      const d=.09+.405*t*t-.16*sin(PI*t)+m*.069+t*e*.31;
      const A=a+b*t+s*w*(1.07+.17*sin(PI*t)-.9*t**8);
      return polar(A,l*(.12+.9*t)*(1-.059*s*s),d+s*s*.052)
    };
    let shade=range(.77,1.004);
    for(let i=0;i<4;i++){
      const p=i*.25,o=p+.25;
      for(let s of [-1,1]){
       let last=f(o,s);pet.face([f(p,0),f(p,s),last,f(o,0)],pal[i],shade*(s===1?.79:1.05));
      }
    }
   }
  }
  for(let j=0;j<21;j++){let a=j*TAU/21;pet.face([[0,0,r*.81],polar(a,.199,.729),polar(a+.34,.199,.729)],j%2?'#ffc02e':'#ec831c')}
  pet.done();blooms.push({anchor,v:range(.32,.81),t:range(0,TAU),orig:anchor.rotation.x})
 }
 for(let i=0;i<7;i++){
   let x=(-2.17+i*.581)*side;
   flower(x,[.45,.81,1.27,1.54,1.09,1.86,1.37][i]+range(-.09,.065),range(-.085,.062),[.18,.22,.269,.38,.31,.42,.3][i],[1,2,0,1,2,3,0][(i+(side>0?2:0))%7])
 }
 done()
}
bouquet(1);bouquet(-1);
function update(t){
 for(let b of blooms)b.anchor.rotation.x=b.orig+.046*sin(t*b.v+b.t)
}
return {group,update}
};
