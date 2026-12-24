/* 玉兰 · 曲面花被与木枝。局部坐标以展示面为正 Z，所有纹理均在本机生成。 */
window.makeMagnolia=function(T){
 'use strict';
 const group=new T.Group(),branch=new T.Group(),plant=new T.Group(),flowers=[],V=(...v)=>new T.Vector3(...v),pi=Math.PI,TAU=pi*2;
 let seed=638437;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rand=(a,b)=>a+rng()*(b-a),mix=(a,b,k)=>a+(b-a)*k;
 const tint=(a,b,t=0)=>new T.Color(a).lerp(new T.Color(b||a),Math.min(1,Math.max(0,t)));
 const Y=V(0,1,0),X=V(1,0,0),Z=V(0,0,1);
 group.add(branch);branch.position.set(3.29,-3.64,-.4);branch.add(plant);plant.position.copy(branch.position).multiplyScalar(-1);
 function paper(type){
  const canvas=document.createElement('canvas'),w=canvas.width=256,h=canvas.height=512,c=canvas.getContext('2d');
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  function line(x,y,x1,y1,dx,dy,c1,r){
   c.strokeStyle=c1;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+x1)*.5+dx,(y+y1)*.5+dy,x1,y1);c.stroke();
  }
  if(type===0){
   for(let i=0;i<820;i++){
    let x=rand(-5,261),y=rand(-60,390);
    line(x,y,x+rand(-9,9),y+rand(50,340),rand(-16,16),0,'rgba(150,70,50,'+rand(.01,.095)+')',rand(.12,1.5))
   }
   for(let i=0;i<41;i++){
    let x=i*6.4;
    line(x,-2,x+rand(-6,6),515,rand(-10,10),0,'rgba(135,73,49,.08)',.7)
   }
   line(128,-3,127,515,-.3,0,'rgba(202,145,110,.15)',2);
   for(let i=0;i<2;i++){let x=i*255;line(x,0,x,514,0,0,'rgba(156,84,51,.48)',2)}
  }else if(type===1){
   for(let i=0;i<2;i++)for(let j=0;j<13;j++){
    const s=i?1:-1,y=j*41+rand(-4,4),l=75+rand(0,12);
    line(128,y,128+133*s,y+l,41*s,-17,'rgba(64,59,46,.45)',2);
    line(128,y+1,128+133*s,y+l+1,41*s,-17,'rgba(255,251,188,.75)',1);
    for(let k=0;k<9;k++)line(128,y+4*k,128+133*s,y+l+4*k,41*s,-17,'rgba(24,48,36,.17)',rand(.4,1.4));
   }
   line(128,-2,128,512,0,0,'rgba(83,63,32,.5)',5);line(128,0,128,512,0,0,'#ffffc8',2.6)
  }else{
   for(let i=0;i<1400;i++){
    const x=rand(-2,w),y=rand(-30,h);line(x,y,x+rand(-8,8),y+rand(7,220),rand(-9,9),0,'rgba(50,21,9,'+rand(.04,.42)+')',rand(.4,5))
   }
   for(let i=0;i<330;i++){
    const x=rand(0,w),y=rand(0,h);line(x,y,x+rand(1,10),y+rand(-2,3),0,0,'rgba(242,219,163,.48)',rand(1,4))
   }
  }
  let data=c.getImageData(0,0,w,h),p=data.data;
  for(let i=0;i<p.length;i+=4){let d=(rng()-.61)*(type===2?50:17);p[i]+=d;p[i+1]+=d;p[i+2]+=d}
  c.putImageData(data,0,0);const map=new T.CanvasTexture(canvas);map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;return map
 }
 // The paper ground softly backlights translucent petals. Evaluate the normal after unfurling.
 const vs=`
 attribute vec3 bud;attribute vec3 pigment;
 uniform float opening;
 varying vec3 col;varying vec2 tc;varying vec3 eye;
 void main(){tc=uv;col=pigment;vec4 p=modelViewMatrix*vec4(mix(bud,position,opening),1.);eye=p.xyz;gl_Position=projectionMatrix*p;}
 `;
 const fs=`
 uniform sampler2D ink;
 uniform float kind;
 varying vec3 col;varying vec2 tc;varying vec3 eye;
 void main(){
  vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
  vec3 l=normalize(vec3(-.64,.78,.45));
  float nd=dot(l,n);
  vec3 tone=texture2D(ink,tc).rgb;
  float rim=pow(1.-abs(n.z),2.0);
  vec3 rgb=col*tone;
  if(kind<.5){
   float h=smoothstep(.06,.65,tc.y);
   rgb*=vec3(.92,.886,.88)+.136*nd+.042*h+.03*rim;
   rgb+=vec3(.062,.03,.017)*rim+.03*max(nd,0.);
  }else if(kind<1.5){
   rgb*=.86+.32*nd;
   rgb+=vec3(.28,.22,.115)*rim+.05*max(0.,nd);
  }else if(kind<2.5){
   rgb*=.84+.44*nd;rgb+=vec3(.085,.053,.025)*rim;
  }else{rgb=col*(.92+.17*nd);}
  gl_FragColor=vec4(rgb,1.);
 }
 `;
 const maps=[paper(0),paper(1),paper(2)];
 function batch(kind){
  const pos=[],bud=[],col=[],uv=[],indices=[];
  function patch(rows,cols,fn){
   const o=pos.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const [p,t,b,u=i/cols,v=j/rows]=fn(i/cols,j/rows);
    pos.push(p.x,p.y,p.z);col.push(t.r,t.g,t.b);uv.push(u,v);
    const q=b||p;bud.push(q.x,q.y,q.z);
    if(i<cols&&j<rows){let k=o+j*(cols+1)+i;indices.push(k,k+1,k+cols+1,k+cols+1,k+1,k+cols+2)}
   }
  }
  function finish(parent){
   const geo=new T.BufferGeometry();
   for(let [name,arr,n] of [['position',pos,3],['uv',uv,2],['pigment',col,3],['bud',bud,3]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,n));
   geo.setIndex(indices);
   const uniforms={ink:{value:maps[kind]||maps[0]},opening:{value:1},kind:{value:kind}};
   const mat=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,extensions:{derivatives:true}});
   let obj=new T.Mesh(geo,mat);obj.frustumCulled=false;parent.add(obj);return uniforms.opening
  }
  return {patch,finish}
 }
 const wood=batch(2),foliage=batch(1),pistils=batch(3);
 function axis(n,up=X){
  let u=up.clone().addScaledVector(n,-up.dot(n)).normalize();return [u,n.clone().cross(u).normalize()]
 }
 function rod(points,r1,r2,batch=wood,color=0x865135,rows=20,cols=9){
  let path=new T.CatmullRomCurve3(points),axes=path.computeFrenetFrames(rows,false);
  let offset=rng()*6;
  batch.patch(rows,cols,(u,t)=>{
   let a=u*TAU,j=Math.round(t*rows),s=Math.cos(a),q=Math.sin(a);
   let r=mix(r1,r2,t)*(1+.054*Math.sin(5*a+4*t)+.047*Math.sin(14*t+offset));
   let p=path.getPointAt(t).addScaledVector(axes.normals[j],r*s).addScaledVector(axes.binormals[j],r*q);
   return [p,tint(color,0xb5874a,batch===wood?t*.3:0),null,u,t*(batch===wood?2:1)]
  })
 }
 function ball(batch,c,n,r,h,c1,c2,rows=5,cols=8){
  let [u,v]=axis(n,Math.abs(n.x)>.84?Y:X);
  batch.patch(rows,cols,(a,t)=>{
   const angle=(t-.5)*pi,b=a*TAU,d=r*Math.cos(angle)*(1-.19*Math.sin(angle));
   return [c.clone().addScaledVector(n,h*Math.sin(angle)).addScaledVector(u,d*Math.cos(b)).addScaledVector(v,d*Math.sin(b)),tint(c1,c2,t)]
  })
 }
 // A few angular nodes interrupt the sweep of the older wood.
 function stem(points,r1,r2){
  const path=points.map(p=>V(...p));
  rod(path,r1,r2,wood,0x915b40,path.length*5,11);
  for(let k=1;k<path.length-1;k++){
   let n=path[k+1].clone().sub(path[k-1]).normalize(),r=mix(r1,r2,k/(path.length-1));
   ball(wood,path[k],n,r*1.14,r*1.5,0x633924,0xac8454)
  }
 }
 stem([[3.33,-3.68,-.41],[2.49,-2.63,-.24],[2.21,-2.43,-.19],[1.78,-1.89,-.19],[1.22,-1.52,-.24],[.67,-.96,-.14],[.24,-.78,-.09],[-.43,-.22,.03],[-1.11,.37,-.44],[-1.44,1.02,-.49],[-1.39,1.43,-.43]],.17, .036);
 stem([[1.85,-1.97,-.2],[1.62,-1.32,-.29],[1.6,-.61,-.34],[1.79,.16,-.35],[1.72,.7,-.55],[1.23,1.24,-.67],[1.16,1.79,-.77],[.93,2.31,-.73]],.085,.02);
 stem([[1.76,.43,-.42],[2.11,.87,-.56],[2.34,1.21,-.51],[2.38,1.75,-.53]],.04,.014);
 stem([[1.58,-.67,-.3],[1.42,-.47,-.05],[1.43,-.15,.13]],.055,.042);
 stem([[-.15,-.45,.02],[-.35,-.42,.18],[-.48,-.19,.35]],.067,.046);
 stem([[1.28,-1.55,-.23],[.73,-1.66,-.3],[.07,-1.49,-.25],[-.5,-1.55,-.04],[-1.18,-1.36,-.04],[-1.66,-1.39,-.16],[-2.25,-1.23,-.11]],.071,.016);
 stem([[-1.41,1.08,-.48],[-1.17,1.67,-.53],[-.77,2.25,-.41],[-.48,2.4,-.31],[-.33,2.72,-.29]],.044,.015);
 stem([[2.35,-2.54,-.19],[2.03,-2.15,.17],[1.67,-2.11,.29],[1.21,-2.16,.35]],.061,.023);
 stem([[-.92,.21,-.38],[-1.42,.31,-.37],[-1.8,.53,-.32],[-2.13,.64,-.29]],.042,.02);
 stem([[-.55,-1.52,-.04],[-.88,-1.54,.02],[-1.09,-1.85,.03]],.032,.012);
 function leaf(start,dir,width,twist=0,shade=0){
  let root=V(...start),d=V(...dir),len=d.length(),n=d.clone().normalize(),side=n.clone().cross(Z).normalize().applyAxisAngle(n,twist),face=side.clone().cross(n).normalize();
  const bend=rand(-.17,.22)*len,sweep=rand(-.23,.25)*len,cup=rand(.09,.29);
  let hue=[0x276c57,0x265446,0x6b925c,0x156664,0x406b37][shade];
  foliage.patch(18,12,(u,t)=>{
   let x=2*u-1,s=Math.sin(pi*t),w=width*Math.pow(s,.8)*(.76+.43*t)*(1+.016*Math.sin(t*50));
   let p=root.clone().addScaledVector(d,t).addScaledVector(side,x*w+bend*s).addScaledVector(face,sweep*s+w*(cup*Math.abs(x)+x*.33*Math.sin(t*6+twist)));
   let c=tint(0x142c25,hue,.32+.66*Math.sin(pi*t*.8)).lerp(tint(0xbbc879),.48*t*t);
   c.multiplyScalar(1+x*.18+Math.sin(t*61+Math.abs(x)*.87)*.048);
   if(Math.abs(x)<.005)c.lerp(tint(0xe4bf73),.42);
   return [p,c]
  })
 }
 [
  [[1.7,-2.13,.29],[-1.43,-.5,.33],.34,-.47,3],[[1.6,-2.09,.29],[-.88,-1.14,.16],.28,.64,0],[[1.21,-2.15,.35],[-.52,.11,.24],.13,.85,2],
  [[2.19,-2.4,-.13],[.6,1.21,.04],.34,.34,1],[[2.22,-2.41,-.15],[.99,.68,.12],.19,-.69,0],[[2.31,-2.47,.02],[.21,-.79,.13],.21,.56,4],
  [[1.5,-.41,.01],[.5,-.81,.48],.28,-.39,3],[[1.5,-.36,.01],[-.81,-.57,.5],.22,.29,2],[[1.6,-.72,-.32],[-.92,.21,-.2],.23,-.26,1],
  [[1.76,.32,-.42],[.99,.73,-.03],.23,-.37,0],[[2.12,.89,-.51],[.16,.76,.16],.16,.68,2],
  [[1.23,1.2,-.67],[-.65,.91,.19],.21,.53,0],[[1.16,1.77,-.77],[.41,.88,-.05],.19,-.6,1],[[1.15,1.89,-.76],[-.68,.16,.28],.16,.13,2],
  [[-.55,-1.52,-.04],[-.79,.43,.08],.21,-.3,1],[[-1.19,-1.36,-.04],[-1.15,-.53,.14],.21,.58,0],[[-1.09,-1.85,.03],[-.53,-.48,.18],.21,-.49,3],
  [[-1.7,-1.4,-.16],[-.61,.54,.04],.16,-.57,2],[[.43,-1.58,-.28],[-.58,-.8,.06],.23,.28,4],
  [[-1.76,.5,-.34],[-1.08,-.27,-.28],.27,.38,0],[[-1.9,.56,-.31],[-.66,.53,.09],.15,-.16,2],[[-1.36,1.19,-.45],[-.76,-.21,.21],.22,-.52,1],
  [[-1.15,1.69,-.53],[.91,.49,.11],.2,-.74,0],[[-.74,2.25,-.41],[-.48,.74,-.11],.16,.55,2],
  [[-.42,-.28,.26],[.83,-.71,.48],.24,-.48,1],[[.31,-.78,-.15],[.64,-.16,.28],.22,.4,0]
 ].forEach(a=>leaf(...a));

 function bloomAt(base,dir,scale,openAt,rose,num){
  const c=V(...base),n=V(...dir).normalize(),[u,v]=axis(n),petals=batch(0);
  function radial(a){return u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))}
  ball(wood,c,n,.103*scale,.134*scale,0x654021,0xb69356);
  ball(pistils,c.clone().addScaledVector(n,.095*scale),n,.145*scale,.121*scale,0x983935,0xec947d,8,14);
  const golden=2.399963;
  let center=c.clone().addScaledVector(n,.18*scale);
  ball(pistils,center,n,.105*scale,.235*scale,0x9a4531,0xeed37a,8,12);
  const count=num>0?62:28;
  for(let j=0;j<count;j++){
   const r=radial(j*golden),k=j/count,base=c.clone().addScaledVector(n,scale*(.054+.13*k));
   const h=rand(.14,.22)*scale,g=r.clone().multiplyScalar((.16-.065*k)*scale);
   const top=base.clone().add(g).addScaledVector(n,h),dir=g.clone().addScaledVector(n,h).normalize();
   rod([base,base.clone().addScaledVector(g,.63).addScaledVector(n,h*.26),top],.011*scale,.006*scale,pistils,0xd08737,3,4);
   ball(pistils,top,dir,.017*scale,.046*scale,0xb64820,0xffdf7c,4,5)
  }
  for(let j=0;j<count;j++){
   let f=j/count,a=Math.pow(1-f,.65)*.071*scale;
   let r=radial(j*golden),p=center.clone().addScaledVector(r,a).addScaledVector(n,(.065+.184*f)*scale);
   ball(pistils,p,r,.019*scale,.043*scale,0x865332,0xf4ce73,3,4)
  }
  const off=rand(0,pi)+(base[0]===1.43 ? .61 : 0);
  for(let layer=0;layer<3;layer++){
   const len=[1.17,1.21,.90][layer],w=[.47,.5,.385][layer],digits=layer===2?3:4;
   for(let j=0;j<digits;j++){
    let a=off+TAU*(j/digits+.124*layer)+rand(-.075,.075),r=radial(a),s=radial(a+.5*pi);
    let l=len*scale*rand(.93,1.09),b=w*scale*rand(.91,1.11),curl=rand(.85,1.1),tw=rand(-.25,.23),shift=rand(-.14,.14);
    let a0=[1.14,.92,.765][layer]+rand(-.092,.091),slope=[.71,.56,.12][layer]*curl,stain=rand(-.06,.12);
    let base=c.clone().addScaledVector(r,(.094-.026*layer)*scale).addScaledVector(n,.049*scale*layer);
    let lower=tint(0xd36359,0xca4264,rose),middle=tint(0xffd8c9,0xff99b4,rose),upper=tint(0xfffff5,0xffeeed,rose);
    petals.patch(num?23:17,num?16:12,(x,t)=>{
     let y=2*x-1,f=Math.sin(t*pi),width=b*Math.pow(Math.max(0,f),.58)*(.59+.83*t),p=t*y,m=Math.abs(y),crinkle=Math.sin(19*t+3*y+off);
     let u=width*y*(.98+.04*crinkle)+l*shift*f*.32,cup=width*(.39*y*y-.05*Math.abs(y)+.52*tw*y+.024*Math.sin(7*y+t*3));
     let angle=a0+slope*t,rad=(Math.cos(a0)-Math.cos(angle))*l/slope,up=(Math.sin(angle)-Math.sin(a0))*l/slope;
     let pos=base.clone().addScaledVector(r,rad-cup*Math.cos(angle)).addScaledVector(n,up+cup*Math.sin(angle)+.033*l*Math.sin(6*y)*t*t*t).addScaledVector(s,u);
     let tight=base.clone().addScaledVector(r,l*((.220-.039*layer)*f-(.077-.025*layer)*t*t*t)-cup*.6).addScaledVector(n,t*l*(.86+layer*.039)).addScaledVector(s,u*.62);
     let k=t-.045*m+stain+.025*Math.sin(22*y+t*5)+.01*crinkle;
     const col=tint(0x9c3840).lerp(lower,.64+.47*t);
     col.lerp(middle,Math.pow(Math.max(0,Math.min(1,(k-.01)*2)),.69));
     col.lerp(upper,Math.pow(Math.max(0,Math.min(1,(k-.14)*1.73)),.77));
     col.lerp(middle,.42*Math.pow(m,6)+.12*t*t);
     col.multiplyScalar(1.012+.034*crinkle*y*y-.136*(1-t)*(1-layer/2)+.018*Math.cos(y*18+3*t));
     return [pos,col,tight]
    })
   }
  }
  flowers.push({opening:petals.finish(plant),openAt,seed:off})
 }
 bloomAt([-.48,-.19,.35],[-.14,.37,.92],1,1,.07,1);
 bloomAt([-1.39,1.43,-.43],[-.48,.91,.25],.77,.56,.29,1);
 bloomAt([1.43,-.15,.13],[.35,.82,.48],.87,.704,.225,1);
 bloomAt([.93,2.31,-.73],[-.33,.91,.25],.48,.28,.58,0);
 bloomAt([-2.25,-1.23,-.11],[-.81,.58,.28],.4,.17,.47,0);
 bloomAt([2.38,1.75,-.53],[.46,.8,.36],.34,.07,.58,0);
 bloomAt([-.33,2.72,-.29],[.11,.92,.38],.32,.09,.51,0);
 // Scale-like stipule scars and young shoots along mature twigs
 for(let [xyz,dir,scale] of [
  [[1.79,-1.86,-.15],[-.25,.7,.78],.085],[[.63,-.98,-.11],[-.58,-.19,.69],.069],
  [[.07,-1.49,-.25],[-.33,.83,.21],.055],[[-1.25,-1.36,-.04],[-.41,.81,.31],.049],
  [[1.79,.16,-.35],[.75,.45,.39],.056],[[1.15,1.8,-.75],[-.77,.33,.27],.043],
  [[-1.4,1.11,-.46],[.63,.55,.52],.035],[[-1.11,1.78,-.52],[-.81,.21,.31],.032],
  [[2.21,-2.43,-.19],[.67,.63,.47],.083],[[1.62,-2.14,.3],[-.37,-.62,.52],.048]
 ]){
  const origin=V(...xyz),d=V(...dir).normalize();
  ball(wood,origin.clone().addScaledVector(d,scale),d,scale*.8,scale*1.3,0x5a3228,0xb49268);
  ball(pistils,origin.clone().addScaledVector(d,scale*1.9),d,scale*.57,scale*1.43,0x774728,0xb2854b)
 }
 wood.finish(plant);foliage.finish(plant);pistils.finish(plant);
 function update(t=0,bloom=1,breeze=0){
  let wind=Math.sin(t*.78)+.53*Math.sin(1.31*t+.2);
  branch.rotation.z=wind*(.004+.016*breeze);
  branch.rotation.x=Math.cos(t*.92)*(.008+.018*breeze);
  for(const f of flowers){
   let k=Math.max(0,Math.min(1,bloom));
   f.opening.value=f.openAt*(.012+k*(.977+(.009+.019*breeze)*Math.sin(t*.84+f.seed)))
  }
 }
 update();
 return {group,update}
};
