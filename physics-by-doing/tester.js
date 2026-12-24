/* 单件三维氖管验电笔。局部 +X 朝笔尾。t 为秒；lit 控制辉光，cutaway 仅改变绝缘外壳的可见度。 */
window.makeTester=function(T){
 'use strict';
 const group=new T.Group();group.name='氖管验电笔';
 const PI=Math.PI,tau=PI*2,V=(...p)=>new T.Vector3(...p);
 const cut=[], metalMats={}, lamps=[];
 function add(g,m,name,x=0,y=0,z=0,order=0){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);a.renderOrder=order;
  if(name)a.name=name;group.add(a);return a
 }
 const coat=(c,r=.37)=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear().multiplyScalar(.72),roughness:r,metalness:.08});
 const ink=coat(0x102232),dark=coat(0x162837),blue=coat(0x104964),burnt=coat(0xe95a10),apricot=coat(0xf48d22);
 function optic(kind,col,amount,soft=0){
  const mat=new T.ShaderMaterial({
   uniforms:{tint:{value:new T.Color(col).convertSRGBToLinear()},strength:{value:amount},blurAmount:{value:soft}},
   vertexShader:'varying vec3 N,P,L; void main(){N=normalMatrix*normal;P=(modelViewMatrix*vec4(position,1.)).xyz;L=position; gl_Position=projectionMatrix*vec4(P,1.);}',
   fragmentShader:[
   'uniform vec3 tint; uniform float strength,blurAmount;varying vec3 N,P,L;',
   'float stripe(float u, float x,float width,float fade){return 1.-smoothstep(width,width+fade,abs(u-x));}',
   'void main(){',
   'vec3 n=normalize(N),v=normalize(-P);if (!gl_FrontFacing)n=-n;',
   'vec3 q=reflect(-v,n);float sky=q.y+q.x*.17; float fres=pow(1.-clamp(dot(v,n),0.,1.),2.5);',
   'float a=blurAmount;float lamp=stripe(sky,.71,.045,.06+a)*smoothstep(-.96,.1,q.z);',
   'float white=stripe(sky,.47,.027,.04+a*.35)*.78+stripe(sky,.61,.01,.02+a*.2)*.45;',
   'float line=stripe(sky,-.59,.018,.045+a*.37)*.88+stripe(sky,-.755,.025,.017+a*.5)*.26;',
   'float top=stripe(sky,.87,.013,.065+a);',
   'float rim=stripe(q.z,-.77,.022,.12+a);',
   'float side=smoothstep(.88,.99,abs(q.x+.035*q.z));',
   kind===0?
   'float brush=.978+.022*sin((L.z+L.x*.53+L.y)*2100.);vec3 c=vec3(.022,.038,.06)+vec3(.075,.13,.22)*smoothstep(-.6,1.,sky)+vec3(.22,.28,.36)*smoothstep(.12,.41,sky)+vec3(.25,.34,.42)*stripe(sky,-.76,.015,.28);c+=vec3(.82,.94,1.)*(lamp*.99+white*.97+top*.8)+vec3(.38,.6,1.)*(line+fres*.69+rim*.4)+side*vec3(.49,.53,.59);c=tint*(c*brush+.022);gl_FragColor=vec4(c,1.);':
   'float gl=white*.56+line*.29+rim*.37+lamp*.41+top*.46+side*.48;float alpha=clamp(.072+gl*.81+fres*.84,.07,.965);vec3 c=mix(tint,vec3(.76,.97,1.),clamp(gl+.28*fres,0.,1.));gl_FragColor=vec4(c,alpha*strength);',
   '#include <encodings_fragment>',
   '}'].join('\n'),
   transparent:kind===1,depthWrite:kind===0,side:T.FrontSide
  });
  return mat
 }
 function metal(c=0xf8fcff,r=.085){
  const k=c+'-'+r;return metalMats[k]||(metalMats[k]=optic(0,c,1,r))
 }
 function glass(c,a,k=.16,field=false){const m=optic(1,c,a,.032);if(!field)cut.push([m,a,k]);return m}
 const steel=metal(),shiny=metal(0xffffff,.028),gun=metal(0x627a92,.047),gold=metal(0xffb15c,.1),warm=metal(0xffecce,.12);
 const clear=glass(0x40a2c5,.71),back=glass(0x116789,.71,.23),endglass=glass(0x47b2dc,.99,.33),thin=glass(0x98edff,.57,.18);
 back.side=T.BackSide;
 function turn(path,mat,name='',seg=64,ord=0,y=0,z=0){
  const geo=new T.LatheGeometry(path.map(p=>new T.Vector2(p[1],p[0])),seg);
  geo.rotateZ(-PI/2);return add(geo,mat,name,0,y,z,ord)
 }
 function rod(a,b,r,mat,bevel=.008,name='',y=0,z=0,seg=40,ord=0){
  let f=Math.min(bevel,r*.8,(b-a)*.4);
  return turn([[a,0],[a,r-f],[a+f*.29,r-f*.27],[a+f,r],[b-f,r],[b-f*.27,r-f*.29],[b,r-f],[b,0]],mat,name,seg,ord,y,z)
 }
 function ring(at,r,t,m,name='',order=0){
  let geo=new T.TorusGeometry(r,t,8,60);geo.rotateY(PI/2);return add(geo,m,name,at,0,0,order)
 }
 function line(pts,r,m,name='',steps=32,ord=0){
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
  return add(new T.TubeGeometry(curve,steps,r,9,false),m,name,0,0,0,ord)
 }
 // Forged flat blade with softened edges and a gradual transition to the shaft.
 function blade(){
  let points=[],faces=[],segs=40;
  const axes=[[-4.81,.137,.018,7],[-4.792,.153,.032,7],[-4.63,.156,.048,6],[-4.50,.155,.077,4],[-4.38,.119,.103,2.5],[-4.31,.11,.109,2],[-4.06,.110,.110,2]];
  const sp=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),2/p);
  axes.forEach(([x,h,d,p],j)=>{
    for(let i=0;i<segs;i++){
     let a=i*tau/segs+.04,y=h*sp(Math.cos(a),p),z=d*sp(Math.sin(a),p);
     points.push(x,y*.945-z*.327,z*.945+y*.327);
     const u=j*segs+i,v=j*segs+(i+1)%segs;
     if(j)faces.push(u-segs,v-segs,u,v-segs,v,u);
    }
  });
  for(let i=2;i<segs;i++)faces.push(0,i,i-1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals();
  add(g,steel,'金属笔尖')
 }
 blade();
 rod(-4.135,-1.075,.109,steel,.01,'金属芯');
 turn([[-4.16,.107],[-4.15,.129],[-4.06,.155],[-3.99,.162],[-2.09,.162],[-1.91,.201],[-1.80,.188],[-1.80,.11]],blue,'绝缘护套');
 rod(-4.112,-4.064,.151,gun);
 rod(-3.97,-3.885,.164,burnt);
 rod(-3.855,-3.826,.164,apricot);
 rod(-2.195,-2.144,.168,gun);
 turn([[-2.112,.16],[-2.09,.194],[-2.04,.205],[-1.935,.212],[-1.879,.264],[-1.732,.357],[-1.68,.394],[-1.62,.395],[-1.574,.331],[-1.55,.103]],dark,'绝缘前端');
 ring(-1.972,.211,.013,steel);ring(-1.73,.357,.014,gun);
 rod(-1.68,-1.557,.41,burnt,.017,'警示色环');
 rod(-1.598,-1.552,.413,apricot);
 turn([[-1.59,.31],[-1.54,.49],[-1.47,.633],[-1.418,.66],[-1.385,.66],[-1.34,.615],[-1.328,.434],[-1.225,.393],[-1.112,.326],[-1.108,0]],blue,'绝缘护指环',76);
 ring(-1.398,.65,.012,metal(0x84dff8));ring(-1.265,.416,.017,gun);
 rod(-1.246,-1.166,.413,ink,.012);
 rod(-1.16,-1.065,.335,steel,.012,'触点');rod(-1.075,-1.015,.253,gun);
 // The high-value axial resistor is mounted inline.
 rod(-1.027,.997,.043,warm,.008,'引脚');
 let ceramic=coat(0xdac49a,.52);
 turn([[-.876,0],[-.876,.14],[-.869,.18],[-.842,.205],[-.795,.212],[-.663,.212],[-.596,.202],[-.545,.189],[.408,.189],[.502,.208],[.65,.212],[.699,.193],[.73,.131],[.73,0]],ceramic,'高阻值电阻');
 [[-.732,.212,0x753614],[-.418,.189,0x10171c],[-.207,.189,0x097950],[.545,.212,0xffbc47]].forEach(([x,r,k],i)=>rod(x-.052,x+.052,r+.003,i===3?gold:coat(k),.003));
 rod(-.915,-.877,.076,warm);rod(.725,.776,.073,warm);
 // Sealed neon capsule and paired electrodes.
 const lamp=glass(0x80a1a4,.7,1,true),inside=glass(0x1d534f,.3,1,true);
 inside.side=T.BackSide;
 const capsule=[[.946,.05],[.946,.127],[.998,.162],[1.025,.235],[1.099,.285],[1.165,.30],[2.32,.30],[2.412,.284],[2.489,.228],[2.536,.158],[2.57,.067],[2.57,.035]];
 turn(capsule,lamp,'氖管玻壳',60,5);turn(capsule,inside,'',60,2);
 const lum=coat(0x636e7b,.45);lamps.push(lum);
 rod(1.237,2.235,.058,lum,.03,'氖管电极',.092,0);
 rod(1.237,2.235,.058,lum,.03,'氖管电极',-.092,0);
 line([[.855,0,0],[1.011,0,0],[1.16,.092,0],[1.27,.092,0]],.032,warm);
 line([[2.197,-.092,0],[2.3,-.092,0],[2.45,0,0],[2.697,0,0]],.032,warm);
 ring(1.135,.293,.01,inside,'',6);ring(2.402,.282,.012,inside,'',6);
 const glowMat=new T.ShaderMaterial({
  uniforms:{lit:{value:1}},transparent:true,blending:T.NormalBlending,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 uv0;uniform float lit;void main(){vec2 p=abs(uv0-.5)*2.;float d=length(vec2(max(p.x-.397,0.)*1.2,p.y));float power=.5*exp(-7.*d*d)+.27*exp(-4.*d*d)+.12*exp(-26.*d*d);vec3 c=vec3(1.,.21+.15*exp(-65.*d*d),.013);gl_FragColor=vec4(c,lit*power*(1.-smoothstep(.7,.98,d)));}'
 });
 let flame=add(new T.PlaneGeometry(2.5,1.5),glowMat,'辉光',1.74,0,0,20);
 flame.frustumCulled=false;
 const localQ=new T.Quaternion(),cameraQ=new T.Quaternion(),front=V();
 flame.onBeforeRender=(r,s,camera)=>{
  group.getWorldQuaternion(localQ);camera.getWorldQuaternion(cameraQ);front.set(0,0,1).applyQuaternion(cameraQ).applyQuaternion(localQ.invert());
  flame.rotation.x=Math.atan2(-front.y,front.z);flame.updateWorldMatrix(true,false)
 };
 // Spring and tail contact button.
 rod(2.656,2.722,.219,warm,.018,'导电端座');
 const pts=[[2.72,0,0],[2.73,.125,0]];
 for(let i=0;i<=192;i++){
  let t=i/192,a=t*tau*11.75;pts.push([2.76+1.421*t,Math.cos(a)*.211,Math.sin(a)*.211])
 }
 line(pts,.038,shiny,'金属弹簧',310);
 rod(4.18,4.29,.279,shiny,.015);
 rod(4.286,4.382,.455,gun,.016,'绝缘套封口');
 rod(4.363,4.445,.516,burnt,.013);
 rod(4.423,4.477,.51,apricot,.01);
 rod(4.463,4.61,.503,steel,.016,'笔尾座');
 rod(4.592,4.644,.44,ink,.009);
 turn([[4.628,0],[4.628,.346],[4.683,.392],[4.73,.384],[4.767,.315],[4.79,.195],[4.805,0]],shiny,'笔尾金属体');
 // Precision knurl around the tail. All 52 ribs share one draw call.
 const n=52;const grooves=new T.InstancedMesh(new T.BoxGeometry(.104,.014,.014),gun,n),dummy=new T.Object3D();
 for(let i=0;i<n;i++){
  const a=tau*i/n;dummy.position.set(4.536,.501*Math.cos(a),.501*Math.sin(a));dummy.rotation.x=a;dummy.updateMatrix();grooves.setMatrixAt(i,dummy.matrix)
 }
 group.add(grooves);
 // Clear molded handle. Back shell and front shell bracket the internal parts.
 const shape=[[-1.36,.407],[-1.23,.421],[-1.066,.45],[-.796,.533],[-.731,.557],[-.1,.561],[3.70,.561],[4.115,.548],[4.242,.528],[4.287,.478],[4.318,.452]];
 turn(shape,back,'透明握柄内壁',18,1);turn(shape,clear,'透明绝缘握柄',18,11);
 for(let i=0;i<4;i++)ring(-1.152+i*.061,.439+i*.022,.012,endglass,'',12);
 ring(-.767,.551,.014,endglass,'',12);
 for(let i=0;i<4;i++)ring(3.95+i*.066,.545-i*.005,.008,thin,'',12);
 rod(4.198,4.25,.543,blue,.01,'绝缘后端');
 for(let i of [0,2,4,6,9,11,13,15]){
  const a=i*tau/18+PI/18;
  let g=new T.BoxGeometry(4.486,.015,.026);g.rotateX(a);
  add(g,thin,'',1.527,.546*Math.cos(a),.546*Math.sin(a),12)
 }
 // Pressed steel pocket clip, with a rounded lip.
 const curve=new T.CatmullRomCurve3([[4.525,.4,0],[4.52,.622,0],[4.425,.699,0],[4.11,.716,0],[3.77,.707,0],[2.89,.678,0],[2.65,.65,0],[2.531,.581,0],[2.46,.604,0],[2.365,.67,0]].map(p=>V(...p)));
 const profile=new T.Shape();
 profile.moveTo(-.128,-.018);profile.lineTo(.128,-.018);profile.quadraticCurveTo(.154,0,.128,.018);profile.lineTo(-.128,.018);profile.quadraticCurveTo(-.154,0,-.128,-.018);
 const clipGeo=new T.ExtrudeGeometry(profile,{extrudePath:curve,steps:52,bevelEnabled:false});
 const clip=add(clipGeo,steel,'金属笔夹');
 clip.rotation.x=.23;
 let darkBand=add(new T.BoxGeometry(1.45,.011,.118),gun,'',3.582,.702,.165);darkBand.rotation.set(.23,0,.029);
 function update(t=0,state={}){
  const lit=state.lit===true;
  const energy=lit?(.97+.03*Math.sin(t*9.2)):0;
  lum.emissive.setHex(0xff4603);lum.emissiveIntensity=energy*1.55;
  glowMat.uniforms.lit.value=energy;flame.visible=lit;
  for(let [m,initial,f] of cut)m.uniforms.strength.value=initial*(state.cutaway?f:1);
 }
 update();return {group,update}
};