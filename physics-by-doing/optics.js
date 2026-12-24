// Thin lens optical rail: 1 cm = .148 scene units. The reticle is a translucent projection screen.
window.makeOptics=function(T){
 const V=T.Vector3, pi=Math.PI, tau=2*pi, X=-.8,Y=.54,F=2.96,L=-3.42,R=.607;
 const group=new T.Group(), fixed=new T.Group(), slider=new T.Group();group.add(fixed,slider);
 function surface(w,h,paint){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   paint(c.getContext('2d'),w,h);return c
 }
 function texture(canvas){const t=new T.CanvasTexture(canvas);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
 // Studio reflectors and a pair of soft strip lights reflected in the turned aluminium.
 const env=new T.CubeTexture([0,1,2,3,4,5].map(face=>surface(128,128,(ctx,w,h)=>{
   const pixels=ctx.createImageData(w,h),d=pixels.data;
   for(let i=0;i<w*h;i++){
    let a=2*((i%w)+.5)/w-1,b=2*(Math.floor(i/w)+.5)/h-1;
    let [x,y,z]=[[1,-b,-a],[-1,-b,a],[a,1,b],[a,-1,-b],[a,-b,1],[-a,-b,-1]][face],l=Math.hypot(x,y,z);
    x/=l;y/=l;z/=l;
    const strip=(c,s)=>Math.exp(-c*c/(s*s)),k=8+50*(y+1)*.5+154*strip(y-.23*x-.53,.142)+130*strip(x+.22*z+.62,.081)+108*strip(y+.35,.043)+59*strip(x-.45,.37);
    d[i*4]=.89*k;d[i*4+1]=1.06*k;d[i*4+2]=1.2*k+14;d[i*4+3]=255
   }ctx.putImageData(pixels,0,0)
 })));
 env.encoding=T.sRGBEncoding;env.needsUpdate=true;
 const mat=(color,rf=.4,shininess=62)=>new T.MeshPhongMaterial({color:new T.Color(color).convertSRGBToLinear(),specular:new T.Color(rf<.15?0x283342:0x818e9f).convertSRGBToLinear(),shininess,reflectivity:rf,combine:T.MixOperation,envMap:env});
 const metal=mat(0x899aaa,.67,120),bright=mat(0xc1cdde,.49,130),black=mat(0x18232e,.048,45),iron=mat(0x354356,.21),shadow=mat(0x090d11,.004,21),accent=mat(0xff821c,.015,54);
 const basic=color=>new T.MeshBasicMaterial({color}),gold=basic(0xffc066),cold=basic(0x96eeff),white=basic(0xffd47e);
 const add=(p,g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a};
 const pile=new Map();
 function place(p,g,m,x,y,z,rx=0,ry=0,rz=0){
    const key=p.id+'-'+m.id;
    if(!pile.has(key))pile.set(key,{p,m,pos:[],nor:[],idx:[]});
    const {pos,nor,idx}=pile.get(key),base=pos.length/3;
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),v=new V();
    const {position:u,normal:n}=g.attributes;
    for(let i=0;i<u.count;i++){
      v.fromBufferAttribute(u,i).applyQuaternion(q);pos.push(v.x+x,v.y+y,v.z+z);
      v.fromBufferAttribute(n,i).applyQuaternion(q);nor.push(v.x,v.y,v.z)
    }
    if(g.index){for(const i of g.index.array)idx.push(base+i)}else for(let i=0;i<u.count;i++)idx.push(i+base)
 }
 function bake(){
   for(let {p,m,pos,nor,idx} of pile.values()){
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);add(p,g,m)
   }pile.clear()
 }
 const cube=(p,m,x,y,z,w,h,d)=>place(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 function block(p,m,x,y,z,w,h,d,b=.025){
   b=Math.min(b,w*.34,h*.34,d*.34);
   let a=w*.5-b,j=h*.5-b,r=b*1.4,s=new T.Shape();
   s.moveTo(-a+r,-j);s.lineTo(a-r,-j);s.quadraticCurveTo(a,-j,a,-j+r);s.lineTo(a,j-r);s.quadraticCurveTo(a,j,a-r,j);s.lineTo(-a+r,j);s.quadraticCurveTo(-a,j,-a,j-r);s.lineTo(-a,-j+r);s.quadraticCurveTo(-a,-j,-a+r,-j);
   let g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:3});place(p,g,m,x,y,z-d*.5+b);
 }
 function cylinder(p,m,x,y,z,r,h,axis=0,n=44,r2=r){place(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z,axis===2?pi/2:0,0,axis===1?-pi/2:0)}
 function ring(p,m,x,y,z,r,t,axis=1){place(p,new T.TorusGeometry(r,t,10,84),m,x,y,z,axis===0?pi/2:0,axis===1?pi/2:0,0)}
 function screw(p,x,y,z,r=.041){
   cylinder(p,metal,x,y,z,r,.02,2,18);cylinder(p,shadow,x,y,z+.011,r*.59,.007,2,6)
 }
 function key(p,x,y,z,r=.118){
   cylinder(p,iron,x,y,z,r*.55,.22,2);cylinder(p,black,x,y,z+.115,r,.13,2);
   for(let j=0;j<20;j++)cylinder(p,iron,x+r*Math.cos(j*pi/10),y+r*Math.sin(j*pi/10),z+.114,.009,.116,2,5);
   cylinder(p,metal,x,y,z+.184,r*.72,.012,2);cylinder(p,black,x,y,z+.195,r*.59,.011,2);screw(p,x,y,z+.204,r*.39)
 }
 const fade=texture(surface(128,128,(c,w,h)=>{
    const v=c.createRadialGradient(64,64,0,64,64,64);v.addColorStop(0,'#fff');v.addColorStop(.28,'rgba(255,255,255,.68)');v.addColorStop(.61,'rgba(255,255,255,.19)');v.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=v;c.fillRect(0,0,w,h)
 }));
 function glow(p,x,y,z,r,color,opacity=.6){
   const sprite=new T.Sprite(new T.SpriteMaterial({map:fade,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity}));
   sprite.position.set(x,y,z);sprite.scale.setScalar(r);sprite.renderOrder=9;p.add(sprite);return sprite
 }
 // Extruded rail, two polished guide rods, metric graduation and three-point levelling feet.
 block(fixed,black,0,-1.99,0,9.61,.576,.786,.045);
 block(fixed,iron,0,-2.244,0,9.71,.093,.824);
 block(fixed,metal,0,-1.738,0,9.66,.081,.852,.016);
 for(let t of [-1,1]){
  cylinder(fixed,bright,0,-1.619,t*.266,.075,9.31,1);
  cube(fixed,shadow,0,-2.153,t*.396,9.43,.056,.015);
  cube(fixed,iron,0,-2.145,t*.408,9.43,.01,.01);
 }
 for(let x of [-4.731,4.731]){
  block(fixed,iron,x,-1.881,0,.221,.758,.891,.039);
  block(fixed,shadow,x,-1.545,0,.233,.07,.783,.017);
  for(let y of [-2.099,-1.653])screw(fixed,x,y,.45,.054)
 }
 for(let [x,z] of [[-4.36,0],[4.21,.64],[4.21,-.64]]){
  block(fixed,black,x,-2.265,z*.65,.616,.14,1.12,.034);
  cylinder(fixed,iron,x,-2.363,z,.176,.17);cylinder(fixed,black,x,-2.491,z,.27,.12,0,36,.349);
  cylinder(fixed,shadow,x,-2.562,z,.332,.104);
  ring(fixed,metal,x,-2.422,z,.214,.024,0)
 }
 const ruler=texture(surface(3072,112,(c,w,h)=>{
  c.fillStyle='#c2cfd7';c.fillRect(0,0,w,h);c.fillStyle='#031222';
  c.font='bold 47px Arial';c.textAlign='center';c.textBaseline='bottom';
  for(let i=-25;i<=35;i++){
   let x=((X+.148*i)/9.197+.5)*w;
   for(let k=0;k<(i===35?1:5);k++)c.fillRect(x+k*.148*w/9.197/5,0,k===0?4:2,k===0?(i%5===0?55:40):21);
   if(i%5===0)c.fillText(String(i),x,h)
  }
 }));
 add(fixed,new T.PlaneGeometry(9.197,.301),new T.MeshBasicMaterial({map:ruler}),0,-1.921,.399);
 const under=add(fixed,new T.PlaneGeometry(10,4.8),new T.MeshBasicMaterial({map:fade,color:0x01080c,opacity:.72,transparent:true,depthWrite:false}),0,-2.634,0);under.rotation.x=-pi/2;
 function stand(parent,x,top,col){
  block(parent,black,x,-1.533,0,.81,.26,.863,.039);
  block(parent,iron,x,-1.392,0,.70,.069,.756,.022);
  for(let q of [-1,1])screw(parent,x+.27*q,-1.522,.442);
  key(parent,x,-1.502,.425,.101);
  const arrow=new T.Shape();arrow.moveTo(-.073,0);arrow.lineTo(.073,0);arrow.lineTo(0,-.15);arrow.closePath();
  place(parent,new T.ExtrudeGeometry(arrow,{depth:.01,bevelEnabled:false}),col,x,-1.637,.432);
  const bottom=-1.376,h=top-bottom;
  cylinder(parent,metal,x,(top+bottom)/2,0,.121,h);
  cylinder(parent,black,x,-1.316,0,.216,.12);
  cylinder(parent,col,x,-1.245,0,.195,.029);
  if(h>.65){
    cylinder(parent,iron,x,-1.06,0,.161,.31);
    cylinder(parent,black,x,-.912,0,.183,.088);key(parent,x,-1.04,.188,.083)
  }
 }
 stand(fixed,-4.093,.08,accent);stand(fixed,X,Y-1.18,accent);
 // Collimated source with ribbed heat sink, focus collar, light baffle and aperture.
 cylinder(fixed,black,-4.157,Y,0,.764,1.464,1,72);
 cylinder(fixed,iron,-4.866,Y,0,.72,.118,1,72);
 for(let i=0;i<8;i++)cylinder(fixed,i===7?iron:black,-4.781+.069*i,Y,0,.824,.032,1,68);
 for(let i=0;i<7;i++)cylinder(fixed,iron,-4.748+.069*i,Y,0,.77,.018,1,68);
 cylinder(fixed,iron,-4.079,Y,0,.789,.346,1,72);
 for(let k=0;k<72;k++){
  let a=k*tau/72;
  place(fixed,new T.BoxGeometry(.281,.026,.026),black,-4.08,Y+.79*Math.cos(a),.79*Math.sin(a),a)
 }
 for(let [x,r,w,m] of [[-4.252,.801,.047,metal],[-3.89,.806,.039,metal],[-3.835,.811,.07,accent],[-3.673,.792,.22,black],[-3.562,.829,.059,iron],[-3.488,.819,.097,metal],[-3.431,.811,.036,black],[-3.41,.705,.023,iron],[-3.393,.621,.017,white]]){
   cylinder(fixed,m,x,Y,0,r,w,1,72)
 }
 ring(fixed,gold,-3.382,Y,0,.619,.014);
 glow(fixed,-3.31,Y,0,2.2,0xff9940,.51);
 // Hollow machined lens cell; no opaque geometry through the centre of the aperture.
 function tube(x,rad,len,m){
  place(fixed,new T.CylinderGeometry(rad,rad,len,96,1,true),m,x,Y,0,0,0,-pi/2)
 }
 for(let t of [-1,1]){
   let u=X+t*.109;
   const side=new T.RingGeometry(1.056,1.216,96);
   place(fixed,side,iron,u,Y,0,0,t*pi/2);
   ring(fixed,bright,u,Y,0,1.203,.023);
   ring(fixed,metal,u,Y,0,1.074,.019);
   ring(fixed,black,u,Y,0,1.097,.009);
   for(let k=0;k<8;k++){
    const a=k*pi/4+.21;
    cylinder(fixed,shadow,u+t*.008,Y+Math.cos(a)*1.15,1.15*Math.sin(a),.029,.022,1,6)
   }
 }
 tube(X,1.214,.215,black);tube(X,1.219,.053,accent);tube(X,1.046,.163,metal);
 ring(fixed,cold,X,Y,0,1.035,.012);
 block(fixed,black,X,Y-1.229,0,.388,.219,.363,.027);
 cylinder(fixed,black,X,1.813,0,.124,.128);cylinder(fixed,metal,X,1.887,0,.089,.033);
 const glasses=[];
 for(const type of [1,-1]){
   const path=[];
   const profile=u=>type===1?.056+.177*(1-u*u):.04+.149*u*u;
   for(let j=0;j<=25;j++)path.push(new T.Vector2(1.043*j/25,-profile(j/25)));
   for(let j=25;j>=0;j--)path.push(new T.Vector2(1.043*j/25,profile(j/25)));
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec3 vN,vPos,vLocal; void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vPos=p.xyz;vLocal=position;gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 vN,vPos,vLocal;void main(){vec3 n=normalize(vN);vec3 r=reflect(normalize(vPos),n);float f=pow(1.-abs(dot(n,normalize(vPos))),3.);float edge=smoothstep(.82,1.043,length(vLocal.xz));float st=pow(max(0.,1.-abs(r.y+.36*r.x-.51)*4.),4.)+pow(max(0.,1.-abs(r.y+.38*r.x-.64)*11.),3.);float h=pow(max(0.,1.-abs(r.z-.42)*2.),6.);float k=.24*f+.36*edge+.27*st+.2*h;gl_FragColor=vec4(mix(vec3(.16,.63,.81),vec3(.89,.99,1.),min(1.,k*1.4)),.087+k);}'});
   const mesh=add(fixed,new T.LatheGeometry(path,96),m,X,Y,0);mesh.rotation.z=-pi/2;mesh.renderOrder=3;glasses.push(mesh)
 }
 // Movable smoked screen. A circular Fresnel spot is rendered on both faces.
 stand(slider,.008,Y-1.74,accent);
 const A=1.745;
 for(let t of [-1,1]){
   block(slider,iron,0,Y+A*t,0,.099,.084,2*A+.08,.018);
   block(slider,black,0,Y,A*t,.107,2*A+.054,.088,.022);
   cube(slider,metal,0,Y,A*t+t*.045,.066,2*A-.08,.011);
   for(let s of [-1,1]){
     block(slider,metal,0,Y+(A-.023)*t,(A-.017)*s,.131,.144,.134,.023);
     cylinder(slider,black,0,Y+(A-.023)*t,(A-.017)*s,.039,.143,1,8)
   }
 }
 const grid=texture(surface(768,768,(c,w,h)=>{
    c.fillStyle='#0d2234';c.fillRect(0,0,w,h);
    c.translate(w/2,h/2);c.strokeStyle='#2c4c5b';c.lineWidth=1.5;c.beginPath();
    for(let j=-12;j<=12;j++){
      let p=j*(.148*w/(2*A));c.moveTo(-380,p);c.lineTo(380,p);c.moveTo(p,-380);c.lineTo(p,380)
    }c.stroke();
    c.strokeStyle='#64808c';c.lineWidth=2;c.beginPath();c.moveTo(0,-380);c.lineTo(0,380);c.moveTo(-380,0);c.lineTo(380,0);c.stroke();
    for(let r of [52,140,240,343]){
     c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
    }
    c.strokeStyle='#f8ad4b';c.lineWidth=3;
    for(let i=0;i<4;i++){
     c.rotate(pi/2);c.beginPath();c.moveTo(-305,-360);c.lineTo(-360,-360);c.lineTo(-360,-305);c.stroke()
    }
 }));
 const screen=add(slider,new T.PlaneGeometry(2*A,2*A),new T.MeshBasicMaterial({map:grid,side:T.DoubleSide,transparent:true,opacity:.82,depthWrite:false}),0,Y,0);
 screen.rotation.y=pi/2;screen.renderOrder=5;
 const spotUniform={radius:{value:.044},power:{value:1}};
 const spot=add(slider,new T.PlaneGeometry(2*A,2*A),new T.ShaderMaterial({uniforms:spotUniform,blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;uniform float power,radius;void main(){float r=length(v);float s=r/radius;float core=(1.-smoothstep(.83,1.07,s))*(.68+.32*exp(-s*s*3.));float around=exp(-s*s*.76);float u=power*(core+.54*around);vec3 c=vec3(1.,.66,.157)*u+vec3(1.,.44,.09)*exp(-r/(radius+.05))*.33*power+vec3(.33,.65,1.)*core*pow(power/2.4,2.);gl_FragColor=vec4(c,1.);}' }),0,Y,0);
 spot.rotation.y=pi/2;spot.renderOrder=6;
 const bloom=glow(slider,0,Y,0,1.51,0xff9b25),spark=glow(slider,0,Y,0,.26,0xffebba);
 glow(fixed,X,Y,0,1.51,0xff9d37,.18);
 // Segment endpoints follow the paraxial thin-lens law r(x) = r(0) (1 - x/f).
 const beamUniform={slope:{value:1/F},edge:{value:F},clock:{value:0}};
 const beamM=new T.ShaderMaterial({uniforms:beamUniform,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'uniform float slope,edge; varying float u;void main(){u=position.x<0.?position.x:position.x*edge;float k=1.-max(u,0.)*slope;gl_Position=projectionMatrix*modelViewMatrix*vec4(u,position.yz*k,1.);}',
 fragmentShader:'uniform float slope,clock;varying float u;void main(){float s=max(.15,abs(1.-max(u,0.)*slope));float glow=pow(max(0.,cos(2.5*u-clock*3.)),10.);gl_FragColor=vec4(1.,.55,.14,(.052+.022*glow)/pow(s,.75));}'});
 const beamPos=[],beamIx=[];
 for(let r of [R*1.015,R*.69,R*.295]){
   const prev=beamPos.length/3;
   for(let j=0;j<=50;j++){
    const x=j===0?L-X+.046:(j-1)/49;
    for(let i=0;i<32;i++){
      const a=i*tau/32;beamPos.push(x,Math.cos(a)*r,Math.sin(a)*r);
      if(j>0){let p=prev+j*32+i,q=prev+j*32+(i+1)%32;beamIx.push(p-32,q-32,p,p,q-32,q)}
    }
   }
 }
 const fog=new T.BufferGeometry();fog.setAttribute('position',new T.Float32BufferAttribute(beamPos,3));fog.setIndex(beamIx);
 const veil=add(fixed,fog,beamM,X,Y,0);veil.frustumCulled=false;veil.renderOrder=2;
 const along=[[-.98,0],[-.49,0],[0,0],[.49,0],[.98,0],[0,-.94],[0,.94]];
 const rayM=new T.ShaderMaterial({uniforms:beamUniform,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:'uniform float slope,edge;attribute vec3 ray;varying float u,v;void main(){u=ray.x<0.?ray.x:ray.x*edge;v=ray.z;vec2 center=vec2(ray.y,ray.z)*(1.-max(u,0.)*slope);gl_Position=projectionMatrix*modelViewMatrix*vec4(u,center+position.yz,1.);}',
 fragmentShader:'uniform float clock;varying float u,v;void main(){float p=pow(max(0.,cos(4.*u-clock*5.)),36.);gl_FragColor=vec4(1.,.49+p*.45,.095+p*.7,abs(v)<.02?.72:.39);}'});
 let pos=[],rays=[],idx=[];
 for(let [a,b] of along){
   const rad=b?.008:.0125,base=pos.length/3;
   for(let k of [L-X+.048,0,1]){
    for(let j=0;j<8;j++){
     let phi=j*tau/8;rays.push(k,a*R,b*R);pos.push(0,rad*Math.cos(phi),rad*Math.sin(phi));
     if(k>=0){let p=base+(k+1)*8+j,q=base+(k+1)*8+(j+1)%8;idx.push(p-8,q-8,p,p,q-8,q)}
    }
   }
 }
 const raysG=new T.BufferGeometry();raysG.setAttribute('position',new T.Float32BufferAttribute(pos,3));raysG.setAttribute('ray',new T.Float32BufferAttribute(rays,3));raysG.setIndex(idx);
 const rayMesh=add(fixed,raysG,rayM,X,Y,0);rayMesh.frustumCulled=false;rayMesh.renderOrder=4;rayM.side=T.DoubleSide;
 bake();
 function update(t=0,state={}){
   let d=Math.min(35,Math.max(10,+state.distance||20)),convex=state.lens!=='concave';
   let offset=R*Math.abs(1-(convex?1:-1)*d/20);
   slider.position.x=X+d*.148;
   beamUniform.slope.value=(convex?1:-1)/F;beamUniform.edge.value=d*.148;beamUniform.clock.value=t;
   glasses[0].visible=convex;glasses[1].visible=!convex;
   spotUniform.radius.value=Math.hypot(.046,offset);
   spotUniform.power.value=.124+2.55/Math.pow(1+offset*offset*52,.71);
   let focus=1/(1+260*offset*offset);bloom.material.opacity=.76*focus+.024;spark.material.opacity=.91*focus;
   spark.scale.setScalar(.333-.02*focus)
 }
 update();return {group,update,handles:{screen}}
};